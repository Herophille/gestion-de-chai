import { useState, useEffect } from 'react';
import { emplacements as api } from '../api';

const ETAGE_LABELS = { S: 'Sol (S)', H: 'H', HH: 'HH', HHH: 'HHH', HHHH: 'HHHH', HHHHH: 'HHHHH' };

export default function EmplacementSelect({ value, onChange, disabled = false, className = '' }) {
  const [salles, setSalles] = useState([]);
  const [rangees, setRangees] = useState([]);
  const [etages, setEtages] = useState([]);
  const [numeros, setNumeros] = useState([]);

  const [salle, setSalle] = useState('');
  const [rangee, setRangee] = useState('');
  const [etage, setEtage] = useState('');
  const [numero, setNumero] = useState('');

  useEffect(() => {
    api.cascade().then(setSalles).catch(() => {});
  }, []);

  useEffect(() => {
    if (!salle) { setRangees([]); setRangee(''); setEtages([]); setEtage(''); setNumeros([]); setNumero(''); return; }
    api.cascade({ salle_id: salle }).then(setRangees).catch(() => {});
  }, [salle]);

  useEffect(() => {
    if (!salle || !rangee) { setEtages([]); setEtage(''); setNumeros([]); setNumero(''); return; }
    api.cascade({ salle_id: salle, rangee }).then(setEtages).catch(() => {});
  }, [salle, rangee]);

  useEffect(() => {
    if (!salle || !rangee || !etage) { setNumeros([]); setNumero(''); return; }
    api.cascade({ salle_id: salle, rangee, etage }).then(setNumeros).catch(() => {});
  }, [salle, rangee, etage]);

  useEffect(() => {
    if (salle && rangee && etage && numero) {
      const emp = numeros.find(n => n.numero === numero || n.id === parseInt(numero));
      if (emp) onChange(emp.id, buildCode(emp));
    } else {
      onChange(null, '');
    }
  }, [numero, numeros]);

  const salleObj = salles.find(s => s.id === parseInt(salle));
  const buildCode = (emp) => {
    if (!salleObj || !rangee || !etage || !emp) return '';
    return `${salleObj.code}·${rangee}·${etage}·${emp.numero}`;
  };

  const preview = salle && rangee && etage && numero && salleObj
    ? buildCode(numeros.find(n => String(n.id) === numero) || {})
    : '';

  return (
    <div className={`emplacement-select ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-3)' }}>
        <div className="field">
          <label className="label">Salle</label>
          <select className="select" value={salle} onChange={e => { setSalle(e.target.value); setRangee(''); setEtage(''); setNumero(''); }} disabled={disabled}>
            <option value="">— Salle —</option>
            {salles.map(s => <option key={s.id} value={s.id}>{s.nom} ({s.code})</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label">Rangée</label>
          <select className="select" value={rangee} onChange={e => { setRangee(e.target.value); setEtage(''); setNumero(''); }} disabled={disabled || !salle}>
            <option value="">— Rangée —</option>
            {rangees.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label">Étage</label>
          <select className="select" value={etage} onChange={e => { setEtage(e.target.value); setNumero(''); }} disabled={disabled || !rangee}>
            <option value="">— Étage —</option>
            {etages.map(e => <option key={e} value={e}>{ETAGE_LABELS[e] || e}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label">N°</label>
          <select className="select" value={numero} onChange={e => setNumero(e.target.value)} disabled={disabled || !etage}>
            <option value="">— N° —</option>
            {numeros.map(n => <option key={n.id} value={n.id}>{n.numero}</option>)}
          </select>
        </div>
      </div>
      {preview && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)' }}>Aperçu :</span>
          <span className="code-preview">{preview}</span>
        </div>
      )}
    </div>
  );
}
