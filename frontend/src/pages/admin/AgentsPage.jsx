// Liste des agents (administration) : recherche, filtre par statut, accès aux fiches et aux cartes.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAdminList from '../../hooks/useAdminList.js';
import { deleteAgent, listAgents } from '../../services/adminService.js';
import { resolveAssetUrl } from '../../services/api.js';
import { PERSON_STATUS_OPTIONS } from '../../utils/constants.js';
import { formatDate, initials } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import DataExportButtons from '../../components/admin/DataExportButtons.jsx';

export default function AgentsPage() {
  const list = useAdminList(listAgents, { recherche: '', statut: '' });
  const [feedback, setFeedback] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);

    try {
      await deleteAgent(toDelete.id);
      setFeedback({
        tone: 'success',
        message: `La fiche de ${toDelete.prenom} ${toDelete.nom} a été supprimée.`,
      });
      setToDelete(null);
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setDeleting(false);
    }
  };

  const exportColumns = [
    { header: 'Matricule', value: (row) => row.matricule },
    { header: 'Nom', value: (row) => row.nom },
    { header: 'Prénom', value: (row) => row.prenom },
    { header: 'Fonction', value: (row) => row.fonction || '' },
    { header: 'Service', value: (row) => row.service || '' },
    { header: 'Email', value: (row) => row.email || '' },
    { header: 'Téléphone', value: (row) => row.telephone || '' },
    { header: 'Date d\'embauche', value: (row) => (row.dateEmbauche ? formatDate(row.dateEmbauche) : '') },
    {
      header: 'Statut',
      value: (row) => PERSON_STATUS_OPTIONS.find((o) => o.value === row.statut)?.label || row.statut,
    },
    { header: 'Cartes', value: (row) => (row.cartes || []).map((c) => c.numeroCarte).join(', ') },
    { header: 'Biographie', value: (row) => row.bio || '' },
  ];

  const columns = [
    {
      key: 'agent',
      header: 'Agent',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <span className="admin-avatar-sm" aria-hidden="true">
            {row.photo ? <img src={resolveAssetUrl(row.photo)} alt="" /> : initials(row.nom, row.prenom)}
          </span>
          <span className="min-w-0">
            <span className="admin-table-title">
              {row.prenom} {row.nom}
            </span>
            <span className="admin-table-meta">{row.matricule}</span>
          </span>
        </div>
      ),
    },
    {
      key: 'fonction',
      header: 'Fonction',
      render: (row) => (
        <span className="min-w-0">
          <span className="small d-block">{row.fonction || '—'}</span>
          <span className="admin-table-meta">{row.service || 'Service non précisé'}</span>
        </span>
      ),
    },
    {
      key: 'cartes',
      header: 'Cartes',
      width: '110px',
      render: (row) => {
        const total = row.cartes?.length || 0;
        if (!total) return <span className="small text-mhdp-muted">Aucune</span>;
        const actives = row.cartes.filter((carte) => carte.statut === 'active').length;
        return (
          <span className="small">
            {total} carte{total > 1 ? 's' : ''}
            <span className="admin-table-meta">{actives} active{actives > 1 ? 's' : ''}</span>
          </span>
        );
      },
    },
    {
      key: 'statut',
      header: 'Statut',
      width: '110px',
      render: (row) => <StatusBadge status={row.statut} />,
    },
    {
      key: 'dateEmbauche',
      header: 'Embauche',
      width: '140px',
      render: (row) => (
        <span className="small">
          {row.dateEmbauche ? formatDate(row.dateEmbauche) : <span className="text-mhdp-muted">—</span>}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '230px',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <Link
            to={`/admin/agents/${row.id}`}
            className="admin-icon-btn"
            title="Voir le détail"
            aria-label="Voir le détail de la fiche"
          >
            <i className="bi bi-eye" aria-hidden="true" />
          </Link>
          <Link
            to={`/admin/agents/${row.id}`}
            className="admin-icon-btn"
            title="Modifier"
            aria-label="Modifier la fiche"
          >
            <i className="bi bi-pencil" aria-hidden="true" />
          </Link>
          <Link
            to={`/admin/cartes-service?agent=${row.id}`}
            className="admin-icon-btn"
            title="Cartes de service"
            aria-label="Voir les cartes de service"
          >
            <i className="bi bi-credit-card-2-front" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="admin-icon-btn is-danger"
            title="Supprimer"
            aria-label="Supprimer la fiche"
            onClick={() => setToDelete(row)}
          >
            <i className="bi bi-trash" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Personnes"
        title="Agents"
        description="Fiches des agents de la mission et de leurs cartes de service."
        actions={
          <>
            <DataExportButtons
              filename="mhdp-agents"
              title="Agents"
              columns={exportColumns}
              getRows={() => list.fetchAllRows()}
              onError={(message) => setFeedback({ tone: 'danger', message })}
            />
            <Link to="/admin/agents/nouveau" className="btn btn-mhdp-primary">
              <i className="bi bi-plus-lg me-2" aria-hidden="true" />
              Nouvel agent
            </Link>
          </>
        }
      />

      {feedback && (
        <AdminAlert tone={feedback.tone} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AdminAlert>
      )}

      <AdminToolbar
        onSearch={(value) => list.setFilters({ recherche: value })}
        searchValue={list.params.recherche}
        searchPlaceholder="Rechercher un nom, un matricule ou une fonction…"
        searchLabel="Rechercher un agent"
      >
        <select
          className="form-select"
          aria-label="Filtrer par statut"
          value={list.params.statut}
          onChange={(event) => list.setFilters({ statut: event.target.value })}
        >
          <option value="">Tous les statuts</option>
          {PERSON_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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
            caption="Liste des agents"
            emptyMessage="Aucun agent ne correspond à votre recherche."
          />
          <AdminPagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onChange={list.setPage}
            itemLabel="agent"
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer cette fiche agent ?"
        message={
          toDelete
            ? `${toDelete.prenom} ${toDelete.nom} sera définitivement supprimé, ainsi que ses cartes de service et leur historique.`
            : ''
        }
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
