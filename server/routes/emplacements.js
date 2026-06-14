const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM emplacement ORDER BY salle, rangee, etage, numero').all());
});

router.post('/', (req, res) => {
  const { salle, rangee, etage, numero } = req.body;
  try {
    const result = db.prepare(
      'INSERT INTO emplacement (salle, rangee, etage, numero) VALUES (?,?,?,?)'
    ).run(salle, rangee, etage, numero);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Emplacement déjà existant' });
    }
    throw e;
  }
});

module.exports = router;
