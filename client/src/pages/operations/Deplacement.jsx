import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { contenants, operations } from '../../api';
import EmplacementSelect from '../../components/EmplacementSelect';
import { useToast } from '../../toast';

export default function Deplacement() {
  const navigate = useNavigate();
  const toast = useToast();
  const [futList, setFutList] = useState([]);
  const [selected, setSelected] = useState([]);
  const [empId, setEmpId] = useState(null);
  const [empCode, setEmpCode] = useState('');
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { contenants.list({ per_page: 1000 }).then(d => setFutList(d.data)).catch(() => {}); }, []);

  function toggleFut(id) {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  }

  async function submit(e) {
    e.preventDefault();
    if (!selected.length) return setError('Sélectionnez au moins un fût.');
    if (!empId) return setError('Sélectionnez un emplacement.');
    setError('');
    setSubmitting(true);
    try {
      await operations.deplacement({ contenant_ids: selected, emplacement_id: empId, operateur, note });
      toast('Déplacement enregistré', 'success');
      navigate('/futs');
    } catch(e) { setError(e.message); } finally { setSubmitting(false); }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/operations" style={{ color: 'var(--c-ink-muted)' }}>Opérations</Link> <span>›</span> <span>Déplacement</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-6)', letterSpacing: '-0.02em' }}>Déplacement</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 600 }}>Fûts à déplacer</span> {selected.length > 0 && <span className="badge badge-primary">{selected.length}</span>}</div>
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            <table className="table">
              <thead><tr><th style={{ width: 40 }}></th><th>N° fût</th><th>Emplacement actuel</th><th>Volume</th></tr></thead>
              <tbody>
                {futList.map(f => (
                  <tr key={f.id} onClick={() => toggleFut(f.id)} style={{ cursor: 'pointer', background: selected.includes(f.id) ? 'var(--c-primary-surface)' : undefined }}>
                    <td><input type="checkbox" checked={selected.includes(f.id)} onChange={() => toggleFut(f.id)} onClick={e => e.stopPropagation()} /></td>
                    <td style={{ fontWeight: 600 }}>{f.numero}</td>
                    <td>{f.emp_code ? <span className="emp-code">{f.emp_code}</span> : <span style={{ color: 'var(--c-border-strong)' }}>—</span>}</td>
                    <td className="mono" style={{ color: 'var(--c-ink-muted)' }}>{f.volume_actuel?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—'} L</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 600 }}>Emplacement de destination</span></div>
          <div className="card-body"><EmplacementSelect value={empId} onChange={(id, code) => { setEmpId(id); setEmpCode(code); }} /></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
          <div className="field">
            <label className="label">Opérateur</label>
            <input className="input" value={operateur} onChange={e => setOperateur(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Note</label>
            <input className="input" value={note} onChange={e => setNote(e.target.value)} />
          </div>
        </div>
        {error && <p className="input-error" role="alert">{error}</p>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', paddingTop: 'var(--sp-4)', borderTop: '1px solid var(--c-border)' }}>
          <Link to="/operations" className="btn btn-secondary">Annuler</Link>
          <button className="btn btn-primary" type="submit" disabled={submitting || !selected.length || !empId}>{submitting ? 'En cours…' : `Déplacer ${selected.length || 0} fût${selected.length > 1 ? 's' : ''}`}</button>
        </div>
      </form>
    </div>
  );
}
