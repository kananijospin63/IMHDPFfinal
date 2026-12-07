// Projets et réalisations : publications de catégorie « projet ».
import { useState } from 'react';
import PageHeader from '../../components/public/PageHeader.jsx';
import PublicationCard from '../../components/public/PublicationCard.jsx';
import Pagination from '../../components/public/Pagination.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { listPublications } from '../../services/publicationService.js';
import { PAGE_INTROS } from '../../utils/content.js';

const PROJECT_CATEGORY = 'projet';

export default function ProjetsPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useApiResource(
    () => listPublications({ page, limit: 9, categorie: PROJECT_CATEGORY }),
    [page]
  );

  return (
    <>
      <PageHeader {...PAGE_INTROS.projets} />

      <section className="section">
        <div className="container">
          {loading && <LoadingState label="Chargement des projets…" />}

          {!loading && error && <ErrorState message={error} onRetry={() => setPage(1)} />}

          {!loading && !error && data?.items?.length === 0 && (
            <EmptyState
              icon="bi-kanban"
              title="Aucun projet publié pour le moment"
              text="Les projets et réalisations seront publiés ici par l’équipe MHDP depuis l’espace d’administration."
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
