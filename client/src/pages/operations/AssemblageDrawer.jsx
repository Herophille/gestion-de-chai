import { useState } from 'react';
import { operations } from '../../api';
import { useToast } from '../../toast';

export default function AssemblageDrawer({ futId, fut, onSuccess, onClose }) {
  const toast = useToast();
  const [nom, setNom] = useState('');
  const [numIsagri, setNumIsagri] = useState('');
  const [volume, setVolume] = useState('');
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fmt = n => n?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—';

  async function submit(e) {
    e.preventDefault();
    if (!nom.trim()) return setError('Nom de la cuvée requis.');
    const v = parseFloat(volume.replace(',', '.'));
    if (isNaN(v) || v <= 0) return setError('Volume invalide.');
    if (v > (fut?.volume_actuel || 0) + 1e-9) return setError('Volume supérieur au contenu du fût.');
    setError('');
    setSubmitting(true);
    try {
      await operations.assemblage({
        nom: nom.trim(), num_isagri: numIsagri || undefined,
        sources: [{ contenant_id: parseInt(futId), volume: v }],
        operateur: operateur || undefined, note: note || undefined,
      });
      onSuccess();
    } catch (e) {
      setError(e.message);
      toast(e.message, 'error');
    } finally { setSubmitting(false); }
  }

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Assemblage">
        <div className="drawer-header">
          <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 600 }}>Assemblage / Sortie de stock</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer">×</button>
        </div>
        <form className="drawer-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
          <div style={{ padding: 'var(--sp-3) var(--sp-4)', background: 'var(--c-surface)', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)' }}>
            <strong>{fut?.numero}</strong>
            <span style={{ color: 'var(--c-ink-muted)', marginLeft: 8 }}>Volume actuel : <span className="mono">{fmt(fut?.volume_actuel)}</span> L</span>
          </div>
          <div className="field">
            <label className="label" htmlFor="nom-cuvee">Nom de la cuvée</label>
            <input id="nom-cuvee" className="input" value={nom} onChange={e => setNom(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label">N° Isagri <span className="label-muted">(optionnel)</span></label>
            <input className="input" value={numIsagri} onChange={e => setNumIsagri(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Volume prélevé (L)</label>
            <input className="input" type="text" inputMode="decimal" value={volume}
              onChange={e => setVolume(e.target.value)}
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
          <button className="btn btn-danger" onClick={submit} disabled={submitting}>
            {submitting ? 'En cours…' : 'Sortir du stock'}
          </button>
        </div>
      </div>
    </>
  );
}
