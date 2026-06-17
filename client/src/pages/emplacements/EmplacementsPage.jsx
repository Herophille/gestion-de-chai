import { useState, useEffect } from 'react';
import { emplacements as api } from '../../api';
import { useToast } from '../../toast';

const ETAGES = ['S', 'H', 'HH', 'HHH', 'HHHH', 'HHHHH'];

export default function EmplacementsPage() {
  const toast = useToast();
  const [salles, setSalles] = useState([]);
  const [emps, setEmps] = useState([]);
  const [newSalle, setNewSalle] = useState({ nom: '', code: '' });
  const [newEmp, setNewEmp] = useState({ salle_id: '', rangee: '', etage: '', numero: '' });

  const load = () => {
    api.salles().then(setSalles).catch(() => {});
    api.list().then(setEmps).catch(() => {});
  };
  useEffect(load, []);

  async function addSalle(e) {
    e.preventDefault();
    try { await api.createSalle(newSalle); setNewSalle({ nom: '', code: '' }); load(); toast('Salle créée', 'success'); }
    catch(e) { toast(e.message, 'error'); }
  }

  async function deleteSalle(id) {
    if (!confirm('Supprimer cette salle ?')) return;
    try { await api.deleteSalle(id); load(); toast('Salle supprimée', 'success'); }
    catch(e) { toast(e.message, 'error'); }
  }

  async function addEmp(e) {
    e.preventDefault();
    try { await api.create(newEmp); setNewEmp({ salle_id: '', rangee: '', etage: '', numero: '' }); load(); toast('Emplacement créé', 'success'); }
    catch(e) { toast(e.message, 'error'); }
  }

  async function deleteEmp(id) {
    if (!confirm('Supprimer cet emplacement ?')) return;
    try { await api.remove(id); load(); toast('Emplacement supprimé', 'success'); }
    catch(e) { toast(e.message, 'error'); }
  }

  const empCode = () => {
    if (!newEmp.salle_id || !newEmp.rangee || !newEmp.etage || !newEmp.numero) return '';
    const s = salles.find(s => s.id === parseInt(newEmp.salle_id));
    return s ? `${s.code}·${newEmp.rangee.toUpperCase()}·${newEmp.etage}·${newEmp.numero}` : '';
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 'var(--sp-8)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-8)' }}>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, letterSpacing: '-0.02em' }}>Emplacements</h1>

      {/* Salles */}
      <section>
        <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--sp-4)' }}>Salles</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-6)' }}>
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Nom</th><th>Code</th><th></th></tr></thead>
                <tbody>
                  {!salles.length && <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--c-ink-muted)', fontSize: 'var(--text-sm)' }}>Aucune salle</td></tr>}
                  {salles.map(s => (
                    <tr key={s.id}>
                      <td>{s.nom}</td>
                      <td><span className="code-preview">{s.code}</span></td>
                      <td><button className="btn btn-ghost btn-sm" style={{ color: 'var(--c-error)' }} onClick={() => deleteSalle(s.id)}>Supprimer</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span style={{ fontWeight: 600 }}>Nouvelle salle</span></div>
            <form onSubmit={addSalle} className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
              <div className="field"><label className="label">Nom</label><input className="input" value={newSalle.nom} onChange={e => setNewSalle(s => ({ ...s, nom: e.target.value }))} required /></div>
              <div className="field"><label className="label">Code (2 lettres)</label><input className="input" maxLength={2} value={newSalle.code} onChange={e => setNewSalle(s => ({ ...s, code: e.target.value.toUpperCase() }))} required /></div>
              <button className="btn btn-primary" type="submit">Ajouter</button>
            </form>
          </div>
        </div>
      </section>

      {/* Emplacements */}
      <section>
        <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--sp-4)' }}>Emplacements</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-6)' }}>
          <div className="card" style={{ maxHeight: 400, overflow: 'auto' }}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Code</th><th>Salle</th><th></th></tr></thead>
                <tbody>
                  {!emps.length && <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--c-ink-muted)', fontSize: 'var(--text-sm)' }}>Aucun emplacement</td></tr>}
                  {emps.map(e => (
                    <tr key={e.id}>
                      <td><span className="emp-code">{e.salle_code}·{e.rangee}·{e.etage}·{e.numero}</span></td>
                      <td style={{ color: 'var(--c-ink-muted)', fontSize: 'var(--text-xs)' }}>{e.salle_nom}</td>
                      <td><button className="btn btn-ghost btn-sm" style={{ color: 'var(--c-error)' }} onClick={() => deleteEmp(e.id)}>×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span style={{ fontWeight: 600 }}>Nouvel emplacement</span></div>
            <form onSubmit={addEmp} className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
              <div className="field">
                <label className="label">Salle</label>
                <select className="select" value={newEmp.salle_id} onChange={e => setNewEmp(em => ({ ...em, salle_id: e.target.value }))} required>
                  <option value="">— Salle —</option>
                  {salles.map(s => <option key={s.id} value={s.id}>{s.nom} ({s.code})</option>)}
                </select>
              </div>
              <div className="field">
                <label className="label">Rangée (1 lettre)</label>
                <input className="input" maxLength={1} value={newEmp.rangee} onChange={e => setNewEmp(em => ({ ...em, rangee: e.target.value.toUpperCase() }))} required />
              </div>
              <div className="field">
                <label className="label">Étage</label>
                <select className="select" value={newEmp.etage} onChange={e => setNewEmp(em => ({ ...em, etage: e.target.value }))} required>
                  <option value="">— Étage —</option>
                  {ETAGES.map(e => <option key={e} value={e}>{e === 'S' ? 'Sol (S)' : e}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="label">N°</label>
                <input className="input" value={newEmp.numero} onChange={e => setNewEmp(em => ({ ...em, numero: e.target.value }))} required />
              </div>
              {empCode() && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)' }}>Aperçu :</span>
                  <span className="code-preview">{empCode()}</span>
                </div>
              )}
              <button className="btn btn-primary" type="submit" disabled={!newEmp.salle_id || !newEmp.rangee || !newEmp.etage || !newEmp.numero}>Ajouter</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
