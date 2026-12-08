// Formulaire de création / modification d'une publication.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createPublication,
  getPublication,
  updatePublication,
} from '../../services/adminService.js';
import { listCategories } from '../../services/publicationService.js';
import { PUBLICATION_STATUS_OPTIONS } from '../../utils/constants.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import FormField from '../../components/admin/FormField.jsx';
import ImageUploadField from '../../components/admin/ImageUploadField.jsx';
import RichTextEditor from '../../components/admin/RichTextEditor.jsx';
import { SeoFields } from './seoRoutes.jsx';
import { EMPTY_SEO, analyzeSeoForm } from '../../utils/seo.js';

// Categories proposees par defaut ; celles deja presentes en base s'ajoutent
// automatiquement au chargement (une publication peut en introduire une autre).
const DEFAULT_CATEGORIES = ['actualite', 'projet', 'communique'];

const EMPTY_FORM = {
  titre: '',
  resume: '',
  contenu: '',
  categorie: 'actualite',
  statut: 'brouillon',
  datePublication: '',
  imageFondOpacite: 30,
  seo: { ...EMPTY_SEO },
};

/** Convertit une date ISO en valeur `datetime-local` (heure locale). */
function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export default function PublicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [imageFile, setImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [currentImage, setCurrentImage] = useState(null);
  // Image de fond du contenu : etat independant de la couverture.
  const [imageFondFile, setImageFondFile] = useState(null);
  const [removeImageFond, setRemoveImageFond] = useState(false);
  const [currentImageFond, setCurrentImageFond] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    listCategories()
      .then((values) => {
        if (active && Array.isArray(values) && values.length) setCategories(values);
      })
      .catch(() => {
        // Le formulaire reste utilisable avec les categories par defaut.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isEdit) return;

    let active = true;
    getPublication(id)
      .then(({ data }) => {
        if (!active) return;
        setForm({
          titre: data.titre || '',
          resume: data.resume || '',
          contenu: data.contenu || '',
          categorie: data.categorie || 'actualite',
          statut: data.statut || 'brouillon',
          datePublication: toDateTimeLocal(data.datePublication),
          // L'API peut renvoyer ces champs en camelCase (modele Sequelize) ou en
          // snake_case (colonnes brutes issues de la migration). On lit les deux.
          imageFondOpacite: data.imageFondOpacite ?? data.image_fond_opacite ?? 30,
          // L'API renvoie `seo` (table seo_publications) : les réglages sont
          // donc automatiquement rechargés lors d'une modification.
          seo: { ...EMPTY_SEO, ...(data.seo || {}) },
        });
        setCurrentImage(data.imageCouverture ?? data.image_couverture);
        setCurrentImageFond(data.imageFond ?? data.image_fond);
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

  const slugPreview = useMemo(
    () =>
      form.titre
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''),
    [form.titre]
  );

  const seoAnalysis = useMemo(
    () => analyzeSeoForm({ titre: form.titre, resume: form.resume, contenu: form.contenu, seo: form.seo }),
    [form.titre, form.resume, form.contenu, form.seo]
  );

  const validate = () => {
    const errors = {};
    if (form.titre.trim().length < 3) errors.titre = 'Le titre doit contenir au moins 3 caractères.';
    // Le contenu est du HTML : on compte le texte visible, pas les balises.
    const texteContenu = form.contenu
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (texteContenu.length < 20) {
      errors.contenu = 'Le contenu doit contenir au moins 20 caractères.';
    }
    if (form.resume.length > 600) errors.resume = 'Le résumé ne peut pas dépasser 600 caractères.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setGlobalError('');
    if (!validate()) return;

    const formData = new FormData();
    formData.append('titre', form.titre.trim());
    formData.append('resume', form.resume.trim());
    formData.append('contenu', form.contenu.trim());
    formData.append('categorie', form.categorie.trim() || 'actualite');
    formData.append('statut', form.statut);

    if (form.datePublication) {
      formData.append('datePublication', new Date(form.datePublication).toISOString());
    }
    if (imageFile) formData.append('image', imageFile);
    if (removeImage) formData.append('supprimerImage', 'true');
    if (imageFondFile) formData.append('imageFond', imageFondFile);
    if (removeImageFond) formData.append('supprimerImageFond', 'true');
    formData.append('imageFondOpacite', String(form.imageFondOpacite ?? 30));

    // Bloc « Optimisation SEO » : enregistré avec la publication dans la table
    // seo_publications, puis rechargé automatiquement à l'édition.
    Object.entries(form.seo || EMPTY_SEO).forEach(([key, value]) => {
      if (['indexable', 'followLinks'].includes(key)) {
        formData.append(key, value ? 'true' : 'false');
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    setSaving(true);
    try {
      if (isEdit) {
        await updatePublication(id, formData);
      } else {
        await createPublication(formData);
      }
      navigate('/admin/publications', { replace: true });
    } catch (error) {
      setGlobalError(error.message);
      if (Array.isArray(error.errors)) {
        setFieldErrors(
          Object.fromEntries(error.errors.map((item) => [item.field, item.message]))
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-table-loading">
        <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
        <span>Chargement de la publication…</span>
      </div>
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Publications"
        title={isEdit ? 'Modifier la publication' : 'Nouvelle publication'}
        description={
          isEdit
            ? 'Les modifications sont visibles immédiatement sur le site si la publication est en ligne.'
            : 'Rédigez le contenu puis choisissez de le publier ou de le conserver en brouillon.'
        }
        backTo="/admin/publications"
        backLabel="Retour aux publications"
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
                <h2>Contenu</h2>

                <FormField label="Titre" htmlFor="titre" error={fieldErrors.titre} required>
                  <input
                    id="titre"
                    type="text"
                    className={`form-control ${fieldErrors.titre ? 'is-invalid' : ''}`}
                    value={form.titre}
                    onChange={(event) => setField('titre', event.target.value)}
                    maxLength={200}
                    placeholder="Titre de la publication"
                  />
                </FormField>

                <FormField
                  label="Résumé"
                  htmlFor="resume"
                  error={fieldErrors.resume}
                  hint={`${form.resume.length}/600 caractères — affiché dans les listes du site.`}
                >
                  <textarea
                    id="resume"
                    className={`form-control ${fieldErrors.resume ? 'is-invalid' : ''}`}
                    rows={3}
                    maxLength={600}
                    value={form.resume}
                    onChange={(event) => setField('resume', event.target.value)}
                    placeholder="Résumé court de la publication"
                  />
                </FormField>

                <RichTextEditor
                  label="Contenu"
                  htmlFor="contenu"
                  value={form.contenu}
                  onChange={(html) => setField('contenu', html)}
                  error={Boolean(fieldErrors.contenu)}
                  required
                  hint="Mettez en forme le texte avec la barre d’outils. Séparez les paragraphes par Entrée."
                  placeholder="Texte de la publication…"
                />
                {fieldErrors.contenu && (
                  <div className="invalid-feedback d-block">{fieldErrors.contenu}</div>
                )}
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="admin-form-card">
              <div className="admin-form-section">
                <h2>Publication</h2>

                <FormField label="Statut" htmlFor="statut">
                  <select
                    id="statut"
                    className="form-select"
                    value={form.statut}
                    onChange={(event) => setField('statut', event.target.value)}
                  >
                    {PUBLICATION_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  label="Date de publication"
                  htmlFor="datePublication"
                  hint="Laisser vide pour publier immédiatement lors du passage en ligne."
                >
                  <input
                    id="datePublication"
                    type="datetime-local"
                    className="form-control"
                    value={form.datePublication}
                    onChange={(event) => setField('datePublication', event.target.value)}
                  />
                </FormField>

                <FormField
                  label="Catégorie"
                  htmlFor="categorie"
                  hint={
                    slugPreview
                      ? `Adresse publique : /publications/${slugPreview}`
                      : 'Choisissez une catégorie parmi celles enregistrées'
                  }
                >
                  <select
                    id="categorie"
                    className="form-select"
                    value={form.categorie}
                    onChange={(event) => setField('categorie', event.target.value)}
                  >
                    {Array.from(
                      new Set([...DEFAULT_CATEGORIES, ...categories, form.categorie].filter(Boolean))
                    )
                      .sort((a, b) => a.localeCompare(b, 'fr'))
                      .map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                  </select>
                </FormField>
              </div>

              <div className="admin-form-section">
                <h2>Image de couverture</h2>
                <ImageUploadField
                  label=""
                  currentUrl={removeImage ? null : currentImage}
                  onChange={(file) => {
                    setImageFile(file);
                    setRemoveImage(false);
                  }}
                  onRemove={() => {
                    setImageFile(null);
                    setRemoveImage(true);
                  }}
                  hint="Facultative. Sans image, un visuel dégradé est affiché."
                />
              </div>

              <div className="admin-form-section">
                <h2>Image de fond du contenu</h2>
                <p className="small text-mhdp-muted">
                  Affichée derrière le texte de l’article. Distincte de la couverture, qui
                  illustre la carte dans les listes.
                </p>
                <ImageUploadField
                  label=""
                  currentUrl={removeImageFond ? null : currentImageFond}
                  onChange={(file) => {
                    setImageFondFile(file);
                    setRemoveImageFond(false);
                  }}
                  onRemove={() => {
                    setImageFondFile(null);
                    setRemoveImageFond(true);
                  }}
                  hint="Facultative. Sans image, le fond reste uni."
                />

                <FormField
                  label={`Opacité du fond — ${form.imageFondOpacite} %`}
                  htmlFor="imageFondOpacite"
                  hint="Plus le fond est opaque, moins le texte est lisible : restez entre 15 et 45 %."
                >
                  <input
                    id="imageFondOpacite"
                    type="range"
                    className="form-range"
                    min="0"
                    max="100"
                    step="5"
                    value={form.imageFondOpacite}
                    onChange={(event) => setField('imageFondOpacite', Number(event.target.value))}
                    disabled={!currentImageFond && !imageFondFile}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Optimisation SEO intégrée au formulaire existant de Publication. */}
          <div className="col-12">
            <div className="admin-form-card">
              <div className="admin-form-section">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <h2 className="mb-0">Optimisation SEO</h2>
                  <span
                    className={`badge ${seoAnalysis.score >= 60 ? 'text-bg-success' : 'text-bg-warning'}`}
                    title="Score SEO calculé sur 100"
                  >
                    Score SEO : {seoAnalysis.score}/100
                  </span>
                </div>

                <SeoFields
                  form={form.seo || EMPTY_SEO}
                  idPrefix="pub-seo"
                  update={(key, value) =>
                    setField('seo', { ...(form.seo || EMPTY_SEO), [key]: value })
                  }
                />

                <div className="row g-3 mt-3">
                  <div className="col-12 col-lg-6">
                    <h3 className="h6">Aperçu Google</h3>
                    <div className="border rounded p-3 h-100">
                      <div className="small text-primary text-break">
                        {window.location.origin}/publications/{slugPreview || 'votre-article'}
                      </div>
                      <div className="fw-semibold text-primary">
                        {form.seo?.metaTitle || form.titre || 'Titre de la publication'}
                      </div>
                      <div className="small text-mhdp-muted">
                        {form.seo?.metaDescription || form.resume || 'Description de la publication…'}
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-lg-6">
                    <h3 className="h6">Aperçu réseaux sociaux</h3>
                    <div className="border rounded p-3 h-100">
                      <div className="small text-mhdp-muted">{window.location.origin}</div>
                      <div className="fw-semibold">
                        {form.seo?.ogTitle || form.seo?.metaTitle || form.titre || 'Titre'}
                      </div>
                      <div className="small">
                        {form.seo?.ogDescription || form.seo?.metaDescription || form.resume || 'Description…'}
                      </div>
                      {form.seo?.ogImage && (
                        <img
                          src={form.seo.ogImage}
                          alt="Aperçu Open Graph"
                          className="img-fluid rounded mt-2"
                          style={{ maxHeight: 120 }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                {seoAnalysis.recommendations.length > 0 && (
                  <div className="mt-3">
                    <h3 className="h6">Recommandations d’optimisation</h3>
                    <ul className="small mb-0">
                      {seoAnalysis.recommendations.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="admin-form-actions">
          <button
            type="button"
            className="btn btn-mhdp-ghost"
            onClick={() => navigate('/admin/publications')}
            disabled={saving}
          >
            Annuler
          </button>
          <button type="submit" className="btn btn-mhdp-primary" disabled={saving}>
            {saving && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isEdit ? 'Enregistrer les modifications' : 'Créer la publication'}
          </button>
        </div>
      </form>
    </>
  );
}
