// Détail d'une publication.
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import ShareBar from '../../components/public/ShareBar.jsx';
import CommentSection from '../../components/public/CommentSection.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { useI18n } from '../../i18n/LanguageContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { getPublication } from '../../services/publicationService.js';
import { formatDate, toParagraphs } from '../../utils/format.js';

// Balises autorisees dans le contenu d'une publication. Le serveur filtre deja
// (`sanitizeHtml.js`) ; ce second passage protege les contenus plus anciens
// enregistres avant l'arrivee de l'editeur enrichi.
const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'h2', 'h3', 'h4',
  'ul', 'ol', 'li', 'blockquote', 'span', 'div', 'a',
];
const ALLOWED_ATTR = ['href', 'title', 'target', 'rel', 'style'];

/** Vrai si le contenu contient du balisage (nouvelle mise en forme). */
function hasMarkup(html) {
  return typeof html === 'string' && /<\/?[a-z][\s\S]*>/i.test(html);
}

export default function PublicationDetailPage() {
  const { slug } = useParams();
  const { t, lang } = useI18n();
  const { data: publication, loading, error } = useApiResource(
    () => getPublication(slug),
    [slug]
  );

  // Le contenu est nettoye une seule fois par publication chargee.
  const contenuHtml = useMemo(() => {
    if (!publication?.contenu) return '';
    return DOMPurify.sanitize(publication.contenu, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'img'],
    });
  }, [publication?.contenu]);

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
            <Link to="/publications" className="btn btn-mhdp-ghost btn-sm">
              <i className="bi bi-arrow-left me-2" aria-hidden="true" />
              Retour aux actualités
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const paragraphs = toParagraphs(publication.contenu);
  const date = formatDate(publication.datePublication || publication.createdAt, {}, lang);
  const imageUrl = resolveAssetUrl(publication.imageCouverture ?? publication.image_couverture);
  // Selon la version de l'API deployee, Sequelize serialise ces deux champs en
  // camelCase (attributs du modele) ou en snake_case (colonnes brutes ajoutees
  // par la migration quand le modele n'a pas encore ete redeploye). On accepte
  // les deux pour que le fond s'affiche dans tous les cas.
  const fondSource = publication.imageFond ?? publication.image_fond;
  const fondOpaciteSource = publication.imageFondOpacite ?? publication.image_fond_opacite;
  const fondUrl = resolveAssetUrl(fondSource);
  const fondOpacite = Number.isFinite(Number(fondOpaciteSource))
    ? Number(fondOpaciteSource)
    : 30;

  return (
    <>
      <section className="page-header page-header-compact">
        <div className="container">
          <nav aria-label={t('publications.breadcrumbLabel')} className="page-breadcrumb">
            <Link to="/">{t('nav.home')}</Link>
            <span aria-hidden="true">/</span>
            <Link to="/publications">{t('nav.publications')}</Link>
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
              {publication.vues}{' '}
              {publication.vues > 1 ? t('publications.viewsPlural') : t('publications.views')}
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

          <div
            className={`publication-body ${fondUrl ? 'publication-body--fond' : ''}`.trim()}
            style={
              fondUrl
                ? {
                    // L'image est posee en fond, sous un voile blanc dont
                    // l'opacite est reglable depuis l'administration : le texte
                    // reste lisible quelle que soit la photo choisie.
                    backgroundImage: `linear-gradient(rgba(255,255,255,${
                      Math.max(0, 100 - fondOpacite) / 100
                    }), rgba(255,255,255,${Math.max(0, 100 - fondOpacite) / 100})), url("${fondUrl}")`,
                  }
                : undefined
            }
          >
            {hasMarkup(publication.contenu) ? (
              // Contenu mis en forme : rendu HTML deja assaini ci-dessus.
              <div dangerouslySetInnerHTML={{ __html: contenuHtml }} />
            ) : (
              // Ancien contenu en texte brut : un paragraphe par ligne vide.
              paragraphs.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)
            )}
          </div>

          <ShareBar title={publication.titre} summary={publication.resume || ''} />

          <hr className="my-5" />

          <CommentSection slug={publication.slug} />

          <hr className="my-5" />

          <div className="d-flex flex-wrap justify-content-between gap-3">
            <Link to="/publications" className="btn btn-mhdp-ghost btn-sm">
              <i className="bi bi-arrow-left me-2" aria-hidden="true" />
              {t('publications.detailBack')}
            </Link>
            <Link to="/publications" className="btn btn-mhdp-primary btn-sm">
              <i className="bi bi-grid me-2" aria-hidden="true" />
              {t('publications.detailGrid')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
