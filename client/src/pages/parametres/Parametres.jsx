import { useState, useEffect } from 'react';
import { ref as refApi, emplacements } from '../../api';
import { useToast } from '../../toast';

const REF_TYPES = [
  { key: 'nature',        label: 'Natures' },
  { key: 'categorie',     label: 'Catégories' },
  { key: 'origine',       label: 'Origines' },
  { key: 'distillerie',   label: 'Distilleries' },
  { key: 'fournisseur',   label: 'Fournisseurs' },
  { key: 'impregnation',  label: 'Imprégnations' },
];

function RefSection({ type, label }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [input, setInput] = useState('');

  function load() { refApi.byType(type).then(setItems); }
  useEffect(() => { load(); }, [type]);

  async function add() {
    const v = input.trim();
    if (!v) return;
    try {
      await refApi.create({ type, valeur: v });
      setInput('');
      load();
      toast.success(`"${v}" ajouté.`);
    } catch (e) { toast.error(e.message); }
  }

  async function del(id, valeur) {
    if (!confirm(`Supprimer "${valeur}" ?`)) return;
    try {
      await refApi.delete(id);
      load();
      toast.success(`"${valeur}" supprimé.`);
    } catch (e) { toast.error(e.message); }
  }

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="card-header"><h2>{label}</h2></div>
      <div className="card-body">
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input
            value={input} onChange={e => setInput(e.target.value)}
            placeholder={`Nouvelle valeur…`}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" onClick={add}>Ajouter</button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {items.length === 0 && <span className="text-muted">Aucune valeur.</span>}
          {items.map(it => (
            <span key={it.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f0ebe4', padding: '3px 10px', borderRadius: 99, fontSize: 13 }}>
              {it.valeur}
              <button
                onClick={() => del(it.id, it.valeur)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 13, padding: 0, lineHeight: 1 }}
              >✕</button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmplacementsSection() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm]   = useState({ salle: '', rangee: '', etage: '', numero: '' });

  function load() { emplacements.list().then(setItems); }
  useEffect(() => { load(); }, []);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function add(e) {
    e.preventDefault();
    try {
      await emplacements.create(form);
      setForm({ salle: '', rangee: '', etage: '', numero: '' });
      load();
      toast.success('Emplacement ajouté.');
    } catch (e) { toast.error(e.message); }
  }

  return (
    <div className="card">
      <div className="card-header"><h2>Emplacements</h2></div>
      <div className="card-body">
        <form onSubmit={add}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 10, marginBottom: 14, alignItems: 'end' }}>
            {['salle','rangee','etage','numero'].map(k => (
              <div className="form-group" key={k} style={{ margin: 0 }}>
                <label style={{ textTransform: 'capitalize' }}>{k === 'rangee' ? 'Rangée' : k.charAt(0).toUpperCase() + k.slice(1)}</label>
                <input required value={form[k]} onChange={e => set(k, e.target.value)} placeholder={k} />
              </div>
            ))}
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'end' }}>Ajouter</button>
          </div>
        </form>

        {items.length === 0 ? (
          <p className="text-muted">Aucun emplacement.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Salle</th><th>Rangée</th><th>Étage</th><th>Numéro</th></tr></thead>
              <tbody>
                {items.map(e => (
                  <tr key={e.id}>
                    <td>{e.salle}</td><td>{e.rangee}</td><td>{e.etage}</td><td>{e.numero}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Parametres() {
  const [tab, setTab] = useState('ref');

  return (
    <div className="page">
      <div className="page-header"><h1>⚙️ Paramètres</h1></div>

      <div className="flex-gap" style={{ marginBottom: 20 }}>
        {[['ref','Référentiels'],['emplacements','Emplacements']].map(([k, l]) => (
          <button
            key={k}
            className={`btn ${tab === k ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(k)}
          >{l}</button>
        ))}
      </div>

      {tab === 'ref' && REF_TYPES.map(t => <RefSection key={t.key} type={t.key} label={t.label} />)}
      {tab === 'emplacements' && <EmplacementsSection />}
    </div>
  );
}
