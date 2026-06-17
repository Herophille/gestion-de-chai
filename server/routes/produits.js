const express = require('express');
const db = require('../db/database');
const router = express.Router();

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM produit ORDER BY date_reception DESC, id DESC').all());
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM produit WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Non trouvé' });
  res.json(row);
});

router.post('/', (req, res) => {
  const { nature, categorie, origine, distillerie, date_distillation, date_reception, degre, volume_litres, num_lot, num_isagri, num_import, prix_lap } = req.body;
  if (!degre || !volume_litres) return res.status(400).json({ error: 'Degré et volume requis' });
  const row = db.prepare(`
    INSERT INTO produit (nature, categorie, origine, distillerie, date_distillation, date_reception, degre, volume_litres, volume_restant, num_lot, num_isagri, num_import, prix_lap)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING *
  `).get(nature||null, categorie||null, origine||null, distillerie||null, date_distillation||null, date_reception||null, degre, volume_litres, volume_litres, num_lot||null, num_isagri||null, num_import||null, prix_lap||null);
  res.status(201).json(row);
});

router.put('/:id', (req, res) => {
  const { nature, categorie, origine, distillerie, date_distillation, date_reception, degre, volume_litres, num_lot, num_isagri, num_import, prix_lap } = req.body;
  const existing = db.prepare('SELECT * FROM produit WHERE id=?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Non trouvé' });
  const delta = (volume_litres || existing.volume_litres) - existing.volume_litres;
  const row = db.prepare(`
    UPDATE produit SET nature=?, categorie=?, origine=?, distillerie=?, date_distillation=?, date_reception=?, degre=?, volume_litres=?, volume_restant=volume_restant+?, num_lot=?, num_isagri=?, num_import=?, prix_lap=? WHERE id=? RETURNING *
  `).get(nature||null, categorie||null, origine||null, distillerie||null, date_distillation||null, date_reception||null, degre||existing.degre, volume_litres||existing.volume_litres, delta, num_lot||null, num_isagri||null, num_import||null, prix_lap||null, req.params.id);
  res.json(row);
});

module.exports = router;
