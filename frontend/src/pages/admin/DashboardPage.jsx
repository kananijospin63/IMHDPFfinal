// Tableau de bord d'administration : indicateurs réels issus de la base.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useApiResource from '../../hooks/useApiResource.js';
import useAuth from '../../hooks/useAuth.js';
import { getDashboardStats } from '../../services/adminService.js';
import { ADMIN_ROLE_LABELS } from '../../utils/constants.js';
import { ACTION_LABELS } from '../../utils/dashboard.js';
import { formatDateTime } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAvatar from '../../components/admin/AdminAvatar.jsx';
import StatCard from '../../components/admin/StatCard.jsx';
import DashboardCharts from '../../components/admin/DashboardCharts.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import HistoriqueClearButton from '../../components/admin/HistoriqueClearButton.jsx';

// Rafraîchissement automatique : les nouveaux messages/commentaires remontent
// sans que l'administrateur ait à recharger la page.
const REFRESH_INTERVAL_MS = 30000;

export default function DashboardPage() {
  const { admin } = useAuth();
  const { data: stats, loading, error, reload } = useApiResource(getDashboardStats, []);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') reload();
    };

    const timer = window.setInterval(refreshIfVisible, REFRESH_INTERVAL_MS);
    window.addEventListener('focus', refreshIfVisible);
    document.addEventListener('visibilitychange', refreshIfVisible);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshIfVisible);
      document.removeEventListener('visibilitychange', refreshIfVisible);
    };
  }, [reload]);

  const handleRefresh = async () => {
    setRefreshing(true);
    reload();
    // Laisse le temps à la requête de partir avant de rendre le bouton.
    window.setTimeout(() => setRefreshing(false), 600);
  };

  const derniereConnexion = admin?.derniereConnexion
    ? formatDateTime(admin.derniereConnexion)
    : 'Première connexion';

  return (
    <div className="dashboard-green-hover">
      <AdminPageHeader
        eyebrow="Tableau de bord"
        title={`Bonjour ${admin?.nom || ''}`}
        description="Vue d’ensemble de l’activité MHDP : contenus, messages, personnes et cartes."
        actions={
          <button
            type="button"
            className="btn btn-mhdp-ghost"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <i className={`bi bi-arrow-clockwise me-2 ${refreshing ? 'spin' : ''}`} aria-hidden="true" />
            Actualiser
          </button>
        }
      />

      {error && (
        <AdminAlert tone="danger" title="Impossible de charger les statistiques">
          {error}
        </AdminAlert>
      )}

      {loading && !stats && (
        <div className="admin-table-loading mb-4">
          <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
          <span>Chargement des indicateurs…</span>
        </div>
      )}

      {stats && (
        <>
          <div className="row g-3 g-lg-4 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                label="Publications"
                value={stats.publications.total}
                icon="bi-journal-text"
                hint={`${stats.publications.publiees} publiée(s) · ${stats.publications.brouillons} brouillon(s)`}
                to="/admin/publications"
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                label="Messages non lus"
                value={stats.messages.nouveaux}
                icon="bi-envelope"
                tone="gold"
                hint={`${stats.messages.total} au total`}
                to="/admin/messages"
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                label="Agents actifs"
                value={stats.agents.actifs}
                icon="bi-person-badge"
                tone="green"
                hint={`${stats.agents.total} fiche(s)`}
                to="/admin/agents"
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                label="Membres actifs"
                value={stats.membres.actifs}
                icon="bi-people"
                hint={`${stats.membres.total} fiche(s)`}
                to="/admin/membres"
              />
            </div>
          </div>

          <DashboardCharts stats={stats} />

          <div className="admin-moderate-strip mb-4">
            <span className="admin-moderate-icon" aria-hidden="true">
              <i className="bi bi-chat-left-text" />
            </span>
            <div className="flex-grow-1 min-w-0">
              <strong>
                {stats.commentaires?.enAttente ?? 0} commentaire(s) en attente de validation
              </strong>
              <span className="d-block small text-mhdp-muted">
                {stats.commentaires?.total ?? 0} commentaire(s) au total sur les publications.
              </span>
            </div>
            <Link to="/admin/commentaires" className="btn btn-sm btn-mhdp-primary">
              Modérer
            </Link>
          </div>

          <div className="row g-3 g-lg-4 mb-4">
            <div className="col-12 col-lg-6">
              <section className="card-mhdp p-4 h-100">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <h2 className="h6 text-uppercase text-mhdp-muted mb-0">Cartes de service</h2>
                  <Link to="/admin/cartes-service" className="small">
                    Gérer
                  </Link>
                </div>
                <div className="row g-2 text-center">
                  <div className="col-4">
                    <div className="admin-stat-value">{stats.cartesService.actives}</div>
                    <span className="admin-stat-label">Actives</span>
                  </div>
                  <div className="col-4">
                    <div className="admin-stat-value">{stats.cartesService.expirees}</div>
                    <span className="admin-stat-label">Expirées</span>
                  </div>
                  <div className="col-4">
                    <div className="admin-stat-value">{stats.cartesService.revoquees}</div>
                    <span className="admin-stat-label">Révoquées</span>
                  </div>
                </div>
                <p className="small text-mhdp-muted mb-0 mt-3">
                  {stats.cartesService.total} carte(s) émise(s) au total.
                </p>
              </section>
            </div>

            <div className="col-12 col-lg-6">
              <section className="card-mhdp p-4 h-100">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <h2 className="h6 text-uppercase text-mhdp-muted mb-0">Cartes des membres</h2>
                  <Link to="/admin/cartes-membres" className="small">
                    Gérer
                  </Link>
                </div>
                <div className="row g-2 text-center">
                  <div className="col-4">
                    <div className="admin-stat-value">{stats.cartesMembres.actives}</div>
                    <span className="admin-stat-label">Actives</span>
                  </div>
                  <div className="col-4">
                    <div className="admin-stat-value">{stats.cartesMembres.expirees}</div>
                    <span className="admin-stat-label">Expirées</span>
                  </div>
                  <div className="col-4">
                    <div className="admin-stat-value">{stats.cartesMembres.revoquees}</div>
                    <span className="admin-stat-label">Révoquées</span>
                  </div>
                </div>
                <p className="small text-mhdp-muted mb-0 mt-3">
                  {stats.cartesMembres.total} carte(s) émise(s) au total.
                </p>
              </section>
            </div>
          </div>

          <div className="row g-3 g-lg-4">
            <div className="col-12 col-xl-6">
              <section className="card-mhdp p-4 h-100">
                <h2 className="h6 text-uppercase text-mhdp-muted mb-3">Derniers messages</h2>
                {stats.messages.recents.length === 0 ? (
                  <p className="small text-mhdp-muted mb-0">Aucun message reçu pour le moment.</p>
                ) : (
                  <ul className="list-unstyled mb-0">
                    {stats.messages.recents.map((message) => (
                      <li key={message.id} className="d-flex justify-content-between gap-3 py-2 border-bottom">
                        <div className="min-w-0">
                          <Link to={`/admin/messages/${message.id}`} className="fw-semibold d-block text-truncate">
                            {message.sujet || '(Sans sujet)'}
                          </Link>
                          <span className="small text-mhdp-muted text-truncate d-block">{message.email}</span>
                        </div>
                        <div className="text-end flex-shrink-0">
                          <StatusBadge status={message.statut} />
                          <span className="small text-mhdp-muted d-block mt-1">
                            {formatDateTime(message.createdAt)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="col-12 col-xl-6">
              <section className="card-mhdp p-4 h-100">
                <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                  <h2 className="h6 text-uppercase text-mhdp-muted mb-0">Activité récente des cartes</h2>
                  <div className="d-flex align-items-center gap-2">
                    <Link to="/admin/historique" className="small">
                      Historique
                    </Link>
                    <HistoriqueClearButton
                      compact
                      className="btn btn-sm btn-mhdp-danger"
                      onCleared={reload}
                    />
                  </div>
                </div>
                {stats.activites.length === 0 ? (
                  <p className="small text-mhdp-muted mb-0">Aucune opération enregistrée.</p>
                ) : (
                  <ul className="admin-timeline">
                    {stats.activites.map((entry) => (
                      <li key={`${entry.type}-${entry.id}`} className="admin-timeline-item">
                        <span className="admin-timeline-action">
                          {ACTION_LABELS[entry.action] || entry.action}
                        </span>
                        {entry.numeroCarte && (
                          <span className="ms-2 badge-mhdp">{entry.numeroCarte}</span>
                        )}
                        <div className="admin-timeline-meta">{formatDateTime(entry.createdAt)}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      )}

      <section className="card-mhdp p-4 mt-4">
        <div className="d-flex align-items-start gap-3">
          <AdminAvatar admin={admin} size="lg" />
          <div>
            <h2 className="h6 mb-1">Compte connecté</h2>
            <p className="small text-mhdp-muted mb-0">
              {admin?.nom} · {admin?.email} · {ADMIN_ROLE_LABELS[admin?.role] || admin?.role} · dernière
              connexion : {derniereConnexion}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
