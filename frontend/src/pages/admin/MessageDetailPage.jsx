// Détail d'un message : lecture, changement de statut, suppression.
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useApiResource from '../../hooks/useApiResource.js';
import { deleteMessage, getMessage, updateMessageStatus } from '../../services/adminService.js';
import { MESSAGE_STATUS_OPTIONS } from '../../utils/constants.js';
import { formatDateTime } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';

export default function MessageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: message, loading, error } = useApiResource(() => getMessage(id), [id]);

  const [feedback, setFeedback] = useState(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleStatus = async (statut) => {
    setSavingStatus(true);
    setFeedback(null);
    try {
      await updateMessageStatus(id, statut);
      setFeedback({ tone: 'success', message: 'Statut mis à jour.' });
    } catch (statusError) {
      setFeedback({ tone: 'danger', message: statusError.message });
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMessage(id);
      navigate('/admin/messages', { replace: true });
    } catch (deleteError) {
      setFeedback({ tone: 'danger', message: deleteError.message });
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-table-loading">
        <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
        <span>Chargement du message…</span>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <AdminPageHeader
          eyebrow="Messages"
          title="Message introuvable"
          backTo="/admin/messages"
          backLabel="Retour aux messages"
        />
        <AdminAlert tone="danger">{error}</AdminAlert>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Messages"
        title={message.sujet || '(Sans sujet)'}
        description={`Reçu le ${formatDateTime(message.createdAt)}`}
        backTo="/admin/messages"
        backLabel="Retour aux messages"
        actions={
          <button type="button" className="btn btn-mhdp-danger" onClick={() => setConfirmDelete(true)}>
            <i className="bi bi-trash me-2" aria-hidden="true" />
            Supprimer
          </button>
        }
      />

      {feedback && (
        <AdminAlert tone={feedback.tone} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AdminAlert>
      )}

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <section className="admin-form-card">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <StatusBadge status={message.statut} />
              {message.luLe && (
                <span className="small text-mhdp-muted">Lu le {formatDateTime(message.luLe)}</span>
              )}
            </div>
            <div className="admin-message-body">{message.message}</div>
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <section className="admin-form-card mb-4">
            <h2 className="h6 text-uppercase text-mhdp-muted mb-3">Expéditeur</h2>
            <dl className="admin-detail-list">
              <dt>Nom</dt>
              <dd>{message.nom}</dd>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${message.email}`}>{message.email}</a>
              </dd>
              <dt>Téléphone</dt>
              <dd>{message.telephone || '—'}</dd>
              <dt>Adresse IP</dt>
              <dd className="text-mhdp-muted">{message.ipAdresse || '—'}</dd>
            </dl>
          </section>

          <section className="admin-form-card">
            <h2 className="h6 text-uppercase text-mhdp-muted mb-3">Traitement</h2>
            <div className="d-grid gap-2">
              {MESSAGE_STATUS_OPTIONS.filter((option) => option.value !== message.statut).map(
                (option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="btn btn-mhdp-outline"
                    disabled={savingStatus}
                    onClick={() => handleStatus(option.value)}
                  >
                    Marquer comme « {option.label.toLowerCase()} »
                  </button>
                )
              )}
              <a href={`mailto:${message.email}`} className="btn btn-mhdp-primary">
                <i className="bi bi-reply me-2" aria-hidden="true" />
                Répondre par email
              </a>
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer ce message ?"
        message="Cette action est définitive."
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
