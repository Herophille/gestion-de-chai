import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import styles from './Layout.module.css';

const NAV = [
  { to: '/futs',        label: 'Fûts' },
  { to: '/produits',    label: 'Produits' },
  { to: '/operations',  label: 'Opérations' },
  { to: '/cuvees',      label: 'Cuvées' },
  { to: '/emplacements',label: 'Emplacements' },
  { to: '/parametres',  label: 'Paramètres' },
];

export default function Layout() {
  return (
    <div className={styles.shell}>
      <header className={styles.navbar}>
        <NavLink to="/" className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true" />
          <span className={styles.brandName}>Gestion de chai</span>
        </NavLink>
        <nav className={styles.nav} aria-label="Navigation principale">
          {NAV.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
