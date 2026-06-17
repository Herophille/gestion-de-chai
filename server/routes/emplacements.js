const express = require('express');
const db = require('../db/database');
const router = express.Router();

router.get('/salles', (req, res) => {
  res.json(db.prepare('SELECT * FROM salle ORDER BY nom').all());
});

router.post('/salles', (req, res) => {
  const { nom, code } = req.body;
  if (!nom?.trim() || !code?.trim()) return res.status(400).json({ error: 'Nom et code requis' });
  if (code.trim().length !== 2) return res.status(400).json({ error: 'Le code doit faire exactement 2 caractères' });
  try {
    const row = db.prepare('INSERT INTO salle (nom, code) VALUES (?,?) RETURNING *').get(nom.trim(), code.trim().toUpperCase());
    res.status(201).json(row);
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Ce code de salle existe déjà' });
    throw e;
  }
});

router.put('/salles/:id', (req, res) => {
  const { nom, code } = req.body;
  if (!nom?.trim() || !code?.trim()) return res.status(400).json({ error: 'Nom et code requis' });
  if (code.trim().length !== 2) return res.status(400).json({ error: 'Le code doit faire exactement 2 caractères' });
  try {
    const r = db.prepare('UPDATE salle SET nom=?, code=? WHERE id=? RETURNING *').get(nom.trim(), code.trim().toUpperCase(), req.params.id);
    if (!r) return res.status(404).json({ error: 'Non trouvé' });
    res.json(r);
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Ce code de salle existe déjà' });
    throw e;
  }
});

router.delete('/salles/:id', (req, res) => {
  const used = db.prepare('SELECT COUNT(*) as n FROM emplacement WHERE salle_id=?').get(req.params.id);
  if (used.n > 0) return res.status(409).json({ error: 'Salle utilisée par des emplacements' });
  const r = db.prepare('DELETE FROM salle WHERE id=?').run(req.params.id);
  if (!r.changes) return res.status(404).json({ error: 'Non trouvé' });
  res.json({ ok: true });
});

router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT e.*, s.nom as salle_nom, s.code as salle_code
    FROM emplacement e JOIN salle s ON s.id = e.salle_id
    ORDER BY s.code, e.rangee, e.etage, e.numero
  `).all();
  res.json(rows);
});

router.get('/cascade', (req, res) => {
  const { salle_id, rangee, etage } = req.query;
  if (!salle_id) {
    return res.json(db.prepare('SELECT * FROM salle ORDER BY nom').all());
  }
  if (!rangee) {
    const rows = db.prepare('SELECT DISTINCT rangee FROM emplacement WHERE salle_id=? ORDER BY rangee').all(salle_id);
    return res.json(rows.map(r => r.rangee));
  }
  if (!etage) {
    const rows = db.prepare("SELECT DISTINCT etage FROM emplacement WHERE salle_id=? AND rangee=? ORDER BY CASE etage WHEN 'S' THEN 0 WHEN 'H' THEN 1 WHEN 'HH' THEN 2 WHEN 'HHH' THEN 3 WHEN 'HHHH' THEN 4 WHEN 'HHHHH' THEN 5 END").all(salle_id, rangee);
    return res.json(rows.map(r => r.etage));
  }
  const rows = db.prepare('SELECT * FROM emplacement WHERE salle_id=? AND rangee=? AND etage=? ORDER BY numero').all(salle_id, rangee, etage);
  res.json(rows);
});

router.post('/', (req, res) => {
  const { salle_id, rangee, etage, numero } = req.body;
  if (!salle_id || !rangee || !etage || !numero) return res.status(400).json({ error: 'Tous les champs sont requis' });
  const etages = ['S','H','HH','HHH','HHHH','HHHHH'];
  if (!etages.includes(etage)) return res.status(400).json({ error: 'Étage invalide' });
  try {
    const row = db.prepare('INSERT INTO emplacement (salle_id, rangee, etage, numero) VALUES (?,?,?,?) RETURNING *').get(salle_id, rangee.toUpperCase(), etage, numero);
    res.status(201).json(row);
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Cet emplacement existe déjà' });
    throw e;
  }
});

router.delete('/:id', (req, res) => {
  const used = db.prepare('SELECT COUNT(*) as n FROM contenant WHERE emplacement_id=?').get(req.params.id);
  if (used.n > 0) return res.status(409).json({ error: 'Emplacement occupé par un fût' });
  const r = db.prepare('DELETE FROM emplacement WHERE id=?').run(req.params.id);
  if (!r.changes) return res.status(404).json({ error: 'Non trouvé' });
  res.json({ ok: true });
});

module.exports = router;
