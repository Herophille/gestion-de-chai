import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { contenants, emplacements } from '../../api';
import RefSelect from '../../components/RefSelect';
import { useToast } from '../../toast';

const ETAT_OPTS = [
  { value: 1, label: 'Plein' },
  { value: 2, label: 'Vide' },
  { value: 3, label: 'En attente' },
  { value: 4, label: 'Archivé' },
];

const EMPTY = {
  numero: '', origine: null, impregnation: null, detail_impregnation: '',
  contenance: '', emplacement_id: '', date_reception: '', num_import: '',
  etat: 1, prix: '', fournisseur: null,
};

export default function FutForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEdit = Boolean(id);

  const [form, setForm]         = useState(EMPTY);
  const [emps, setEmps]         = useState([]);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState(null);

  useEffect(() => {
    emplacements.list().then(setEmps);
    if (isEdit) {
      contenants.get(id).then(d => setForm({
        numero: d.numero ?? '',
        origine: d.origine,
        impregnation: d.impregnation,
        detail_impregnation: d.detail_impregnation ?? '',
        contenance: d.contenance ?? '',
        emplacement_id: d.emplacement_id ?? '',
        date_reception: d.date_reception?.slice(0, 10) ?? '',
        num_import: d.num_import ?? '',
        etat: d.etat ?? 1,
        prix: d.prix ?? '',
        fournisseur: d.fournisseur,
      }));
    }
  }, [id]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        contenance:    Number(form.contenance),
        emplacement_id: form.emplacement_id ? Number(form.emplacement_id) : null,
        prix:          form.prix !== '' ? Number(form.prix) : null,
        etat:          Number(form.etat),
      };
      if (isEdit) {
        await contenants.update(id, payload);
        toast.success('Fût mis à jour.');
        navigate(`/futs/${id}`);
      } else {
        const res = await contenants.create(payload);
        toast.success('Fût créé.');
        navigate(`/futs/${res.id}`);
      }
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex-gap">
          <Link to={isEdit ? `/futs/${id}` : '/futs'} className="btn btn-secondary btn-sm">←</Link>
          <h1>{isEdit ? `Modifier fût ${form.numero}` : 'Nouveau fût'}</h1>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="required">Numéro</label>
                <input required value={form.numero} onChange={e => set('numero', e.target.value)} placeholder="Ex: F001" />
              </div>
              <div className="form-group">
                <label className="required">Contenance (L)</label>
                <input required type="number" step="0.01" min="0" value={form.contenance} onChange={e => set('contenance', e.target.value)} />
              </div>

              <div className="form-group">
                <label>Origine du contenant</label>
                <RefSelect type="origine" value={form.origine} onChange={v => set('origine', v)} />
              </div>
              <div className="form-group">
                <label>Imprégnation</label>
                <RefSelect type="impregnation" value={form.impregnation} onChange={v => set('impregnation', v)} />
              </div>
              <div className="form-group full">
                <label>Détail imprégnation</label>
                <input value={form.detail_impregnation} onChange={e => set('detail_impregnation', e.target.value)} placeholder="Ex: Bourbon 4 ans" />
              </div>

              <div className="form-group">
                <label>Fournisseur</label>
                <RefSelect type="fournisseur" value={form.fournisseur} onChange={v => set('fournisseur', v)} />
              </div>
              <div className="form-group">
                <label>Prix (€)</label>
                <input type="number" step="0.01" min="0" value={form.prix} onChange={e => set('prix', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Date de réception</label>
                <input type="date" value={form.date_reception} onChange={e => set('date_reception', e.target.value)} />
              </div>
              <div className="form-group">
                <label>N° import</label>
                <input value={form.num_import} onChange={e => set('num_import', e.target.value)} />
              </div>

              <div className="form-group">
                <label>Emplacement</label>
                <select value={form.emplacement_id} onChange={e => set('emplacement_id', e.target.value)}>
                  <option value="">— aucun —</option>
                  {emps.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.salle} / {e.rangee} / {e.etage} / {e.numero}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>État</label>
                <select value={form.etat} onChange={e => set('etat', Number(e.target.value))}>
                  {ETAT_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <Link to={isEdit ? `/futs/${id}` : '/futs'} className="btn btn-secondary">Annuler</Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer le fût'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
