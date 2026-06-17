import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { contenants } from '../../api';
import RefSelect from '../../components/RefSelect';
import EmplacementSelect from '../../components/EmplacementSelect';
import { useToast } from '../../toast';

export default function FutForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    numero: '', origine: '', impregnation: '', detail_impregnation: '',
    contenance: '', emplacement_id: '', date_reception: '', num_import: '',
    etat: '1', prix: '', fournisseur: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return;
    contenants.get(id).then(c => {
      setForm({
        numero: c.numero || '', origine: c.origine || '', impregnation: c.impregnation || '',
        detail_impregnation: c.detail_impregnation || '', contenance: c.contenance || '',
        emplacement_id: c.emplacement_id || '', date_reception: c.date_reception || '',
        num_import: c.num_import || '', etat: String(c.etat || 1), prix: c.prix || '', fournisseur: c.fournisseur || '',
      });
    }).catch(() => toast('Fût introuvable', 'error'));
  }, [id]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.numero.trim()) errs.numero = 'Numéro requis';
    if (!form.contenance || isNaN(parseFloat(form.contenance))) errs.contenance = 'Contenance invalide';
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({});
    setSubmitting(true);
    try {
      const payload = { ...form, contenance: parseFloat(form.contenance), prix: form.prix ? parseFloat(form.prix) : null, emplacement_id: form.emplacement_id || null, etat: parseInt(form.etat) };
      if (isEdit) await contenants.update(id, payload);
      else await contenants.create(payload);
      toast(isEdit ? 'Fût mis à jour' : 'Fût créé', 'success');
      navigate('/futs');
    } catch (e) {
      toast(e.message, 'error');
    } finally { setSubmitting(false); }
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/futs" style={{ color: 'var(--c-ink-muted)' }}>Fûts</Link>
        <span>›</span>
        <span>{isEdit ? 'Modifier' : 'Nouveau fût'}</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-6)', letterSpacing: '-0.02em' }}>
        {isEdit ? 'Modifier le fût' : 'Nouveau fût'}
      </h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
          <div className="field">
            <label className="label" htmlFor="numero">N° de fût *</label>
            <input id="numero" className={`input ${errors.numero ? 'error' : ''}`} value={form.numero} onChange={e => set('numero', e.target.value)} />
            {errors.numero && <span className="input-error">{errors.numero}</span>}
          </div>
          <div className="field">
            <label className="label" htmlFor="contenance">Contenance (L) *</label>
            <input id="contenance" className={`input ${errors.contenance ? 'error' : ''}`} type="text" inputMode="decimal"
              value={form.contenance} onChange={e => set('contenance', e.target.value)} />
            {errors.contenance && <span className="input-error">{errors.contenance}</span>}
          </div>
          <div className="field">
            <label className="label">Origine</label>
            <RefSelect type="origine" value={form.origine} onChange={v => set('origine', v)} />
          </div>
          <div className="field">
            <label className="label">Imprégnation</label>
            <RefSelect type="impregnation" value={form.impregnation} onChange={v => set('impregnation', v)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label className="label">Détail imprégnation</label>
            <input className="input" value={form.detail_impregnation} onChange={e => set('detail_impregnation', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Fournisseur</label>
            <RefSelect type="fournisseur" value={form.fournisseur} onChange={v => set('fournisseur', v)} />
          </div>
          <div className="field">
            <label className="label">État</label>
            <select className="select" value={form.etat} onChange={e => set('etat', e.target.value)}>
              <option value="1">1 — Actif</option>
              <option value="2">2 — En cours</option>
              <option value="3">3 — Vide</option>
              <option value="4">4 — Archivé</option>
            </select>
          </div>
          <div className="field">
            <label className="label">Date de réception</label>
            <input className="input" type="date" value={form.date_reception} onChange={e => set('date_reception', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Prix (€)</label>
            <input className="input" type="text" inputMode="decimal" value={form.prix} onChange={e => set('prix', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">N° d'import</label>
            <input className="input" value={form.num_import} onChange={e => set('num_import', e.target.value)} />
          </div>
        </div>
        <div>
          <p className="label" style={{ marginBottom: 'var(--sp-3)' }}>Emplacement</p>
          <EmplacementSelect value={form.emplacement_id} onChange={(id) => set('emplacement_id', id)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', paddingTop: 'var(--sp-4)', borderTop: '1px solid var(--c-border)' }}>
          <Link to="/futs" className="btn btn-secondary">Annuler</Link>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Créer le fût'}
          </button>
        </div>
      </form>
    </div>
  );
}
