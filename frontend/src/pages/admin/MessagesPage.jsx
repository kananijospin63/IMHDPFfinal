// Liste des messages reçus via le formulaire de contact.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAdminList from '../../hooks/useAdminList.js';
import { deleteMessage, listMessages, updateMessageStatus } from '../../services/adminService.js';
import { MESSAGE_STATUS_OPTIONS } from '../../utils/constants.js';
import { formatDateTime, truncate } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import DataExportButtons from '../../components/admin/DataExportButtons.jsx';

export default function MessagesPage() {
  const list = useAdminList(listMessages, { recherche: '', statut: '' });
  const [feedback, setFeedback] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleArchive = async (message) => {
    const nextStatus = message.statut === 'archive' ? 'lu' : 'archive';
    try {
      await updateMessageStatus(message.id, nextStatus);
      setFeedback({
        tone: 'success',
        message: nextStatus === 'archive' ? 'Message archivé.' : 'Message désarchivé.',
      });
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);

    try {
      await deleteMessage(toDelete.id);
      setFeedback({ tone: 'success', message: 'Message supprimé.' });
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
    { header: 'Sujet', value: (row) => row.sujet || '(Sans sujet)' },
    { header: 'Message', value: (row) => row.message || row.contenu },
    {
      header: 'Statut',
      value: (row) => MESSAGE_STATUS_OPTIONS.find((o) => o.value === row.statut)?.label || row.statut,
    },
    { header: 'Reçu le', value: (row) => formatDateTime(row.createdAt) },
  ];

  const columns = [
    {
      key: 'expediteur',
      header: 'Expéditeur',
      render: (row) => (
        <span className="min-w-0">
          <span className="admin-table-title">
            {row.statut === 'nouveau' && (
              <span className="unread-dot" title="Non lu" aria-label="Non lu" />
            )}
            {row.nom}
          </span>
          <span className="admin-table-meta">{row.email}</span>
        </span>
      ),
    },
    {
      key: 'sujet',
      header: 'Sujet',
      render: (row) => (
        <span className="small">{truncate(row.sujet || '(Sans sujet)', 60)}</span>
      ),
    },
    {
      key: 'statut',
      header: 'Statut',
      width: '110px',
      render: (row) => <StatusBadge status={row.statut} />,
    },
    {
      key: 'createdAt',
      header: 'Reçu le',
      width: '160px',
      render: (row) => <span className="small">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '140px',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <Link
            to={`/admin/messages/${row.id}`}
            className="admin-icon-btn"
            title="Ouvrir"
            aria-label="Ouvrir le message"
          >
            <i className="bi bi-envelope-open" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="admin-icon-btn"
            title={row.statut === 'archive' ? 'Désarchiver' : 'Archiver'}
            aria-label={row.statut === 'archive' ? 'Désarchiver' : 'Archiver'}
            onClick={() => handleArchive(row)}
          >
            <i
              className={`bi ${row.statut === 'archive' ? 'bi-archive' : 'bi-archive-fill'}`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            className="admin-icon-btn is-danger"
            title="Supprimer"
            aria-label="Supprimer le message"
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
        title="Messages"
        description="Messages envoyés depuis le formulaire de contact du site public."
        actions={
          <DataExportButtons
            filename="mhdp-messages"
            title="Messages reçus"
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
        searchPlaceholder="Rechercher un nom, un email ou un sujet…"
        searchLabel="Rechercher un message"
      >
        <select
          className="form-select"
          aria-label="Filtrer par statut"
          value={list.params.statut}
          onChange={(event) => list.setFilters({ statut: event.target.value })}
        >
          <option value="">Tous les statuts</option>
          {MESSAGE_STATUS_OPTIONS.map((option) => (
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
            caption="Liste des messages"
            emptyMessage="Aucun message ne correspond à votre recherche."
          />
          <AdminPagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onChange={list.setPage}
            itemLabel="message"
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer ce message ?"
        message={toDelete ? `Le message de ${toDelete.nom} sera définitivement supprimé.` : ''}
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
