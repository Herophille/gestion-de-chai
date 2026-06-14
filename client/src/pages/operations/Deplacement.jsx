import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { contenants, emplacements, operations } from '../../api';
import { useToast } from '../../toast';

export default function Deplacement() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();

  const [futs, setFuts]     = useState([]);
  const [emps, setEmps]     = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);

  const [form, setForm] = useState({
    contenant_id:        params.get('fut') ?? '',
    emplacement_apres_id: '',
    operateur: '',
    note: '',
    date_op: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    contenants.list().then(setFuts);
    emplacements.list().then(setEmps);
  }, []);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  const fut = futs.find(f => String(f.id) === String(form.contenant_id));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await operations.deplacement({
        contenant_id:         Number(form.contenant_id),
        emplacement_avant_id: fut?.emplacement_id ?? null,
        emplacement_apres_id: form.emplacement_apres_id ? Number(form.emplacement_apres_id) : null,
        operateur: form.operateur || null,
        note:      form.note || null,
        date_op:   form.date_op,
      });
      toast.success('Déplacement enregistré.');
      navigate(`/futs/${form.contenant_id}`);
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
          <h1>🚚 Déplacement</h1>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-grid cols-1">
              <div className="form-group">
                <label className="required">Fût à déplacer</label>
                <select required value={form.contenant_id} onChange={e => set('contenant_id', e.target.value)}>
                  <option value="">— choisir —</option>
                  {futs.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.numero} — {f.salle ? `${f.salle}/${f.rangee}/${f.etage}/${f.num_emplacement}` : 'sans emplacement'}
                    </option>
                  ))}
                </select>
                {fut?.salle && (
                  <div className="text-muted" style={{ fontSize: 12, marginTop: 4 }}>
                    Emplacement actuel : {fut.salle} / {fut.rangee} / {fut.etage} / {fut.num_emplacement}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="required">Nouvel emplacement</label>
                <select required value={form.emplacement_apres_id} onChange={e => set('emplacement_apres_id', e.target.value)}>
                  <option value="">— choisir —</option>
                  {emps.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.salle} / {e.rangee} / {e.etage} / {e.numero}
                    </option>
                  ))}
                </select>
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
                {saving ? 'Enregistrement…' : 'Valider le déplacement'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
