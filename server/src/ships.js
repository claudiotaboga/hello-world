import { Router } from 'express';
import { db } from './db.js';

export const shipsRouter = Router();

shipsRouter.get('/', (req, res) => {
  const ships = db.prepare('SELECT * FROM ships ORDER BY name').all();
  res.json(ships);
});

shipsRouter.post('/', (req, res) => {
  const { name, imo } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  const info = db.prepare('INSERT INTO ships (name, imo) VALUES (?, ?)').run(name.trim(), imo || null);
  const ship = db.prepare('SELECT * FROM ships WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(ship);
});

shipsRouter.get('/:id', (req, res) => {
  const ship = db.prepare('SELECT * FROM ships WHERE id = ?').get(req.params.id);
  if (!ship) return res.status(404).json({ error: 'ship not found' });
  res.json(ship);
});

shipsRouter.delete('/:id', (req, res) => {
  const info = db.prepare('DELETE FROM ships WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'ship not found' });
  res.status(204).end();
});
