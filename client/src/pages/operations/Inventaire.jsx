import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { contenants, operations } from '../../api';
import { useToast } from '../../toast';

export default function Inventaire() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();

  const [futs, setFuts]     = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);

  const initFut = params.get('fut') ?? '';
  const [meta, setMeta] = useState({
    operateur: '',
    note: '',
    date_op: new Date().toISOString().slice(0, 10),
  });
  const [items, setItems] = useState([{ contenant_id: initFut, volume: '', degre: '' }]);

  useEffect(() => { contenants.list().then(setFuts); }, []);

  function setM(k, v) { setMeta(m => ({ ...m, [k]: v })); }
  function setI(i, k, v) { setItems(s => s.map((r, j) => j === i ? { ...r, [k]: v } : r)); }
  function addItem()    { setItems(s => [...s, { contenant_id: '', volume: '', degre: '' }]); }
  function removeItem(i){ setItems(s => s.filter((_, j) => j !== i)); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await operations.inventaire({
        operateur: meta.operateur || null,
        note:      meta.note || null,
        date_op:   meta.date_op,
        items: items.map(it => ({
          contenant_id: Number(it.contenant_id),
          volume:       Number(it.volume),
          degre:        it.degre !== '' ? Number(it.degre) : null,
        })),
      });
      toast.success('Inventaire enregistré.');
      navigate('/futs');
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
          <h1>📋 Inventaire</h1>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Date de mesure</label>
                <input type="date" value={meta.date_op} onChange={e => setM('date_op', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Opérateur</label>
                <input value={meta.operateur} onChange={e => setM('operateur', e.target.value)} />
              </div>
              <div className="form-group full">
                <label>Note</label>
                <textarea value={meta.note} onChange={e => setM('note', e.target.value)} rows={2} />
              </div>
            </div>

            <hr className="separator" />
            <p className="section-title">Mesures relevées</p>

            {items.map((it, i) => {
              const fut = futs.find(f => String(f.id) === String(it.contenant_id));
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 10, marginBottom: 10, alignItems: 'end' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Fût {i + 1}</label>
                    <select required value={it.contenant_id} onChange={e => setI(i, 'contenant_id', e.target.value)}>
                      <option value="">— choisir —</option>
                      {futs.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.numero} — en stock : {f.volume_actuel} L
                        </option>
                      ))}
                    </select>
                    {fut && (
                      <span className="text-muted" style={{ fontSize: 11 }}>
                        Actuel : {fut.volume_actuel} L / {fut.degre_actuel != null ? `${fut.degre_actuel} %` : '?'}
                      </span>
                    )}
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Volume mesuré (L)</label>
                    <input required type="number" step="0.01" min="0" value={it.volume} onChange={e => setI(i, 'volume', e.target.value)} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>°TAV mesuré (%)</label>
                    <input type="number" step="0.01" min="0" max="100" value={it.degre} onChange={e => setI(i, 'degre', e.target.value)} />
                  </div>
                  <button
                    type="button" className="btn btn-secondary btn-icon"
                    onClick={() => removeItem(i)}
                    disabled={items.length === 1}
                    style={{ alignSelf: 'end' }}
                  >✕</button>
                </div>
              );
            })}

            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
              + Ajouter un fût
            </button>

            <div className="form-actions">
              <Link to="/futs" className="btn btn-secondary">Annuler</Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement…' : 'Valider l\'inventaire'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
