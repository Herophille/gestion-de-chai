import { useState } from 'react';
import { operations } from '../../api';
import EmplacementSelect from '../../components/EmplacementSelect';
import { useToast } from '../../toast';

export default function DeplacementDrawer({ futId, onSuccess, onClose }) {
  const toast = useToast();
  const [empId, setEmpId] = useState(null);
  const [empCode, setEmpCode] = useState('');
  const [operateur, setOperateur] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!empId) return setError('Sélectionnez un emplacement.');
    setError('');
    setSubmitting(true);
    try {
      await operations.deplacement({ contenant_ids: [parseInt(futId)], emplacement_id: empId, operateur: operateur || undefined, note: note || undefined });
      onSuccess();
    } catch (e) {
      setError(e.message);
      toast(e.message, 'error');
    } finally { setSubmitting(false); }
  }

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Déplacement">
        <div className="drawer-header">
          <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 600 }}>Déplacement</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer">×</button>
        </div>
        <form className="drawer-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
          <div className="field">
            <label className="label">Nouvel emplacement</label>
            <EmplacementSelect value={empId} onChange={(id, code) => { setEmpId(id); setEmpCode(code); }} />
          </div>
          <div className="field">
            <label className="label">Opérateur <span className="label-muted">(optionnel)</span></label>
            <input className="input" value={operateur} onChange={e => setOperateur(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Note</label>
            <textarea className="input" rows={2} value={note} onChange={e => setNote(e.target.value)} style={{ resize: 'vertical' }} />
          </div>
          {error && <p className="input-error" role="alert">{error}</p>}
        </form>
        <div className="drawer-footer">
          <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={submit} disabled={submitting || !empId}>
            {submitting ? 'En cours…' : 'Enregistrer le déplacement'}
          </button>
        </div>
      </div>
    </>
  );
}
