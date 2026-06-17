import { useState, useEffect } from 'react';
import { ref as refApi } from '../../api';
import { useToast } from '../../toast';

const TYPES = [
  { key: 'nature',       label: 'Natures' },
  { key: 'categorie',    label: 'Catégories' },
  { key: 'origine',      label: 'Origines' },
  { key: 'distillerie',  label: 'Distilleries' },
  { key: 'fournisseur',  label: 'Fournisseurs' },
  { key: 'impregnation', label: 'Imprégnations' },
];

function RefTypePanel({ type, label }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [newVal, setNewVal] = useState('');

  const load = () => refApi.getByType(type).then(setItems).catch(() => {});
  useEffect(load, [type]);

  async function add(e) {
    e.preventDefault();
    if (!newVal.trim()) return;
    try { await refApi.create(type, newVal.trim()); setNewVal(''); load(); toast('Valeur ajoutée', 'success'); }
    catch(e) { toast(e.message, 'error'); }
  }

  async function remove(id) {
    if (!confirm('Supprimer cette valeur ?')) return;
    try { await refApi.remove(id); load(); toast('Valeur supprimée', 'success'); }
    catch(e) { toast(e.message, 'error'); }
  }

  return (
    <div className="card">
      <div className="card-header"><span style={{ fontWeight: 600 }}>{label}</span></div>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
        <form onSubmit={add} style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <input className="input" value={newVal} onChange={e => setNewVal(e.target.value)} placeholder={`Ajouter une ${label.toLowerCase().slice(0, -1)}…`} />
          <button className="btn btn-primary btn-sm" type="submit" disabled={!newVal.trim()}>+</button>
        </form>
        {items.length > 0 ? (
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-2)', listStyle: 'none' }}>
            {items.map(item => (
              <li key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px 3px 12px', background: 'var(--c-surface)', border: '1px solid var(--c-border)', borderRadius: 'var(--r-xl)', fontSize: 'var(--text-sm)' }}>
                {item.valeur}
                <button onClick={() => remove(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-ink-muted)', fontSize: '1rem', lineHeight: 1, padding: '0 2px' }} aria-label={`Supprimer ${item.valeur}`}>×</button>
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--c-ink-muted)' }}>Aucune valeur.</p>
        )}
      </div>
    </div>
  );
}

export default function Parametres() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 'var(--sp-2)' }}>Paramètres</h1>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--c-ink-muted)', marginBottom: 'var(--sp-8)', maxWidth: '60ch' }}>
        Gérez les listes de référence utilisées dans les formulaires.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-5)' }}>
        {TYPES.map(t => <RefTypePanel key={t.key} type={t.key} label={t.label} />)}
      </div>
    </div>
  );
}
