import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { contenants, operations } from '../../api';
import { useToast } from '../../toast';

export default function Transfert() {
  const navigate = useNavigate();
  const toast = useToast();
  const [futList, setFutList] = useState([]);
  const [sourceId, setSourceId] = useState('');
  const [cibleId, setCibleId] = useState('');
  const [source, setSource] = useState(null);
  const [cible, setCible] = useState(null);
  const [volume, setVolume] = useState('');
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { contenants.list({ per_page: 1000 }).then(d => setFutList(d.data)).catch(() => {}); }, []);
  useEffect(() => { if (sourceId) contenants.get(sourceId).then(setSource).catch(() => {}); else setSource(null); }, [sourceId]);
  useEffect(() => { if (cibleId) contenants.get(cibleId).then(setCible).catch(() => {}); else setCible(null); }, [cibleId]);

  const fmt = n => n?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—';

  async function submit(e) {
    e.preventDefault();
    if (!sourceId || !cibleId) return setError('Sélectionnez source et cible.');
    if (sourceId === cibleId) return setError('Source et cible doivent être différentes.');
    const v = parseFloat(volume.replace(',', '.'));
    if (isNaN(v) || v <= 0) return setError('Volume invalide.');
    setError('');
    setSubmitting(true);
    try {
      await operations.transfert({ source_id: parseInt(sourceId), cible_id: parseInt(cibleId), volume: v, operateur, note });
      toast('Transfert enregistré', 'success');
      navigate('/futs');
    } catch(e) { setError(e.message); } finally { setSubmitting(false); }
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/operations" style={{ color: 'var(--c-ink-muted)' }}>Opérations</Link> <span>›</span> <span>Transfert</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-6)', letterSpacing: '-0.02em' }}>Transfert</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
          <div className="field">
            <label className="label">Fût source</label>
            <select className="select" value={sourceId} onChange={e => setSourceId(e.target.value)} required>
              <option value="">— Source —</option>
              {futList.filter(f => f.id !== parseInt(cibleId)).map(f => (
                <option key={f.id} value={f.id}>{f.numero} ({fmt(f.volume_actuel)} L)</option>
              ))}
            </select>
            {source && <span className="input-hint">Volume disponible : <span className="mono">{fmt(source.volume_actuel)} L</span></span>}
          </div>
          <div className="field">
            <label className="label">Fût cible</label>
            <select className="select" value={cibleId} onChange={e => setCibleId(e.target.value)} required>
              <option value="">— Cible —</option>
              {futList.filter(f => f.id !== parseInt(sourceId)).map(f => (
                <option key={f.id} value={f.id}>{f.numero} ({fmt(f.contenance - f.volume_actuel)} L dispo)</option>
              ))}
            </select>
            {cible && <span className="input-hint">Capacité disponible : <span className="mono">{fmt(cible.contenance - cible.volume_actuel)} L</span></span>}
          </div>
        </div>
        <div className="field" style={{ maxWidth: 240 }}>
          <label className="label">Volume à transférer (L)</label>
          <input className="input" type="text" inputMode="decimal" value={volume} onChange={e => setVolume(e.target.value)} required />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
          <div className="field">
            <label className="label">Opérateur <span className="label-muted">(optionnel)</span></label>
            <input className="input" value={operateur} onChange={e => setOperateur(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Note</label>
            <input className="input" value={note} onChange={e => setNote(e.target.value)} />
          </div>
        </div>
        {error && <p className="input-error" role="alert">{error}</p>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', paddingTop: 'var(--sp-4)', borderTop: '1px solid var(--c-border)' }}>
          <Link to="/operations" className="btn btn-secondary">Annuler</Link>
          <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'En cours…' : 'Enregistrer le transfert'}</button>
        </div>
      </form>
    </div>
  );
}
