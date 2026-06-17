import { useState, useEffect } from 'react';
import { produits, operations, contenants } from '../../api';
import { useToast } from '../../toast';

export default function EntonnageDrawer({ futId, onSuccess, onClose }) {
  const toast = useToast();
  const [produitList, setProduitList] = useState([]);
  const [selectedProduit, setSelectedProduit] = useState('');
  const [produit, setProduit] = useState(null);
  const [volume, setVolume] = useState('');
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [fut, setFut] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    produits.list().then(setProduitList).catch(() => {});
    contenants.get(futId).then(setFut).catch(() => {});
  }, [futId]);

  useEffect(() => {
    if (!selectedProduit) { setProduit(null); return; }
    const p = produitList.find(p => p.id === parseInt(selectedProduit));
    setProduit(p || null);
  }, [selectedProduit, produitList]);

  const dispo = fut ? fut.contenance - fut.volume_actuel : 0;
  const maxVol = produit ? Math.min(dispo, produit.volume_restant) : dispo;

  async function submit(e) {
    e.preventDefault();
    setError('');
    const v = parseFloat(volume.replace(',', '.'));
    if (!selectedProduit) return setError('Sélectionnez un produit.');
    if (isNaN(v) || v <= 0) return setError('Volume invalide.');
    if (v > maxVol + 1e-9) return setError(`Volume trop élevé. Maximum disponible : ${maxVol.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} L`);

    setSubmitting(true);
    try {
      await operations.entonnage({
        produit_id: parseInt(selectedProduit),
        operateur: operateur || undefined,
        note: note || undefined,
        repartitions: [{ contenant_id: parseInt(futId), volume: v }],
      });
      onSuccess();
    } catch (e) {
      setError(e.message);
      toast(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const fmt = n => n?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—';

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Entonnage">
        <div className="drawer-header">
          <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 600 }}>Entonnage</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer">×</button>
        </div>
        <form className="drawer-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
          {fut && (
            <div style={{ padding: 'var(--sp-3) var(--sp-4)', background: 'var(--c-surface)', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)' }}>
              <strong>{fut.numero}</strong>
              <span style={{ color: 'var(--c-ink-muted)', marginLeft: 8 }}>
                Disponible : <span className="mono">{fmt(dispo)}</span> L
                ({fmt(fut.volume_actuel)} / {fmt(fut.contenance)} L)
              </span>
            </div>
          )}
          <div className="field">
            <label className="label" htmlFor="produit">Produit</label>
            <select id="produit" className="select" value={selectedProduit} onChange={e => setSelectedProduit(e.target.value)} required>
              <option value="">— Sélectionner un produit —</option>
              {produitList.map(p => (
                <option key={p.id} value={p.id} disabled={p.volume_restant <= 0}>
                  {p.nature} {p.distillerie ? `· ${p.distillerie}` : ''} {p.date_distillation ? `(${p.date_distillation.substring(0, 4)})` : ''} — {fmt(p.volume_restant)} L restants
                </option>
              ))}
            </select>
          </div>
          {produit && (
            <div style={{ background: 'var(--c-surface)', borderRadius: 'var(--r-md)', padding: 'var(--sp-3) var(--sp-4)', fontSize: 'var(--text-sm)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div><span style={{ color: 'var(--c-ink-muted)' }}>Degré :</span> <span className="mono">{fmt(produit.degre)} %</span></div>
              <div><span style={{ color: 'var(--c-ink-muted)' }}>Volume restant :</span> <span className="mono">{fmt(produit.volume_restant)} L</span></div>
              {produit.prix_lap != null && <div><span style={{ color: 'var(--c-ink-muted)' }}>Prix LAP :</span> <span className="mono">{fmt(produit.prix_lap)} €/L alc.</span></div>}
            </div>
          )}
          <div className="field">
            <label className="label" htmlFor="volume">Volume à entonner (L)</label>
            <input
              id="volume" className="input" type="text" inputMode="decimal"
              value={volume} onChange={e => setVolume(e.target.value)}
              placeholder={`Max : ${maxVol.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} L`}
              required
            />
            {maxVol > 0 && (
              <span className="input-hint">Maximum disponible : <span className="mono">{fmt(maxVol)} L</span></span>
            )}
          </div>
          <div className="field">
            <label className="label" htmlFor="operateur">Opérateur <span className="label-muted">(optionnel)</span></label>
            <input id="operateur" className="input" value={operateur} onChange={e => setOperateur(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="note">Note <span className="label-muted">(optionnel)</span></label>
            <textarea id="note" className="input" rows={2} value={note} onChange={e => setNote(e.target.value)} style={{ resize: 'vertical' }} />
          </div>
          {error && <p className="input-error" role="alert">{error}</p>}
        </form>
        <div className="drawer-footer">
          <button className="btn btn-secondary" type="button" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={submit} disabled={submitting}>
            {submitting ? 'En cours…' : 'Enregistrer l\'entonnage'}
          </button>
        </div>
      </div>
    </>
  );
}
