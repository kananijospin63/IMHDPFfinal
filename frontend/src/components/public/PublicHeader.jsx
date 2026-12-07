// En-tête public : barre de contact, navigation responsive, identité MHDP.
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo-mhdp.webp';
import { ORGANIZATION, PUBLIC_NAV_ITEMS } from '../../utils/constants.js';

export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // Ferme le menu mobile à chaque changement de route.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header className="mhdp-header">
      <div className="mhdp-topbar d-none d-md-block">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex flex-wrap gap-3">
            <span>
              <i className="bi bi-envelope me-1" aria-hidden="true" />
              <a href={`mailto:${ORGANIZATION.email}`}>{ORGANIZATION.email}</a>
            </span>
            <span>
              <i className="bi bi-telephone me-1" aria-hidden="true" />
              <a href={`tel:${ORGANIZATION.phone.replace(/\s/g, '')}`}>{ORGANIZATION.phone}</a>
            </span>
          </div>
          <span className="mhdp-topbar-claim d-inline-flex align-items-center gap-2">
            <i className="bi bi-shield-check" aria-hidden="true" />
            Protection et dignité pour tous
          </span>
        </div>
      </div>

      <nav className="mhdp-navbar" aria-label="Navigation principale">
        <div className="container">
          {/* Sur mobile : marque + bouton sur une ligne, menu en dessous (flex-wrap). */}
          <div className="mhdp-nav-inner">
            <Link to="/" className="mhdp-brand">
              <span className="mhdp-brand-mark" aria-hidden="true">
                <img src={logo} alt="Logo MHDP" className="mhdp-brand-logo" />
              </span>
              <span className="mhdp-brand-text">
                <strong>{ORGANIZATION.name}</strong>
                <span>Human Dignity &amp; Protection</span>
              </span>
            </Link>

            <button
              type="button"
              className="mhdp-menu-toggle d-lg-none"
              aria-expanded={open}
              aria-controls="mhdp-main-menu"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
              onClick={() => setOpen((value) => !value)}
            >
              <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
            </button>

            <div
              id="mhdp-main-menu"
              className={`mhdp-nav-collapse d-lg-flex align-items-lg-center gap-lg-1 ${open ? 'd-block' : 'd-none'}`}
            >
              {PUBLIC_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `mhdp-nav-link d-block d-lg-inline-block ${isActive ? 'active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/verification"
                className="mhdp-nav-cta btn btn-mhdp-primary btn-sm ms-lg-3 mt-3 mt-lg-0"
              >
                <i className="bi bi-qr-code-scan me-2" aria-hidden="true" />
                Vérifier une carte
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
