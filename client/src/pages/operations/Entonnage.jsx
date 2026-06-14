import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { contenants, produits, operations } from '../../api';
import { useToast } from '../../toast';

export default function Entonnage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();

  const [futs, setFuts]       = useState([]);
  const [lots, setLots]       = useState([]);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState(null);

  const [form, setForm] = useState({
    contenant_id: params.get('fut') ?? '',
    produit_id: '',
    volume: '',
    degre: '',
    operateur: '',
    note: '',
    date_op: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    contenants.list().then(setFuts);
    produits.list().then(setLots);
  }, []);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  const lot = lots.find(l => String(l.id) === String(form.produit_id));

  useEffect(() => {
    if (lot && !form.degre) set('degre', String(lot.degre));
  }, [lot]);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await operations.entonnage({
        contenant_id: Number(form.contenant_id),
        produit_id:   Number(form.produit_id),
        volume:       Number(form.volume),
        degre:        Number(form.degre),
        operateur:    form.operateur || null,
        note:         form.note || null,
        date_op:      form.date_op,
      });
      toast.success('Entonnage enregistré.');
      navigate(form.contenant_id ? `/futs/${form.contenant_id}` : '/futs');
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex-gap">
          <Link to="/futs" className="btn btn-secondary btn-sm">←</Link>
          <h1>⬇️ Entonnage</h1>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-grid cols-1">
              <div className="form-group">
                <label className="required">Fût destinataire</label>
                <select required value={form.contenant_id} onChange={e => set('contenant_id', e.target.value)}>
                  <option value="">— choisir —</option>
                  {futs.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.numero} — {f.contenance} L (actuel : {f.volume_actuel} L)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="required">Lot de produit source</label>
                <select required value={form.produit_id} onChange={e => set('produit_id', e.target.value)}>
                  <option value="">— choisir —</option>
                  {lots.map(l => (
                    <option key={l.id} value={l.id} disabled={l.volume_restant <= 0}>
                      {l.nature ?? '?'} — {l.origine ?? '?'} {l.date_distillation?.slice(0,4) ?? ''} — restant : {l.volume_restant} L
                    </option>
                  ))}
                </select>
                {lot && (
                  <div className="text-muted" style={{ fontSize: 12, marginTop: 4 }}>
                    Volume disponible : <strong>{lot.volume_restant} L</strong> — {lot.degre} % vol.
                  </div>
                )}
              </div>

              <div className="form-grid" style={{ padding: 0 }}>
                <div className="form-group">
                  <label className="required">Volume à entonner (L)</label>
                  <input
                    required type="number" step="0.01" min="0.01"
                    max={lot?.volume_restant}
                    value={form.volume}
                    onChange={e => set('volume', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="required">°TAV du liquide (%)</label>
                  <input
                    required type="number" step="0.01" min="0" max="100"
                    value={form.degre}
                    onChange={e => set('degre', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid" style={{ padding: 0 }}>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={form.date_op} onChange={e => set('date_op', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Opérateur</label>
                  <input value={form.operateur} onChange={e => set('operateur', e.target.value)} placeholder="Votre prénom" />
                </div>
              </div>

              <div className="form-group">
                <label>Note</label>
                <textarea value={form.note} onChange={e => set('note', e.target.value)} rows={2} />
              </div>
            </div>

            <div className="form-actions">
              <Link to="/futs" className="btn btn-secondary">Annuler</Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement…' : 'Valider l\'entonnage'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
