const express = require('express');
const router = express.Router();
const db = require('../db/database');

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
    SELECT lo.*, c.numero AS numero_contenant
    FROM ligne_operation lo
    JOIN contenant c ON c.id = lo.contenant_id
    WHERE lo.operation_id = ?
  `).all(req.params.id);

  res.json({ ...operation, lignes });
});

// Toutes les opérations sont créées en transaction pour garantir la cohérence
router.post('/', (req, res) => {
  const { type, date_op, operateur, cuvee_id, note, lignes = [] } = req.body;

  const creerOperation = db.transaction(() => {
    const op = db.prepare(`
      INSERT INTO operation (type, date_op, operateur, cuvee_id, note)
      VALUES (?,?,?,?,?)
    `).run(type, date_op ?? new Date().toISOString(), operateur, cuvee_id, note);

    const opId = op.lastInsertRowid;

    for (const l of lignes) {
      db.prepare(`
        INSERT INTO ligne_operation
          (operation_id, contenant_id, produit_id, volume, degre, sens,
           emplacement_avant_id, emplacement_apres_id)
        VALUES (?,?,?,?,?,?,?,?)
      `).run(opId, l.contenant_id, l.produit_id, l.volume, l.degre, l.sens,
             l.emplacement_avant_id, l.emplacement_apres_id);
    }

    return opId;
  });

  const id = creerOperation();
  res.status(201).json({ id });
});

module.exports = router;
