// Formulaire de création / modification d'une fiche agent.
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createAgent, getAgent, updateAgent } from '../../services/adminService.js';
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
  fonction: '',
  service: '',
  email: '',
  telephone: '',
  dateEmbauche: '',
  statut: 'actif',
  bio: '',
};

export default function AgentFormPage() {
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
    getAgent(id)
      .then(({ data }) => {
        if (!active) return;
        setForm({
          matricule: data.matricule || '',
          nom: data.nom || '',
          prenom: data.prenom || '',
          fonction: data.fonction || '',
          service: data.service || '',
          email: data.email || '',
          telephone: data.telephone || '',
          dateEmbauche: data.dateEmbauche || '',
          statut: data.statut || 'actif',
          bio: data.bio || '',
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
    formData.append('fonction', form.fonction.trim());
    formData.append('service', form.service.trim());
    formData.append('email', form.email.trim());
    formData.append('telephone', form.telephone.trim());
    formData.append('dateEmbauche', form.dateEmbauche);
    formData.append('statut', form.statut);
    formData.append('bio', form.bio.trim());

    if (photoFile) formData.append('image', photoFile);
    if (removePhoto) formData.append('supprimerPhoto', 'true');

    setSaving(true);
    try {
      if (isEdit) {
        await updateAgent(id, formData);
      } else {
        await createAgent(formData);
      }
      navigate('/admin/agents', { replace: true });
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
        eyebrow="Agents"
        title={isEdit ? `Modifier ${form.prenom} ${form.nom}` : 'Nouvel agent'}
        description="Les informations publiées apparaissent sur la page « Agents » du site."
        backTo="/admin/agents"
        backLabel="Retour aux agents"
        actions={
          isEdit ? (
            <button
              type="button"
              className="btn btn-mhdp-ghost"
              onClick={() => navigate('/admin/agents/nouveau')}
            >
              <i className="bi bi-plus-lg me-2" aria-hidden="true" />
              Nouvel agent
            </button>
          ) : null
        }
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
                        placeholder="AG-001"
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

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <FormField label="Fonction" htmlFor="fonction">
                      <input
                        id="fonction"
                        type="text"
                        className="form-control"
                        value={form.fonction}
                        onChange={(event) => setField('fonction', event.target.value)}
                        maxLength={120}
                        placeholder="Coordinateur terrain"
                      />
                    </FormField>
                  </div>
                  <div className="col-12 col-md-6">
                    <FormField label="Service" htmlFor="service">
                      <input
                        id="service"
                        type="text"
                        className="form-control"
                        value={form.service}
                        onChange={(event) => setField('service', event.target.value)}
                        maxLength={120}
                        placeholder="Protection"
                      />
                    </FormField>
                  </div>
                </div>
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
                  label="Biographie"
                  htmlFor="bio"
                  error={fieldErrors.bio}
                  hint={`${form.bio.length}/2000 caractères — présentée sur la fiche publique.`}
                >
                  <textarea
                    id="bio"
                    className={`form-control ${fieldErrors.bio ? 'is-invalid' : ''}`}
                    rows={5}
                    maxLength={2000}
                    value={form.bio}
                    onChange={(event) => setField('bio', event.target.value)}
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
                <h2>Statut et ancienneté</h2>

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

                <FormField label="Date d'embauche" htmlFor="dateEmbauche">
                  <input
                    id="dateEmbauche"
                    type="date"
                    className="form-control"
                    value={form.dateEmbauche}
                    onChange={(event) => setField('dateEmbauche', event.target.value)}
                  />
                </FormField>
              </div>

              {isEdit && (
                <div className="admin-form-section">
                  <h2>Cartes de service</h2>
                  {cartes.length === 0 ? (
                    <p className="small text-mhdp-muted mb-2">Aucune carte émise pour cet agent.</p>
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
                    onClick={() => navigate(`/admin/cartes-service?agent=${id}`)}
                  >
                    <i className="bi bi-credit-card-2-front me-2" aria-hidden="true" />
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
            onClick={() => navigate('/admin/agents')}
            disabled={saving}
          >
            Annuler
          </button>
          <button type="submit" className="btn btn-mhdp-primary" disabled={saving}>
            {saving && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isEdit ? 'Enregistrer les modifications' : "Créer l'agent"}
          </button>
        </div>
      </form>
    </>
  );
}
