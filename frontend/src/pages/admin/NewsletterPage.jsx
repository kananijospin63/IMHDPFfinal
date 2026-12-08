// Newsletter : gestion des abonnés inscrits depuis le site ou ajoutés manuellement.
import { useCallback, useState } from 'react';
import useAdminList from '../../hooks/useAdminList.js';
import {
  createNewsletterSubscriber,
  deleteNewsletterSubscriber,
  listNewsletter,
  updateNewsletterStatus,
} from '../../services/adminService.js';
import { formatDate } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import DataExportButtons from '../../components/admin/DataExportButtons.jsx';
import StatCard from '../../components/admin/StatCard.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';

const STATUS_OPTIONS = [
  { value: '', label: 'Tous les statuts' },
  { value: 'actif', label: 'Actifs' },
  { value: 'desabonne', label: 'Désabonnés' },
];

export default function NewsletterPage() {
  const [stats, setStats] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [email, setEmail] = useState('');
  const [nom, setNom] = useState('');
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loader = useCallback(async (params) => {
    const result = await listNewsletter(params);
    setStats(result.data?.statistiques || null);
    return { data: result.data?.abonnes || [], meta: result.meta };
  }, []);

  const list = useAdminList(loader, { recherche: '', statut: '' });

  const notify = (tone, message) => {
    setFeedback({ tone, message });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  const handleAdd = async (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSaving(true);
    try {
      await createNewsletterSubscriber({ email: email.trim(), nom: nom.trim() });
      setEmail('');
      setNom('');
      notify('success', 'Abonné ajouté à la newsletter.');
      list.reload();
    } catch (error) {
      notify('danger', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (subscriber) => {
    const statut = subscriber.statut === 'actif' ? 'desabonne' : 'actif';
    try {
      await updateNewsletterStatus(subscriber.id, statut);
      notify('success', statut === 'actif' ? 'Abonné réactivé.' : 'Abonné désabonné.');
      list.reload();
    } catch (error) {
      notify('danger', error.message);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteNewsletterSubscriber(toDelete.id);
      notify('success', 'Abonné supprimé.');
      setToDelete(null);
      list.reload();
    } catch (error) {
      notify('danger', error.message);
    } finally {
      setDeleting(false);
    }
  };

  const exportColumns = [
    { header: 'Email', value: (row) => row.email },
    { header: 'Nom', value: (row) => row.nom || '' },
    { header: 'Statut', value: (row) => row.statut },
    { header: 'Source', value: (row) => row.source },
    { header: 'Inscrit le', value: (row) => formatDate(row.createdAt) },
  ];

  const columns = [
    {
      key: 'email',
      header: 'Abonné',
      render: (row) => (
        <span className="min-w-0">
          <span className="admin-table-title">{row.email}</span>
          <span className="admin-table-meta">
            {row.nom ? `${row.nom} · ` : ''}
            {row.source === 'site' ? 'Inscription sur le site' : 'Ajout manuel'}
          </span>
        </span>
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
      header: 'Inscrit le',
      width: '150px',
      render: (row) => <span className="small">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '130px',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <button
            type="button"
            className="admin-icon-btn"
            title={row.statut === 'actif' ? 'Désabonner' : 'Réactiver'}
            aria-label={row.statut === 'actif' ? 'Désabonner' : 'Réactiver'}
            onClick={() => handleToggle(row)}
          >
            <i className={`bi ${row.statut === 'actif' ? 'bi-person-dash' : 'bi-person-check'}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn danger"
            title="Supprimer"
            aria-label={`Supprimer ${row.email}`}
            onClick={() => setToDelete(row)}
          >
            <i className="bi bi-trash3" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Communication"
        title="Newsletter"
        description="Gérez les abonnés qui reçoivent les actualités de MHDP. Les inscriptions du site et les ajouts manuels sont centralisés ici."
      />

      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      {list.error && <AdminAlert tone="danger">{list.error}</AdminAlert>}

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard label="Abonnés" value={stats?.total ?? '—'} icon="bi-people" tone="blue" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard label="Actifs" value={stats?.actifs ?? '—'} icon="bi-check2-circle" tone="green" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard label="Désabonnés" value={stats?.desabonnes ?? '—'} icon="bi-person-dash" tone="gold" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="30 derniers jours"
            value={stats?.derniers30Jours ?? '—'}
            icon="bi-calendar-week"
            tone="info"
          />
        </div>
      </div>

      <div className="admin-form-card mb-4">
        <div className="admin-form-section">
          <h2>Ajouter un abonné</h2>
          <form className="row g-3 align-items-end" onSubmit={handleAdd}>
            <div className="col-12 col-md-5">
              <label htmlFor="newsletter-email" className="form-label">
                Adresse email <span className="text-danger">*</span>
              </label>
              <input
                id="newsletter-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nom@exemple.org"
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label htmlFor="newsletter-nom" className="form-label">
                Nom (facultatif)
              </label>
              <input
                id="newsletter-nom"
                type="text"
                className="form-control"
                value={nom}
                onChange={(event) => setNom(event.target.value)}
                maxLength={120}
              />
            </div>
            <div className="col-12 col-md-3">
              <button type="submit" className="btn btn-mhdp-primary w-100" disabled={saving}>
                <i className="bi bi-person-plus me-2" aria-hidden="true" />
                Ajouter
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="admin-form-card">
        <div className="admin-form-section">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <h2 className="mb-0">Abonnés ({list.total})</h2>
            <DataExportButtons
              filename="newsletter-abonnes"
              title="Abonnés newsletter"
              columns={exportColumns}
              getRows={list.fetchAllRows}
              onError={(message) => notify('danger', message)}
            />
          </div>

          <AdminToolbar
            onSearch={(value) => list.setFilters({ recherche: value })}
            searchValue={list.params.recherche}
            searchPlaceholder="Rechercher un email ou un nom…"
          >
            <select
              className="form-select admin-toolbar-select"
              aria-label="Filtrer par statut"
              value={list.params.statut}
              onChange={(event) => list.setFilters({ statut: event.target.value })}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminToolbar>

          <DataTable
            columns={columns}
            rows={list.rows}
            loading={list.loading}
            emptyMessage="Aucun abonné pour le moment."
            caption="Liste des abonnés à la newsletter"
          />
          <AdminPagination page={list.page} totalPages={list.totalPages} onPageChange={list.setPage} />
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer cet abonné ?"
        message={`L'adresse ${toDelete?.email || ''} sera retirée de la newsletter.`}
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
