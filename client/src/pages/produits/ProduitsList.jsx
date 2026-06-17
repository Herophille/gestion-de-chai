import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { produits } from '../../api';

const fmt = (n, d = 2) => n?.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) ?? '—';

export default function ProduitsList() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { produits.list().then(setList).catch(() => {}).finally(() => setLoading(false)); }, []);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-6)' }}>
        <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, letterSpacing: '-0.02em' }}>Produits</h1>
        <Link to="/produits/nouveau" className="btn btn-primary btn-sm">+ Nouveau produit</Link>
      </div>
      <div className="card">
        {loading ? <div style={{ padding: 'var(--sp-8)', textAlign: 'center', color: 'var(--c-ink-muted)', fontSize: 'var(--text-sm)' }}>Chargement…</div>
        : !list.length ? (
          <div className="empty-state">
            <p className="empty-state-title">Aucun produit</p>
            <p className="empty-state-desc">Ajoutez un premier lot de spiritueux pour commencer.</p>
            <Link to="/produits/nouveau" className="btn btn-primary btn-sm">+ Nouveau produit</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nature</th><th>Distillerie</th><th>Origine</th>
                  <th>Distillation</th><th>Réception</th>
                  <th style={{ textAlign: 'right' }}>Degré (%)</th>
                  <th style={{ textAlign: 'right' }}>Vol. total (L)</th>
                  <th style={{ textAlign: 'right' }}>Vol. restant (L)</th>
                  <th style={{ textAlign: 'right' }}>Prix LAP (€)</th>
                </tr>
              </thead>
              <tbody>
                {list.map(p => (
                  <tr key={p.id} onClick={() => navigate(`/produits/${p.id}/modifier`)}>
                    <td style={{ fontWeight: 500 }}>{p.nature || '—'}</td>
                    <td style={{ color: 'var(--c-ink-muted)' }}>{p.distillerie || '—'}</td>
                    <td style={{ color: 'var(--c-ink-muted)' }}>{p.origine || '—'}</td>
                    <td style={{ color: 'var(--c-ink-muted)', fontSize: 'var(--text-xs)' }}>{p.date_distillation || '—'}</td>
                    <td style={{ color: 'var(--c-ink-muted)', fontSize: 'var(--text-xs)' }}>{p.date_reception || '—'}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{fmt(p.degre, 1)}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{fmt(p.volume_litres)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: p.volume_restant <= 0 ? 'var(--c-ink-muted)' : undefined }}>{fmt(p.volume_restant)}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{p.prix_lap != null ? fmt(p.prix_lap) : '—'}</td>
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
