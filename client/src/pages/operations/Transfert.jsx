import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { contenants, operations } from '../../api';
import { useToast } from '../../toast';

export default function Transfert() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();

  const [futs, setFuts]     = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);

  const [form, setForm] = useState({
    source_id:      params.get('source') ?? '',
    destination_id: '',
    volume:         '',
    degre:          '',
    operateur:      '',
    note:           '',
    date_op:        new Date().toISOString().slice(0, 10),
  });

  useEffect(() => { contenants.list().then(setFuts); }, []);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  const source = futs.find(f => String(f.id) === String(form.source_id));
  useEffect(() => {
    if (source && !form.degre) set('degre', source.degre_actuel != null ? String(source.degre_actuel) : '');
  }, [source]);

  async function submit(e) {
    e.preventDefault();
    if (form.source_id === form.destination_id) {
      setError('Source et destination doivent être différents.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await operations.transfert({
        source_id:      Number(form.source_id),
        destination_id: Number(form.destination_id),
        volume:         Number(form.volume),
        degre:          form.degre !== '' ? Number(form.degre) : null,
        operateur:      form.operateur || null,
        note:           form.note || null,
        date_op:        form.date_op,
      });
      toast.success('Transfert enregistré.');
      navigate(`/futs/${form.source_id}`);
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
          <h1>↔️ Transfert</h1>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-grid cols-1">
              <div className="form-group">
                <label className="required">Fût source</label>
                <select required value={form.source_id} onChange={e => set('source_id', e.target.value)}>
                  <option value="">— choisir —</option>
                  {futs.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.numero} — {f.volume_actuel} L disponible ({f.degre_actuel != null ? `${f.degre_actuel} %` : 'sans TAV'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="required">Fût destination</label>
                <select required value={form.destination_id} onChange={e => set('destination_id', e.target.value)}>
                  <option value="">— choisir —</option>
                  {futs.filter(f => String(f.id) !== String(form.source_id)).map(f => (
                    <option key={f.id} value={f.id}>
                      {f.numero} — contenance {f.contenance} L (actuel : {f.volume_actuel} L)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid" style={{ padding: 0 }}>
                <div className="form-group">
                  <label className="required">Volume à transférer (L)</label>
                  <input
                    required type="number" step="0.01" min="0.01"
                    max={source?.volume_actuel}
                    value={form.volume}
                    onChange={e => set('volume', e.target.value)}
                  />
                  {source && <span className="text-muted" style={{ fontSize: 12 }}>Max : {source.volume_actuel} L</span>}
                </div>
                <div className="form-group">
                  <label>°TAV du liquide (%)</label>
                  <input type="number" step="0.01" min="0" max="100" value={form.degre} onChange={e => set('degre', e.target.value)} />
                </div>
              </div>

              <div className="form-grid" style={{ padding: 0 }}>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={form.date_op} onChange={e => set('date_op', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Opérateur</label>
                  <input value={form.operateur} onChange={e => set('operateur', e.target.value)} />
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
                {saving ? 'Enregistrement…' : 'Valider le transfert'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
