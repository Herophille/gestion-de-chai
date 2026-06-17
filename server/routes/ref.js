const express = require('express');
const db = require('../db/database');
const router = express.Router();

const TYPES_VALIDES = ['nature','categorie','origine','distillerie','fournisseur','impregnation','etat'];

router.get('/', (req, res) => {
  const { type } = req.query;
  if (type) {
    if (!TYPES_VALIDES.includes(type)) return res.status(400).json({ error: 'Type invalide' });
    return res.json(db.prepare('SELECT * FROM ref_valeur WHERE type=? ORDER BY valeur').all(type));
  }
  const result = {};
  for (const t of TYPES_VALIDES) {
    result[t] = db.prepare('SELECT * FROM ref_valeur WHERE type=? ORDER BY valeur').all(t);
  }
  res.json(result);
});

router.post('/', (req, res) => {
  const { type, valeur } = req.body;
  if (!TYPES_VALIDES.includes(type)) return res.status(400).json({ error: 'Type invalide' });
  if (!valeur?.trim()) return res.status(400).json({ error: 'Valeur requise' });
  try {
    const row = db.prepare('INSERT INTO ref_valeur (type, valeur) VALUES (?,?) RETURNING *').get(type, valeur.trim());
    res.status(201).json(row);
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Cette valeur existe déjà' });
    throw e;
  }
});

router.delete('/:id', (req, res) => {
  const r = db.prepare('DELETE FROM ref_valeur WHERE id=?').run(req.params.id);
  if (!r.changes) return res.status(404).json({ error: 'Non trouvé' });
  res.json({ ok: true });
});

module.exports = router;
