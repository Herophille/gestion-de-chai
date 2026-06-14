const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/ref          → tous les types
// GET /api/ref/:type    → valeurs d'un type
router.get('/:type?', (req, res) => {
  if (req.params.type) {
    res.json(db.prepare(
      'SELECT id, valeur FROM ref_valeur WHERE type = ? ORDER BY valeur'
    ).all(req.params.type));
  } else {
    res.json(db.prepare(
      'SELECT type, valeur FROM ref_valeur ORDER BY type, valeur'
    ).all());
  }
});

router.post('/', (req, res) => {
  const { type, valeur } = req.body;
  try {
    const result = db.prepare(
      'INSERT INTO ref_valeur (type, valeur) VALUES (?,?)'
    ).run(type, valeur);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Valeur déjà existante pour ce type' });
    }
    throw e;
  }
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM ref_valeur WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
