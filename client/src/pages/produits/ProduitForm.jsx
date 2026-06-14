import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { produits } from '../../api';
import RefSelect from '../../components/RefSelect';
import { useToast } from '../../toast';

const EMPTY = {
  nature: null, categorie: null, origine: null, distillerie: null,
  date_distillation: '', date_reception: '',
  degre: '', volume_litres: '',
  num_lot: '', num_isagri: '', num_import: '', prix_lap: '',
};

export default function ProduitForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm]   = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await produits.create({
        ...form,
        degre:        Number(form.degre),
        volume_litres: Number(form.volume_litres),
        prix_lap:     form.prix_lap !== '' ? Number(form.prix_lap) : null,
      });
      toast.success('Lot créé.');
      navigate('/produits');
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex-gap">
          <Link to="/produits" className="btn btn-secondary btn-sm">←</Link>
          <h1>Nouveau lot de produit</h1>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Nature</label>
                <RefSelect type="nature" value={form.nature} onChange={v => set('nature', v)} />
              </div>
              <div className="form-group">
                <label>Catégorie</label>
                <RefSelect type="categorie" value={form.categorie} onChange={v => set('categorie', v)} />
              </div>
              <div className="form-group">
                <label>Origine</label>
                <RefSelect type="origine" value={form.origine} onChange={v => set('origine', v)} />
              </div>
              <div className="form-group">
                <label>Distillerie</label>
                <RefSelect type="distillerie" value={form.distillerie} onChange={v => set('distillerie', v)} />
              </div>

              <div className="form-group">
                <label>Date de distillation (millésime)</label>
                <input type="date" value={form.date_distillation} onChange={e => set('date_distillation', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Date de réception</label>
                <input type="date" value={form.date_reception} onChange={e => set('date_reception', e.target.value)} />
              </div>

              <div className="form-group">
                <label className="required">°TAV (%)</label>
                <input required type="number" step="0.01" min="0" max="100" value={form.degre} onChange={e => set('degre', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="required">Volume reçu (L)</label>
                <input required type="number" step="0.01" min="0" value={form.volume_litres} onChange={e => set('volume_litres', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Prix LAP (€ / litre d'alcool pur)</label>
                <input type="number" step="0.01" min="0" value={form.prix_lap} onChange={e => set('prix_lap', e.target.value)} />
              </div>

              <div className="form-group">
                <label>N° lot</label>
                <input value={form.num_lot} onChange={e => set('num_lot', e.target.value)} />
              </div>
              <div className="form-group">
                <label>N° ISAGRI</label>
                <input value={form.num_isagri} onChange={e => set('num_isagri', e.target.value)} />
              </div>
              <div className="form-group">
                <label>N° import</label>
                <input value={form.num_import} onChange={e => set('num_import', e.target.value)} />
              </div>
            </div>

            <div className="form-actions">
              <Link to="/produits" className="btn btn-secondary">Annuler</Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement…' : 'Créer le lot'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
