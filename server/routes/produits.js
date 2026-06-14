const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM produit ORDER BY date_reception DESC').all());
});

router.get('/:id', (req, res) => {
  const produit = db.prepare('SELECT * FROM produit WHERE id = ?').get(req.params.id);
  if (!produit) return res.status(404).json({ error: 'Produit introuvable' });
  res.json(produit);
});

router.post('/', (req, res) => {
  const {
    nature, categorie, origine, distillerie,
    date_distillation, date_reception,
    degre, volume_litres, num_lot, num_isagri, num_import, prix_lap
  } = req.body;

  const result = db.prepare(`
    INSERT INTO produit
      (nature, categorie, origine, distillerie, date_distillation,
       date_reception, degre, volume_litres, volume_restant,
       num_lot, num_isagri, num_import, prix_lap)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(nature, categorie, origine, distillerie, date_distillation,
         date_reception, degre, volume_litres, volume_litres,
         num_lot, num_isagri, num_import, prix_lap);

  res.status(201).json({ id: result.lastInsertRowid });
});

module.exports = router;
