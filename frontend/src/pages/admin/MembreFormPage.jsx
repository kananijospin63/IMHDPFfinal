// Formulaire de création / modification d'une fiche membre.
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createMembre, getMembre, updateMembre } from '../../services/adminService.js';
import { PERSON_STATUS_OPTIONS } from '../../utils/constants.js';
import { formatDate } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import FormField from '../../components/admin/FormField.jsx';
import ImageUploadField from '../../components/admin/ImageUploadField.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';

const EMPTY_FORM = {
  matricule: '',
  nom: '',
  prenom: '',
  qualite: '',
  email: '',
  telephone: '',
  adresse: '',
  dateAdhesion: '',
  statut: 'actif',
};

export default function MembreFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [photoFile, setPhotoFile] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState(null);
  const [cartes, setCartes] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    let active = true;
    getMembre(id)
      .then(({ data }) => {
        if (!active) return;
        setForm({
          matricule: data.matricule || '',
          nom: data.nom || '',
          prenom: data.prenom || '',
          qualite: data.qualite || '',
          email: data.email || '',
          telephone: data.telephone || '',
          adresse: data.adresse || '',
          dateAdhesion: data.dateAdhesion || '',
          statut: data.statut || 'actif',
        });
        setCurrentPhoto(data.photo);
        setCartes(data.cartes || []);
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        setGlobalError(error.message);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const setField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    if (!form.matricule.trim()) errors.matricule = 'Le matricule est obligatoire.';
    if (form.nom.trim().length < 2) errors.nom = 'Le nom doit contenir au moins 2 caractères.';
    if (form.prenom.trim().length < 2) errors.prenom = 'Le prénom doit contenir au moins 2 caractères.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Adresse email invalide.';
    }
    if (form.adresse.length > 500) errors.adresse = 'L’adresse ne peut pas dépasser 500 caractères.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setGlobalError('');
    if (!validate()) return;

    const formData = new FormData();
    formData.append('matricule', form.matricule.trim());
    formData.append('nom', form.nom.trim());
    formData.append('prenom', form.prenom.trim());
    formData.append('qualite', form.qualite.trim());
    formData.append('email', form.email.trim());
    formData.append('telephone', form.telephone.trim());
    formData.append('adresse', form.adresse.trim());
    formData.append('dateAdhesion', form.dateAdhesion);
    formData.append('statut', form.statut);

    if (photoFile) formData.append('image', photoFile);
    if (removePhoto) formData.append('supprimerPhoto', 'true');

    setSaving(true);
    try {
      if (isEdit) {
        await updateMembre(id, formData);
      } else {
        await createMembre(formData);
      }
      navigate('/admin/membres', { replace: true });
    } catch (error) {
      setGlobalError(error.message);
      if (Array.isArray(error.errors)) {
        setFieldErrors(Object.fromEntries(error.errors.map((item) => [item.field, item.message])));
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-table-loading">
        <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
        <span>Chargement de la fiche…</span>
      </div>
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Membres"
        title={isEdit ? `Modifier ${form.prenom} ${form.nom}` : 'Nouveau membre'}
        description="Les informations publiées apparaissent sur la page « Membres » du site."
        backTo="/admin/membres"
        backLabel="Retour aux membres"
      />

      {globalError && (
        <AdminAlert tone="danger" title="Enregistrement impossible">
          {globalError}
        </AdminAlert>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-4">
          <div className="col-12 col-xl-8">
            <div className="admin-form-card">
              <div className="admin-form-section">
                <h2>Identité</h2>

                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <FormField label="Matricule" htmlFor="matricule" error={fieldErrors.matricule} required>
                      <input
                        id="matricule"
                        type="text"
                        className={`form-control ${fieldErrors.matricule ? 'is-invalid' : ''}`}
                        value={form.matricule}
                        onChange={(event) => setField('matricule', event.target.value)}
                        maxLength={40}
                        placeholder="MB-001"
                      />
                    </FormField>
                  </div>
                  <div className="col-12 col-md-4">
                    <FormField label="Prénom" htmlFor="prenom" error={fieldErrors.prenom} required>
                      <input
                        id="prenom"
                        type="text"
                        className={`form-control ${fieldErrors.prenom ? 'is-invalid' : ''}`}
                        value={form.prenom}
                        onChange={(event) => setField('prenom', event.target.value)}
                        maxLength={100}
                      />
                    </FormField>
                  </div>
                  <div className="col-12 col-md-4">
                    <FormField label="Nom" htmlFor="nom" error={fieldErrors.nom} required>
                      <input
                        id="nom"
                        type="text"
                        className={`form-control ${fieldErrors.nom ? 'is-invalid' : ''}`}
                        value={form.nom}
                        onChange={(event) => setField('nom', event.target.value)}
                        maxLength={100}
                      />
                    </FormField>
                  </div>
                </div>

                <FormField
                  label="Qualité"
                  htmlFor="qualite"
                  hint="Ex. Membre fondateur, Représentant régional, Bénévole."
                >
                  <input
                    id="qualite"
                    type="text"
                    className="form-control"
                    value={form.qualite}
                    onChange={(event) => setField('qualite', event.target.value)}
                    maxLength={120}
                  />
                </FormField>
              </div>

              <div className="admin-form-section">
                <h2>Contact</h2>

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <FormField label="Email" htmlFor="email" error={fieldErrors.email}>
                      <input
                        id="email"
                        type="email"
                        className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                        value={form.email}
                        onChange={(event) => setField('email', event.target.value)}
                      />
                    </FormField>
                  </div>
                  <div className="col-12 col-md-6">
                    <FormField label="Téléphone" htmlFor="telephone">
                      <input
                        id="telephone"
                        type="tel"
                        className="form-control"
                        value={form.telephone}
                        onChange={(event) => setField('telephone', event.target.value)}
                        maxLength={30}
                      />
                    </FormField>
                  </div>
                </div>

                <FormField
                  label="Adresse"
                  htmlFor="adresse"
                  error={fieldErrors.adresse}
                  hint={`${form.adresse.length}/500 caractères — jamais affichée publiquement.`}
                >
                  <textarea
                    id="adresse"
                    className={`form-control ${fieldErrors.adresse ? 'is-invalid' : ''}`}
                    rows={3}
                    maxLength={500}
                    value={form.adresse}
                    onChange={(event) => setField('adresse', event.target.value)}
                  />
                </FormField>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="admin-form-card">
              <div className="admin-form-section">
                <h2>Photo</h2>
                <ImageUploadField
                  label=""
                  rounded
                  currentUrl={removePhoto ? null : currentPhoto}
                  onChange={(file) => {
                    setPhotoFile(file);
                    setRemovePhoto(false);
                  }}
                  onRemove={() => {
                    setPhotoFile(null);
                    setRemovePhoto(true);
                  }}
                  hint="Facultative. Les initiales sont affichées à défaut."
                />
              </div>

              <div className="admin-form-section">
                <h2>Statut et adhésion</h2>

                <FormField label="Statut" htmlFor="statut">
                  <select
                    id="statut"
                    className="form-select"
                    value={form.statut}
                    onChange={(event) => setField('statut', event.target.value)}
                  >
                    {PERSON_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Date d'adhésion" htmlFor="dateAdhesion">
                  <input
                    id="dateAdhesion"
                    type="date"
                    className="form-control"
                    value={form.dateAdhesion}
                    onChange={(event) => setField('dateAdhesion', event.target.value)}
                  />
                </FormField>
              </div>

              {isEdit && (
                <div className="admin-form-section">
                  <h2>Carte de membre</h2>
                  {cartes.length === 0 ? (
                    <p className="small text-mhdp-muted mb-2">Aucune carte émise pour ce membre.</p>
                  ) : (
                    <ul className="list-unstyled mb-3">
                      {cartes.map((carte) => (
                        <li
                          key={carte.id}
                          className="d-flex align-items-center justify-content-between gap-2 py-1"
                        >
                          <span className="small fw-semibold">{carte.numeroCarte}</span>
                          <StatusBadge status={carte.statut} />
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    className="btn btn-mhdp-outline btn-sm w-100"
                    onClick={() => navigate(`/admin/cartes-membres?membre=${id}`)}
                  >
                    <i className="bi bi-person-vcard me-2" aria-hidden="true" />
                    Gérer les cartes
                  </button>
                  {cartes[0]?.dateEmission && (
                    <p className="small text-mhdp-muted mt-2 mb-0">
                      Première émission : {formatDate(cartes[0].dateEmission)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="admin-form-actions">
          <button
            type="button"
            className="btn btn-mhdp-ghost"
            onClick={() => navigate('/admin/membres')}
            disabled={saving}
          >
            Annuler
          </button>
          <button type="submit" className="btn btn-mhdp-primary" disabled={saving}>
            {saving && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isEdit ? 'Enregistrer les modifications' : 'Créer le membre'}
          </button>
        </div>
      </form>
    </>
  );
}
