import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cuvees } from '../../api';

const fmt = (n, d = 2) => n?.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) ?? '—';

export default function CuveeDetail() {
  const { id } = useParams();
  const [cuvee, setCuvee] = useState(null);
  useEffect(() => { cuvees.get(id).then(setCuvee).catch(() => {}); }, [id]);
  if (!cuvee) return <div style={{ padding: 'var(--sp-8)', color: 'var(--c-ink-muted)', fontSize: 'var(--text-sm)' }}>Chargement…</div>;
  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/cuvees" style={{ color: 'var(--c-ink-muted)' }}>Cuvées</Link> <span>›</span> <span>{cuvee.nom}</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-6)', letterSpacing: '-0.02em' }}>{cuvee.nom}</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--sp-4)', marginBottom: 'var(--sp-6)' }}>
        {[['Volume total', fmt(cuvee.volume_total), 'L'], ['Degré', fmt(cuvee.degre, 1), '%'], ['LAP', fmt(cuvee.lap), 'L alc.']].map(([label, val, unit]) => (
          <div key={label} className="card" style={{ padding: 'var(--sp-5)' }}>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', marginBottom: 4 }}>{label}</p>
            <p style={{ fontSize: 'var(--text-lg)', fontWeight: 700, letterSpacing: '-0.02em' }}>
              <span className="mono">{val}</span> <span style={{ fontSize: 'var(--text-sm)', fontWeight: 400, color: 'var(--c-ink-muted)' }}>{unit}</span>
            </p>
          </div>
        ))}
      </div>
      {cuvee.num_isagri && <p style={{ marginBottom: 'var(--sp-4)', fontSize: 'var(--text-sm)', color: 'var(--c-ink-muted)' }}>N° Isagri : <strong>{cuvee.num_isagri}</strong></p>}
      {cuvee.date_assemblage && <p style={{ marginBottom: 'var(--sp-6)', fontSize: 'var(--text-sm)', color: 'var(--c-ink-muted)' }}>Date d'assemblage : <strong>{new Date(cuvee.date_assemblage).toLocaleDateString('fr-FR')}</strong></p>}
      {cuvee.operations?.length > 0 && (
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 600 }}>Fûts sources</span></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>N° fût</th><th style={{ textAlign: 'right' }}>Volume prélevé (L)</th><th style={{ textAlign: 'right' }}>Degré (%)</th></tr></thead>
              <tbody>
                {cuvee.operations.map(op => (
                  <tr key={op.id}>
                    <td><Link to={`/futs/${op.contenant_id}`}>{op.fut_numero}</Link></td>
                    <td className="mono" style={{ textAlign: 'right' }}>{fmt(op.volume)}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{fmt(op.degre, 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
