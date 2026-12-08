// Page « Publications » : une vue globale et trois sous-vues du menu
// (Actualités, Rapports, Galeries), avec recherche et filtres par catégorie.
//
// Les publications sont chargées en une fois (le volume d'un site
// institutionnel reste faible) : la recherche et la pagination sont donc
// instantanées, sans aller-retour réseau à chaque frappe.
import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import PageHeader from '../../components/public/PageHeader.jsx';
import Pagination from '../../components/public/Pagination.jsx';
import PublicationCard from '../../components/public/PublicationCard.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { useI18n } from '../../i18n/LanguageContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { listPublications } from '../../services/publicationService.js';
import { formatDate, truncate } from '../../utils/format.js';

const PER_PAGE = 9;

const TABS = [
  { key: 'news', to: '/publications/actualites' },
  { key: 'reports', to: '/publications/rapports' },
  { key: 'galleries', to: '/publications/galeries' },
];

/** Comparaison insensible à la casse et aux accents, pour la recherche. */
function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function isReport(publication) {
  const haystack = `${publication.categorie || ''} ${publication.titre || ''}`;
  return /rapport/i.test(haystack);
}

/** Publication mise en avant, en tête de page. */
function FeaturedPublication({ publication, label, lang }) {
  const imageUrl = resolveAssetUrl(publication.imageCouverture);
  const date = formatDate(publication.datePublication || publication.createdAt, {}, lang);

  return (
    <Link to={`/publications/${publication.slug}`} className="pub-featured">
      <span className="pub-featured-media">
        {imageUrl ? (
          <img src={imageUrl} alt="" loading="eager" />
        ) : (
          <i className="bi bi-journal-text" aria-hidden="true" />
        )}
      </span>
      <span className="pub-featured-body">
        <span className="pub-featured-label">{label}</span>
        <span className="badge-mhdp text-capitalize mb-2">{publication.categorie || 'actualité'}</span>
        <h2>{publication.titre}</h2>
        <p>{truncate(publication.resume, 220)}</p>
        {date && <time className="news-date">{date}</time>}
      </span>
    </Link>
  );
}

export default function PublicationsPage({ view = 'all' }) {
  const { t, lang } = useI18n();
  const [search, setSearch] = useState('');
  const [categorie, setCategorie] = useState('');
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useApiResource(
    () => listPublications({ limit: 100 }),
    []
  );

  const items = useMemo(() => data?.items ?? [], [data]);

  // La même instance de composant est réutilisée d'une sous-vue à l'autre :
  // sans cette remise à zéro, un filtre choisi sur « Toutes » resterait actif
  // en arrivant sur « Rapports » et viderait la liste.
  useEffect(() => {
    setCategorie('');
    setPage(1);
  }, [view]);

  // Publications de la vue courante, avant recherche et filtre : sert à la
  // fois de base de filtrage et de source pour les puces de catégorie.
  const viewItems = useMemo(() => {
    if (view === 'rapports') return items.filter(isReport);
    if (view === 'actualites') return items.filter((item) => !isReport(item));
    return items;
  }, [items, view]);

  // Les puces ne proposent que des catégories réellement présentes dans la
  // vue : la vue « Rapports » n'affiche donc pas de filtre « actualite ».
  const categories = useMemo(() => {
    const unique = new Set(viewItems.map((item) => item.categorie).filter(Boolean));
    return [...unique].sort((a, b) => a.localeCompare(b, 'fr'));
  }, [viewItems]);

  const filtered = useMemo(() => {
    let list = viewItems;

    if (categorie) list = list.filter((item) => item.categorie === categorie);

    const query = normalize(search.trim());
    if (query) {
      list = list.filter((item) => normalize(`${item.titre} ${item.resume}`).includes(query));
    }

    return list;
  }, [viewItems, categorie, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  // La publication à la une n'apparaît que sur la vue complète, sans filtre.
  const showFeatured =
    view === 'all' && !search.trim() && !categorie && currentPage === 1 && filtered.length > 0;
  const featured = showFeatured ? filtered[0] : null;
  const gridItems = showFeatured ? pageItems.slice(1) : pageItems;

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const changeCategorie = (value) => {
    setCategorie((current) => (current === value ? '' : value));
    setPage(1);
  };

  const isGallery = view === 'galeries';
  const emptyTitle =
    view === 'rapports' ? t('publications.emptyReportsTitle') : t('publications.emptyTitle');
  const emptyText =
    view === 'rapports' ? t('publications.emptyReportsText') : t('publications.emptyText');

  return (
    <>
      <PageHeader
        eyebrow={t('publications.eyebrow')}
        title={t('publications.title')}
        lead={t('publications.lead')}
        image="/hero-1.webp"
      />

      <section className="section">
        <div className="container">
          {/* Sous-vues du menu Publications */}
          <nav className="pub-tabs" aria-label={t('publications.title')}>
            <NavLink to="/publications" end className="pub-tab">
              {t('common.all')}
            </NavLink>
            {TABS.map((tab) => (
              <NavLink key={tab.to} to={tab.to} className="pub-tab">
                {t(`publications.${tab.key}`)}
              </NavLink>
            ))}
          </nav>

          {featured && (
            <FeaturedPublication publication={featured} label={t('publications.featured')} lang={lang} />
          )}

          {/* Recherche et filtres : masqués si la vue ne contient rien */}
          {viewItems.length > 0 && (
          <div className="pub-toolbar">
            <div className="pub-search">
              <label className="visually-hidden" htmlFor="pub-search">
                {t('publications.searchLabel')}
              </label>
              <i className="bi bi-search" aria-hidden="true" />
              <input
                id="pub-search"
                type="search"
                value={search}
                onChange={(event) => changeSearch(event.target.value)}
                placeholder={t('publications.searchPlaceholder')}
                aria-label={t('publications.searchLabel')}
              />
            </div>

            {categories.length > 0 && (
              <div className="pub-filters" role="group" aria-label={t('publications.categories')}>
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`pub-chip text-capitalize${categorie === item ? ' is-active' : ''}`}
                    aria-pressed={categorie === item}
                    onClick={() => changeCategorie(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
          )}

          {loading && <LoadingState label={t('publications.loading')} />}

          {!loading && error && (
            <ErrorState message={t('publications.errorText')} onRetry={reload} />
          )}

          {!loading && !error && filtered.length === 0 && (
            <EmptyState
              icon={isGallery ? 'bi-images' : 'bi-journal-text'}
              title={isGallery ? t('publications.galleryEmptyTitle') : emptyTitle}
              text={isGallery ? t('publications.galleryEmptyText') : emptyText}
            />
          )}

          {/* Vue galerie : les images publiées avec les actualités */}
          {!loading && !error && isGallery && filtered.length > 0 && (
            <ul className="pub-gallery">
              {filtered.map((publication) => {
                const imageUrl = resolveAssetUrl(publication.imageCouverture);
                return (
                  <li key={publication.id}>
                    <Link to={`/publications/${publication.slug}`}>
                      <span className="pub-gallery-media">
                        {imageUrl ? (
                          <img src={imageUrl} alt="" loading="lazy" />
                        ) : (
                          <i className="bi bi-image" aria-hidden="true" />
                        )}
                      </span>
                      <span className="pub-gallery-title">{publication.titre}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Vues liste */}
          {!loading && !error && !isGallery && gridItems.length > 0 && (
            <>
              <div className="row g-4">
                {gridItems.map((publication) => (
                  <div className="col-md-6 col-lg-4" key={publication.id}>
                    <PublicationCard publication={publication} />
                  </div>
                ))}
              </div>

              <Pagination
                meta={{
                  page: currentPage,
                  limit: PER_PAGE,
                  total: filtered.length,
                  totalPages,
                }}
                onChange={setPage}
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}
