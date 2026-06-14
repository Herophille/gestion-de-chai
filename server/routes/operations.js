const express = require('express');
const router  = express.Router();
const db      = require('../db/database');
const ops     = require('../lib/operations');

function wrap(fn) {
  return (req, res) => {
    try {
      const result = fn(req.body);
      res.status(201).json(result);
    } catch (e) {
      res.status(e.status ?? 500).json({ error: e.message });
    }
  };
}

router.get('/', (_req, res) => {
  res.json(db.prepare(`
    SELECT o.*, COUNT(lo.id) AS nb_lignes
    FROM operation o
    LEFT JOIN ligne_operation lo ON lo.operation_id = o.id
    GROUP BY o.id
    ORDER BY o.date_op DESC
  `).all());
});

router.get('/:id', (req, res) => {
  const operation = db.prepare('SELECT * FROM operation WHERE id = ?').get(req.params.id);
  if (!operation) return res.status(404).json({ error: 'Opération introuvable' });

  const lignes = db.prepare(`
    SELECT lo.*,
           c.numero AS numero_contenant,
           ea.salle AS salle_avant, ea.rangee AS rangee_avant, ea.etage AS etage_avant, ea.numero AS num_avant,
           ep.salle AS salle_apres, ep.rangee AS rangee_apres, ep.etage AS etage_apres, ep.numero AS num_apres
    FROM ligne_operation lo
    JOIN contenant c ON c.id = lo.contenant_id
    LEFT JOIN emplacement ea ON ea.id = lo.emplacement_avant_id
    LEFT JOIN emplacement ep ON ep.id = lo.emplacement_apres_id
    WHERE lo.operation_id = ?
  `).all(req.params.id);

  res.json({ ...operation, lignes });
});

router.post('/entonnage',  wrap(ops.entonnage));
router.post('/transfert',  wrap(ops.transfert));
router.post('/deplacement',wrap(ops.deplacement));
router.post('/assemblage', wrap(ops.assemblage));
router.post('/inventaire', wrap(ops.inventaire));

module.exports = router;
