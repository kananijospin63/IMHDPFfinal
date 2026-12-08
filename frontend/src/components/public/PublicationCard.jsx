// Carte d'aperçu d'une publication.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/LanguageContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { formatDate, truncate } from '../../utils/format.js';

export default function PublicationCard({ publication }) {
  const { lang } = useI18n();
  const { titre, slug, resume, categorie, datePublication, createdAt, imageCouverture, vues } =
    publication;
  const date = formatDate(datePublication || createdAt, {}, lang);
  const imageUrl = resolveAssetUrl(imageCouverture);
  // Une image manquante ou supprimée retombe sur le visuel dégradé.
  const [imageBroken, setImageBroken] = useState(false);
  const showImage = Boolean(imageUrl) && !imageBroken;

  return (
    <article className="card-mhdp publication-card h-100">
      <Link to={`/publications/${slug}`} className="publication-card-media" aria-hidden="true" tabIndex={-1}>
        {showImage ? (
          <img src={imageUrl} alt="" loading="lazy" onError={() => setImageBroken(true)} />
        ) : (
          <span className="publication-card-placeholder">
            <i className="bi bi-journal-text" aria-hidden="true" />
          </span>
        )}
      </Link>

      <div className="p-4 d-flex flex-column flex-grow-1">
        <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
          <span className="badge-mhdp text-capitalize">{categorie || 'actualité'}</span>
          {date && <small className="text-mhdp-muted">{date}</small>}
        </div>

        <h2 className="h6 mb-2">
          <Link to={`/publications/${slug}`} className="text-reset">
            {titre}
          </Link>
        </h2>

        <p className="small text-mhdp-muted mb-0">{truncate(resume, 140)}</p>

        <div className="publication-card-actions mt-auto pt-3">
          <Link to={`/publications/${slug}`} className="btn btn-mhdp-primary btn-sm">
            <i className="bi bi-eye me-2" aria-hidden="true" />
            Voir
          </Link>
          {typeof vues === 'number' && (
            <span className="small text-mhdp-muted">
              <i className="bi bi-graph-up me-1" aria-hidden="true" />
              {vues} vue{vues > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
