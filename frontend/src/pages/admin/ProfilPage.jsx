// Profil de l'administrateur connecte : consultation, modification et mot de passe.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import { resolveAssetUrl } from '../../services/api.js';
import { changeMotDePasse, getProfil, updateProfil } from '../../services/authService.js';
import { ADMIN_ROLE_LABELS } from '../../utils/constants.js';
import { formatDateTime } from '../../utils/format.js';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import FormField from '../../components/admin/FormField.jsx';

const MAX_PHOTO_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function initiales(nom) {
  return (nom || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0].toUpperCase())
    .join('');
}

export default function ProfilPage() {
  const { admin, refresh, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [profil, setProfil] = useState(admin);
  const [form, setForm] = useState({ nom: admin?.nom || '', email: admin?.email || '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [supprimerPhoto, setSupprimerPhoto] = useState(false);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [mdp, setMdp] = useState({ actuel: '', nouveau: '', confirmation: '' });
  const [savingMdp, setSavingMdp] = useState(false);
  const [mdpFeedback, setMdpFeedback] = useState(null);
  const [mdpErrors, setMdpErrors] = useState({});

  // Chargement du profil complet (photo, role, derniere connexion).
  useEffect(() => {
    let active = true;

    getProfil()
      .then((data) => {
        if (!active) return;
        setProfil(data);
        setForm({ nom: data.nom || '', email: data.email || '' });
      })
      .catch(() => {
        /* Le contexte d'authentification fournit deja les donnees de base. */
      });

    return () => {
      active = false;
    };
  }, []);

  // Liberation de l'URL de previsualisation.
  useEffect(
    () => () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    },
    [photoPreview]
  );

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFeedback({ tone: 'danger', message: 'Format non pris en charge (JPEG, PNG, WebP ou GIF).' });
      event.target.value = '';
      return;
    }

    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      setFeedback({ tone: 'danger', message: `La photo ne doit pas dépasser ${MAX_PHOTO_MB} Mo.` });
      event.target.value = '';
      return;
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoFile(file);
    setSupprimerPhoto(false);
    setFeedback(null);
  };

  const handleRemovePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    setPhotoFile(null);
    setSupprimerPhoto(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setFeedback(null);
    setFieldErrors({});

    try {
      const formData = new FormData();
      formData.append('nom', form.nom);
      formData.append('email', form.email);
      // Le backend n'accepte qu'un champ nomme `image` (Multer `.single('image')`).
      if (photoFile) formData.append('image', photoFile);
      if (supprimerPhoto) formData.append('supprimerPhoto', 'true');

      const updated = await updateProfil(formData);
      setProfil(updated);
      setForm({ nom: updated.nom || '', email: updated.email || '' });
      setPhotoFile(null);
      setPhotoPreview(null);
      setSupprimerPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';

      await refresh();
      setFeedback({ tone: 'success', message: 'Vos informations ont bien été enregistrées.' });
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message || "L'enregistrement a échoué." });
      if (Array.isArray(error.errors)) {
        setFieldErrors(
          Object.fromEntries(error.errors.map((detail) => [detail.field, detail.message]))
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    if (savingMdp) return;

    setMdpErrors({});
    setMdpFeedback(null);

    if (mdp.nouveau !== mdp.confirmation) {
      setMdpErrors({ confirmation: 'La confirmation ne correspond pas au nouveau mot de passe.' });
      return;
    }

    setSavingMdp(true);

    try {
      await changeMotDePasse(mdp.actuel, mdp.nouveau);
      setMdp({ actuel: '', nouveau: '', confirmation: '' });
      setMdpFeedback({ tone: 'success', message: 'Mot de passe modifié avec succès.' });
    } catch (error) {
      setMdpFeedback({ tone: 'danger', message: error.message || 'La modification a échoué.' });
      if (Array.isArray(error.errors)) {
        setMdpErrors(
          Object.fromEntries(
            error.errors.map((detail) => [
              detail.field === 'ancienMotDePasse'
                ? 'actuel'
                : detail.field === 'nouveauMotDePasse'
                  ? 'nouveau'
                  : detail.field,
              detail.message,
            ])
          )
        );
      }
    } finally {
      setSavingMdp(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/connexion', { replace: true });
  };

  const photoAffichee = photoPreview || (supprimerPhoto ? null : resolveAssetUrl(profil?.photo));

  return (
    <>
      <div className="profil-hero">
        <div>
          <h1>
            <i className="bi bi-person-circle me-2" aria-hidden="true" />
            Mon profil
          </h1>
          <p>Consultez et mettez à jour vos informations personnelles et votre mot de passe.</p>
        </div>
        <button type="button" className="btn btn-deconnexion" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
          Se déconnecter
        </button>
      </div>

      <div className="row g-4">
        {/* Carte d'identite */}
        <div className="col-lg-4">
          <div className="profil-card h-100">
            <div className="profil-avatar">
              {photoAffichee ? (
                <img src={photoAffichee} alt={`Photo de ${profil?.nom || 'l’administrateur'}`} />
              ) : (
                <span className="profil-avatar-initiales" aria-hidden="true">
                  {initiales(profil?.nom)}
                </span>
              )}
            </div>

            <div className="profil-photo-actions">
              <label className="btn btn-sm btn-outline-primary mb-0" htmlFor="profil-photo">
                <i className="bi bi-camera me-1" aria-hidden="true" />
                Changer
              </label>
              <input
                ref={fileInputRef}
                id="profil-photo"
                type="file"
                className="visually-hidden"
                accept={ALLOWED_TYPES.join(',')}
                onChange={handlePhotoChange}
              />
              {photoAffichee && (
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleRemovePhoto}>
                  <i className="bi bi-trash me-1" aria-hidden="true" />
                  Retirer
                </button>
              )}
            </div>
            <p className="form-text text-center mt-2 mb-0">JPEG, PNG, WebP ou GIF — 5 Mo maximum.</p>

            <hr className="my-4" />

            <dl className="profil-meta mb-0">
              <dt>Rôle</dt>
              <dd>{ADMIN_ROLE_LABELS[profil?.role] || profil?.role || '—'}</dd>
              <dt>Statut du compte</dt>
              <dd>
                {profil?.actif ? (
                  <span className="badge bg-success-subtle text-success-emphasis">Actif</span>
                ) : (
                  <span className="badge bg-danger-subtle text-danger-emphasis">Désactivé</span>
                )}
              </dd>
              <dt>Dernière connexion</dt>
              <dd className="mb-0">{profil?.derniereConnexion ? formatDateTime(profil.derniereConnexion) : '—'}</dd>
            </dl>
          </div>
        </div>

        {/* Formulaire d'informations */}
        <div className="col-lg-8">
          <div className="profil-card mb-4">
            <h2 className="profil-section-title">
              <i className="bi bi-pencil-square" aria-hidden="true" />
              Informations personnelles
            </h2>

            {feedback && (
              <AdminAlert tone={feedback.tone} onClose={() => setFeedback(null)}>
                {feedback.message}
              </AdminAlert>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <FormField label="Nom complet" htmlFor="profil-nom" required error={fieldErrors.nom}>
                <input
                  id="profil-nom"
                  type="text"
                  className={`form-control ${fieldErrors.nom ? 'is-invalid' : ''}`}
                  value={form.nom}
                  onChange={(event) => setForm((prev) => ({ ...prev, nom: event.target.value }))}
                  required
                  maxLength={100}
                />
              </FormField>

              <FormField
                label="Adresse email"
                htmlFor="profil-email"
                required
                error={fieldErrors.email}
                hint="Cette adresse sert à vous connecter à l’administration."
              >
                <input
                  id="profil-email"
                  type="email"
                  className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                  value={form.email}
                  onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  required
                  maxLength={150}
                />
              </FormField>

              <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                      Enregistrement…
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2 me-2" aria-hidden="true" />
                      Enregistrer les modifications
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Mot de passe */}
          <div className="profil-card">
            <h2 className="profil-section-title">
              <i className="bi bi-shield-lock" aria-hidden="true" />
              Mot de passe
            </h2>

            {mdpFeedback && (
              <AdminAlert tone={mdpFeedback.tone} onClose={() => setMdpFeedback(null)}>
                {mdpFeedback.message}
              </AdminAlert>
            )}

            <form onSubmit={handlePasswordSubmit} noValidate>
              <FormField label="Mot de passe actuel" htmlFor="mdp-actuel" required error={mdpErrors.actuel}>
                <input
                  id="mdp-actuel"
                  type="password"
                  className={`form-control ${mdpErrors.actuel ? 'is-invalid' : ''}`}
                  value={mdp.actuel}
                  onChange={(event) => setMdp((prev) => ({ ...prev, actuel: event.target.value }))}
                  autoComplete="current-password"
                  required
                />
              </FormField>

              <div className="row">
                <div className="col-md-6">
                  <FormField
                    label="Nouveau mot de passe"
                    htmlFor="mdp-nouveau"
                    required
                    error={mdpErrors.nouveau}
                    hint="4 caractères minimum."
                  >
                    <input
                      id="mdp-nouveau"
                      type="password"
                      className={`form-control ${mdpErrors.nouveau ? 'is-invalid' : ''}`}
                      value={mdp.nouveau}
                      onChange={(event) => setMdp((prev) => ({ ...prev, nouveau: event.target.value }))}
                      autoComplete="new-password"
                      minLength={4}
                      maxLength={72}
                      required
                    />
                  </FormField>
                </div>
                <div className="col-md-6">
                  <FormField
                    label="Confirmer le mot de passe"
                    htmlFor="mdp-confirmation"
                    required
                    error={mdpErrors.confirmation}
                  >
                    <input
                      id="mdp-confirmation"
                      type="password"
                      className={`form-control ${mdpErrors.confirmation ? 'is-invalid' : ''}`}
                      value={mdp.confirmation}
                      onChange={(event) => setMdp((prev) => ({ ...prev, confirmation: event.target.value }))}
                      autoComplete="new-password"
                      maxLength={72}
                      required
                    />
                  </FormField>
                </div>
              </div>

              <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-outline-primary" disabled={savingMdp}>
                  {savingMdp ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                      Modification…
                    </>
                  ) : (
                    <>
                      <i className="bi bi-key me-2" aria-hidden="true" />
                      Modifier le mot de passe
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
