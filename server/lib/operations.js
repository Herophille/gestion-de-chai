const db = require('../db/database');

function weightedDegre(vol1, deg1, vol2, deg2) {
  const total = vol1 + vol2;
  if (total === 0) return null;
  return ((vol1 * (deg1 || 0)) + (vol2 * (deg2 || 0))) / total;
}

function mergeContenu(contenant_id, produit_id, volume_delta) {
  const existing = db.prepare(
    'SELECT id, volume FROM contenu WHERE contenant_id = ? AND produit_id = ?'
  ).get(contenant_id, produit_id);

  if (existing) {
    const new_vol = Math.round((existing.volume + volume_delta) * 1000) / 1000;
    if (new_vol <= 0.001) {
      db.prepare('DELETE FROM contenu WHERE id = ?').run(existing.id);
    } else {
      db.prepare('UPDATE contenu SET volume = ? WHERE id = ?').run(new_vol, existing.id);
    }
  } else if (volume_delta > 0.001) {
    db.prepare(
      'INSERT INTO contenu (contenant_id, produit_id, volume) VALUES (?,?,?)'
    ).run(contenant_id, produit_id, volume_delta);
  }
}

function refreshContenant(contenant_id, degre_actuel) {
  const row = db.prepare(
    'SELECT COALESCE(SUM(volume),0) AS vol FROM contenu WHERE contenant_id = ?'
  ).get(contenant_id);
  const volume_actuel = Math.round(row.vol * 1000) / 1000;
  const lap = Math.round((volume_actuel * (degre_actuel || 0) / 100) * 1000) / 1000;

  const dominant = db.prepare(
    'SELECT id FROM contenu WHERE contenant_id = ? ORDER BY volume DESC LIMIT 1'
  ).get(contenant_id);

  db.prepare(`
    UPDATE contenant
    SET volume_actuel = ?, degre_actuel = ?, lap_actuel = ?, contenu_dominant_id = ?
    WHERE id = ?
  `).run(volume_actuel, degre_actuel, lap, dominant?.id ?? null, contenant_id);
}

// ── ENTONNAGE ────────────────────────────────────────────────────────────────
// Remplit un fût depuis un produit (lot en vrac)
function entonnage({ produit_id, contenant_id, volume, degre, operateur, note, date_op }) {
  return db.transaction(() => {
    const produit   = db.prepare('SELECT * FROM produit WHERE id = ?').get(produit_id);
    const contenant = db.prepare('SELECT * FROM contenant WHERE id = ?').get(contenant_id);
    if (!produit)   throw Object.assign(new Error('Produit introuvable'), { status: 404 });
    if (!contenant) throw Object.assign(new Error('Fût introuvable'), { status: 404 });
    if (produit.volume_restant < volume - 0.001)
      throw Object.assign(new Error(`Volume insuffisant (restant : ${produit.volume_restant} L)`), { status: 400 });

    const op = db.prepare(
      'INSERT INTO operation (type, date_op, operateur, note) VALUES (?,?,?,?)'
    ).run('entonnage', date_op ?? new Date().toISOString(), operateur, note);

    db.prepare(`
      INSERT INTO ligne_operation (operation_id, contenant_id, produit_id, volume, degre, sens)
      VALUES (?,?,?,?,?,'entree')
    `).run(op.lastInsertRowid, contenant_id, produit_id, volume, degre);

    db.prepare('UPDATE produit SET volume_restant = volume_restant - ? WHERE id = ?')
      .run(volume, produit_id);

    mergeContenu(contenant_id, produit_id, volume);

    const new_degre = weightedDegre(contenant.volume_actuel, contenant.degre_actuel, volume, degre);
    refreshContenant(contenant_id, new_degre);

    return op.lastInsertRowid;
  })();
}

// ── TRANSFERT ────────────────────────────────────────────────────────────────
// Déplace du liquide entre deux fûts
function transfert({ source_id, destination_id, volume, degre, operateur, note, date_op }) {
  return db.transaction(() => {
    const source = db.prepare('SELECT * FROM contenant WHERE id = ?').get(source_id);
    const dest   = db.prepare('SELECT * FROM contenant WHERE id = ?').get(destination_id);
    if (!source) throw Object.assign(new Error('Fût source introuvable'), { status: 404 });
    if (!dest)   throw Object.assign(new Error('Fût destination introuvable'), { status: 404 });
    if (source.volume_actuel < volume - 0.001)
      throw Object.assign(new Error(`Volume insuffisant dans le fût source (${source.volume_actuel} L)`), { status: 400 });

    const op = db.prepare(
      'INSERT INTO operation (type, date_op, operateur, note) VALUES (?,?,?,?)'
    ).run('transfert', date_op ?? new Date().toISOString(), operateur, note);

    db.prepare(`
      INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens)
      VALUES (?,?,?,?,'sortie')
    `).run(op.lastInsertRowid, source_id, volume, degre);

    db.prepare(`
      INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens)
      VALUES (?,?,?,?,'entree')
    `).run(op.lastInsertRowid, destination_id, volume, degre);

    // Transférer le contenu proportionnellement
    const ratio = source.volume_actuel > 0 ? volume / source.volume_actuel : 0;
    const contenus_source = db.prepare('SELECT * FROM contenu WHERE contenant_id = ?').all(source_id);
    for (const c of contenus_source) {
      const moved = Math.round(c.volume * ratio * 1000) / 1000;
      mergeContenu(source_id, c.produit_id, -moved);
      mergeContenu(destination_id, c.produit_id, moved);
    }

    const new_degre_src = source.volume_actuel - volume > 0.001 ? source.degre_actuel : null;
    refreshContenant(source_id, new_degre_src);

    const new_degre_dest = weightedDegre(dest.volume_actuel, dest.degre_actuel, volume, degre ?? source.degre_actuel);
    refreshContenant(destination_id, new_degre_dest);

    return op.lastInsertRowid;
  })();
}

// ── DÉPLACEMENT ──────────────────────────────────────────────────────────────
// Déplace un fût vers un nouvel emplacement
function deplacement({ contenant_id, emplacement_avant_id, emplacement_apres_id, operateur, note, date_op }) {
  return db.transaction(() => {
    if (!db.prepare('SELECT id FROM contenant WHERE id = ?').get(contenant_id))
      throw Object.assign(new Error('Fût introuvable'), { status: 404 });

    const op = db.prepare(
      'INSERT INTO operation (type, date_op, operateur, note) VALUES (?,?,?,?)'
    ).run('deplacement', date_op ?? new Date().toISOString(), operateur, note);

    db.prepare(`
      INSERT INTO ligne_operation
        (operation_id, contenant_id, sens, emplacement_avant_id, emplacement_apres_id)
      VALUES (?,?,NULL,?,?)
    `).run(op.lastInsertRowid, contenant_id, emplacement_avant_id, emplacement_apres_id);

    db.prepare('UPDATE contenant SET emplacement_id = ? WHERE id = ?')
      .run(emplacement_apres_id, contenant_id);

    return op.lastInsertRowid;
  })();
}

// ── ASSEMBLAGE ───────────────────────────────────────────────────────────────
// Vide (partiellement) plusieurs fûts pour constituer une cuvée
function assemblage({ nom, num_isagri, date_assemblage, sources, operateur, note }) {
  return db.transaction(() => {
    let vol_total = 0;
    let lap_total = 0;

    for (const s of sources) {
      const c = db.prepare('SELECT * FROM contenant WHERE id = ?').get(s.contenant_id);
      if (!c) throw Object.assign(new Error(`Fût ${s.contenant_id} introuvable`), { status: 404 });
      if (c.volume_actuel < s.volume - 0.001)
        throw Object.assign(new Error(`Volume insuffisant dans le fût ${c.numero}`), { status: 400 });
      vol_total += s.volume;
      lap_total += s.volume * (s.degre || c.degre_actuel || 0) / 100;
    }

    const degre_cuvee = vol_total > 0 ? Math.round((lap_total / vol_total) * 100 * 10) / 10 : null;
    const cuvee = db.prepare(`
      INSERT INTO cuvee (nom, num_isagri, date_assemblage, volume_total, degre, lap)
      VALUES (?,?,?,?,?,?)
    `).run(nom, num_isagri, date_assemblage, vol_total, degre_cuvee, Math.round(lap_total * 1000) / 1000);

    const op = db.prepare(
      'INSERT INTO operation (type, date_op, operateur, cuvee_id, note) VALUES (?,?,?,?,?)'
    ).run('assemblage', date_assemblage ?? new Date().toISOString(), operateur, cuvee.lastInsertRowid, note);

    for (const s of sources) {
      const c = db.prepare('SELECT * FROM contenant WHERE id = ?').get(s.contenant_id);

      db.prepare(`
        INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens)
        VALUES (?,?,?,?,'sortie')
      `).run(op.lastInsertRowid, s.contenant_id, s.volume, s.degre ?? c.degre_actuel);

      // Retire proportionnellement du contenu
      const ratio = c.volume_actuel > 0 ? s.volume / c.volume_actuel : 0;
      const contenus = db.prepare('SELECT * FROM contenu WHERE contenant_id = ?').all(s.contenant_id);
      for (const ct of contenus) {
        mergeContenu(s.contenant_id, ct.produit_id, -Math.round(ct.volume * ratio * 1000) / 1000);
      }

      const new_vol = c.volume_actuel - s.volume;
      const new_degre = new_vol > 0.001 ? c.degre_actuel : null;
      refreshContenant(s.contenant_id, new_degre);

      if (new_vol <= 0.001) {
        db.prepare("UPDATE contenant SET etat = 2 WHERE id = ?").run(s.contenant_id);
      }
    }

    return { operation_id: op.lastInsertRowid, cuvee_id: cuvee.lastInsertRowid };
  })();
}

// ── INVENTAIRE ───────────────────────────────────────────────────────────────
// Correction de stock après mesure physique
function inventaire({ items, operateur, note, date_op }) {
  return db.transaction(() => {
    const op = db.prepare(
      'INSERT INTO operation (type, date_op, operateur, note) VALUES (?,?,?,?)'
    ).run('inventaire', date_op ?? new Date().toISOString(), operateur, note);

    for (const item of items) {
      const c = db.prepare('SELECT * FROM contenant WHERE id = ?').get(item.contenant_id);
      if (!c) throw Object.assign(new Error(`Fût ${item.contenant_id} introuvable`), { status: 404 });

      db.prepare(`
        INSERT INTO ligne_operation (operation_id, contenant_id, volume, degre, sens)
        VALUES (?,?,?,?,NULL)
      `).run(op.lastInsertRowid, item.contenant_id, item.volume, item.degre);

      // Ajuste le contenu dominant proportionnellement si le volume change
      const delta = item.volume - c.volume_actuel;
      if (Math.abs(delta) > 0.001 && c.contenu_dominant_id) {
        const dom = db.prepare('SELECT * FROM contenu WHERE id = ?').get(c.contenu_dominant_id);
        if (dom) mergeContenu(item.contenant_id, dom.produit_id, delta);
      }

      refreshContenant(item.contenant_id, item.degre ?? c.degre_actuel);
    }

    return op.lastInsertRowid;
  })();
}

module.exports = { entonnage, transfert, deplacement, assemblage, inventaire };
