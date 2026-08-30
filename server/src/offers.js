import { Router } from 'express';
import { db } from './db.js';
import { OFFER_STATUSES } from './statuses.js';

export const offersRouter = Router();

const latestRevisionJoin = `
  LEFT JOIN (
    SELECT r1.*
    FROM revisions r1
    WHERE r1.revision_number = (
      SELECT MAX(r2.revision_number) FROM revisions r2 WHERE r2.offer_id = r1.offer_id
    )
  ) latest ON latest.offer_id = offers.id
`;

function validateRevisionInput(body) {
  const { status, date, validity, weight } = body;
  if (!OFFER_STATUSES.includes(status)) {
    return `status must be one of: ${OFFER_STATUSES.join(', ')}`;
  }
  if (!date) return 'date is required';
  if (!validity) return 'validity is required';
  if (weight === undefined || weight === null || Number.isNaN(Number(weight))) {
    return 'weight must be a number';
  }
  return null;
}

offersRouter.get('/', (req, res) => {
  const { ship_id } = req.query;
  const rows = ship_id
    ? db
        .prepare(
          `SELECT offers.*, ships.name AS ship_name,
                  latest.id AS latest_revision_id, latest.revision_number, latest.status,
                  latest.date, latest.validity, latest.weight
           FROM offers
           JOIN ships ON ships.id = offers.ship_id
           ${latestRevisionJoin}
           WHERE offers.ship_id = ?
           ORDER BY offers.created_at DESC`
        )
        .all(ship_id)
    : db
        .prepare(
          `SELECT offers.*, ships.name AS ship_name,
                  latest.id AS latest_revision_id, latest.revision_number, latest.status,
                  latest.date, latest.validity, latest.weight
           FROM offers
           JOIN ships ON ships.id = offers.ship_id
           ${latestRevisionJoin}
           ORDER BY offers.created_at DESC`
        )
        .all();
  res.json(rows);
});

offersRouter.post('/', (req, res) => {
  const { ship_id, project } = req.body;
  if (!ship_id) return res.status(400).json({ error: 'ship_id is required' });
  if (!project || !project.trim()) return res.status(400).json({ error: 'project is required' });

  const ship = db.prepare('SELECT id FROM ships WHERE id = ?').get(ship_id);
  if (!ship) return res.status(404).json({ error: 'ship not found' });

  const revisionError = validateRevisionInput(req.body);
  if (revisionError) return res.status(400).json({ error: revisionError });

  const { status, date, validity, weight } = req.body;

  const createOffer = db.transaction(() => {
    const offerInfo = db
      .prepare('INSERT INTO offers (ship_id, project) VALUES (?, ?)')
      .run(ship_id, project.trim());
    db.prepare(
      `INSERT INTO revisions (offer_id, revision_number, status, date, validity, weight)
       VALUES (?, 1, ?, ?, ?, ?)`
    ).run(offerInfo.lastInsertRowid, status, date, validity, Number(weight));
    return offerInfo.lastInsertRowid;
  });

  const offerId = createOffer();
  res.status(201).json(getOfferWithRevisions(offerId));
});

function getOfferWithRevisions(offerId) {
  const offer = db
    .prepare(
      `SELECT offers.*, ships.name AS ship_name FROM offers
       JOIN ships ON ships.id = offers.ship_id
       WHERE offers.id = ?`
    )
    .get(offerId);
  if (!offer) return null;
  const revisions = db
    .prepare('SELECT * FROM revisions WHERE offer_id = ? ORDER BY revision_number DESC')
    .all(offerId);
  return { ...offer, revisions };
}

offersRouter.get('/:id', (req, res) => {
  const offer = getOfferWithRevisions(req.params.id);
  if (!offer) return res.status(404).json({ error: 'offer not found' });
  res.json(offer);
});

offersRouter.delete('/:id', (req, res) => {
  const info = db.prepare('DELETE FROM offers WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'offer not found' });
  res.status(204).end();
});

offersRouter.post('/:id/revisions', (req, res) => {
  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(req.params.id);
  if (!offer) return res.status(404).json({ error: 'offer not found' });

  const revisionError = validateRevisionInput(req.body);
  if (revisionError) return res.status(400).json({ error: revisionError });

  const { status, date, validity, weight } = req.body;

  const addRevision = db.transaction(() => {
    const { max } = db
      .prepare('SELECT MAX(revision_number) AS max FROM revisions WHERE offer_id = ?')
      .get(offer.id);
    const nextRevision = (max || 0) + 1;
    db.prepare(
      `INSERT INTO revisions (offer_id, revision_number, status, date, validity, weight)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(offer.id, nextRevision, status, date, validity, Number(weight));
  });

  addRevision();
  res.status(201).json(getOfferWithRevisions(offer.id));
});
