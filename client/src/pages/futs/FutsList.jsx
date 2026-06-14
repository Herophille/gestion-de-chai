import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { contenants } from '../../api';

const ETAT = { 1: 'Plein', 2: 'Vide', 3: 'En attente', 4: 'Archivé' };

export default function FutsList() {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [etatF, setEtatF]     = useState('');

  useEffect(() => {
    contenants.list().then(d => { setRows(d); setLoading(false); });
  }, []);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !q || r.numero.toLowerCase().includes(q)
      || (r.origine ?? '').toLowerCase().includes(q)
      || (r.impregnation ?? '').toLowerCase().includes(q);
    const matchEtat = !etatF || String(r.etat) === etatF;
    return matchSearch && matchEtat;
  });

  return (
    <div className="page">
      <div className="page-header">
        <h1>Fûts</h1>
        <Link to="/futs/nouveau" className="btn btn-primary">+ Nouveau fût</Link>
      </div>

      <div className="search-bar">
        <input
          placeholder="Rechercher par n°, origine, imprégnation…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={etatF} onChange={e => setEtatF(e.target.value)} style={{ maxWidth: 160 }}>
          <option value="">Tous les états</option>
          {Object.entries(ETAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <span className="text-muted">{filtered.length} fût{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        {loading ? (
          <div className="spinner">Chargement…</div>
        ) : filtered.length === 0 ? (
          <div className="empty"><p>Aucun fût trouvé.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Contenance</th>
                  <th>Vol. actuel</th>
                  <th>°TAV</th>
                  <th>LAP</th>
                  <th>Origine</th>
                  <th>Imprégnation</th>
                  <th>Emplacement</th>
                  <th>État</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="clickable" onClick={() => window.location.href = `/futs/${c.id}`}>
                    <td><strong>{c.numero}</strong></td>
                    <td>{c.contenance} L</td>
                    <td>{c.volume_actuel > 0 ? `${c.volume_actuel} L` : <span className="text-muted">—</span>}</td>
                    <td>{c.degre_actuel != null ? `${c.degre_actuel.toFixed(1)} %` : <span className="text-muted">—</span>}</td>
                    <td>{c.lap_actuel > 0 ? `${c.lap_actuel.toFixed(2)} L` : <span className="text-muted">—</span>}</td>
                    <td>{c.origine ?? <span className="text-muted">—</span>}</td>
                    <td>{c.impregnation ?? <span className="text-muted">—</span>}</td>
                    <td>
                      {c.salle
                        ? <span className="chip">{c.salle} / {c.rangee} / {c.etage} / {c.num_emplacement}</span>
                        : <span className="text-muted">—</span>}
                    </td>
                    <td><span className={`badge badge-${c.etat}`}>{ETAT[c.etat]}</span></td>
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
