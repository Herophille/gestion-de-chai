import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { contenants, emplacements as empApi, ref as refApi } from '../../api';
import styles from './FutsList.module.css';

function fmt(n, dec = 2) {
  if (n == null || isNaN(n)) return '—';
  return n.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

const ETATS = [
  { value: '1', label: 'Actif' },
  { value: '2', label: 'En cours' },
  { value: '3', label: 'Vide' },
  { value: '4', label: 'Archivé' },
];

function FillBar({ pct }) {
  const cls = pct >= 100 ? 'full' : pct >= 90 ? 'high' : '';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 120 }}>
      <div className="fill-bar" style={{ flex: 1 }}>
        <div className={`fill-bar-inner ${cls}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className="mono" style={{ fontSize: 'var(--text-xs)', minWidth: 40, textAlign: 'right' }}>{fmt(pct, 0)} %</span>
    </div>
  );
}

export default function FutsList() {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [sort, setSort] = useState('numero');
  const [dir, setDir] = useState('asc');
  const [page, setPage] = useState(1);
  const PER = 50;

  const [salles, setSalles] = useState([]);
  const [refs, setRefs] = useState({});
  const [portee, setPortee] = useState('dominant');

  const [f, setF] = useState({
    search: '', etat: '', salle_id: '', rangee: '', etage: '',
    origine: '', impregnation: '', fournisseur: '',
    contenance_min: '', contenance_max: '', volume_min: '', volume_max: '',
    remplissage_min: '', remplissage_max: '', degre_min: '', degre_max: '',
    lap_min: '', lap_max: '', prix_min: '', prix_max: '',
    nature: '', categorie: '', origine_produit: '', distillerie: '',
    degre_produit_min: '', degre_produit_max: '', prix_lap_min: '', prix_lap_max: '',
    date_reception_debut: '', date_reception_fin: '',
    date_distillation_debut: '', date_distillation_fin: '',
    num_lot: '', num_isagri: '', num_import: '',
  });

  useEffect(() => {
    empApi.salles().then(setSalles).catch(() => {});
    refApi.getAll().then(setRefs).catch(() => {});
  }, []);

  const activeFilters = Object.entries(f).filter(([k, v]) => v !== '').length;

  const load = useCallback(() => {
    setLoading(true);
    const params = { ...f, portee, sort, dir, page, per_page: PER };
    Object.keys(params).forEach(k => { if (!params[k] && params[k] !== 0) delete params[k]; });
    contenants.list(params)
      .then(data => { setResult(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [f, portee, sort, dir, page]);

  const debounceRef = useRef(null);
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(load, 250);
    return () => clearTimeout(debounceRef.current);
  }, [load]);

  function handleSort(col) {
    if (sort === col) setDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSort(col); setDir('asc'); }
    setPage(1);
  }

  function setFilter(key, val) { setF(prev => ({ ...prev, [key]: val })); setPage(1); }
  function clearAll() { setF(Object.fromEntries(Object.keys(f).map(k => [k, '']))); setPage(1); }


  return (
    <div className={styles.page}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <h1 className={styles.title}>Fûts</h1>
          {activeFilters > 0 && (
            <span className="badge badge-primary">{activeFilters} filtre{activeFilters > 1 ? 's' : ''}</span>
          )}
        </div>
        <div className={styles.toolbarRight}>
          <input
            className="input"
            style={{ width: 240 }}
            placeholder="N° fût, lot, isagri…"
            value={f.search}
            onChange={e => setFilter('search', e.target.value)}
          />
          <button className="btn btn-ghost btn-sm" onClick={() => setPanelOpen(o => !o)}>
            {panelOpen ? 'Masquer filtres' : 'Filtres'}
          </button>
          <Link to="/futs/nouveau" className="btn btn-primary btn-sm">+ Nouveau fût</Link>
        </div>
      </div>

      <div className={styles.layout}>
        {/* Panneau filtres */}
        {panelOpen && (
          <aside className={styles.filterPanel}>
            <div className={styles.filterHeader}>
              <span className="section-title" style={{ margin: 0 }}>Filtres</span>
              {activeFilters > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={clearAll}>Effacer</button>
              )}
            </div>

            <div className={styles.filterSection}>
              <p className={styles.filterGroupLabel}>Contenant</p>
              <div className={styles.filterField}>
                <label className="label">État</label>
                <select className="select" value={f.etat} onChange={e => setFilter('etat', e.target.value)}>
                  <option value="">Tous</option>
                  {ETATS.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">Origine</label>
                <select className="select" value={f.origine} onChange={e => setFilter('origine', e.target.value)}>
                  <option value="">Toutes</option>
                  {(refs.origine || []).map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">Imprégnation</label>
                <select className="select" value={f.impregnation} onChange={e => setFilter('impregnation', e.target.value)}>
                  <option value="">Toutes</option>
                  {(refs.impregnation || []).map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">Fournisseur</label>
                <select className="select" value={f.fournisseur} onChange={e => setFilter('fournisseur', e.target.value)}>
                  <option value="">Tous</option>
                  {(refs.fournisseur || []).map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">Salle</label>
                <select className="select" value={f.salle_id} onChange={e => setFilter('salle_id', e.target.value)}>
                  <option value="">Toutes</option>
                  {salles.map(s => <option key={s.id} value={s.id}>{s.nom} ({s.code})</option>)}
                </select>
              </div>
              <div className={styles.filterRange}>
                <div className={styles.filterField}>
                  <label className="label">Contenance min (L)</label>
                  <input className="input" type="number" step="0.01" value={f.contenance_min} onChange={e => setFilter('contenance_min', e.target.value)} placeholder="0" />
                </div>
                <div className={styles.filterField}>
                  <label className="label">Contenance max (L)</label>
                  <input className="input" type="number" step="0.01" value={f.contenance_max} onChange={e => setFilter('contenance_max', e.target.value)} placeholder="∞" />
                </div>
              </div>
              <div className={styles.filterRange}>
                <div className={styles.filterField}>
                  <label className="label">Volume min (L)</label>
                  <input className="input" type="number" step="0.01" value={f.volume_min} onChange={e => setFilter('volume_min', e.target.value)} placeholder="0" />
                </div>
                <div className={styles.filterField}>
                  <label className="label">Volume max (L)</label>
                  <input className="input" type="number" step="0.01" value={f.volume_max} onChange={e => setFilter('volume_max', e.target.value)} placeholder="∞" />
                </div>
              </div>
              <div className={styles.filterRange}>
                <div className={styles.filterField}>
                  <label className="label">Degré min (%)</label>
                  <input className="input" type="number" step="0.1" value={f.degre_min} onChange={e => setFilter('degre_min', e.target.value)} />
                </div>
                <div className={styles.filterField}>
                  <label className="label">Degré max (%)</label>
                  <input className="input" type="number" step="0.1" value={f.degre_max} onChange={e => setFilter('degre_max', e.target.value)} />
                </div>
              </div>
              <div className={styles.filterRange}>
                <div className={styles.filterField}>
                  <label className="label">Réception du</label>
                  <input className="input" type="date" value={f.date_reception_debut} onChange={e => setFilter('date_reception_debut', e.target.value)} />
                </div>
                <div className={styles.filterField}>
                  <label className="label">au</label>
                  <input className="input" type="date" value={f.date_reception_fin} onChange={e => setFilter('date_reception_fin', e.target.value)} />
                </div>
              </div>
            </div>

            <div className={styles.filterSection}>
              <div className={styles.filterGroupHeader}>
                <p className={styles.filterGroupLabel}>Produit associé</p>
                <div className={styles.porteeToggle}>
                  <label className={styles.porteeLabel}>
                    <input type="radio" name="portee" value="dominant" checked={portee === 'dominant'} onChange={() => { setPortee('dominant'); setPage(1); }} />
                    Origine dominante
                  </label>
                  <label className={styles.porteeLabel}>
                    <input type="radio" name="portee" value="toutes" checked={portee === 'toutes'} onChange={() => { setPortee('toutes'); setPage(1); }} />
                    Toutes origines
                  </label>
                </div>
              </div>
              <div className={styles.filterField}>
                <label className="label">Nature</label>
                <select className="select" value={f.nature} onChange={e => setFilter('nature', e.target.value)}>
                  <option value="">Toutes</option>
                  {(refs.nature || []).map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">Catégorie</label>
                <select className="select" value={f.categorie} onChange={e => setFilter('categorie', e.target.value)}>
                  <option value="">Toutes</option>
                  {(refs.categorie || []).map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">Origine produit</label>
                <select className="select" value={f.origine_produit} onChange={e => setFilter('origine_produit', e.target.value)}>
                  <option value="">Toutes</option>
                  {(refs.origine || []).map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">Distillerie</label>
                <select className="select" value={f.distillerie} onChange={e => setFilter('distillerie', e.target.value)}>
                  <option value="">Toutes</option>
                  {(refs.distillerie || []).map(o => <option key={o.id} value={o.valeur}>{o.valeur}</option>)}
                </select>
              </div>
              <div className={styles.filterField}>
                <label className="label">N° de lot</label>
                <input className="input" value={f.num_lot} onChange={e => setFilter('num_lot', e.target.value)} placeholder="Partiel ok" />
              </div>
              <div className={styles.filterField}>
                <label className="label">N° isagri</label>
                <input className="input" value={f.num_isagri} onChange={e => setFilter('num_isagri', e.target.value)} />
              </div>
              <div className={styles.filterRange}>
                <div className={styles.filterField}>
                  <label className="label">Distillation du</label>
                  <input className="input" type="date" value={f.date_distillation_debut} onChange={e => setFilter('date_distillation_debut', e.target.value)} />
                </div>
                <div className={styles.filterField}>
                  <label className="label">au</label>
                  <input className="input" type="date" value={f.date_distillation_fin} onChange={e => setFilter('date_distillation_fin', e.target.value)} />
                </div>
              </div>
              <div className={styles.filterRange}>
                <div className={styles.filterField}>
                  <label className="label">Degré produit min</label>
                  <input className="input" type="number" step="0.1" value={f.degre_produit_min} onChange={e => setFilter('degre_produit_min', e.target.value)} />
                </div>
                <div className={styles.filterField}>
                  <label className="label">Degré produit max</label>
                  <input className="input" type="number" step="0.1" value={f.degre_produit_max} onChange={e => setFilter('degre_produit_max', e.target.value)} />
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Résultats */}
        <div className={styles.results}>
          {/* Agrégats */}
          {result && (
            <div className={styles.aggregats}>
              <div className={styles.aggregat}>
                <span className={styles.agLabel}>Fûts</span>
                <span className={`${styles.agValue} mono`}>{result.aggregats.nb_futs ?? '—'}</span>
              </div>
              <div className={styles.aggregat}>
                <span className={styles.agLabel}>Volume total</span>
                <span className={`${styles.agValue} mono`}>{fmt(result.aggregats.volume_total)} <span className={styles.agUnit}>L</span></span>
              </div>
              <div className={styles.aggregat}>
                <span className={styles.agLabel}>LAP total</span>
                <span className={`${styles.agValue} mono`}>{fmt(result.aggregats.lap_total)} <span className={styles.agUnit}>L alc.</span></span>
              </div>
              <div className={`${styles.aggregat} ${styles.agHighlight}`}>
                <span className={styles.agLabel}>Valeur totale</span>
                <span className={`${styles.agValue} mono`}>{fmt(result.aggregats.valeur_totale)} <span className={styles.agUnit}>€</span></span>
              </div>
            </div>
          )}

          {loading && <div className={styles.loadingBar} />}

          {/* Table */}
          <div className={`card ${styles.tableCard}`}>
            {!result || !result.data.length ? (
              <div className="empty-state">
                <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" /></svg>
                <p className="empty-state-title">Aucun fût trouvé</p>
                <p className="empty-state-desc">Aucun fût ne correspond aux critères sélectionnés.</p>
                {activeFilters > 0 && <button className="btn btn-secondary btn-sm" onClick={clearAll}>Effacer les filtres</button>}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <SortHeader col="numero" label="N° fût" />
                      <th>État</th>
                      <th>Origine dominante</th>
                      <th>Remplissage</th>
                      <SortHeader col="degre_actuel" label="Degré" right />
                      <SortHeader col="volume_actuel" label="Volume (L)" right />
                      <SortHeader col="lap_actuel" label="LAP (L)" right />
                      <th style={{ textAlign: 'right' }}>Valeur (€)</th>
                      <th>Emplacement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.data.map(row => (
                      <tr key={row.id} onClick={() => navigate(`/futs/${row.id}`)}>
                        <td style={{ fontWeight: 600 }}>{row.numero}</td>
                        <td><EtatBadge etat={row.etat} /></td>
                        <td style={{ color: 'var(--c-ink-muted)', fontSize: 'var(--text-sm)' }}>
                          {row.dom_nature && <span>{row.dom_nature}</span>}
                          {row.dom_origine && <span style={{ marginLeft: 4 }}>· {row.dom_origine}</span>}
                        </td>
                        <td><FillBar pct={row.remplissage || 0} /></td>
                        <td className="mono" style={{ textAlign: 'right' }}>{fmt(row.degre_actuel, 1)}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{fmt(row.volume_actuel)}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{fmt(row.lap_actuel)}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{fmt(row.valeur)}</td>
                        <td>{row.emp_code ? <span className="emp-code">{row.emp_code}</span> : <span style={{ color: 'var(--c-border-strong)' }}>—</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {result && result.total > PER && (
            <div className={styles.paginationRow}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--c-ink-muted)' }}>
                {result.total} résultats · page {page} / {Math.ceil(result.total / PER)}
              </span>
              <div className="pagination">
                <button className="page-btn" onClick={() => setPage(1)} disabled={page === 1}>«</button>
                <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
                <span>{page}</span>
                <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(result.total / PER)}>›</button>
                <button className="page-btn" onClick={() => setPage(Math.ceil(result.total / PER))} disabled={page >= Math.ceil(result.total / PER)}>»</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  function SortHeader({ col, label, right }) {
    const active = sort === col;
    return (
      <th className="sortable" onClick={() => handleSort(col)} style={right ? { textAlign: 'right' } : {}}>
        {label}{active ? (dir === 'asc' ? ' ↑' : ' ↓') : ''}
      </th>
    );
  }
}

function EtatBadge({ etat }) {
  const labels = { 1: 'Actif', 2: 'En cours', 3: 'Vide', 4: 'Archivé' };
  const classes = { 1: 'badge-success', 2: 'badge-primary', 3: 'badge-neutral', 4: 'badge-neutral' };
  return <span className={`badge ${classes[etat] || 'badge-neutral'}`}>{labels[etat] || `État ${etat}`}</span>;
}
