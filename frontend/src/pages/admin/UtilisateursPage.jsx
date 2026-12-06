// Gestion des comptes administrateurs : liste, création, modification,
// activation, réinitialisation du mot de passe et suppression.
import { useEffect, useState } from 'react';
import useAdminList from '../../hooks/useAdminList.js';
import useAuth from '../../hooks/useAuth.js';
import {
  createUser,
  deleteUser,
  listUsers,
  resetUserPassword,
  setUserStatus,
  updateUser,
} from '../../services/adminService.js';
import { ADMIN_ROLE_LABELS } from '../../utils/constants.js';
import { formatDateTime } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import FormField from '../../components/admin/FormField.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';

const ROLE_OPTIONS = Object.entries(ADMIN_ROLE_LABELS).map(([value, label]) => ({ value, label }));

const EMPTY_FORM = { nom: '', email: '', role: 'editeur', motDePasse: '' };

/** Dialogue de création / modification d'un compte. */
function UserDialog({ open, mode, initial, busy, errors, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);

  // Le formulaire repart des valeurs du compte a chaque ouverture.
  useEffect(() => {
    if (!open) return;
    setForm(
      mode === 'edit' && initial
        ? { nom: initial.nom || '', email: initial.email || '', role: initial.role || 'editeur', motDePasse: '' }
        : EMPTY_FORM
    );
  }, [open, mode, initial]);

  if (!open) return null;

  const update = (field) => (event) => setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="admin-dialog-backdrop" role="presentation" onMouseDown={() => !busy && onClose()}>
      <div
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          <div className="admin-dialog-body d-block">
            <h2 className="h5 mb-3" id="user-dialog-title">
              {mode === 'edit' ? 'Modifier le compte' : 'Nouveau compte'}
            </h2>

            <FormField label="Nom complet" htmlFor="user-nom" required error={errors.nom}>
              <input
                id="user-nom"
                type="text"
                className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
                value={form.nom}
                onChange={update('nom')}
                maxLength={100}
                autoComplete="off"
                required
              />
            </FormField>

            <FormField label="Adresse email" htmlFor="user-email" required error={errors.email}>
              <input
                id="user-email"
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                value={form.email}
                onChange={update('email')}
                maxLength={150}
                autoComplete="off"
                required
              />
            </FormField>

            <FormField label="Rôle" htmlFor="user-role" required error={errors.role}>
              <select
                id="user-role"
                className={`form-select ${errors.role ? 'is-invalid' : ''}`}
                value={form.role}
                onChange={update('role')}
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>

            {mode === 'create' && (
              <FormField
                label="Mot de passe initial"
                htmlFor="user-mot-de-passe"
                required
                error={errors.motDePasse}
                hint="8 caractères minimum. Le titulaire pourra le changer depuis son profil."
              >
                <input
                  id="user-mot-de-passe"
                  type="password"
                  className={`form-control ${errors.motDePasse ? 'is-invalid' : ''}`}
                  value={form.motDePasse}
                  onChange={update('motDePasse')}
                  autoComplete="new-password"
                  required
                />
              </FormField>
            )}
          </div>

          <div className="admin-dialog-actions">
            <button type="button" className="btn btn-mhdp-ghost" onClick={onClose} disabled={busy}>
              Annuler
            </button>
            <button type="submit" className="btn btn-mhdp-primary" disabled={busy}>
              {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              {mode === 'edit' ? 'Enregistrer' : 'Créer le compte'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Dialogue de réinitialisation du mot de passe. */
function PasswordDialog({ open, user, busy, error, onClose, onSubmit }) {
  const [motDePasse, setMotDePasse] = useState('');

  useEffect(() => {
    if (open) setMotDePasse('');
  }, [open]);

  if (!open) return null;

  return (
    <div className="admin-dialog-backdrop" role="presentation" onMouseDown={() => !busy && onClose()}>
      <div
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(motDePasse);
          }}
        >
          <div className="admin-dialog-body d-block">
            <h2 className="h5 mb-2" id="password-dialog-title">
              Réinitialiser le mot de passe
            </h2>
            <p className="small text-mhdp-muted">
              Nouveau mot de passe pour <strong>{user?.email}</strong>. Communiquez-le à la personne
              concernée : il ne sera plus affiché ensuite.
            </p>
            <FormField label="Nouveau mot de passe" htmlFor="reset-mot-de-passe" required error={error}>
              <input
                id="reset-mot-de-passe"
                type="password"
                className={`form-control ${error ? 'is-invalid' : ''}`}
                value={motDePasse}
                onChange={(event) => setMotDePasse(event.target.value)}
                autoComplete="new-password"
                required
              />
            </FormField>
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="btn btn-mhdp-ghost" onClick={onClose} disabled={busy}>
              Annuler
            </button>
            <button type="submit" className="btn btn-mhdp-primary" disabled={busy}>
              {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              Réinitialiser
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function UtilisateursPage() {
  const { admin } = useAuth();
  const list = useAdminList(listUsers, { recherche: '', role: '' }, { defaultLimit: 20 });

  const [feedback, setFeedback] = useState(null);
  const [dialog, setDialog] = useState({ open: false, mode: 'create', user: null });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [toToggle, setToToggle] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const isSelf = (row) => row.id === admin?.id;

  /** Traduit la liste d'erreurs de champ en objet indexé par nom de champ. */
  const toFieldErrors = (error) => {
    const map = {};
    (error.errors || []).forEach((item) => {
      if (item?.field) map[item.field] = item.message;
    });
    return map;
  };

  const openCreate = () => {
    setFormErrors({});
    setDialog({ open: true, mode: 'create', user: null });
  };

  const openEdit = (user) => {
    setFormErrors({});
    setDialog({ open: true, mode: 'edit', user });
  };

  const handleSubmit = async (form) => {
    if (saving) return;
    setSaving(true);
    setFormErrors({});

    try {
      if (dialog.mode === 'edit') {
        await updateUser(dialog.user.id, { nom: form.nom, email: form.email, role: form.role });
        setFeedback({ tone: 'success', message: 'Compte mis à jour.' });
      } else {
        await createUser(form);
        setFeedback({ tone: 'success', message: 'Compte créé.' });
      }
      setDialog({ open: false, mode: 'create', user: null });
      list.reload();
    } catch (error) {
      const fields = toFieldErrors(error);
      setFormErrors(Object.keys(fields).length > 0 ? fields : { nom: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (motDePasse) => {
    if (saving) return;
    setSaving(true);
    setPasswordError(null);

    try {
      await resetUserPassword(passwordTarget.id, motDePasse);
      setPasswordTarget(null);
      setFeedback({ tone: 'success', message: `Mot de passe réinitialisé pour ${passwordTarget.email}.` });
    } catch (error) {
      const fields = toFieldErrors(error);
      setPasswordError(fields.motDePasse || error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    if (!toToggle || busyId) return;
    setBusyId(toToggle.id);

    try {
      await setUserStatus(toToggle.id, !toToggle.actif);
      setFeedback({
        tone: 'success',
        message: toToggle.actif ? 'Compte désactivé.' : 'Compte activé.',
      });
      setToToggle(null);
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
      setToToggle(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!toDelete || busyId) return;
    setBusyId(toDelete.id);

    try {
      await deleteUser(toDelete.id);
      setFeedback({ tone: 'success', message: 'Compte supprimé.' });
      setToDelete(null);
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
      setToDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    {
      key: 'nom',
      header: 'Compte',
      render: (row) => (
        <span className="min-w-0 d-block">
          <span className="admin-table-title">
            {row.nom}
            {isSelf(row) && <span className="badge-mhdp ms-2">Vous</span>}
          </span>
          <span className="admin-table-meta">{row.email}</span>
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Rôle',
      width: '170px',
      render: (row) => <span className="small">{ADMIN_ROLE_LABELS[row.role] || row.role}</span>,
    },
    {
      key: 'actif',
      header: 'Statut',
      width: '120px',
      render: (row) => <StatusBadge status={row.actif ? 'actif' : 'inactif'} />,
    },
    {
      key: 'derniereConnexion',
      header: 'Dernière connexion',
      width: '190px',
      render: (row) => (
        <span className="small text-mhdp-muted">
          {row.derniereConnexion ? formatDateTime(row.derniereConnexion) : 'Jamais'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '190px',
      render: (row) => (
        <div className="d-flex gap-1 justify-content-end">
          <button
            type="button"
            className="admin-icon-btn"
            title="Modifier"
            aria-label={`Modifier ${row.nom}`}
            onClick={() => openEdit(row)}
          >
            <i className="bi bi-pencil" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn"
            title="Réinitialiser le mot de passe"
            aria-label={`Réinitialiser le mot de passe de ${row.nom}`}
            onClick={() => {
              setPasswordError(null);
              setPasswordTarget(row);
            }}
          >
            <i className="bi bi-key" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn"
            title={row.actif ? 'Désactiver' : 'Activer'}
            aria-label={row.actif ? `Désactiver ${row.nom}` : `Activer ${row.nom}`}
            disabled={isSelf(row) || busyId === row.id}
            onClick={() => setToToggle(row)}
          >
            <i className={`bi ${row.actif ? 'bi-pause-circle' : 'bi-play-circle'}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn is-danger"
            title="Supprimer"
            aria-label={`Supprimer ${row.nom}`}
            disabled={isSelf(row) || busyId === row.id}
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
        eyebrow="Accès"
        title="Utilisateurs"
        description="Comptes autorisés à administrer le site : rôles, accès et mots de passe."
        actions={
          <button type="button" className="btn btn-mhdp-primary" onClick={openCreate}>
            <i className="bi bi-person-plus me-2" aria-hidden="true" />
            Nouvel utilisateur
          </button>
        }
      />

      {feedback && (
        <AdminAlert tone={feedback.tone} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AdminAlert>
      )}

      <AdminToolbar>
        <input
          type="search"
          className="form-control"
          placeholder="Rechercher un nom ou un email"
          aria-label="Rechercher un compte"
          value={list.params.recherche}
          onChange={(event) => list.setFilters({ recherche: event.target.value })}
        />
        <select
          className="form-select"
          aria-label="Filtrer par rôle"
          value={list.params.role}
          onChange={(event) => list.setFilters({ role: event.target.value })}
        >
          <option value="">Tous les rôles</option>
          {ROLE_OPTIONS.map((option) => (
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
            caption="Liste des comptes administrateurs"
            emptyMessage="Aucun compte ne correspond à ces filtres."
          />
          <AdminPagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onChange={list.setPage}
            itemLabel="compte"
          />
        </>
      )}

      <UserDialog
        open={dialog.open}
        mode={dialog.mode}
        initial={dialog.user}
        busy={saving}
        errors={formErrors}
        onClose={() => setDialog({ open: false, mode: 'create', user: null })}
        onSubmit={handleSubmit}
      />

      <PasswordDialog
        open={Boolean(passwordTarget)}
        user={passwordTarget}
        busy={saving}
        error={passwordError}
        onClose={() => setPasswordTarget(null)}
        onSubmit={handleResetPassword}
      />

      <ConfirmDialog
        open={Boolean(toToggle)}
        title={toToggle?.actif ? 'Désactiver ce compte ?' : 'Activer ce compte ?'}
        message={
          toToggle?.actif
            ? `${toToggle?.nom} ne pourra plus se connecter tant que le compte reste désactivé.`
            : `${toToggle?.nom} pourra de nouveau se connecter.`
        }
        confirmLabel={toToggle?.actif ? 'Désactiver' : 'Activer'}
        tone={toToggle?.actif ? 'danger' : 'warning'}
        busy={busyId === toToggle?.id}
        onConfirm={handleToggle}
        onCancel={() => setToToggle(null)}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer ce compte ?"
        message={`${toDelete?.nom || ''} perdra définitivement l'accès à l'administration.`}
        confirmLabel="Supprimer"
        tone="danger"
        busy={busyId === toDelete?.id}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
