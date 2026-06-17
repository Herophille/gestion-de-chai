import { useState, useEffect } from 'react';
import { contenants, operations } from '../../api';
import { useToast } from '../../toast';

export default function TransfertDrawer({ futId, fut, onSuccess, onClose }) {
  const toast = useToast();
  const [cibleId, setCibleId] = useState('');
  const [cible, setCible] = useState(null);
  const [futList, setFutList] = useState([]);
  const [volume, setVolume] = useState('');
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [mixWarning, setMixWarning] = useState(false);

  useEffect(() => {
    contenants.list({ per_page: 1000 }).then(d => {
      setFutList(d.data.filter(f => f.id !== parseInt(futId)));
    }).catch(() => {});
  }, [futId]);

  useEffect(() => {
    if (!cibleId) { setCible(null); setMixWarning(false); return; }
    contenants.get(cibleId).then(c => {
      setCible(c);
      setMixWarning(c.contenus && c.contenus.length > 0 && fut?.contenu_dominant_id !== c.contenu_dominant_id);
    }).catch(() => {});
  }, [cibleId]);

  const fmt = n => n?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—';

  async function submit(e) {
    e.preventDefault();
    setError('');
    const v = parseFloat(volume.replace(',', '.'));
    if (!cibleId) return setError('Sélectionnez un fût cible.');
    if (isNaN(v) || v <= 0) return setError('Volume invalide.');
    if (v > (fut?.volume_actuel || 0) + 1e-9) return setError('Volume supérieur au contenu du fût source.');
    setSubmitting(true);
    try {
      await operations.transfert({ source_id: parseInt(futId), cible_id: parseInt(cibleId), volume: v, operateur: operateur || undefined, note: note || undefined });
      onSuccess();
    } catch (e) {
      setError(e.message);
      toast(e.message, 'error');
    } finally { setSubmitting(false); }
  }

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Transfert">
        <div className="drawer-header">
          <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 600 }}>Transfert</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer">×</button>
        </div>
        <form className="drawer-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
          <div style={{ padding: 'var(--sp-3) var(--sp-4)', background: 'var(--c-surface)', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)' }}>
            <strong>Source : {fut?.numero}</strong>
            <span style={{ color: 'var(--c-ink-muted)', marginLeft: 8 }}>
              Volume actuel : <span className="mono">{fmt(fut?.volume_actuel)}</span> L
            </span>
          </div>
          <div className="field">
            <label className="label">Fût cible</label>
            <select className="select" value={cibleId} onChange={e => setCibleId(e.target.value)} required>
              <option value="">— Sélectionner —</option>
              {futList.map(f => (
                <option key={f.id} value={f.id}>{f.numero} — {fmt(f.volume_actuel)}/{fmt(f.contenance)} L {f.emp_code ? `(${f.emp_code})` : ''}</option>
              ))}
            </select>
          </div>
          {cible && (
            <div style={{ background: 'var(--c-surface)', borderRadius: 'var(--r-md)', padding: 'var(--sp-3) var(--sp-4)', fontSize: 'var(--text-sm)' }}>
              Capacité disponible : <span className="mono">{fmt(cible.contenance - cible.volume_actuel)} L</span>
            </div>
          )}
          {mixWarning && (
            <div style={{ padding: 'var(--sp-3) var(--sp-4)', background: 'var(--c-warning-surface)', border: '1px solid var(--c-warning)', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)', color: 'var(--c-ink)' }}>
              Ce transfert va créer un assemblage dans le fût cible (origines différentes).
            </div>
          )}
          <div className="field">
            <label className="label">Volume à transférer (L)</label>
            <input className="input" type="text" inputMode="decimal" value={volume} onChange={e => setVolume(e.target.value)}
              placeholder={`Max : ${fmt(fut?.volume_actuel)} L`} required />
          </div>
          <div className="field">
            <label className="label">Opérateur <span className="label-muted">(optionnel)</span></label>
            <input className="input" value={operateur} onChange={e => setOperateur(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Note</label>
            <textarea className="input" rows={2} value={note} onChange={e => setNote(e.target.value)} style={{ resize: 'vertical' }} />
          </div>
          {error && <p className="input-error" role="alert">{error}</p>}
        </form>
        <div className="drawer-footer">
          <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={submit} disabled={submitting}>{submitting ? 'En cours…' : 'Enregistrer le transfert'}</button>
        </div>
      </div>
    </>
  );
}
