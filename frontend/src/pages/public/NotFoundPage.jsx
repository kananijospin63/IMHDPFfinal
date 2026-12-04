// Page 404.
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container text-center" style={{ maxWidth: 620 }}>
        <span className="badge-mhdp mb-3">Erreur 404</span>
        <h1 className="section-title">Page introuvable</h1>
        <p className="section-lead mx-auto">
          La page demandée n’existe pas ou a été déplacée. Utilisez le menu pour poursuivre votre
          navigation.
        </p>
        <Link to="/" className="btn btn-mhdp-primary mt-3">
          <i className="bi bi-arrow-left me-2" aria-hidden="true" />
          Retour à l’accueil
        </Link>
      </div>
    </section>
  );
}
