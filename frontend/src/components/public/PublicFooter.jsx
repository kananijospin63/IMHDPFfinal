// Pied de page public : identité, plan du site, contact + barre fixe de bas d'écran.
import { Link } from 'react-router-dom';
import logo from '../../assets/images/logo-mhdp.webp';
import { FOOTER_LINKS, ORGANIZATION } from '../../utils/constants.js';
import SocialLinks from './SocialLinks.jsx';

export default function PublicFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="mhdp-footer pt-5">
        <div className="container">
          <div className="row g-4 pb-4">
            <div className="col-12 col-lg-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="mhdp-brand-mark mhdp-brand-mark-lg" aria-hidden="true">
                  <img src={logo} alt="Logo MHDP" className="mhdp-brand-logo" />
                </span>
                <div>
                  <h5 className="mb-0">{ORGANIZATION.name}</h5>
                  <small className="text-mhdp-gold">{ORGANIZATION.fullName}</small>
                </div>
              </div>
              <p className="mb-3" style={{ maxWidth: '38ch' }}>
                {ORGANIZATION.tagline}. Nous agissons pour la protection des personnes vulnérables
                et la promotion de la dignité humaine.
              </p>
              <SocialLinks />
              <Link to="/admin/connexion" className="small d-inline-flex align-items-center mt-3">
                <i className="bi bi-shield-lock me-2" aria-hidden="true" />
                Espace administration
              </Link>
            </div>

            <div className="col-6 col-lg-2">
              <h6 className="text-uppercase small fw-bold mb-3">Organisation</h6>
              <ul className="list-unstyled d-grid gap-2 mb-0">
                {FOOTER_LINKS.organization.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-6 col-lg-2">
              <h6 className="text-uppercase small fw-bold mb-3">Le réseau</h6>
              <ul className="list-unstyled d-grid gap-2 mb-0">
                {FOOTER_LINKS.people.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-12 col-lg-4">
              <h6 className="text-uppercase small fw-bold mb-3">Contact</h6>
              <ul className="list-unstyled d-grid gap-2 mb-0">
                <li>
                  <i className="bi bi-geo-alt me-2 text-mhdp-gold" aria-hidden="true" />
                  {ORGANIZATION.address}
                </li>
                <li>
                  <i className="bi bi-envelope me-2 text-mhdp-gold" aria-hidden="true" />
                  <a href={`mailto:${ORGANIZATION.email}`}>{ORGANIZATION.email}</a>
                </li>
                <li>
                  <i className="bi bi-telephone me-2 text-mhdp-gold" aria-hidden="true" />
                  <a href={`tel:${ORGANIZATION.phone.replace(/\s/g, '')}`}>{ORGANIZATION.phone}</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {/* Barre visible en permanence en bas de l'écran pendant le défilement. */}
      <div className="mhdp-sticky-bar">
        <Link to="/" className="mhdp-sticky-brand">
          <img src={logo} alt="" className="mhdp-sticky-logo" />
          <span>{ORGANIZATION.name}</span>
        </Link>

        <div className="mhdp-sticky-bar-links">
          <a href={`mailto:${ORGANIZATION.email}`}>
            <i className="bi bi-envelope" aria-hidden="true" />
            <span className="hide-xs">Contact</span>
          </a>
          <Link to="/verification">
            <i className="bi bi-qr-code-scan" aria-hidden="true" />
            <span className="hide-xs">Vérifier une carte</span>
          </Link>
          <button
            type="button"
            className="top-link"
            onClick={scrollToTop}
            aria-label="Revenir en haut de la page"
          >
            <i className="bi bi-arrow-up" aria-hidden="true" />
            <span className="hide-xs">Haut</span>
          </button>
        </div>
      </div>
    </>
  );
}
