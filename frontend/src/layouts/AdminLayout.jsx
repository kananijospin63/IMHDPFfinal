// Layout de l'administration : barre latérale, en-tête, contenu.
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/images/logo-mhdp-original.jpeg';
import useAuth from '../hooks/useAuth.js';
import useAdminBadges from '../hooks/useAdminBadges.js';
import AdminAvatar from '../components/admin/AdminAvatar.jsx';
import { ADMIN_NAV_ITEMS, ADMIN_ROLE_LABELS, ORGANIZATION } from '../utils/constants.js';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState([]);
  const { admin, logout } = useAuth();
  const badges = useAdminBadges();
  const navigate = useNavigate();
  const location = useLocation();

  // Compteur rouge par entree du menu (messages non lus, commentaires a moderer).
  const badgeFor = (item) => {
    if (item.badge === 'messages') return badges.messages;
    if (item.badge === 'commentaires') return badges.commentaires;
    return 0;
  };

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/admin/connexion', { replace: true });
  };

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-backdrop d-lg-none"
          aria-label="Fermer le menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}
        aria-label="Navigation administration"
      >
        <div className="d-flex align-items-center justify-content-between px-3 py-3">
          <Link to="/admin" className="d-flex align-items-center gap-2 text-decoration-none">
            <span className="mhdp-brand-mark" aria-hidden="true">
              <img src={logo} alt="Logo MHDP" className="mhdp-brand-logo" />
            </span>
            <span>
              <strong className="d-block text-white lh-1">{ORGANIZATION.name}</strong>
              <small className="text-mhdp-gold" style={{ fontSize: '0.7rem' }}>
                Administration
              </small>
            </span>
          </Link>
          <button
            type="button"
            className="btn btn-sm text-white d-lg-none"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <nav className="admin-nav flex-grow-1 px-2">
          {ADMIN_NAV_ITEMS.filter(
            (item) => !item.roles || item.roles.includes(admin?.role)
          ).map((item) => {
            if (item.children) {
              const isOpen =
                openMenus.includes(item.to) || location.pathname.startsWith(`${item.to}/`);
              return (
                <div className="admin-nav-group" key={item.to}>
                  <button
                    type="button"
                    className={`admin-nav-link admin-nav-parent ${
                      location.pathname.startsWith(item.to) ? 'is-active' : ''
                    }`}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenMenus((previous) =>
                        previous.includes(item.to)
                          ? previous.filter((value) => value !== item.to)
                          : [...previous, item.to]
                      )
                    }
                  >
                    <i className={`bi ${item.icon}`} aria-hidden="true" />
                    <span>{item.label}</span>
                    <i
                      className={`bi bi-chevron-down admin-nav-caret ${isOpen ? 'is-open' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="admin-nav-children">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          end={child.to === item.to}
                          className={({ isActive }) =>
                            `admin-nav-child ${isActive ? 'is-active' : ''}`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
              >
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                <span>{item.label}</span>
                {badgeFor(item) > 0 && (
                  <span
                    className="admin-nav-badge"
                    aria-label={`${badgeFor(item)} en attente`}
                    title={`${badgeFor(item)} en attente`}
                  >
                    {badgeFor(item) > 99 ? '99+' : badgeFor(item)}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <Link
            to="/admin/profil"
            className="d-flex align-items-center gap-2 mb-3 text-decoration-none admin-profil-link"
            title="Voir et modifier mon profil"
          >
            <AdminAvatar admin={admin} />
            <span className="text-truncate flex-grow-1">
              <strong className="d-block text-white small text-truncate">{admin?.nom}</strong>
              <small style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem' }}>
                {ADMIN_ROLE_LABELS[admin?.role] || admin?.role}
              </small>
            </span>
            <i className="bi bi-gear-fill text-white-50" aria-hidden="true" />
          </Link>
          <button type="button" className="btn btn-sm btn-deconnexion w-100" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
            Se déconnecter
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar px-3 px-lg-4 py-2">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="mhdp-menu-toggle d-lg-none"
                onClick={() => setSidebarOpen(true)}
                aria-label="Ouvrir le menu"
                aria-expanded={sidebarOpen}
              >
                <i className="bi bi-list" aria-hidden="true" />
              </button>
              <span className="fw-semibold">Administration</span>
            </div>

            <div className="d-flex align-items-center gap-3">
              <Link
                to="/"
                className="small text-mhdp-muted d-none d-sm-inline-flex align-items-center gap-1"
              >
                <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                Voir le site
              </Link>
              <Link
                to="/admin/profil"
                className="d-none d-md-inline-flex align-items-center gap-2 text-decoration-none"
                title="Voir et modifier mon profil"
              >
                <AdminAvatar admin={admin} size="sm" />
                <span className="small">{admin?.email}</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
