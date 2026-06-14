import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cuvees } from '../../api';

export default function CuveeDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => { cuvees.get(id).then(setData); }, [id]);

  if (!data) return <div className="spinner">Chargement…</div>;

  const c = data;
  return (
    <div className="page">
      <div className="page-header">
        <div className="flex-gap">
          <Link to="/cuvees" className="btn btn-secondary btn-sm">← Cuvées</Link>
          <h1>{c.nom}</h1>
        </div>
      </div>

      <div className="fiche-grid">
        <div className="card">
          <div className="card-header"><h2>Informations</h2></div>
          <div className="card-body">
            <dl className="dl">
              <dt>Nom</dt><dd>{c.nom}</dd>
              <dt>N° ISAGRI</dt><dd>{c.num_isagri ?? '—'}</dd>
              <dt>Date d'assemblage</dt><dd>{c.date_assemblage ? new Date(c.date_assemblage).toLocaleDateString('fr-FR') : '—'}</dd>
            </dl>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><h2>Volumes</h2></div>
          <div className="card-body">
            <dl className="dl">
              <dt>Volume total</dt><dd style={{ fontSize: 22, fontWeight: 700 }}>{c.volume_total != null ? `${c.volume_total} L` : '—'}</dd>
              <dt>°TAV</dt><dd>{c.degre != null ? `${c.degre} %` : '—'}</dd>
              <dt>LAP</dt><dd>{c.lap != null ? `${c.lap.toFixed(3)} L` : '—'}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Fûts utilisés</h2></div>
        {c.operations?.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Fût</th><th>Volume prélevé</th><th>°TAV</th><th>Date</th></tr>
              </thead>
              <tbody>
                {c.operations.map(o => (
                  <tr key={o.id}>
                    <td>
                      <Link to={`/futs/${o.contenant_id}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>
                        {o.numero_contenant}
                      </Link>
                    </td>
                    <td>{o.volume != null ? `${o.volume} L` : '—'}</td>
                    <td>{o.degre != null ? `${o.degre} %` : '—'}</td>
                    <td>{o.date_op ? new Date(o.date_op).toLocaleDateString('fr-FR') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty"><p>Aucun fût associé.</p></div>
        )}
      </div>
    </div>
  );
}
