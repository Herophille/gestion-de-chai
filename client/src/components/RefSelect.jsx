import { useState, useEffect } from 'react';
import { ref as refApi } from '../api';

export default function RefSelect({ type, value, onChange, placeholder = '— Choisir —', disabled = false, className = '' }) {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    refApi.getByType(type).then(setOptions).catch(() => {});
  }, [type]);

  return (
    <select
      className={`select ${className}`}
      value={value || ''}
      onChange={e => onChange(e.target.value || null)}
      disabled={disabled}
    >
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
    </select>
  );
}
