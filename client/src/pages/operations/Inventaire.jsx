import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { operations } from '../../api';
import { useToast } from '../../toast';

export default function Inventaire() {
  const navigate = useNavigate();
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!file) return setError('Sélectionnez un fichier CSV.');
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('fichier', file);
      if (operateur) fd.append('operateur', operateur);
      if (note) fd.append('note', note);
      const res = await operations.inventaire(fd);
      setResult(res);
      toast('Inventaire importé', 'success');
    } catch(e) { setError(e.message); } finally { setSubmitting(false); }
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: 'var(--sp-8)' }}>
      <nav style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)', display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-5)', alignItems: 'center' }}>
        <Link to="/operations" style={{ color: 'var(--c-ink-muted)' }}>Opérations</Link> <span>›</span> <span>Inventaire CSV</span>
      </nav>
      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--sp-2)', letterSpacing: '-0.02em' }}>Inventaire annuel</h1>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--c-ink-muted)', marginBottom: 'var(--sp-6)', maxWidth: '60ch' }}>
        Importez un fichier CSV avec les colonnes : <code>numéro;degré;volume</code> (séparateur point-virgule, décimale virgule).
      </p>
      {!result ? (
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
          <div className="field">
            <label className="label" htmlFor="csv">Fichier CSV *</label>
            <input id="csv" className="input" type="file" accept=".csv,text/csv" onChange={e => setFile(e.target.files[0])} required />
            <span className="input-hint">Format : numéro;degré;volume — première ligne ignorée (en-têtes)</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <div className="field"><label className="label">Opérateur</label><input className="input" value={operateur} onChange={e => setOperateur(e.target.value)} /></div>
            <div className="field"><label className="label">Note</label><input className="input" value={note} onChange={e => setNote(e.target.value)} /></div>
          </div>
          {error && <p className="input-error" role="alert">{error}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', paddingTop: 'var(--sp-4)', borderTop: '1px solid var(--c-border)' }}>
            <Link to="/operations" className="btn btn-secondary">Annuler</Link>
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Import en cours…' : 'Importer'}</button>
          </div>
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
          <div style={{ padding: 'var(--sp-4) var(--sp-5)', background: 'var(--c-success-surface)', border: '1px solid var(--c-success)', borderRadius: 'var(--r-lg)' }}>
            <p style={{ fontWeight: 600, color: 'var(--c-success)', marginBottom: 4 }}>Inventaire importé avec succès</p>
            <p style={{ fontSize: 'var(--text-sm)' }}>Opération n°{result.operation_id}</p>
          </div>
          {result.non_trouves && result.non_trouves.length > 0 && (
            <div style={{ padding: 'var(--sp-4) var(--sp-5)', background: 'var(--c-warning-surface)', border: '1px solid var(--c-warning)', borderRadius: 'var(--r-lg)' }}>
              <p style={{ fontWeight: 600, marginBottom: 8 }}>Numéros non trouvés ({result.non_trouves.length})</p>
              <ul style={{ fontSize: 'var(--text-sm)', display: 'flex', flexDirection: 'column', gap: 2, paddingLeft: 'var(--sp-4)' }}>
                {result.non_trouves.map(n => <li key={n}>{n}</li>)}
              </ul>
            </div>
          )}
          <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
            <Link to="/futs" className="btn btn-primary">Retour aux fûts</Link>
            <button className="btn btn-secondary" onClick={() => setResult(null)}>Nouvel import</button>
          </div>
        </div>
      )}
    </div>
  );
}
