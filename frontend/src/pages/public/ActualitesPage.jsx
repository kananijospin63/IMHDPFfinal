// Liste des actualités et publications.
import { useEffect, useState } from 'react';
import PageHeader from '../../components/public/PageHeader.jsx';
import PublicationCard from '../../components/public/PublicationCard.jsx';
import Pagination from '../../components/public/Pagination.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { listCategories, listPublications } from '../../services/publicationService.js';
import { PAGE_INTROS } from '../../utils/content.js';

export default function ActualitesPage() {
  const [page, setPage] = useState(1);
  const [categorie, setCategorie] = useState('');
  const [categories, setCategories] = useState([]);

  const { data, loading, error } = useApiResource(
    () => listPublications({ page, limit: 9, categorie: categorie || undefined }),
    [page, categorie]
  );

  useEffect(() => {
    let active = true;
    listCategories()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFilter = (value) => {
    setCategorie(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader {...PAGE_INTROS.actualites} />

      <section className="section">
        <div className="container">
          {categories.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-4" role="group" aria-label="Filtrer par catégorie">
              <button
                type="button"
                className={`btn btn-sm ${categorie === '' ? 'btn-mhdp-primary' : 'btn-mhdp-ghost'}`}
                onClick={() => handleFilter('')}
                aria-pressed={categorie === ''}
              >
                Toutes
              </button>
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`btn btn-sm text-capitalize ${categorie === item ? 'btn-mhdp-primary' : 'btn-mhdp-ghost'}`}
                  onClick={() => handleFilter(item)}
                  aria-pressed={categorie === item}
                >
                  {item}
                </button>
              ))}
            </div>
          )}

          {loading && <LoadingState label="Chargement des publications…" />}

          {!loading && error && <ErrorState message={error} onRetry={() => setPage(1)} />}

          {!loading && !error && data?.items?.length === 0 && (
            <EmptyState
              icon="bi-journal-text"
              title="Aucune publication pour le moment"
              text="Les actualités et communiqués de MHDP seront publiés ici dès leur mise en ligne."
            />
          )}

          {!loading && !error && data?.items?.length > 0 && (
            <>
              <div className="row g-4">
                {data.items.map((publication) => (
                  <div className="col-md-6 col-lg-4" key={publication.id}>
                    <PublicationCard publication={publication} />
                  </div>
                ))}
              </div>
              <Pagination meta={data.meta} onChange={setPage} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
