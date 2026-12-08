// Commentaires d'une publication : lecture publique + dépôt d'un commentaire.
import { useEffect, useState } from 'react';
import { createComment, listComments } from '../../services/commentService.js';
import { useI18n } from '../../i18n/LanguageContext.jsx';
import { formatDate, initials } from '../../utils/format.js';

const EMPTY_FORM = { email: '', contenu: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_LENGTH = 1500;

export default function CommentSection({ slug }) {
  const { t, lang } = useI18n();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    listComments(slug)
      .then((items) => {
        if (active) setComments(Array.isArray(items) ? items : []);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Commentaires indisponibles.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }));
    setFeedback(null);
  };

  const validate = () => {
    const errors = {};

    if (!form.email.trim()) {
      errors.email = "L'adresse email est obligatoire.";
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      errors.email = "L'adresse email est invalide.";
    }
    if (form.contenu.trim().length < 2) {
      errors.contenu = 'Votre commentaire est trop court.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const result = await createComment(slug, {
        email: form.email.trim(),
        contenu: form.contenu.trim(),
      });

      setForm(EMPTY_FORM);
      setFeedback({ tone: 'success', message: result.message || 'Commentaire envoyé.' });

      // Publication immédiate (modération désactivée) : on rafraîchit la liste.
      if (result.data?.statut === 'approuve') {
        setComments(await listComments(slug));
      }
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message || "L'envoi du commentaire a échoué." });
      if (Array.isArray(error.errors)) {
        setFieldErrors(
          Object.fromEntries(error.errors.map((item) => [item.field, item.message]))
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="comment-section" aria-labelledby="commentaires-titre">
      <h2 id="commentaires-titre" className="h5 mb-1">
        Commentaires
        {comments.length > 0 && <span className="comment-count">{comments.length}</span>}
      </h2>
      <p className="small text-mhdp-muted mb-4">
        Vos réactions sont les bienvenues. Les commentaires sont publiés après validation par
        l’équipe MHDP.
      </p>

      {loading && (
        <p className="small text-mhdp-muted">
          <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
          Chargement des commentaires…
        </p>
      )}

      {!loading && loadError && (
        <div className="alert alert-warning py-2 small" role="alert">
          {loadError}
        </div>
      )}

      {!loading && !loadError && comments.length === 0 && (
        <p className="small text-mhdp-muted mb-4">
          Aucun commentaire pour le moment. Soyez la première personne à réagir.
        </p>
      )}

      {comments.length > 0 && (
        <ul className="comment-list list-unstyled mb-4">
          {comments.map((comment) => (
            <li key={comment.id} className="comment-item">
              <span className="comment-avatar" aria-hidden="true">
                {initials(comment.nom)}
              </span>
              <div className="min-w-0">
                <div className="d-flex flex-wrap align-items-baseline gap-2">
                  <strong className="small">{comment.nom}</strong>
                  <span className="small text-mhdp-muted">{formatDate(comment.createdAt, {}, lang)}</span>
                </div>
                <p className="mb-0 small comment-body">{comment.contenu}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="comment-form card-mhdp p-4" onSubmit={handleSubmit} noValidate>
        <h3 className="h6 mb-3">{t('contact.commentTitle')}</h3>

        {feedback && (
          <div className={`alert alert-${feedback.tone} py-2 small`} role="alert">
            {feedback.message}
          </div>
        )}

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label htmlFor="comment-email" className="form-label">
              {t('contact.formEmail')} <span className="text-danger">*</span>
            </label>
            <input
              type="email"
              id="comment-email"
              name="email"
              className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              maxLength={150}
              required
            />
            {fieldErrors.email && (
              <div className="invalid-feedback d-block">{fieldErrors.email}</div>
            )}
            <div className="form-text">{t('contact.commentPrivacy')}</div>
          </div>

          <div className="col-12">
            <label htmlFor="comment-contenu" className="form-label">
              {t('contact.commentLabel')} <span className="text-danger">*</span>
            </label>
            <textarea
              id="comment-contenu"
              name="contenu"
              rows={4}
              className={`form-control ${fieldErrors.contenu ? 'is-invalid' : ''}`}
              value={form.contenu}
              onChange={handleChange}
              maxLength={MAX_LENGTH}
              required
            />
            {fieldErrors.contenu && (
              <div className="invalid-feedback d-block">{fieldErrors.contenu}</div>
            )}
            <div className="form-text">
              {form.contenu.length} / {MAX_LENGTH} {t('contact.formChars')}
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-mhdp-primary mt-3" disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
              {t('contact.formSending')}
            </>
          ) : (
            <>
              <i className="bi bi-chat-dots me-2" aria-hidden="true" />
              {t('contact.commentSubmit')}
            </>
          )}
        </button>
      </form>
    </section>
  );
}
