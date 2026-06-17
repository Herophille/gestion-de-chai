import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { contenants, operations } from '../../api';
import { useToast } from '../../toast';
import EntonnageDrawer from '../operations/EntonnageDrawer';
import TransfertDrawer from '../operations/TransfertDrawer';
import DeplacementDrawer from '../operations/DeplacementDrawer';
import AssemblageDrawer from '../operations/AssemblageDrawer';
import styles from './FutDetail.module.css';

function fmt(n, dec = 2) {
  if (n == null || isNaN(n)) return '—';
  return n.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

function EtatBadge({ etat }) {
  const labels = { 1: 'Actif', 2: 'En cours', 3: 'Vide', 4: 'Archivé' };
  const classes = { 1: 'badge-success', 2: 'badge-primary', 3: 'badge-neutral', 4: 'badge-neutral' };
  return <span className={`badge ${classes[etat] || 'badge-neutral'}`}>{labels[etat] || `État ${etat}`}</span>;
}

function MetricCell({ label, value, unit, highlight }) {
  return (
    <div className={`${styles.metric} ${highlight ? styles.metricHighlight : ''}`}>
      <span className={styles.metricLabel}>{label}</span>
      <span className={styles.metricValue}>
        <span className="mono">{value}</span>
        {unit && <span className={styles.metricUnit}>{unit}</span>}
      </span>
    </div>
  );
}

function FillBar({ pct }) {
  const cls = pct >= 100 ? 'full' : pct >= 90 ? 'high' : '';
  return (
    <div className={styles.fillBarWrap}>
      <div className="fill-bar" style={{ flex: 1 }}>
        <div className={`fill-bar-inner ${cls}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className={`${styles.fillPct} mono`}>{fmt(pct, 1)} %</span>
    </div>
  );
}

function HistoriqueTab({ futId, type }) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const PER = 15;

  const load = useCallback(() => {
    contenants.historique(futId, { type, page, per_page: PER })
      .then(setData).catch(() => {});
  }, [futId, type, page]);

  useEffect(() => { load(); }, [load]);

  if (!data) return <div className={styles.loading}>Chargement…</div>;
  if (!data.data.length) return (
    <div className="empty-state">
      <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"/></svg>
      <p className="empty-state-title">Aucune opération</p>
      <p className="empty-state-desc">Aucune opération enregistrée pour ce fût.</p>
    </div>
  );

  const typeLabels = { entonnage: 'Entonnage', deplacement: 'Déplacement', transfert: 'Transfert', assemblage: 'Assemblage', inventaire: 'Inventaire' };
  const sensLabels = { entree: 'Entrée', sortie: 'Sortie' };

  return (
    <div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Détail</th>
              <th>Opérateur</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map(row => (
              <tr key={row.id}>
                <td className="mono" style={{ whiteSpace: 'nowrap', color: 'var(--c-ink-muted)', fontSize: 'var(--text-xs)' }}>
                  {new Date(row.date_op).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                </td>
                <td><span className="badge badge-neutral">{typeLabels[row.type] || row.type}</span></td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)' }}>
                  {row.type === 'deplacement' ? (
                    <span>
                      {row.emp_avant_code && <><span className="emp-code">{row.emp_avant_code}</span> → </>}
                      {row.emp_apres_code && <span className="emp-code">{row.emp_apres_code}</span>}
                    </span>
                  ) : (
                    <span>
                      {row.sens && <span className={`badge ${row.sens === 'entree' ? 'badge-success' : 'badge-warning'}`} style={{ marginRight: 4 }}>{sensLabels[row.sens]}</span>}
                      {row.volume != null && <><span className="mono">{fmt(row.volume)}</span> L </>}
                      {row.degre != null && <><span className="mono">{fmt(row.degre)}</span> % </>}
                      {row.prod_nature && <span>{row.prod_nature}</span>}
                    </span>
                  )}
                  {row.note && <div style={{ marginTop: 2, fontStyle: 'italic' }}>{row.note}</div>}
                </td>
                <td style={{ color: 'var(--c-ink-muted)', fontSize: 'var(--text-xs)' }}>{row.operateur || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.total > PER && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 'var(--sp-4) var(--sp-6)' }}>
          <div className="pagination">
            <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
            <span>{page} / {Math.ceil(data.total / PER)}</span>
            <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(data.total / PER)}>›</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FutDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [fut, setFut] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('composition');
  const [drawer, setDrawer] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    contenants.get(id)
      .then(data => { setFut(data); setLoading(false); })
      .catch(() => { toast('Erreur lors du chargement', 'error'); setLoading(false); });
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className={styles.loading}>Chargement…</div>;
  if (!fut) return <div className={styles.loading}>Fût introuvable.</div>;

  const onOpSuccess = () => { setDrawer(null); load(); toast('Opération enregistrée', 'success'); };

  return (
    <div className={styles.page}>
      {/* Bandeau */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <nav className={styles.breadcrumb} aria-label="Fil d'ariane">
            <Link to="/futs">Fûts</Link>
            <span aria-hidden="true">›</span>
            <span>{fut.numero}</span>
          </nav>
          <div className={styles.headerMeta}>
            <h1 className={styles.futNumero}>{fut.numero}</h1>
            <EtatBadge etat={fut.etat} />
            {fut.emp_code && <span className="emp-code badge badge-neutral">{fut.emp_code}</span>}
            {fut.origine && <span className="badge badge-neutral">{fut.origine}</span>}
          </div>
        </div>
        <div className={styles.headerActions}>
          <button className="btn btn-secondary btn-sm" onClick={() => setDrawer('deplacement')}>Déplacer</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setDrawer('transfert')}>Transférer</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setDrawer('assemblage')}>Assembler</button>
          <button className="btn btn-primary btn-sm" onClick={() => setDrawer('entonnage')}>Entonner</button>
          <Link to={`/futs/${id}/modifier`} className="btn btn-ghost btn-sm">Modifier</Link>
        </div>
      </div>

      {/* Corps */}
      <div className={styles.body}>
        {/* Colonne métriques */}
        <div className={styles.leftCol}>
          <div className={`card ${styles.metricsCard}`}>
            <div className={styles.metricsGrid}>
              <MetricCell label="Volume actuel" value={fmt(fut.volume_actuel)} unit="L" />
              <MetricCell label="Degré (TAV)" value={fmt(fut.degre_actuel)} unit="%" />
              <MetricCell label="LAP" value={fmt(fut.lap_actuel)} unit="L alc." />
              <MetricCell label="Valeur stock" value={fmt(fut.valeur)} unit="€" highlight />
            </div>
            <div className={styles.fillSection}>
              <div className={styles.fillLabel}>
                <span className="label">Remplissage</span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)' }}>
                  Contenance : <span className="mono">{fmt(fut.contenance)}</span> L
                </span>
              </div>
              <FillBar pct={fut.remplissage || 0} />
            </div>
          </div>
        </div>

        {/* Colonne caractéristiques */}
        <div className={styles.rightCol}>
          <div className="card">
            <div className="card-header">
              <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Caractéristiques</span>
            </div>
            <div className="card-body">
              <dl className={styles.dl}>
                {[
                  ['Contenance', `${fmt(fut.contenance)} L`],
                  ['Origine', fut.origine],
                  ['Imprégnation', fut.impregnation],
                  ['Détail imprégnation', fut.detail_impregnation],
                  ['Fournisseur', fut.fournisseur],
                  ['Date de réception', fut.date_reception ? new Date(fut.date_reception).toLocaleDateString('fr-FR') : null],
                  ['N° d\'import', fut.num_import],
                  ['Prix', fut.prix != null ? `${fmt(fut.prix)} €` : null],
                ].map(([k, v]) => v ? (
                  <div key={k} className={styles.dlRow}>
                    <dt className={styles.dlTerm}>{k}</dt>
                    <dd className={styles.dlDef}>{v}</dd>
                  </div>
                ) : null)}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Onglets bas */}
      <div className={styles.tabsSection}>
        <div className="tabs">
          {[
            { key: 'composition', label: 'Composition' },
            { key: 'operations', label: 'Opérations' },
            { key: 'deplacement', label: 'Déplacements' },
          ].map(t => (
            <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className={styles.tabContent}>
          {activeTab === 'composition' && (
            <CompositionTab contenus={fut.contenus} dominantId={fut.contenu_dominant_id} />
          )}
          {activeTab === 'operations' && <HistoriqueTab futId={id} type="operations" />}
          {activeTab === 'deplacement' && <HistoriqueTab futId={id} type="deplacement" />}
        </div>
      </div>

      {/* Drawers */}
      {drawer === 'entonnage'  && <EntonnageDrawer  futId={id} onSuccess={onOpSuccess} onClose={() => setDrawer(null)} />}
      {drawer === 'transfert'  && <TransfertDrawer  futId={id} fut={fut} onSuccess={onOpSuccess} onClose={() => setDrawer(null)} />}
      {drawer === 'deplacement'&& <DeplacementDrawer futId={id} onSuccess={onOpSuccess} onClose={() => setDrawer(null)} />}
      {drawer === 'assemblage' && <AssemblageDrawer  futId={id} fut={fut} onSuccess={onOpSuccess} onClose={() => setDrawer(null)} />}
    </div>
  );
}

function CompositionTab({ contenus, dominantId }) {
  if (!contenus || !contenus.length) return (
    <div className="empty-state">
      <p className="empty-state-title">Fût vide</p>
      <p className="empty-state-desc">Ce fût ne contient aucun produit pour l'instant.</p>
    </div>
  );
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Origine</th>
            <th>Nature</th>
            <th>Distillerie</th>
            <th style={{ textAlign: 'right' }}>Volume (L)</th>
            <th style={{ textAlign: 'right' }}>Degré (%)</th>
          </tr>
        </thead>
        <tbody>
          {contenus.map(c => (
            <tr key={c.id}>
              <td>
                {c.dominant ? <span className="badge badge-primary" style={{ marginRight: 6 }}>Dominant</span> : null}
                {c.origine || '—'}
              </td>
              <td style={{ color: 'var(--c-ink-muted)' }}>{c.nature || '—'}</td>
              <td style={{ color: 'var(--c-ink-muted)' }}>{c.distillerie || '—'}</td>
              <td className="mono" style={{ textAlign: 'right' }}>{c.volume?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—'}</td>
              <td className="mono" style={{ textAlign: 'right' }}>{c.degre_produit?.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
