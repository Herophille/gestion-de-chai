import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cuvees } from '../../api';

const fmt = (n, d = 2) => n?.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) ?? '—';

export default function CuveesList() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  useEffect(() => { cuvees.list().then(setList).catch(() => {}); }, []);
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 'var(--sp-6)' }}>Cuvées</h1>
      <div className="card">
        {!list.length ? (
          <div className="empty-state">
            <p className="empty-state-title">Aucune cuvée</p>
            <p className="empty-state-desc">Les cuvées sont créées par l'opération Assemblage.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Nom</th><th>N° Isagri</th><th>Date</th><th style={{ textAlign: 'right' }}>Volume (L)</th><th style={{ textAlign: 'right' }}>Degré (%)</th><th style={{ textAlign: 'right' }}>LAP (L)</th></tr></thead>
              <tbody>
                {list.map(c => (
                  <tr key={c.id} onClick={() => navigate(`/cuvees/${c.id}`)}>
                    <td style={{ fontWeight: 500 }}>{c.nom}</td>
                    <td style={{ color: 'var(--c-ink-muted)', fontSize: 'var(--text-xs)' }}>{c.num_isagri || '—'}</td>
                    <td style={{ color: 'var(--c-ink-muted)', fontSize: 'var(--text-xs)' }}>{c.date_assemblage ? new Date(c.date_assemblage).toLocaleDateString('fr-FR') : '—'}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{fmt(c.volume_total)}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{fmt(c.degre, 1)}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{fmt(c.lap)}</td>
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
