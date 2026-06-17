import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { contenants, operations } from '../../api';
import { useToast } from '../../toast';

export default function Assemblage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [futList, setFutList] = useState([]);
  const [nom, setNom] = useState('');
  const [numIsagri, setNumIsagri] = useState('');
  const [sources, setSources] = useState([{ contenant_id: '', volume: '' }]);
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { contenants.list({ per_page: 1000 }).then(d => setFutList(d.data.filter(f => f.volume_actuel > 0))).catch(() => {}); }, []);

  const fmt = n => n?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—';
  function setSrc(i, k, v) { setSources(ss => ss.map((s, j) => j === i ? { ...s, [k]: v } : s)); }

  async function submit(e) {
    e.preventDefault();
    if (!nom.trim()) return setError('Nom de la cuvée requis.');
    const srcs = sources.filter(s => s.contenant_id && s.volume).map(s => ({
      contenant_id: parseInt(s.contenant_id),
      volume: parseFloat(s.volume.replace?.(',', '.')),
    }));
    if (!srcs.length) return setError('Ajoutez au moins un fût source.');
    setError('');
    setSubmitting(true);
    try {
      await operations.assemblage({ nom: nom.trim(), num_isagri: numIsagri, sources: srcs, operateur, note });
      toast('Assemblage enregistré', 'success');
      navigate('/cuvees');
    } catch(e) { setError(e.message); } finally { setSubmitting(false); }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/operations" style={{ color: 'var(--c-ink-muted)' }}>Opérations</Link> <span>›</span> <span>Assemblage</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-6)', letterSpacing: '-0.02em' }}>Assemblage / Sortie de stock</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 600 }}>Cuvée</span></div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <div className="field">
              <label className="label">Nom *</label>
              <input className="input" value={nom} onChange={e => setNom(e.target.value)} required />
            </div>
            <div className="field">
              <label className="label">N° Isagri</label>
              <input className="input" value={numIsagri} onChange={e => setNumIsagri(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 600 }}>Fûts sources</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            {sources.map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 160px auto', gap: 'var(--sp-3)', alignItems: 'end' }}>
                <div className="field">
                  {i === 0 && <label className="label">Fût</label>}
                  <select className="select" value={s.contenant_id} onChange={e => setSrc(i, 'contenant_id', e.target.value)}>
                    <option value="">— Fût —</option>
                    {futList.map(f => <option key={f.id} value={f.id}>{f.numero} ({fmt(f.volume_actuel)} L disponibles)</option>)}
                  </select>
                </div>
                <div className="field">
                  {i === 0 && <label className="label">Volume (L)</label>}
                  <input className="input" type="text" inputMode="decimal" value={s.volume} onChange={e => setSrc(i, 'volume', e.target.value)} placeholder="0,00" />
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSources(ss => ss.filter((_, j) => j !== i))} disabled={sources.length === 1}>×</button>
              </div>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSources(ss => [...ss, { contenant_id: '', volume: '' }])}>+ Ajouter un fût</button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
          <div className="field"><label className="label">Opérateur</label><input className="input" value={operateur} onChange={e => setOperateur(e.target.value)} /></div>
          <div className="field"><label className="label">Note</label><input className="input" value={note} onChange={e => setNote(e.target.value)} /></div>
        </div>
        {error && <p className="input-error" role="alert">{error}</p>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', paddingTop: 'var(--sp-4)', borderTop: '1px solid var(--c-border)' }}>
          <Link to="/operations" className="btn btn-secondary">Annuler</Link>
          <button className="btn btn-danger" type="submit" disabled={submitting}>{submitting ? 'En cours…' : 'Créer la cuvée et sortir du stock'}</button>
        </div>
      </form>
    </div>
  );
}
