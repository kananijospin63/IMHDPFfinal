// Présentation des membres.
import { useState } from 'react';
import PageHeader from '../../components/public/PageHeader.jsx';
import PersonCard from '../../components/public/PersonCard.jsx';
import Pagination from '../../components/public/Pagination.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { listMembres } from '../../services/directoryService.js';
import { PAGE_INTROS } from '../../utils/content.js';

export default function MembresPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useApiResource(() => listMembres({ page, limit: 12 }), [page]);

  return (
    <>
      <PageHeader {...PAGE_INTROS.membres} />

      <section className="section">
        <div className="container">
          {loading && <LoadingState label="Chargement des membres…" />}

          {!loading && error && <ErrorState message={error} onRetry={() => setPage(1)} />}

          {!loading && !error && data?.items?.length === 0 && (
            <EmptyState
              icon="bi-people"
              title="Aucun membre publié pour le moment"
              text="Les fiches des membres seront affichées ici dès leur publication par l’administration."
            />
          )}

          {!loading && !error && data?.items?.length > 0 && (
            <>
              <div className="row g-4">
                {data.items.map((membre) => (
                  <div className="col-sm-6 col-lg-4 col-xl-3" key={membre.id}>
                    <PersonCard person={membre} roleLabel={membre.qualite} badge="Membre" />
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
