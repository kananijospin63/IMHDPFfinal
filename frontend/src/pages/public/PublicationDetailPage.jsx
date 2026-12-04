// Détail d'une publication.
import { Link, useParams } from 'react-router-dom';
import { ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import ShareBar from '../../components/public/ShareBar.jsx';
import CommentSection from '../../components/public/CommentSection.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { resolveAssetUrl } from '../../services/api.js';
import { getPublication } from '../../services/publicationService.js';
import { formatDate, toParagraphs } from '../../utils/format.js';

export default function PublicationDetailPage() {
  const { slug } = useParams();
  const { data: publication, loading, error } = useApiResource(
    () => getPublication(slug),
    [slug]
  );

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <LoadingState label="Chargement de la publication…" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 760 }}>
          <ErrorState message={error} />
          <div className="text-center mt-4">
            <Link to="/actualites" className="btn btn-mhdp-ghost btn-sm">
              <i className="bi bi-arrow-left me-2" aria-hidden="true" />
              Retour aux actualités
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const paragraphs = toParagraphs(publication.contenu);
  const date = formatDate(publication.datePublication || publication.createdAt);
  const imageUrl = resolveAssetUrl(publication.imageCouverture);

  return (
    <>
      <section className="page-header page-header-compact">
        <div className="container">
          <nav aria-label="Fil d’Ariane" className="page-breadcrumb">
            <Link to="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <Link to="/actualites">Actualités</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{publication.titre}</span>
          </nav>

          <span className="badge-mhdp text-capitalize mb-3">{publication.categorie}</span>
          <h1>{publication.titre}</h1>

          <div className="d-flex flex-wrap gap-3 mt-3 small" style={{ color: 'rgba(255,255,255,0.7)' }}>
            {date && (
              <span>
                <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                {date}
              </span>
            )}
            {publication.auteur?.nom && (
              <span>
                <i className="bi bi-person me-1" aria-hidden="true" />
                {publication.auteur.nom}
              </span>
            )}
            <span>
              <i className="bi bi-eye me-1" aria-hidden="true" />
              {publication.vues} consultation{publication.vues > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          {imageUrl && (
            <img
              src={imageUrl}
              alt={publication.titre}
              className="img-fluid rounded-4 mb-4 w-100 publication-detail-cover"
              style={{ maxHeight: 420, objectFit: 'cover' }}
            />
          )}

          {publication.resume && (
            <p className="lead text-mhdp-muted border-start border-4 ps-3 mb-4">
              {publication.resume}
            </p>
          )}

          <div className="publication-body">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>

          <ShareBar title={publication.titre} summary={publication.resume || ''} />

          <hr className="my-5" />

          <CommentSection slug={publication.slug} />

          <hr className="my-5" />

          <div className="d-flex flex-wrap justify-content-between gap-3">
            <Link to="/actualites" className="btn btn-mhdp-ghost btn-sm">
              <i className="bi bi-arrow-left me-2" aria-hidden="true" />
              Toutes les actualités
            </Link>
            <Link to="/actualites" className="btn btn-mhdp-primary btn-sm">
              <i className="bi bi-grid me-2" aria-hidden="true" />
              Voir toutes les publications
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
