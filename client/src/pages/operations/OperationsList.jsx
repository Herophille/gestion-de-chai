import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { operations } from '../../api';

const TYPE_LABEL = {
  entonnage: 'Entonnage', transfert: 'Transfert', deplacement: 'Déplacement',
  assemblage: 'Assemblage', inventaire: 'Inventaire',
};

export default function OperationsList() {
  const [rows, setRows]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeF, setTypeF]   = useState('');

  useEffect(() => { operations.list().then(d => { setRows(d); setLoading(false); }); }, []);

  const filtered = rows.filter(r => !typeF || r.type === typeF);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Historique des opérations</h1>
        <div className="flex-gap">
          <Link to="/operations/entonnage"   className="btn btn-secondary btn-sm">Entonner</Link>
          <Link to="/operations/transfert"   className="btn btn-secondary btn-sm">Transférer</Link>
          <Link to="/operations/deplacement" className="btn btn-secondary btn-sm">Déplacer</Link>
          <Link to="/operations/assemblage"  className="btn btn-secondary btn-sm">Assembler</Link>
          <Link to="/operations/inventaire"  className="btn btn-secondary btn-sm">Inventaire</Link>
        </div>
      </div>

      <div className="search-bar">
        <select value={typeF} onChange={e => setTypeF(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Tous les types</option>
          {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <span className="text-muted">{filtered.length} opération{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        {loading ? (
          <div className="spinner">Chargement…</div>
        ) : filtered.length === 0 ? (
          <div className="empty"><p>Aucune opération enregistrée.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Type</th><th>Nb fûts</th><th>Opérateur</th><th>Note</th></tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id}>
                    <td>{new Date(o.date_op).toLocaleDateString('fr-FR')}</td>
                    <td><span className={`badge badge-${o.type}`}>{TYPE_LABEL[o.type]}</span></td>
                    <td>{o.nb_lignes}</td>
                    <td>{o.operateur ?? '—'}</td>
                    <td>{o.note ?? '—'}</td>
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
