// En-tête public : barre de contact, navigation responsive (avec sous-menu
// Publications), sélecteur de langue et appel au don.
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo-mhdp-original.jpeg';
import { useI18n } from '../../i18n/LanguageContext.jsx';
import { DONATE_LINK, ORGANIZATION, PUBLIC_NAV_ITEMS } from '../../utils/constants.js';

/** Sélecteur FR / EN, présent sur toutes les tailles d'écran. */
function LanguageSwitcher() {
  const { lang, setLang, languages, t } = useI18n();

  return (
    <nav className="mhdp-lang" aria-label={t('header.language')}>
      {languages.map((language, index) => (
        <Fragment key={language.code}>
          {index > 0 && (
            <span className="mhdp-lang-sep" aria-hidden="true">
              /
            </span>
          )}
          <button
            type="button"
            className={`mhdp-lang-btn${lang === language.code ? ' is-active' : ''}`}
            aria-pressed={lang === language.code}
            title={language.label}
            onClick={() => setLang(language.code)}
          >
            {language.short}
          </button>
        </Fragment>
      ))}
    </nav>
  );
}

export default function PublicHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Ferme le menu mobile et les sous-menus à chaque changement de route.
  useEffect(() => {
    setOpen(false);
    setOpenMenu(null);
  }, [location.pathname, location.hash]);

  // Fermeture du sous-menu au clic extérieur et sur Échap.
  useEffect(() => {
    if (!openMenu) return undefined;

    const onPointerDown = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setOpenMenu(null);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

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
            {t('header.claim')}
          </span>
        </div>
      </div>

      <nav className="mhdp-navbar" aria-label={t('nav.mainLabel')}>
        <div className="container">
          {/* Sur mobile : marque + actions sur une ligne, menu en dessous. */}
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

            <div className="mhdp-nav-actions">
              <LanguageSwitcher />

              <Link to={DONATE_LINK.to} className="btn btn-mhdp-gold mhdp-nav-donate">
                <i className="bi bi-heart-fill" aria-hidden="true" />
                <span className="d-none d-sm-inline">{t('nav.donate')}</span>
                <span className="visually-hidden d-sm-none">{t('nav.donate')}</span>
              </Link>

              <button
                type="button"
                className="mhdp-menu-toggle d-lg-none"
                aria-expanded={open}
                aria-controls="mhdp-main-menu"
                aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
                onClick={() => setOpen((value) => !value)}
              >
                <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
              </button>
            </div>

            <div
              id="mhdp-main-menu"
              className={`mhdp-nav-collapse d-lg-flex align-items-lg-center gap-lg-1 ${open ? 'd-block' : 'd-none'}`}
              ref={dropdownRef}
            >
              {PUBLIC_NAV_ITEMS.map((item) =>
                item.children ? (
                  <div
                    key={item.key}
                    className={`mhdp-nav-item${openMenu === item.key ? ' is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className={`mhdp-nav-link mhdp-nav-trigger d-block d-lg-inline-flex ${
                        location.pathname.startsWith(item.to) ? 'active' : ''
                      }`}
                      aria-expanded={openMenu === item.key}
                      onClick={() =>
                        setOpenMenu((current) => (current === item.key ? null : item.key))
                      }
                    >
                      {t(`nav.${item.key}`)}
                      <i className="bi bi-chevron-down mhdp-nav-caret" aria-hidden="true" />
                    </button>

                    <div className="mhdp-nav-submenu">
                      <NavLink to={item.to} end className="mhdp-nav-sublink">
                        {t(`nav.${item.key}`)}
                        <span className="visually-hidden"> — {t('common.seeAll')}</span>
                      </NavLink>
                      {item.children.map((child) => (
                        <NavLink key={child.to} to={child.to} className="mhdp-nav-sublink">
                          {t(`nav.${child.key}`)}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `mhdp-nav-link d-block d-lg-inline-block ${isActive ? 'active' : ''}`
                    }
                  >
                    {t(`nav.${item.key}`)}
                  </NavLink>
                )
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
