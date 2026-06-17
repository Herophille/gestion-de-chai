const express = require('express');
const db = require('../db/database');
const { valeurStock } = require('../lib/operations');
const router = express.Router();

function formatEmp(e) {
  if (!e) return null;
  return `${e.salle_code}·${e.rangee}·${e.etage}·${e.numero}`;
}

router.get('/', (req, res) => {
  const {
    search, etat, salle_id, rangee, etage, origine, impregnation, fournisseur,
    nature, categorie, origine_produit, distillerie,
    contenance_min, contenance_max, volume_min, volume_max, remplissage_min, remplissage_max,
    degre_min, degre_max, lap_min, lap_max, prix_min, prix_max,
    degre_produit_min, degre_produit_max, prix_lap_min, prix_lap_max,
    date_reception_debut, date_reception_fin, date_distillation_debut, date_distillation_fin,
    num_lot, num_isagri, num_import, portee,
    sort = 'numero', dir = 'asc', page = 1, per_page = 50
  } = req.query;

  let where = [];
  let params = [];

  const joinDominant = portee !== 'toutes';

  if (search) { where.push('(c.numero LIKE ? OR p.num_lot LIKE ? OR p.num_isagri LIKE ?)'); const s = `%${search}%`; params.push(s,s,s); }
  if (etat)   { where.push('c.etat = ?'); params.push(etat); }
  if (origine) { where.push('c.origine = ?'); params.push(origine); }
  if (impregnation) { where.push('c.impregnation = ?'); params.push(impregnation); }
  if (fournisseur) { where.push('c.fournisseur = ?'); params.push(fournisseur); }
  if (salle_id) { where.push('e.salle_id = ?'); params.push(salle_id); }
  if (rangee) { where.push('e.rangee = ?'); params.push(rangee); }
  if (etage)  { where.push('e.etage = ?'); params.push(etage); }
  if (contenance_min) { where.push('c.contenance >= ?'); params.push(contenance_min); }
  if (contenance_max) { where.push('c.contenance <= ?'); params.push(contenance_max); }
  if (volume_min) { where.push('c.volume_actuel >= ?'); params.push(volume_min); }
  if (volume_max) { where.push('c.volume_actuel <= ?'); params.push(volume_max); }
  if (degre_min) { where.push('c.degre_actuel >= ?'); params.push(degre_min); }
  if (degre_max) { where.push('c.degre_actuel <= ?'); params.push(degre_max); }
  if (lap_min) { where.push('c.lap_actuel >= ?'); params.push(lap_min); }
  if (lap_max) { where.push('c.lap_actuel <= ?'); params.push(lap_max); }
  if (prix_min) { where.push('c.prix >= ?'); params.push(prix_min); }
  if (prix_max) { where.push('c.prix <= ?'); params.push(prix_max); }
  if (date_reception_debut) { where.push('c.date_reception >= ?'); params.push(date_reception_debut); }
  if (date_reception_fin) { where.push('c.date_reception <= ?'); params.push(date_reception_fin); }
  if (num_import) { where.push('c.num_import LIKE ?'); params.push(`%${num_import}%`); }

  if (nature || categorie || origine_produit || distillerie || degre_produit_min || degre_produit_max || prix_lap_min || prix_lap_max || date_distillation_debut || date_distillation_fin || num_lot || num_isagri) {
    if (nature) { where.push('p.nature = ?'); params.push(nature); }
    if (categorie) { where.push('p.categorie = ?'); params.push(categorie); }
    if (origine_produit) { where.push('p.origine = ?'); params.push(origine_produit); }
    if (distillerie) { where.push('p.distillerie = ?'); params.push(distillerie); }
    if (degre_produit_min) { where.push('p.degre >= ?'); params.push(degre_produit_min); }
    if (degre_produit_max) { where.push('p.degre <= ?'); params.push(degre_produit_max); }
    if (prix_lap_min) { where.push('p.prix_lap >= ?'); params.push(prix_lap_min); }
    if (prix_lap_max) { where.push('p.prix_lap <= ?'); params.push(prix_lap_max); }
    if (date_distillation_debut) { where.push('p.date_distillation >= ?'); params.push(date_distillation_debut); }
    if (date_distillation_fin) { where.push('p.date_distillation <= ?'); params.push(date_distillation_fin); }
    if (num_lot) { where.push('p.num_lot LIKE ?'); params.push(`%${num_lot}%`); }
    if (num_isagri) { where.push('p.num_isagri LIKE ?'); params.push(`%${num_isagri}%`); }
  }

  const contenuJoin = joinDominant
    ? 'LEFT JOIN contenu cn ON cn.id = c.contenu_dominant_id LEFT JOIN produit p ON p.id = cn.produit_id'
    : 'LEFT JOIN contenu cn ON cn.contenant_id = c.id LEFT JOIN produit p ON p.id = cn.produit_id';

  const baseFrom = `FROM contenant c LEFT JOIN emplacement e ON e.id = c.emplacement_id LEFT JOIN salle s ON s.id = e.salle_id ${contenuJoin}`;
  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const groupBy = joinDominant ? '' : 'GROUP BY c.id';

  const allowed = ['numero','etat','contenance','volume_actuel','degre_actuel','lap_actuel'];
  const sortCol = allowed.includes(sort) ? `c.${sort}` : 'c.numero';
  const sortDir = dir === 'desc' ? 'DESC' : 'ASC';

  const total = db.prepare(`SELECT COUNT(DISTINCT c.id) as n ${baseFrom} ${whereClause}`).get(...params).n;
  const offset = (parseInt(page) - 1) * parseInt(per_page);

  const rows = db.prepare(`
    SELECT DISTINCT c.*, s.code as salle_code, e.rangee, e.etage, e.numero as emp_numero,
           p.nature as dom_nature, p.origine as dom_origine, p.distillerie as dom_distillerie
    ${baseFrom} ${whereClause} ${groupBy}
    ORDER BY ${sortCol} ${sortDir}
    LIMIT ? OFFSET ?
  `).all(...params, parseInt(per_page), offset);

  const aggregats = db.prepare(`
    SELECT COUNT(DISTINCT c.id) as nb_futs, SUM(c.volume_actuel) as volume_total, SUM(c.lap_actuel) as lap_total
    ${baseFrom} ${whereClause}
  `).get(...params);

  const result = rows.map(r => {
    const emp_code = r.salle_code ? `${r.salle_code}·${r.rangee}·${r.etage}·${r.emp_numero}` : null;
    const remplissage = r.contenance > 0 ? (r.volume_actuel / r.contenance) * 100 : 0;
    const valeur = valeurStock(r.id);
    return { ...r, emp_code, remplissage, valeur };
  });

  res.json({ data: result, total, page: parseInt(page), per_page: parseInt(per_page), aggregats: { ...aggregats, valeur_totale: result.reduce((s,r)=>s+r.valeur,0) } });
});

router.get('/:id', (req, res) => {
  const c = db.prepare(`
    SELECT c.*, s.code as salle_code, e.rangee, e.etage, e.numero as emp_numero, s.nom as salle_nom
    FROM contenant c
    LEFT JOIN emplacement e ON e.id = c.emplacement_id
    LEFT JOIN salle s ON s.id = e.salle_id
    WHERE c.id = ?
  `).get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Non trouvé' });

  const contenus = db.prepare(`
    SELECT cn.*, p.nature, p.origine, p.distillerie, p.degre as degre_produit, p.prix_lap,
           cn.id = c.contenu_dominant_id as dominant
    FROM contenu cn
    JOIN produit p ON p.id = cn.produit_id
    JOIN contenant c ON c.id = cn.contenant_id
    WHERE cn.contenant_id = ?
    ORDER BY cn.id = c.contenu_dominant_id DESC, cn.volume DESC
  `).all(req.params.id);

  const emp_code = c.salle_code ? `${c.salle_code}·${c.rangee}·${c.etage}·${c.emp_numero}` : null;
  const remplissage = c.contenance > 0 ? (c.volume_actuel / c.contenance) * 100 : 0;
  const valeur = valeurStock(c.id);

  res.json({ ...c, emp_code, remplissage, valeur, contenus });
});

router.post('/', (req, res) => {
  const { numero, origine, impregnation, detail_impregnation, contenance, emplacement_id, date_reception, num_import, etat, prix, fournisseur } = req.body;
  if (!numero?.trim() || !contenance) return res.status(400).json({ error: 'Numéro et contenance requis' });
  try {
    const row = db.prepare(`
      INSERT INTO contenant (numero, origine, impregnation, detail_impregnation, contenance, emplacement_id, date_reception, num_import, etat, prix, fournisseur)
      VALUES (?,?,?,?,?,?,?,?,?,?,?) RETURNING *
    `).get(numero.trim(), origine||null, impregnation||null, detail_impregnation||null, contenance, emplacement_id||null, date_reception||null, num_import||null, etat||1, prix||null, fournisseur||null);
    res.status(201).json(row);
  } catch(e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Ce numéro de fût existe déjà' });
    throw e;
  }
});

router.put('/:id', (req, res) => {
  const { numero, origine, impregnation, detail_impregnation, contenance, emplacement_id, date_reception, num_import, etat, prix, fournisseur } = req.body;
  const existing = db.prepare('SELECT * FROM contenant WHERE id=?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Non trouvé' });
  try {
    const row = db.prepare(`
      UPDATE contenant SET numero=?, origine=?, impregnation=?, detail_impregnation=?, contenance=?, emplacement_id=?, date_reception=?, num_import=?, etat=?, prix=?, fournisseur=? WHERE id=? RETURNING *
    `).get(numero||existing.numero, origine||null, impregnation||null, detail_impregnation||null, contenance||existing.contenance, emplacement_id||null, date_reception||null, num_import||null, etat||existing.etat, prix||null, fournisseur||null, req.params.id);
    res.json(row);
  } catch(e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Ce numéro de fût existe déjà' });
    throw e;
  }
});

router.get('/:id/historique', (req, res) => {
  const { type, page = 1, per_page = 20 } = req.query;
  let where = 'lo.contenant_id = ?';
  const params = [req.params.id];
  if (type === 'deplacement') {
    where += " AND o.type = 'deplacement'";
  } else if (type === 'operations') {
    where += " AND o.type != 'deplacement'";
  }
  const total = db.prepare(`SELECT COUNT(*) as n FROM ligne_operation lo JOIN operation o ON o.id=lo.operation_id WHERE ${where}`).get(...params).n;
  const rows = db.prepare(`
    SELECT lo.*, o.type, o.date_op, o.operateur, o.note, o.cuvee_id,
           ea.salle_id as emp_av_salle_id, eap.rangee as emp_av_rangee, eap.etage as emp_av_etage, eap.numero as emp_av_numero, sa.code as emp_av_code,
           eb.salle_id as emp_ap_salle_id, ebp.rangee as emp_ap_rangee, ebp.etage as emp_ap_etage, ebp.numero as emp_ap_numero, sb.code as emp_ap_code,
           p.nature as prod_nature, p.origine as prod_origine, p.distillerie as prod_distillerie
    FROM ligne_operation lo
    JOIN operation o ON o.id = lo.operation_id
    LEFT JOIN emplacement eap ON eap.id = lo.emplacement_avant_id
    LEFT JOIN salle sa ON sa.id = eap.salle_id
    LEFT JOIN emplacement ebp ON ebp.id = lo.emplacement_apres_id
    LEFT JOIN salle sb ON sb.id = ebp.salle_id
    LEFT JOIN emplacement ea ON ea.id = lo.emplacement_avant_id
    LEFT JOIN emplacement eb ON eb.id = lo.emplacement_apres_id
    LEFT JOIN produit p ON p.id = lo.produit_id
    WHERE ${where}
    ORDER BY o.date_op DESC, lo.id DESC
    LIMIT ? OFFSET ?
  `).all(...params, parseInt(per_page), (parseInt(page)-1)*parseInt(per_page));

  const formatted = rows.map(r => ({
    ...r,
    emp_avant_code: r.emp_av_code ? `${r.emp_av_code}·${r.emp_av_rangee}·${r.emp_av_etage}·${r.emp_av_numero}` : null,
    emp_apres_code: r.emp_ap_code ? `${r.emp_ap_code}·${r.emp_ap_rangee}·${r.emp_ap_etage}·${r.emp_ap_numero}` : null,
  }));
  res.json({ data: formatted, total, page: parseInt(page), per_page: parseInt(per_page) });
});

module.exports = router;
