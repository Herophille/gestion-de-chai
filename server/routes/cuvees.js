const express = require('express');
const db = require('../db/database');
const router = express.Router();

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM cuvee ORDER BY date_assemblage DESC, id DESC').all());
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM cuvee WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Non trouvé' });
  const ops = db.prepare(`
    SELECT lo.*, o.date_op, o.operateur, c.numero as fut_numero
    FROM ligne_operation lo JOIN operation o ON o.id=lo.operation_id JOIN contenant c ON c.id=lo.contenant_id
    WHERE o.cuvee_id=?
  `).all(req.params.id);
  res.json({ ...row, operations: ops });
});

module.exports = router;
