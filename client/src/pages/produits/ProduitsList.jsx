import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { produits } from '../../api';

export default function ProduitsList() {
  const [rows, setRows]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { produits.list().then(d => { setRows(d); setLoading(false); }); }, []);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    return !q
      || (r.nature ?? '').toLowerCase().includes(q)
      || (r.origine ?? '').toLowerCase().includes(q)
      || (r.distillerie ?? '').toLowerCase().includes(q)
      || (r.num_lot ?? '').toLowerCase().includes(q);
  });

  return (
    <div className="page">
      <div className="page-header">
        <h1>Produits</h1>
        <Link to="/produits/nouveau" className="btn btn-primary">+ Nouveau lot</Link>
      </div>

      <div className="search-bar">
        <input
          placeholder="Rechercher par nature, origine, distillerie, lot…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <span className="text-muted">{filtered.length} lot{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        {loading ? (
          <div className="spinner">Chargement…</div>
        ) : filtered.length === 0 ? (
          <div className="empty"><p>Aucun lot enregistré.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nature</th>
                  <th>Catégorie</th>
                  <th>Origine</th>
                  <th>Distillerie</th>
                  <th>Millésime</th>
                  <th>N° lot</th>
                  <th>°TAV</th>
                  <th>Vol. initial</th>
                  <th>Vol. restant</th>
                  <th>Prix LAP</th>
                  <th>Réception</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.nature ?? '—'}</strong></td>
                    <td>{p.categorie ?? '—'}</td>
                    <td>{p.origine ?? '—'}</td>
                    <td>{p.distillerie ?? '—'}</td>
                    <td>{p.date_distillation ? p.date_distillation.slice(0, 4) : '—'}</td>
                    <td><code style={{ fontSize: 12 }}>{p.num_lot ?? '—'}</code></td>
                    <td>{p.degre != null ? `${p.degre} %` : '—'}</td>
                    <td>{p.volume_litres} L</td>
                    <td>
                      <strong style={{ color: p.volume_restant < 10 ? 'var(--error)' : 'inherit' }}>
                        {p.volume_restant} L
                      </strong>
                    </td>
                    <td>{p.prix_lap != null ? `${p.prix_lap} €/LAP` : '—'}</td>
                    <td>{p.date_reception ? new Date(p.date_reception).toLocaleDateString('fr-FR') : '—'}</td>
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
