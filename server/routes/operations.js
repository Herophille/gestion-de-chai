const express = require('express');
const multer = require('multer');
const { entonnage, deplacement, transfert, assemblage, inventaire } = require('../lib/operations');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', (req, res) => {
  const db = require('../db/database');
  const { type, page = 1, per_page = 30 } = req.query;
  let where = type ? 'WHERE o.type = ?' : '';
  const params = type ? [type] : [];
  const total = db.prepare(`SELECT COUNT(*) as n FROM operation o ${where}`).get(...params).n;
  const rows = db.prepare(`
    SELECT o.*, c.nom as cuvee_nom FROM operation o LEFT JOIN cuvee c ON c.id=o.cuvee_id
    ${where} ORDER BY o.date_op DESC LIMIT ? OFFSET ?
  `).all(...params, parseInt(per_page), (parseInt(page)-1)*parseInt(per_page));
  res.json({ data: rows, total, page: parseInt(page), per_page: parseInt(per_page) });
});

router.post('/entonnage', (req, res) => {
  try {
    const id = entonnage(req.body);
    res.status(201).json({ operation_id: id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/deplacement', (req, res) => {
  try {
    const id = deplacement(req.body);
    res.status(201).json({ operation_id: id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/transfert', (req, res) => {
  try {
    const id = transfert(req.body);
    res.status(201).json({ operation_id: id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/assemblage', (req, res) => {
  try {
    const result = assemblage(req.body);
    res.status(201).json(result);
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/inventaire', upload.single('fichier'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Fichier CSV requis' });
    const csv = req.file.buffer.toString('utf8');
    const lignes = csv.split('\n').slice(1).filter(l => l.trim()).map(l => {
      const parts = l.split(';').map(s => s.trim().replace(',', '.'));
      return { numero: parts[0], degre: parseFloat(parts[1]), volume: parseFloat(parts[2]) };
    }).filter(l => l.numero && !isNaN(l.degre) && !isNaN(l.volume));

    const result = inventaire({ lignes, operateur: req.body.operateur, note: req.body.note });
    res.status(201).json(result);
  } catch(e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
