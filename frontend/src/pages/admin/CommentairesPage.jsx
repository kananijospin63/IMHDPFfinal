// Modération des commentaires déposés sur les publications.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAdminList from '../../hooks/useAdminList.js';
import {
  deleteCommentaire,
  listCommentaires,
  updateCommentaireStatus,
} from '../../services/adminService.js';
import { COMMENT_STATUS_OPTIONS } from '../../utils/constants.js';
import { formatDateTime, truncate } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import DataExportButtons from '../../components/admin/DataExportButtons.jsx';

export default function CommentairesPage() {
  const list = useAdminList(listCommentaires, { recherche: '', statut: 'en_attente' });
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleStatus = async (commentaire, statut) => {
    setBusyId(commentaire.id);
    setFeedback(null);

    try {
      await updateCommentaireStatus(commentaire.id, statut);
      setFeedback({
        tone: 'success',
        message:
          statut === 'approuve'
            ? 'Commentaire approuvé et publié sur le site.'
            : 'Commentaire rejeté : il n’apparaît plus sur le site.',
      });
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);

    try {
      await deleteCommentaire(toDelete.id);
      setFeedback({ tone: 'success', message: 'Commentaire supprimé.' });
      setToDelete(null);
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setDeleting(false);
    }
  };

  const exportColumns = [
    { header: 'Nom', value: (row) => row.nom },
    { header: 'Email', value: (row) => row.email },
    { header: 'Commentaire', value: (row) => row.contenu },
    { header: 'Publication', value: (row) => row.publication?.titre || '' },
    {
      header: 'Statut',
      value: (row) =>
        COMMENT_STATUS_OPTIONS.find((o) => o.value === row.statut)?.label || row.statut,
    },
    { header: 'Déposé le', value: (row) => formatDateTime(row.createdAt) },
  ];

  const columns = [
    {
      key: 'auteur',
      header: 'Auteur',
      render: (row) => (
        <span className="min-w-0">
          <span className="admin-table-title">{row.nom}</span>
          <span className="admin-table-meta">{row.email}</span>
        </span>
      ),
    },
    {
      key: 'contenu',
      header: 'Commentaire',
      render: (row) => <span className="small">{truncate(row.contenu, 90)}</span>,
    },
    {
      key: 'publication',
      header: 'Publication',
      width: '220px',
      render: (row) =>
        row.publication ? (
          <Link
            to={`/publications/${row.publication.slug}`}
            className="small"
            target="_blank"
            rel="noopener noreferrer"
          >
            {truncate(row.publication.titre, 40)}
            <i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true" />
          </Link>
        ) : (
          <span className="small text-mhdp-muted">—</span>
        ),
    },
    {
      key: 'statut',
      header: 'Statut',
      width: '120px',
      render: (row) => <StatusBadge status={row.statut} />,
    },
    {
      key: 'createdAt',
      header: 'Déposé le',
      width: '170px',
      render: (row) => <span className="small">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '150px',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <button
            type="button"
            className="admin-icon-btn"
            title="Approuver et publier"
            aria-label="Approuver et publier"
            disabled={busyId === row.id || row.statut === 'approuve'}
            onClick={() => handleStatus(row, 'approuve')}
          >
            <i className="bi bi-check2-circle" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn"
            title="Rejeter"
            aria-label="Rejeter"
            disabled={busyId === row.id || row.statut === 'rejete'}
            onClick={() => handleStatus(row, 'rejete')}
          >
            <i className="bi bi-slash-circle" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn is-danger"
            title="Supprimer"
            aria-label="Supprimer"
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
        eyebrow="Communication"
        title="Commentaires"
        description="Commentaires déposés sous les publications. Ils n’apparaissent sur le site public qu’après approbation."
        actions={
          <DataExportButtons
            filename="mhdp-commentaires"
            title="Commentaires"
            columns={exportColumns}
            getRows={() => list.fetchAllRows()}
            onError={(message) => setFeedback({ tone: 'danger', message })}
          />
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
        searchPlaceholder="Rechercher un nom, un email ou un commentaire…"
        searchLabel="Rechercher un commentaire"
      >
        <select
          className="form-select"
          aria-label="Filtrer par statut"
          value={list.params.statut}
          onChange={(event) => list.setFilters({ statut: event.target.value })}
        >
          <option value="">Tous les statuts</option>
          {COMMENT_STATUS_OPTIONS.map((option) => (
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
            caption="Liste des commentaires"
            emptyMessage="Aucun commentaire ne correspond à votre recherche."
          />
          <AdminPagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onChange={list.setPage}
            itemLabel="commentaire"
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer ce commentaire ?"
        message={toDelete ? `Le commentaire de ${toDelete.nom} sera définitivement supprimé.` : ''}
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
