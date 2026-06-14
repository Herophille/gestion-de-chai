import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { contenants, produits, operations } from '../api';

const ETAT = { 1: 'Pleins', 2: 'Vides', 3: 'En attente', 4: 'Archivés' };
const OP_LABEL = {
  entonnage: 'Entonnage', transfert: 'Transfert', deplacement: 'Déplacement',
  assemblage: 'Assemblage', inventaire: 'Inventaire',
};

export default function Dashboard() {
  const [futs, setFuts]   = useState([]);
  const [lots, setLots]   = useState([]);
  const [ops,  setOps]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([contenants.list(), produits.list(), operations.list()])
      .then(([f, l, o]) => { setFuts(f); setLots(l); setOps(o); setLoading(false); });
  }, []);

  if (loading) return <div className="spinner">Chargement…</div>;

  const total_vol = futs.reduce((s, f) => s + (f.volume_actuel || 0), 0);
  const total_lap = futs.reduce((s, f) => s + (f.lap_actuel || 0), 0);
  const by_etat   = { 1: 0, 2: 0, 3: 0, 4: 0 };
  futs.forEach(f => { by_etat[f.etat] = (by_etat[f.etat] || 0) + 1; });
  const recent_ops = ops.slice(0, 8);

  return (
    <div className="page">
      <div className="page-header"><h1>Tableau de bord</h1></div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card accent">
          <div className="label">Total fûts</div>
          <div className="value">{futs.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Volume en stock</div>
          <div className="value">{total_vol.toFixed(0)} L</div>
          <div className="sub">{total_lap.toFixed(1)} LAP</div>
        </div>
        <div className="stat-card">
          <div className="label">Lots de produit</div>
          <div className="value">{lots.length}</div>
          <div className="sub">{lots.reduce((s,l) => s + l.volume_restant, 0).toFixed(0)} L disponibles</div>
        </div>
        <div className="stat-card">
          <div className="label">Opérations</div>
          <div className="value">{ops.length}</div>
        </div>
      </div>

      {/* États fûts */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[1,2,3,4].map(e => (
          <div key={e} className="stat-card">
            <div className="label"><span className={`badge badge-${e}`}>{ETAT[e]}</span></div>
            <div className="value">{by_etat[e] ?? 0}</div>
          </div>
        ))}
      </div>

      {/* Accès rapides */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><h2>Accès rapides</h2></div>
        <div className="card-body">
          <div className="flex-gap" style={{ flexWrap: 'wrap', gap: 10 }}>
            <Link to="/futs/nouveau"             className="btn btn-secondary">🛢 Nouveau fût</Link>
            <Link to="/produits/nouveau"          className="btn btn-secondary">📦 Nouveau lot</Link>
            <Link to="/operations/entonnage"      className="btn btn-secondary">⬇️ Entonnage</Link>
            <Link to="/operations/transfert"      className="btn btn-secondary">↔️ Transfert</Link>
            <Link to="/operations/deplacement"    className="btn btn-secondary">🚚 Déplacement</Link>
            <Link to="/operations/assemblage"     className="btn btn-secondary">🔀 Assemblage</Link>
            <Link to="/operations/inventaire"     className="btn btn-secondary">📋 Inventaire</Link>
          </div>
        </div>
      </div>

      {/* Dernières opérations */}
      <div className="card">
        <div className="card-header">
          <h2>Dernières opérations</h2>
          <Link to="/operations" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}>Voir tout →</Link>
        </div>
        {recent_ops.length === 0 ? (
          <div className="empty"><p>Aucune opération enregistrée.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Type</th><th>Fûts</th><th>Opérateur</th></tr>
              </thead>
              <tbody>
                {recent_ops.map(o => (
                  <tr key={o.id}>
                    <td>{new Date(o.date_op).toLocaleDateString('fr-FR')}</td>
                    <td><span className={`badge badge-${o.type}`}>{OP_LABEL[o.type]}</span></td>
                    <td>{o.nb_lignes}</td>
                    <td>{o.operateur ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
