// Liste des publications (administration) : recherche, filtres, publication rapide, suppression.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAdminList from '../../hooks/useAdminList.js';
import {
  deletePublication,
  listPublications,
  updatePublicationStatus,
} from '../../services/adminService.js';
import { resolveAssetUrl } from '../../services/api.js';
import { PUBLICATION_STATUS_OPTIONS } from '../../utils/constants.js';
import { formatDate, truncate } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import DataExportButtons from '../../components/admin/DataExportButtons.jsx';

export default function PublicationsPage() {
  const navigate = useNavigate();
  const list = useAdminList(listPublications, { recherche: '', statut: '', categorie: '' });
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleSearch = (value) => list.setFilters({ recherche: value });

  const handleToggleStatus = async (publication) => {
    const nextStatus = publication.statut === 'publie' ? 'brouillon' : 'publie';
    setBusyId(publication.id);
    setFeedback(null);

    try {
      await updatePublicationStatus(publication.id, nextStatus);
      setFeedback({
        tone: 'success',
        message:
          nextStatus === 'publie'
            ? `« ${publication.titre} » est maintenant en ligne.`
            : `« ${publication.titre} » est repassée en brouillon.`,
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
      await deletePublication(toDelete.id);
      setFeedback({ tone: 'success', message: `« ${toDelete.titre} » a été supprimée.` });
      setToDelete(null);
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setDeleting(false);
    }
  };

  const exportColumns = [
    { header: 'Titre', value: (row) => row.titre },
    { header: 'Catégorie', value: (row) => row.categorie },
    { header: 'Résumé', value: (row) => row.resume || truncate(row.contenu, 300) },
    {
      header: 'Statut',
      value: (row) =>
        PUBLICATION_STATUS_OPTIONS.find((o) => o.value === row.statut)?.label || row.statut,
    },
    { header: 'Date de publication', value: (row) => (row.datePublication ? formatDate(row.datePublication) : '') },
    { header: 'Auteur', value: (row) => row.auteur || '' },
    { header: 'Vues', value: (row) => row.vues },
    { header: 'Créée le', value: (row) => formatDate(row.createdAt) },
  ];

  const columns = [
    {
      key: 'titre',
      header: 'Publication',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <span className="admin-thumb" aria-hidden="true">
            {row.imageCouverture ? (
              <img src={resolveAssetUrl(row.imageCouverture)} alt="" />
            ) : (
              <i className="bi bi-journal-text" />
            )}
          </span>
          <span className="min-w-0">
            <span className="admin-table-title">{row.titre}</span>
            <span className="admin-table-meta text-capitalize">{row.categorie}</span>
          </span>
        </div>
      ),
    },
    {
      key: 'statut',
      header: 'Statut',
      width: '120px',
      render: (row) => <StatusBadge status={row.statut} />,
    },
    {
      key: 'datePublication',
      header: 'Publication',
      width: '150px',
      render: (row) =>
        row.datePublication ? (
          <span className="small">{formatDate(row.datePublication)}</span>
        ) : (
          <span className="small text-mhdp-muted">Non datée</span>
        ),
    },
    {
      key: 'vues',
      header: 'Vues',
      width: '80px',
      render: (row) => <span className="small">{row.vues}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '170px',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <button
            type="button"
            className="admin-icon-btn"
            title={row.statut === 'publie' ? 'Repasser en brouillon' : 'Publier'}
            aria-label={row.statut === 'publie' ? 'Repasser en brouillon' : 'Publier'}
            disabled={busyId === row.id}
            onClick={() => handleToggleStatus(row)}
          >
            <i
              className={`bi ${row.statut === 'publie' ? 'bi-eye-slash' : 'bi-send-check'}`}
              aria-hidden="true"
            />
          </button>
          <Link
            to={`/admin/publications/${row.id}`}
            className="admin-icon-btn"
            title="Modifier"
            aria-label="Modifier"
          >
            <i className="bi bi-pencil" aria-hidden="true" />
          </Link>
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
        eyebrow="Contenus"
        title="Publications"
        description="Actualités, communiqués et projets affichés sur le site public."
        actions={
          <>
            <DataExportButtons
              filename="mhdp-publications"
              title="Publications"
              columns={exportColumns}
              getRows={() => list.fetchAllRows()}
              onError={(message) => setFeedback({ tone: 'danger', message })}
            />
            <Link to="/admin/publications/nouvelle" className="btn btn-mhdp-primary">
              <i className="bi bi-plus-lg me-2" aria-hidden="true" />
              Nouvelle publication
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
        onSearch={handleSearch}
        searchValue={list.params.recherche}
        searchPlaceholder="Rechercher un titre ou un résumé…"
        searchLabel="Rechercher une publication"
      >
        <select
          className="form-select"
          aria-label="Filtrer par statut"
          value={list.params.statut}
          onChange={(event) => list.setFilters({ statut: event.target.value })}
        >
          <option value="">Tous les statuts</option>
          {PUBLICATION_STATUS_OPTIONS.map((option) => (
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
            caption="Liste des publications"
            emptyMessage="Aucune publication ne correspond à votre recherche."
          />
          <AdminPagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onChange={list.setPage}
            itemLabel="publication"
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer cette publication ?"
        message={
          toDelete
            ? `« ${toDelete.titre} » sera définitivement supprimée, ainsi que son image de couverture.`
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
