// Émission d'une nouvelle carte (service ou membre).
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  createCard,
  getCard,
  listAgents,
  listMembres,
  updateCard,
} from '../../services/adminService.js';
import { CARD_STATUS_OPTIONS } from '../../utils/constants.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import FormField from '../../components/admin/FormField.jsx';

const CARD_META = {
  service: {
    title: 'Carte de service',
    ownerKey: 'agentId',
    ownerLabel: 'Agent',
    ownerPath: '/admin/agents',
    listPath: '/admin/cartes-service',
    listLabel: 'cartes de service',
    loadOwners: listAgents,
    prefix: 'CS',
  },
  membre: {
    title: 'Carte de membre',
    ownerKey: 'membreId',
    ownerLabel: 'Membre',
    ownerPath: '/admin/membres',
    listPath: '/admin/cartes-membres',
    listLabel: 'cartes de membres',
    loadOwners: listMembres,
    prefix: 'CM',
  },
};

/** Date du jour au format `AAAA-MM-JJ`. */
function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Ajoute un an à une date `AAAA-MM-JJ`. */
function plusOneYear(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

export default function CarteFormPage({ type }) {
  const meta = CARD_META[type];
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const initialOwner = searchParams.get(type === 'membre' ? 'membre' : 'agent') || '';

  const [owners, setOwners] = useState([]);
  const [form, setForm] = useState({
    ownerId: initialOwner,
    dateEmission: today(),
    dateExpiration: plusOneYear(today()),
    statut: 'active',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);

  useEffect(() => {
    let active = true;

    const ownerRequest = meta.loadOwners({ limit: 200, statut: 'actif' });

    if (isEdit) {
      Promise.all([ownerRequest, getCard(type, id)])
        .then(([ownerResult, cardResult]) => {
          if (!active) return;
          setOwners(ownerResult.data || []);
          const card = cardResult.data;
          setForm({
            ownerId: String(card.titulaire?.id || ''),
            dateEmission: card.dateEmission || '',
            dateExpiration: card.dateExpiration || '',
            statut: card.statut || 'active',
          });
          setCreated(card);
          setLoading(false);
        })
        .catch((error) => {
          if (!active) return;
          setGlobalError(error.message);
          setLoading(false);
        });
    } else {
      ownerRequest
        .then((ownerResult) => {
          if (!active) return;
          setOwners(ownerResult.data || []);
          setLoading(false);
        })
        .catch((error) => {
          if (!active) return;
          setGlobalError(error.message);
          setLoading(false);
        });
    }

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, id, isEdit]);

  const setField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const nextNumberPreview = useMemo(
    () => `${meta.prefix}-${new Date().getFullYear()}-…`,
    [meta.prefix]
  );

  const validate = () => {
    const errors = {};
    if (!isEdit && !form.ownerId) {
      errors[meta.ownerKey] = `Sélectionnez ${type === 'membre' ? 'un membre' : 'un agent'}.`;
    }
    if (!form.dateEmission) errors.dateEmission = "La date d'émission est obligatoire.";
    if (form.dateExpiration && form.dateEmission && form.dateExpiration < form.dateEmission) {
      errors.dateExpiration = "La date d'expiration doit suivre la date d'émission.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setGlobalError('');
    if (!validate()) return;

    setSaving(true);
    try {
      if (isEdit) {
        await updateCard(type, id, {
          dateEmission: form.dateEmission,
          dateExpiration: form.dateExpiration || null,
          statut: form.statut,
        });
        navigate(meta.listPath, { replace: true });
      } else {
        const { data } = await createCard(type, {
          [meta.ownerKey]: Number(form.ownerId),
          dateEmission: form.dateEmission,
          dateExpiration: form.dateExpiration || null,
          statut: form.statut,
        });
        // On affiche la carte émise avec son QR Code avant de revenir à la liste.
        setCreated(data);
      }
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
        <span>Chargement…</span>
      </div>
    );
  }

  // Après émission : confirmation avec le numéro généré.
  if (created && !isEdit) {
    return (
      <>
        <AdminPageHeader
          eyebrow={meta.title}
          title="Carte émise"
          description="Le numéro et le QR Code sont générés par le serveur."
          backTo={meta.listPath}
          backLabel={`Retour aux ${meta.listLabel}`}
        />

        <AdminAlert tone="success" title="Émission réussie">
          La carte <strong>{created.numeroCarte}</strong> a été créée pour{' '}
          {created.titulaire ? `${created.titulaire.prenom} ${created.titulaire.nom}` : 'le titulaire'}.
        </AdminAlert>

        <div className="admin-form-actions">
          <Link to={meta.listPath} className="btn btn-mhdp-ghost">
            Retour à la liste
          </Link>
          <Link to={`${meta.listPath}/${created.id}`} className="btn btn-mhdp-primary">
            <i className="bi bi-qr-code me-2" aria-hidden="true" />
            Voir la carte et le QR Code
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow={meta.title}
        title={isEdit ? `Modifier ${created?.numeroCarte || 'la carte'}` : `Émettre une ${meta.title.toLowerCase()}`}
        description={
          isEdit
            ? 'Le titulaire et le numéro ne sont pas modifiables. Utilisez la révocation pour invalider une carte.'
            : `Le numéro (${nextNumberPreview}) et le jeton de vérification sont générés automatiquement.`
        }
        backTo={meta.listPath}
        backLabel={`Retour aux ${meta.listLabel}`}
      />

      {globalError && (
        <AdminAlert tone="danger" title="Enregistrement impossible">
          {globalError}
        </AdminAlert>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-4">
          <div className="col-12 col-xl-7">
            <div className="admin-form-card">
              <div className="admin-form-section">
                <h2>Titulaire</h2>

                {isEdit ? (
                  <div className="admin-detail-list">
                    <dt>{meta.ownerLabel}</dt>
                    <dd>
                      {created?.titulaire
                        ? `${created.titulaire.prenom} ${created.titulaire.nom} (${created.titulaire.matricule})`
                        : '—'}
                    </dd>
                    <dt>Numéro</dt>
                    <dd className="fw-semibold">{created?.numeroCarte || '—'}</dd>
                  </div>
                ) : (
                  <FormField
                    label={meta.ownerLabel}
                    htmlFor="ownerId"
                    error={fieldErrors[meta.ownerKey]}
                    hint={
                      owners.length === 0
                        ? `Aucun ${meta.ownerLabel.toLowerCase()} actif. Créez d’abord une fiche.`
                        : 'Seules les personnes actives peuvent recevoir une carte.'
                    }
                    required
                  >
                    <select
                      id="ownerId"
                      className={`form-select ${fieldErrors[meta.ownerKey] ? 'is-invalid' : ''}`}
                      value={form.ownerId}
                      onChange={(event) => setField('ownerId', event.target.value)}
                    >
                      <option value="">— Sélectionner —</option>
                      {owners.map((owner) => (
                        <option key={owner.id} value={owner.id}>
                          {owner.prenom} {owner.nom} — {owner.matricule}
                          {owner.fonction || owner.qualite ? ` (${owner.fonction || owner.qualite})` : ''}
                        </option>
                      ))}
                    </select>
                  </FormField>
                )}
              </div>

              <div className="admin-form-section">
                <h2>Validité</h2>

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <FormField
                      label="Date d'émission"
                      htmlFor="dateEmission"
                      error={fieldErrors.dateEmission}
                      required
                    >
                      <input
                        id="dateEmission"
                        type="date"
                        className={`form-control ${fieldErrors.dateEmission ? 'is-invalid' : ''}`}
                        value={form.dateEmission}
                        onChange={(event) => {
                          const value = event.target.value;
                          setForm((previous) => ({
                            ...previous,
                            dateEmission: value,
                            // Propose automatiquement un an de validité.
                            dateExpiration:
                              !previous.dateExpiration || previous.dateExpiration === plusOneYear(previous.dateEmission)
                                ? plusOneYear(value)
                                : previous.dateExpiration,
                          }));
                        }}
                      />
                    </FormField>
                  </div>
                  <div className="col-12 col-md-6">
                    <FormField
                      label="Date d'expiration"
                      htmlFor="dateExpiration"
                      error={fieldErrors.dateExpiration}
                      hint="Laisser vide pour une carte sans échéance."
                    >
                      <input
                        id="dateExpiration"
                        type="date"
                        className={`form-control ${fieldErrors.dateExpiration ? 'is-invalid' : ''}`}
                        value={form.dateExpiration}
                        onChange={(event) => setField('dateExpiration', event.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                {isEdit && (
                  <FormField
                    label="Statut"
                    htmlFor="statut"
                    hint="Le statut « révoquée » s’applique uniquement via l’action de révocation."
                  >
                    <select
                      id="statut"
                      className="form-select"
                      value={form.statut}
                      onChange={(event) => setField('statut', event.target.value)}
                    >
                      {CARD_STATUS_OPTIONS.filter((option) => option.value !== 'revoquee').map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </FormField>
                )}
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-5">
            <div className="admin-form-card">
              <div className="admin-form-section">
                <h2>Génération automatique</h2>
                <ul className="admin-detail-list">
                  <dt>Numéro</dt>
                  <dd>{isEdit ? created?.numeroCarte : nextNumberPreview}</dd>
                  <dt>Jeton</dt>
                  <dd className="text-mhdp-muted small">64 caractères hexadécimaux</dd>
                  <dt>QR Code</dt>
                  <dd className="text-mhdp-muted small">PNG 512 px généré à l’émission</dd>
                </ul>
                <p className="small text-mhdp-muted mb-0 mt-3">
                  Le QR Code pointe vers la page publique de vérification. Il peut être régénéré à tout
                  moment depuis la fiche de la carte.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="admin-form-actions">
          <button
            type="button"
            className="btn btn-mhdp-ghost"
            onClick={() => navigate(meta.listPath)}
            disabled={saving}
          >
            Annuler
          </button>
          <button type="submit" className="btn btn-mhdp-primary" disabled={saving}>
            {saving && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isEdit ? 'Enregistrer' : 'Émettre la carte'}
          </button>
        </div>
      </form>
    </>
  );
}
