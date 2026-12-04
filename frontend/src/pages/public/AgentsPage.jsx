// Présentation des agents.
import { useState } from 'react';
import PageHeader from '../../components/public/PageHeader.jsx';
import PersonCard from '../../components/public/PersonCard.jsx';
import Pagination from '../../components/public/Pagination.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { listAgents } from '../../services/directoryService.js';
import { PAGE_INTROS } from '../../utils/content.js';

export default function AgentsPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useApiResource(() => listAgents({ page, limit: 12 }), [page]);

  return (
    <>
      <PageHeader {...PAGE_INTROS.agents}>
        <p className="small mb-0" style={{ color: 'rgba(255,255,255,0.65)' }}>
          <i className="bi bi-qr-code-scan me-2" aria-hidden="true" />
          Une carte à vérifier ?{' '}
          <a href="/verification" className="text-mhdp-gold">
            Accéder à la vérification
          </a>
        </p>
      </PageHeader>

      <section className="section">
        <div className="container">
          {loading && <LoadingState label="Chargement des agents…" />}

          {!loading && error && <ErrorState message={error} onRetry={() => setPage(1)} />}

          {!loading && !error && data?.items.length === 0 && (
            <EmptyState
              icon="bi-person-badge"
              title="Aucun agent publié pour le moment"
              text="Les fiches des agents seront affichées ici dès leur publication par l’administration."
            />
          )}

          {!loading && !error && data?.items.length > 0 && (
            <>
              <div className="row g-4">
                {data.items.map((agent) => (
                  <div className="col-sm-6 col-lg-4 col-xl-3" key={agent.id}>
                    <PersonCard
                      person={agent}
                      roleLabel={agent.fonction}
                      secondaryLabel={agent.service}
                      badge="Agent"
                    />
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
