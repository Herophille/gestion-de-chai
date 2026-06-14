const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Liste tous les fûts (avec emplacement et état)
router.get('/', (_req, res) => {
  const rows = db.prepare(`
    SELECT c.*,
           e.salle, e.rangee, e.etage, e.numero AS num_emplacement
    FROM contenant c
    LEFT JOIN emplacement e ON e.id = c.emplacement_id
    ORDER BY c.numero
  `).all();
  res.json(rows);
});

// Fiche d'un fût
router.get('/:id', (req, res) => {
  const contenant = db.prepare(`
    SELECT c.*,
           e.salle, e.rangee, e.etage, e.numero AS num_emplacement
    FROM contenant c
    LEFT JOIN emplacement e ON e.id = c.emplacement_id
    WHERE c.id = ?
  `).get(req.params.id);

  if (!contenant) return res.status(404).json({ error: 'Fût introuvable' });

  const contenus = db.prepare(`
    SELECT co.*, p.nature, p.categorie, p.origine, p.distillerie,
           p.date_distillation, p.num_lot
    FROM contenu co
    JOIN produit p ON p.id = co.produit_id
    WHERE co.contenant_id = ?
  `).all(req.params.id);

  const historique = db.prepare(`
    SELECT lo.*, o.type, o.date_op, o.operateur, o.note
    FROM ligne_operation lo
    JOIN operation o ON o.id = lo.operation_id
    WHERE lo.contenant_id = ?
    ORDER BY o.date_op DESC
  `).all(req.params.id);

  res.json({ ...contenant, contenus, historique });
});

// Créer un fût
router.post('/', (req, res) => {
  const {
    numero, origine, impregnation, detail_impregnation,
    contenance, emplacement_id, date_reception,
    num_import, etat, prix, fournisseur
  } = req.body;

  const result = db.prepare(`
    INSERT INTO contenant
      (numero, origine, impregnation, detail_impregnation, contenance,
       emplacement_id, date_reception, num_import, etat, prix, fournisseur)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `).run(numero, origine, impregnation, detail_impregnation, contenance,
         emplacement_id, date_reception, num_import, etat ?? 1, prix, fournisseur);

  res.status(201).json({ id: result.lastInsertRowid });
});

// Modifier un fût
router.patch('/:id', (req, res) => {
  const allowed = [
    'numero','origine','impregnation','detail_impregnation','contenance',
    'emplacement_id','date_reception','num_import','etat','prix','fournisseur'
  ];
  const fields = Object.keys(req.body).filter(k => allowed.includes(k));
  if (!fields.length) return res.status(400).json({ error: 'Aucun champ valide' });

  const set = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => req.body[f]);
  db.prepare(`UPDATE contenant SET ${set} WHERE id = ?`).run(...values, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
