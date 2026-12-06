// Historique global des opérations sur les cartes (émission, mise à jour, révocation, vérification).
import { Link } from 'react-router-dom';
import useAdminList from '../../hooks/useAdminList.js';
import { listHistorique } from '../../services/adminService.js';
import { CARD_ACTION_LABELS } from '../../utils/constants.js';
import { formatDateTime } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import HistoriqueClearButton from '../../components/admin/HistoriqueClearButton.jsx';

const ACTION_OPTIONS = Object.entries(CARD_ACTION_LABELS).map(([value, label]) => ({ value, label }));

const ACTION_ICONS = {
  creation: 'bi-plus-circle',
  mise_a_jour: 'bi-pencil-square',
  revocation: 'bi-slash-circle',
  expiration: 'bi-hourglass-split',
  verification: 'bi-qr-code-scan',
};

export default function HistoriquePage() {
  const list = useAdminList(listHistorique, { type: '', action: '' }, { defaultLimit: 15 });

  const columns = [
    {
      key: 'action',
      header: 'Opération',
      render: (row) => (
        <span className="d-flex align-items-center gap-2">
          <i className={`bi ${ACTION_ICONS[row.action] || 'bi-dot'} text-mhdp-primary`} aria-hidden="true" />
          <span className="admin-table-title">
            {CARD_ACTION_LABELS[row.action] || row.action}
          </span>
        </span>
      ),
    },
    {
      key: 'carte',
      header: 'Carte',
      render: (row) => (
        <span className="min-w-0">
          <Link
            to={
              row.type === 'membre'
                ? `/admin/cartes-membres/${row.carte?.id}`
                : `/admin/cartes-service/${row.carte?.id}`
            }
            className="admin-table-title"
          >
            {row.carte?.numeroCarte || '—'}
          </Link>
          <span className="admin-table-meta">
            {row.type === 'membre' ? 'Carte de membre' : 'Carte de service'}
          </span>
        </span>
      ),
    },
    {
      key: 'titulaire',
      header: 'Titulaire',
      render: (row) => (
        <span className="small">
          {row.titulaire ? `${row.titulaire.prenom} ${row.titulaire.nom}` : '—'}
        </span>
      ),
    },
    {
      key: 'statut',
      header: 'Changement',
      width: '170px',
      render: (row) => {
        if (!row.ancienStatut && !row.nouveauStatut) return <span className="small text-mhdp-muted">—</span>;
        if (row.ancienStatut === row.nouveauStatut) return <StatusBadge status={row.nouveauStatut} />;
        return (
          <span className="d-inline-flex align-items-center gap-1">
            {row.ancienStatut && <StatusBadge status={row.ancienStatut} />}
            {row.ancienStatut && row.nouveauStatut && (
              <i className="bi bi-arrow-right small text-mhdp-muted" aria-hidden="true" />
            )}
            {row.nouveauStatut && <StatusBadge status={row.nouveauStatut} />}
          </span>
        );
      },
    },
    {
      key: 'admin',
      header: 'Auteur',
      width: '140px',
      render: (row) => <span className="small">{row.admin?.nom || 'Système'}</span>,
    },
    {
      key: 'createdAt',
      header: 'Date',
      width: '180px',
      render: (row) => <span className="small">{formatDateTime(row.createdAt)}</span>,
    },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Traçabilité"
        title="Historique des cartes"
        description="Journal des émissions, modifications, révocations et vérifications effectuées."
      />

      <AdminToolbar>
        <select
          className="form-select"
          aria-label="Filtrer par type de carte"
          value={list.params.type}
          onChange={(event) => list.setFilters({ type: event.target.value })}
        >
          <option value="">Tous les types</option>
          <option value="service">Cartes de service</option>
          <option value="membre">Cartes de membres</option>
        </select>

        <select
          className="form-select"
          aria-label="Filtrer par opération"
          value={list.params.action}
          onChange={(event) => list.setFilters({ action: event.target.value })}
        >
          <option value="">Toutes les opérations</option>
          {ACTION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <HistoriqueClearButton onCleared={list.reload} />
      </AdminToolbar>

      {list.error ? (
        <AdminAlert tone="danger" title="Chargement impossible">
          {list.error}
        </AdminAlert>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={list.rows}
            loading={list.loading}
            caption="Historique des opérations sur les cartes"
            emptyMessage="Aucune opération enregistrée pour ces filtres."
          />
          <AdminPagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onChange={list.setPage}
            itemLabel="opération"
          />
        </>
      )}
    </>
  );
}
