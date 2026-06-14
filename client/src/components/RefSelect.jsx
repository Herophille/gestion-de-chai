import { useState, useEffect } from 'react';
import { ref } from '../api';

// Dropdown alimenté par ref_valeur pour un type donné
export default function RefSelect({ type, value, onChange, placeholder = '— choisir —', required, disabled }) {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    ref.byType(type).then(setOptions).catch(() => {});
  }, [type]);

  return (
    <select value={value ?? ''} onChange={e => onChange(e.target.value || null)} required={required} disabled={disabled}>
      <option value="">{placeholder}</option>
      {options.map(o => (
        <option key={o.id} value={o.valeur}>{o.valeur}</option>
      ))}
    </select>
  );
}
