import { NavLink, Outlet } from 'react-router-dom';

const ETAT_LABELS = ['', 'Plein', 'Vide', 'En attente', 'Archivé'];

export default function Layout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>🛢 Chai</h1>
          <span>Gestion de stock</span>
        </div>
        <nav>
          <NavItem to="/"         icon="📊" label="Tableau de bord" end />
          <NavItem to="/futs"     icon="🛢" label="Fûts" />
          <NavItem to="/produits" icon="📦" label="Produits" />

          <div className="nav-section">Opérations</div>
          <div className="nav-sub">
            <NavItem to="/operations/entonnage"   icon="⬇️" label="Entonnage" />
            <NavItem to="/operations/transfert"   icon="↔️" label="Transfert" />
            <NavItem to="/operations/deplacement" icon="🚚" label="Déplacement" />
            <NavItem to="/operations/assemblage"  icon="🔀" label="Assemblage" />
            <NavItem to="/operations/inventaire"  icon="📋" label="Inventaire" />
            <NavItem to="/operations"             icon="📜" label="Historique" end />
          </div>

          <div className="nav-section">Autre</div>
          <NavItem to="/cuvees"     icon="🍶" label="Cuvées" />
          <NavItem to="/parametres" icon="⚙️" label="Paramètres" />
        </nav>
      </aside>

      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}

function NavItem({ to, icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
    >
      <span className="icon">{icon}</span>
      {label}
    </NavLink>
  );
}
