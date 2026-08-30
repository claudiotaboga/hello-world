import express from 'express';
import cors from 'cors';
import './db.js';
import { shipsRouter } from './ships.js';
import { offersRouter } from './offers.js';
import { OFFER_STATUSES } from './statuses.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/statuses', (req, res) => res.json(OFFER_STATUSES));
app.use('/api/ships', shipsRouter);
app.use('/api/offers', offersRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Ship offers API listening on port ${PORT}`);
});
