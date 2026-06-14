const express = require('express');
const router  = express.Router();
const db      = require('../db/database');

router.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM cuvee ORDER BY date_assemblage DESC').all());
});

router.get('/:id', (req, res) => {
  const cuvee = db.prepare('SELECT * FROM cuvee WHERE id = ?').get(req.params.id);
  if (!cuvee) return res.status(404).json({ error: 'Cuvée introuvable' });

  const operations = db.prepare(`
    SELECT o.*, lo.contenant_id, c.numero AS numero_contenant, lo.volume, lo.degre
    FROM operation o
    JOIN ligne_operation lo ON lo.operation_id = o.id
    JOIN contenant c ON c.id = lo.contenant_id
    WHERE o.cuvee_id = ?
  `).all(req.params.id);

  res.json({ ...cuvee, operations });
});

router.patch('/:id', (req, res) => {
  const { nom, num_isagri, date_assemblage, volume_total, degre, lap } = req.body;
  db.prepare(`
    UPDATE cuvee SET nom=?, num_isagri=?, date_assemblage=?, volume_total=?, degre=?, lap=?
    WHERE id=?
  `).run(nom, num_isagri, date_assemblage, volume_total, degre, lap, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
