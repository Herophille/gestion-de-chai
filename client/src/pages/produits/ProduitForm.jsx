import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { produits } from '../../api';
import RefSelect from '../../components/RefSelect';
import { useToast } from '../../toast';

export default function ProduitForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    nature: '', categorie: '', origine: '', distillerie: '',
    date_distillation: '', date_reception: '', degre: '', volume_litres: '',
    num_lot: '', num_isagri: '', num_import: '', prix_lap: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return;
    produits.get(id).then(p => setForm({
      nature: p.nature || '', categorie: p.categorie || '', origine: p.origine || '', distillerie: p.distillerie || '',
      date_distillation: p.date_distillation || '', date_reception: p.date_reception || '',
      degre: p.degre || '', volume_litres: p.volume_litres || '',
      num_lot: p.num_lot || '', num_isagri: p.num_isagri || '', num_import: p.num_import || '',
      prix_lap: p.prix_lap != null ? p.prix_lap : '',
    })).catch(() => toast('Produit introuvable', 'error'));
  }, [id]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.degre || isNaN(parseFloat(form.degre))) errs.degre = 'Degré invalide';
    if (!form.volume_litres || isNaN(parseFloat(form.volume_litres))) errs.volume_litres = 'Volume invalide';
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({});
    setSubmitting(true);
    try {
      const payload = { ...form, degre: parseFloat(form.degre), volume_litres: parseFloat(form.volume_litres), prix_lap: form.prix_lap ? parseFloat(form.prix_lap) : null };
      if (isEdit) await produits.update(id, payload);
      else await produits.create(payload);
      toast(isEdit ? 'Produit mis à jour' : 'Produit créé', 'success');
      navigate('/produits');
    } catch(e) { toast(e.message, 'error'); } finally { setSubmitting(false); }
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/produits" style={{ color: 'var(--c-ink-muted)' }}>Produits</Link> <span>›</span> <span>{isEdit ? 'Modifier' : 'Nouveau produit'}</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-6)', letterSpacing: '-0.02em' }}>{isEdit ? 'Modifier le produit' : 'Nouveau produit'}</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
          <div className="field">
            <label className="label">Nature</label>
            <RefSelect type="nature" value={form.nature} onChange={v => set('nature', v)} />
          </div>
          <div className="field">
            <label className="label">Catégorie</label>
            <RefSelect type="categorie" value={form.categorie} onChange={v => set('categorie', v)} />
          </div>
          <div className="field">
            <label className="label">Origine</label>
            <RefSelect type="origine" value={form.origine} onChange={v => set('origine', v)} />
          </div>
          <div className="field">
            <label className="label">Distillerie</label>
            <RefSelect type="distillerie" value={form.distillerie} onChange={v => set('distillerie', v)} />
          </div>
          <div className="field">
            <label className="label">Degré (TAV %) *</label>
            <input className={`input ${errors.degre ? 'error' : ''}`} type="text" inputMode="decimal" value={form.degre} onChange={e => set('degre', e.target.value)} />
            {errors.degre && <span className="input-error">{errors.degre}</span>}
          </div>
          <div className="field">
            <label className="label">Volume total (L) *</label>
            <input className={`input ${errors.volume_litres ? 'error' : ''}`} type="text" inputMode="decimal" value={form.volume_litres} onChange={e => set('volume_litres', e.target.value)} />
            {errors.volume_litres && <span className="input-error">{errors.volume_litres}</span>}
          </div>
          <div className="field">
            <label className="label">Prix au LAP (€/L alc.)</label>
            <input className="input" type="text" inputMode="decimal" value={form.prix_lap} onChange={e => set('prix_lap', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Date distillation</label>
            <input className="input" type="date" value={form.date_distillation} onChange={e => set('date_distillation', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Date réception</label>
            <input className="input" type="date" value={form.date_reception} onChange={e => set('date_reception', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">N° de lot</label>
            <input className="input" value={form.num_lot} onChange={e => set('num_lot', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">N° Isagri</label>
            <input className="input" value={form.num_isagri} onChange={e => set('num_isagri', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">N° d'import</label>
            <input className="input" value={form.num_import} onChange={e => set('num_import', e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', paddingTop: 'var(--sp-4)', borderTop: '1px solid var(--c-border)' }}>
          <Link to="/produits" className="btn btn-secondary">Annuler</Link>
          <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Enregistrement…' : isEdit ? 'Enregistrer' : 'Créer le produit'}</button>
        </div>
      </form>
    </div>
  );
}
