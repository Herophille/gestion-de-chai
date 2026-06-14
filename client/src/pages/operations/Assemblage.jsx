import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { contenants, operations } from '../../api';
import { useToast } from '../../toast';

export default function Assemblage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();

  const [futs, setFuts]     = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);

  const initSource = params.get('source') ? [{ contenant_id: params.get('source'), volume: '', degre: '' }] : [{ contenant_id: '', volume: '', degre: '' }];

  const [meta, setMeta] = useState({
    nom: '', num_isagri: '',
    date_assemblage: new Date().toISOString().slice(0, 10),
    operateur: '', note: '',
  });
  const [sources, setSources] = useState(initSource);

  useEffect(() => { contenants.list().then(setFuts); }, []);

  function setM(k, v) { setMeta(m => ({ ...m, [k]: v })); }
  function setS(i, k, v) {
    setSources(s => s.map((r, j) => j === i ? { ...r, [k]: v } : r));
  }
  function addSource()   { setSources(s => [...s, { contenant_id: '', volume: '', degre: '' }]); }
  function removeSource(i) { setSources(s => s.filter((_, j) => j !== i)); }

  const total_vol = sources.reduce((sum, s) => sum + (parseFloat(s.volume) || 0), 0);
  const total_lap = sources.reduce((sum, s) => {
    const v = parseFloat(s.volume) || 0;
    const d = parseFloat(s.degre) || 0;
    return sum + v * d / 100;
  }, 0);
  const degre_moy = total_vol > 0 ? (total_lap / total_vol * 100).toFixed(2) : '—';

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await operations.assemblage({
        nom:            meta.nom,
        num_isagri:     meta.num_isagri || null,
        date_assemblage: meta.date_assemblage,
        operateur:      meta.operateur || null,
        note:           meta.note || null,
        sources: sources.map(s => ({
          contenant_id: Number(s.contenant_id),
          volume:       Number(s.volume),
          degre:        s.degre !== '' ? Number(s.degre) : null,
        })),
      });
      toast.success(`Assemblage "${meta.nom}" enregistré.`);
      navigate(`/cuvees/${res.cuvee_id}`);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex-gap">
          <Link to="/cuvees" className="btn btn-secondary btn-sm">←</Link>
          <h1>🔀 Assemblage</h1>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <p className="section-title">Cuvée créée</p>
            <div className="form-grid">
              <div className="form-group">
                <label className="required">Nom de la cuvée</label>
                <input required value={meta.nom} onChange={e => setM('nom', e.target.value)} placeholder="Ex: Cuvée 2024-A" />
              </div>
              <div className="form-group">
                <label>N° ISAGRI</label>
                <input value={meta.num_isagri} onChange={e => setM('num_isagri', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Date d'assemblage</label>
                <input type="date" value={meta.date_assemblage} onChange={e => setM('date_assemblage', e.target.value)} />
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
            <p className="section-title">Fûts sources</p>

            {sources.map((s, i) => {
              const fut = futs.find(f => String(f.id) === String(s.contenant_id));
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 10, marginBottom: 10, alignItems: 'end' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Fût {i + 1}</label>
                    <select required value={s.contenant_id} onChange={e => setS(i, 'contenant_id', e.target.value)}>
                      <option value="">— choisir —</option>
                      {futs.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.numero} ({f.volume_actuel} L / {f.degre_actuel != null ? `${f.degre_actuel} %` : '?'})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Volume (L)</label>
                    <input
                      required type="number" step="0.01" min="0.01"
                      max={fut?.volume_actuel}
                      value={s.volume}
                      onChange={e => {
                        setS(i, 'volume', e.target.value);
                        if (fut?.degre_actuel && !s.degre) setS(i, 'degre', String(fut.degre_actuel));
                      }}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>°TAV (%)</label>
                    <input
                      type="number" step="0.01" min="0" max="100"
                      value={s.degre}
                      placeholder={fut?.degre_actuel ?? ''}
                      onChange={e => setS(i, 'degre', e.target.value)}
                    />
                  </div>
                  <button
                    type="button" className="btn btn-secondary btn-icon"
                    onClick={() => removeSource(i)}
                    disabled={sources.length === 1}
                    style={{ alignSelf: 'end' }}
                  >✕</button>
                </div>
              );
            })}

            <button type="button" className="btn btn-secondary btn-sm" onClick={addSource}>
              + Ajouter un fût
            </button>

            {total_vol > 0 && (
              <div className="alert alert-warning" style={{ marginTop: 14 }}>
                <strong>Récapitulatif :</strong> {total_vol.toFixed(2)} L — {degre_moy} % vol. — {total_lap.toFixed(3)} LAP
              </div>
            )}

            <div className="form-actions">
              <Link to="/cuvees" className="btn btn-secondary">Annuler</Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement…' : 'Créer la cuvée'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
