import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cuvees } from '../../api';

export default function CuveesList() {
  const [rows, setRows]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { cuvees.list().then(d => { setRows(d); setLoading(false); }); }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Cuvées</h1>
        <Link to="/operations/assemblage" className="btn btn-primary">+ Nouvel assemblage</Link>
      </div>

      <div className="card">
        {loading ? (
          <div className="spinner">Chargement…</div>
        ) : rows.length === 0 ? (
          <div className="empty"><p>Aucune cuvée enregistrée.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Nom</th><th>N° ISAGRI</th><th>Date</th><th>Volume total</th><th>°TAV</th><th>LAP</th></tr>
              </thead>
              <tbody>
                {rows.map(c => (
                  <tr key={c.id} className="clickable" onClick={() => window.location.href = `/cuvees/${c.id}`}>
                    <td><strong>{c.nom}</strong></td>
                    <td>{c.num_isagri ?? '—'}</td>
                    <td>{c.date_assemblage ? new Date(c.date_assemblage).toLocaleDateString('fr-FR') : '—'}</td>
                    <td>{c.volume_total != null ? `${c.volume_total} L` : '—'}</td>
                    <td>{c.degre != null ? `${c.degre} %` : '—'}</td>
                    <td>{c.lap != null ? `${c.lap.toFixed(3)} L` : '—'}</td>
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
