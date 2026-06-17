import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { produits, contenants, operations } from '../../api';
import { useToast } from '../../toast';

export default function Entonnage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [produitList, setProduitList] = useState([]);
  const [futList, setFutList] = useState([]);
  const [selectedProduit, setSelectedProduit] = useState('');
  const [produit, setProduit] = useState(null);
  const [repartitions, setRepartitions] = useState([{ contenant_id: '', volume: '' }]);
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    produits.list().then(setProduitList).catch(() => {});
    contenants.list({ per_page: 1000 }).then(d => setFutList(d.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedProduit) { setProduit(null); return; }
    setProduit(produitList.find(p => p.id === parseInt(selectedProduit)) || null);
  }, [selectedProduit, produitList]);

  const fmt = n => n?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—';
  const totalVolume = repartitions.reduce((s, r) => s + (parseFloat(r.volume.replace?.(',', '.') || 0) || 0), 0);

  function setRep(i, key, val) {
    setRepartitions(rs => rs.map((r, idx) => idx === i ? { ...r, [key]: val } : r));
  }

  async function submit(e) {
    e.preventDefault();
    if (!selectedProduit) return setError('Sélectionnez un produit.');
    const reps = repartitions.filter(r => r.contenant_id && r.volume).map(r => ({
      contenant_id: parseInt(r.contenant_id),
      volume: parseFloat(r.volume.replace?.(',', '.')),
    }));
    if (!reps.length) return setError('Ajoutez au moins un fût avec un volume.');
    setError('');
    setSubmitting(true);
    try {
      await operations.entonnage({ produit_id: parseInt(selectedProduit), operateur, note, repartitions: reps });
      toast('Entonnage enregistré', 'success');
      navigate('/futs');
    } catch (e) {
      setError(e.message);
    } finally { setSubmitting(false); }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/operations" style={{ color: 'var(--c-ink-muted)' }}>Opérations</Link> <span>›</span> <span>Entonnage</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-6)', letterSpacing: '-0.02em' }}>Entonnage</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 600 }}>Produit source</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <div className="field">
              <label className="label">Produit</label>
              <select className="select" value={selectedProduit} onChange={e => setSelectedProduit(e.target.value)}>
                <option value="">— Sélectionner —</option>
                {produitList.map(p => (
                  <option key={p.id} value={p.id} disabled={p.volume_restant <= 0}>
                    {p.nature || ''} {p.distillerie ? `· ${p.distillerie}` : ''} {p.date_distillation ? `(${p.date_distillation.slice(0,4)})` : ''} — {fmt(p.volume_restant)} L restants
                  </option>
                ))}
              </select>
            </div>
            {produit && (
              <div style={{ display: 'flex', gap: 'var(--sp-6)', fontSize: 'var(--text-sm)', padding: 'var(--sp-3) var(--sp-4)', background: 'var(--c-surface)', borderRadius: 'var(--r-md)' }}>
                <div><span style={{ color: 'var(--c-ink-muted)' }}>Degré : </span><span className="mono">{fmt(produit.degre)} %</span></div>
                <div><span style={{ color: 'var(--c-ink-muted)' }}>Volume restant : </span><span className="mono">{fmt(produit.volume_restant)} L</span></div>
                {produit.prix_lap != null && <div><span style={{ color: 'var(--c-ink-muted)' }}>Prix LAP : </span><span className="mono">{fmt(produit.prix_lap)} €</span></div>}
              </div>
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-header" style={{ justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 600 }}>Répartition dans les fûts</span>
            {produit && (
              <span style={{ fontSize: 'var(--text-sm)', color: totalVolume > produit.volume_restant ? 'var(--c-error)' : 'var(--c-ink-muted)' }}>
                Total : <span className="mono">{fmt(totalVolume)}</span> / <span className="mono">{fmt(produit.volume_restant)}</span> L
              </span>
            )}
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            {repartitions.map((r, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 140px auto', gap: 'var(--sp-3)', alignItems: 'end' }}>
                <div className="field">
                  {i === 0 && <label className="label">Fût</label>}
                  <select className="select" value={r.contenant_id} onChange={e => setRep(i, 'contenant_id', e.target.value)}>
                    <option value="">— Fût —</option>
                    {futList.map(f => <option key={f.id} value={f.id}>{f.numero} ({fmt(f.contenance - f.volume_actuel)} L dispo)</option>)}
                  </select>
                </div>
                <div className="field">
                  {i === 0 && <label className="label">Volume (L)</label>}
                  <input className="input" type="text" inputMode="decimal" value={r.volume} onChange={e => setRep(i, 'volume', e.target.value)} placeholder="0,00" />
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRepartitions(rs => rs.filter((_, j) => j !== i))} disabled={repartitions.length === 1} aria-label="Supprimer">×</button>
              </div>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setRepartitions(rs => [...rs, { contenant_id: '', volume: '' }])}>
              + Ajouter un fût
            </button>
          </div>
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
          <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'En cours…' : 'Enregistrer l\'entonnage'}</button>
        </div>
      </form>
    </div>
  );
}
