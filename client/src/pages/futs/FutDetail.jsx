import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { contenants } from '../../api';

const ETAT = { 1: 'Plein', 2: 'Vide', 3: 'En attente', 4: 'Archivé' };
const OP_TYPE = {
  entonnage: 'Entonnage', transfert: 'Transfert',
  deplacement: 'Déplacement', assemblage: 'Assemblage', inventaire: 'Inventaire',
};

function fmt(v, unit = '') { return v != null ? `${v}${unit}` : '—'; }
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('fr-FR') : '—'; }

export default function FutDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => { contenants.get(id).then(setData); }, [id]);

  if (!data) return <div className="spinner">Chargement…</div>;

  const c = data;
  const pct = c.contenance > 0 ? Math.round((c.volume_actuel / c.contenance) * 100) : 0;

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex-gap">
          <Link to="/futs" className="btn btn-secondary btn-sm">← Fûts</Link>
          <h1>Fût {c.numero}</h1>
          <span className={`badge badge-${c.etat}`}>{ETAT[c.etat]}</span>
        </div>
        <div className="flex-gap">
          <Link to={`/futs/${id}/modifier`} className="btn btn-secondary">Modifier</Link>
          <Link to={`/operations/entonnage?fut=${id}`} className="btn btn-primary">Entonner</Link>
        </div>
      </div>

      <div className="fiche-grid">
        {/* Infos fût */}
        <div className="card">
          <div className="card-header"><h2>Informations</h2></div>
          <div className="card-body">
            <dl className="dl">
              <dt>Numéro</dt><dd>{c.numero}</dd>
              <dt>Contenance nominale</dt><dd>{fmt(c.contenance, ' L')}</dd>
              <dt>Origine du contenant</dt><dd>{c.origine ?? '—'}</dd>
              <dt>Imprégnation</dt><dd>{c.impregnation ?? '—'}{c.detail_impregnation ? ` — ${c.detail_impregnation}` : ''}</dd>
              <dt>Fournisseur</dt><dd>{c.fournisseur ?? '—'}</dd>
              <dt>Prix</dt><dd>{c.prix != null ? `${c.prix} €` : '—'}</dd>
              <dt>Date réception</dt><dd>{fmtDate(c.date_reception)}</dd>
              <dt>N° import</dt><dd>{c.num_import ?? '—'}</dd>
            </dl>
          </div>
        </div>

        {/* État stock */}
        <div className="card">
          <div className="card-header"><h2>État du stock</h2></div>
          <div className="card-body">
            <dl className="dl">
              <dt>Volume actuel</dt>
              <dd style={{ fontSize: 22, fontWeight: 700 }}>{fmt(c.volume_actuel, ' L')}</dd>
              <dt>Taux de remplissage</dt>
              <dd>
                <div style={{ background: '#f0ebe4', borderRadius: 4, height: 8, marginBottom: 4 }}>
                  <div style={{ background: 'var(--accent)', width: `${pct}%`, height: '100%', borderRadius: 4 }} />
                </div>
                {pct} %
              </dd>
              <dt>°TAV actuel</dt><dd>{c.degre_actuel != null ? `${c.degre_actuel.toFixed(2)} %` : '—'}</dd>
              <dt>LAP actuel</dt><dd>{c.lap_actuel > 0 ? `${c.lap_actuel.toFixed(3)} L` : '—'}</dd>
            </dl>

            <hr className="separator" />

            <div className="flex-gap" style={{ gap: 6, flexWrap: 'wrap' }}>
              <Link to={`/operations/transfert?source=${id}`}   className="btn btn-secondary btn-sm">Transfert</Link>
              <Link to={`/operations/deplacement?fut=${id}`}    className="btn btn-secondary btn-sm">Déplacement</Link>
              <Link to={`/operations/assemblage?source=${id}`}  className="btn btn-secondary btn-sm">Assemblage</Link>
              <Link to={`/operations/inventaire?fut=${id}`}     className="btn btn-secondary btn-sm">Inventaire</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Emplacement */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><h2>Emplacement</h2></div>
        <div className="card-body">
          {c.salle ? (
            <dl className="dl" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
              <div><dt>Salle</dt><dd>{c.salle}</dd></div>
              <div><dt>Rangée</dt><dd>{c.rangee}</dd></div>
              <div><dt>Étage</dt><dd>{c.etage}</dd></div>
              <div><dt>Numéro</dt><dd>{c.num_emplacement}</dd></div>
            </dl>
          ) : (
            <p className="text-muted">Aucun emplacement renseigné.</p>
          )}
        </div>
      </div>

      {/* Contenu (origines) */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><h2>Contenu — origines</h2></div>
        {data.contenus?.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Nature</th><th>Catégorie</th><th>Origine</th><th>Distillerie</th><th>Millésime</th><th>N° lot</th><th>Volume</th></tr>
              </thead>
              <tbody>
                {data.contenus.map(ct => (
                  <tr key={ct.id}>
                    <td>{ct.nature ?? '—'}</td>
                    <td>{ct.categorie ?? '—'}</td>
                    <td>{ct.origine ?? '—'}</td>
                    <td>{ct.distillerie ?? '—'}</td>
                    <td>{ct.date_distillation ? ct.date_distillation.slice(0, 4) : '—'}</td>
                    <td>{ct.num_lot ?? '—'}</td>
                    <td>{ct.volume} L</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty"><p>Fût vide — aucune origine enregistrée.</p></div>
        )}
      </div>

      {/* Historique */}
      <div className="card">
        <div className="card-header"><h2>Historique des opérations</h2></div>
        {data.historique?.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Type</th><th>Sens</th><th>Volume</th><th>°TAV</th><th>Opérateur</th><th>Note</th></tr>
              </thead>
              <tbody>
                {data.historique.map(h => (
                  <tr key={h.id}>
                    <td>{fmtDate(h.date_op)}</td>
                    <td><span className={`badge badge-${h.type}`}>{OP_TYPE[h.type]}</span></td>
                    <td>{h.sens === 'entree' ? '⬇ Entrée' : h.sens === 'sortie' ? '⬆ Sortie' : '—'}</td>
                    <td>{h.volume != null ? `${h.volume} L` : '—'}</td>
                    <td>{h.degre != null ? `${h.degre} %` : '—'}</td>
                    <td>{h.operateur ?? '—'}</td>
                    <td>{h.note ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty"><p>Aucune opération enregistrée.</p></div>
        )}
      </div>
    </div>
  );
}
