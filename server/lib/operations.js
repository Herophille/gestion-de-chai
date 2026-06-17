const db = require('../db/database');

function recalculerFut(contenant_id) {
  const contenus = db.prepare('SELECT c.volume, p.degre FROM contenu c JOIN produit p ON p.id = c.produit_id WHERE c.contenant_id = ?').all(contenant_id);
  const volume_actuel = contenus.reduce((s, r) => s + r.volume, 0);
  const lap_actuel = contenus.reduce((s, r) => s + r.volume * r.degre / 100, 0);
  const degre_actuel = volume_actuel > 0 ? (lap_actuel / volume_actuel) * 100 : null;
  db.prepare('UPDATE contenant SET volume_actuel=?, degre_actuel=?, lap_actuel=? WHERE id=?')
    .run(volume_actuel, degre_actuel, lap_actuel, contenant_id);
}

function valeurStock(contenant_id) {
  const rows = db.prepare(`
    SELECT c.volume, p.degre, p.prix_lap
    FROM contenu c JOIN produit p ON p.id = c.produit_id
    WHERE c.contenant_id = ?
  `).all(contenant_id);
  return rows.reduce((s, r) => {
    if (r.prix_lap == null) return s;
    return s + (r.volume * r.degre / 100) * r.prix_lap;
  }, 0);
}

const entonnage = db.transaction((data) => {
  const { produit_id, operateur, note, repartitions } = data;
  const produit = db.prepare('SELECT * FROM produit WHERE id = ?').get(produit_id);
  if (!produit) throw new Error('Produit introuvable');

  const totalVolume = repartitions.reduce((s, r) => s + r.volume, 0);
  if (totalVolume > produit.volume_restant + 1e-9)
    throw new Error(`Volume total (${totalVolume} L) dépasse le volume restant (${produit.volume_restant} L)`);

  const op = db.prepare('INSERT INTO operation (type, operateur, note) VALUES (?,?,?)').run('entonnage', operateur || null, note || null);

  for (const { contenant_id, volume } of repartitions) {
    const fut = db.prepare('SELECT * FROM contenant WHERE id = ?').get(contenant_id);
    if (!fut) throw new Error(`Fût ${contenant_id} introuvable`);
    const dispo = fut.contenance - fut.volume_actuel;
    if (volume > dispo + 1e-9)
      throw new Error(`Volume (${volume} L) dépasse la capacité disponible du fût ${fut.numero} (${dispo.toFixed(2)} L)`);

    const existing = db.prepare('SELECT * FROM contenu WHERE contenant_id=? AND produit_id=?').get(contenant_id, produit_id);
    if (existing) {
      db.prepare('UPDATE contenu SET volume=volume+? WHERE id=?').run(volume, existing.id);
    } else {
      db.prepare('INSERT INTO contenu (contenant_id, produit_id, volume) VALUES (?,?,?)').run(contenant_id, produit_id, volume);
    }

    const contenus = db.prepare('SELECT * FROM contenu WHERE contenant_id=?').all(contenant_id);
    if (!fut.contenu_dominant_id || contenus.length === 1) {
      const dom = db.prepare('SELECT id FROM contenu WHERE contenant_id=? ORDER BY volume DESC LIMIT 1').get(contenant_id);
      db.prepare('UPDATE contenant SET contenu_dominant_id=? WHERE id=?').run(dom.id, contenant_id);
    }

    recalculerFut(contenant_id);
    db.prepare('INSERT INTO ligne_operation (operation_id, contenant_id, produit_id, volume, degre, sens) VALUES (?,?,?,?,?,?)')
      .run(op.lastInsertRowid, contenant_id, produit_id, volume, produit.degre, 'entree');
  }

  db.prepare('UPDATE produit SET volume_restant=volume_restant-? WHERE id=?').run(totalVolume, produit_id);
  return op.lastInsertRowid;
});

const deplacement = db.transaction((data) => {
  const { contenant_ids, emplacement_id, operateur, note } = data;
  const op = db.prepare('INSERT INTO operation (type, operateur, note) VALUES (?,?,?)').run('deplacement', operateur || null, note || null);
  for (const cid of contenant_ids) {
    const fut = db.prepare('SELECT * FROM contenant WHERE id=?').get(cid);
    db.prepare('UPDATE contenant SET emplacement_id=? WHERE id=?').run(emplacement_id, cid);
    db.prepare('INSERT INTO ligne_operation (operation_id, contenant_id, emplacement_avant_id, emplacement_apres_id) VALUES (?,?,?,?)')
      .run(op.lastInsertRowid, cid, fut.emplacement_id, emplacement_id);
  }
  return op.lastInsertRowid;
});

const transfert = db.transaction((data) => {
  const { source_id, cible_id, volume, dominant_contenu_id, operateur, note } = data;
  const source = db.prepare('SELECT * FROM contenant WHERE id=?').get(source_id);
  const cible = db.prepare('SELECT * FROM contenant WHERE id=?').get(cible_id);
  if (!source || !cible) throw new Error('Fût source ou cible introuvable');
  if (volume > source.volume_actuel + 1e-9)
    throw new Error(`Volume (${volume} L) dépasse le volume actuel de la source (${source.volume_actuel} L)`);
  const dispo = cible.contenance - cible.volume_actuel;
  if (volume > dispo + 1e-9)
    throw new Error(`Volume (${volume} L) dépasse la capacité disponible de la cible (${dispo.toFixed(2)} L)`);

  const op = db.prepare('INSERT INTO operation (type, operateur, note) VALUES (?,?,?)').run('transfert', operateur || null, note || null);

  const ratio = volume / source.volume_actuel;
  const contenus_source = db.prepare('SELECT * FROM contenu WHERE contenant_id=?').all(source_id);
  for (const c of contenus_source) {
    const vol_pris = c.volume * ratio;
    db.prepare('UPDATE contenu SET volume=volume-? WHERE id=?').run(vol_pris, c.id);
    const existing = db.prepare('SELECT * FROM contenu WHERE contenant_id=? AND produit_id=?').get(cible_id, c.produit_id);
    if (existing) {
      db.prepare('UPDATE contenu SET volume=volume+? WHERE id=?').run(vol_pris, existing.id);
    } else {
      db.prepare('INSERT INTO contenu (contenant_id, produit_id, volume) VALUES (?,?,?)').run(cible_id, c.produit_id, vol_pris);
    }
  }
  db.prepare('DELETE FROM contenu WHERE contenant_id=? AND volume < 0.001').run(source_id);
  db.prepare('DELETE FROM contenu WHERE contenant_id=? AND volume < 0.001').run(cible_id);

  if (dominant_contenu_id) {
    db.prepare('UPDATE contenant SET contenu_dominant_id=? WHERE id=?').run(dominant_contenu_id, cible_id);
  } else {
    const dom = db.prepare('SELECT id FROM contenu WHERE contenant_id=? ORDER BY volume DESC LIMIT 1').get(cible_id);
    if (dom) db.prepare('UPDATE contenant SET contenu_dominant_id=? WHERE id=?').run(dom.id, cible_id);
  }
  const domSrc = db.prepare('SELECT id FROM contenu WHERE contenant_id=? ORDER BY volume DESC LIMIT 1').get(source_id);
  if (domSrc) db.prepare('UPDATE contenant SET contenu_dominant_id=? WHERE id=?').run(domSrc.id, source_id);
  else db.prepare('UPDATE contenant SET contenu_dominant_id=NULL WHERE id=?').run(source_id);

  recalculerFut(source_id);
  recalculerFut(cible_id);

  db.prepare('INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens) VALUES (?,?,?,?,?)')
    .run(op.lastInsertRowid, source_id, volume, source.degre_actuel, 'sortie');
  db.prepare('INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens) VALUES (?,?,?,?,?)')
    .run(op.lastInsertRowid, cible_id, volume, source.degre_actuel, 'entree');

  return op.lastInsertRowid;
});

const assemblage = db.transaction((data) => {
  const { nom, num_isagri, sources, operateur, note } = data;
  let volume_total = 0, lap_total = 0;
  for (const s of sources) {
    const fut = db.prepare('SELECT * FROM contenant WHERE id=?').get(s.contenant_id);
    if (!fut) throw new Error(`Fût ${s.contenant_id} introuvable`);
    if (s.volume > fut.volume_actuel + 1e-9)
      throw new Error(`Volume (${s.volume} L) dépasse le volume actuel du fût ${fut.numero}`);
    volume_total += s.volume;
    lap_total += s.volume * (fut.degre_actuel || 0) / 100;
  }
  const degre = volume_total > 0 ? (lap_total / volume_total) * 100 : 0;
  const cuvee = db.prepare('INSERT INTO cuvee (nom, num_isagri, date_assemblage, volume_total, degre, lap) VALUES (?,?,datetime("now"),?,?,?)')
    .run(nom, num_isagri || null, volume_total, degre, lap_total);
  const op = db.prepare('INSERT INTO operation (type, operateur, note, cuvee_id) VALUES (?,?,?,?)')
    .run('assemblage', operateur || null, note || null, cuvee.lastInsertRowid);

  for (const s of sources) {
    const fut = db.prepare('SELECT * FROM contenant WHERE id=?').get(s.contenant_id);
    const ratio = s.volume / fut.volume_actuel;
    const contenus = db.prepare('SELECT * FROM contenu WHERE contenant_id=?').all(s.contenant_id);
    for (const c of contenus) {
      db.prepare('UPDATE contenu SET volume=volume-? WHERE id=?').run(c.volume * ratio, c.id);
    }
    db.prepare('DELETE FROM contenu WHERE contenant_id=? AND volume < 0.001').run(s.contenant_id);
    recalculerFut(s.contenant_id);
    db.prepare('INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens) VALUES (?,?,?,?,?)')
      .run(op.lastInsertRowid, s.contenant_id, s.volume, fut.degre_actuel, 'sortie');
  }
  return { operation_id: op.lastInsertRowid, cuvee_id: cuvee.lastInsertRowid };
});

const inventaire = db.transaction((data) => {
  const { lignes, operateur, note } = data;
  const op = db.prepare('INSERT INTO operation (type, operateur, note) VALUES (?,?,?)').run('inventaire', operateur || null, note || null);
  const non_trouves = [];

  for (const ligne of lignes) {
    const fut = db.prepare('SELECT * FROM contenant WHERE numero=?').get(ligne.numero);
    if (!fut) { non_trouves.push(ligne.numero); continue; }

    const ancien_volume = fut.volume_actuel;
    const nouveau_volume = ligne.volume;
    const nouveau_degre = ligne.degre;
    const nouveau_lap = nouveau_volume * nouveau_degre / 100;

    if (ancien_volume > 0 && nouveau_volume > 0) {
      const ratio = nouveau_volume / ancien_volume;
      db.prepare('UPDATE contenu SET volume = volume * ? WHERE contenant_id=?').run(ratio, fut.id);
    } else if (nouveau_volume === 0) {
      db.prepare('DELETE FROM contenu WHERE contenant_id=?').run(fut.id);
    }

    db.prepare('UPDATE contenant SET volume_actuel=?, degre_actuel=?, lap_actuel=? WHERE id=?')
      .run(nouveau_volume, nouveau_degre, nouveau_lap, fut.id);

    const sens = nouveau_volume >= ancien_volume ? 'entree' : 'sortie';
    db.prepare('INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens) VALUES (?,?,?,?,?)')
      .run(op.lastInsertRowid, fut.id, Math.abs(nouveau_volume - ancien_volume), nouveau_degre, sens);
  }

  return { operation_id: op.lastInsertRowid, non_trouves };
});

module.exports = { entonnage, deplacement, transfert, assemblage, inventaire, recalculerFut, valeurStock };
