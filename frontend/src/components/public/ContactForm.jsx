// Formulaire de contact public (validation client + gestion des erreurs API).
import { useState } from 'react';
import { useI18n } from '../../i18n/LanguageContext.jsx';
import { sendContactMessage } from '../../services/contactService.js';

const EMPTY_FORM = { nom: '', email: '', telephone: '', sujet: '', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Lettres (accentuées comprises), avec espaces, apostrophes ou tirets entre
// les mots : aucun chiffre ni symbole n'est accepté.
const LETTERS_PATTERN = /^\p{L}+(?:[ '\u2019-]\p{L}+)*$/u;
// Téléphone : chiffres uniquement, le préfixe « + » étant autorisé.
const PHONE_PATTERN = /^\+?\d+$/;

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const { t } = useI18n();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setGlobalError('');
  };

  const validate = () => {
    const nextErrors = {};

    const nom = form.nom.trim();
    if (nom.length < 5 || nom.length > 30) {
      nextErrors.nom = 'Le nom complet doit contenir entre 5 et 30 caractères.';
    } else if (!LETTERS_PATTERN.test(nom)) {
      nextErrors.nom = 'Le nom complet ne doit contenir que des lettres.';
    }

    const email = form.email.trim();
    if (!email) {
      nextErrors.email = "L'adresse email est obligatoire.";
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = "Saisissez une adresse email valide (ex. nom@exemple.org).";
    }

    const telephone = form.telephone.trim();
    if (telephone && !PHONE_PATTERN.test(telephone)) {
      nextErrors.telephone = 'Le numéro ne doit contenir que des chiffres (le symbole + est autorisé).';
    }

    const sujet = form.sujet.trim();
    if (sujet && (sujet.length > 30 || !LETTERS_PATTERN.test(sujet))) {
      nextErrors.sujet = 'Le sujet ne doit contenir que des lettres (30 caractères maximum).';
    }

    if (form.message.trim().length < 10) {
      nextErrors.message = 'Votre message doit contenir au moins 10 caractères.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setGlobalError('');

    try {
      await sendContactMessage({
        nom: form.nom.trim(),
        email: form.email.trim(),
        telephone: form.telephone.trim(),
        sujet: form.sujet.trim(),
        message: form.message.trim(),
      });
      setSent(true);
      setForm(EMPTY_FORM);
    } catch (error) {
      setGlobalError(error.message || "L'envoi du message a échoué.");
      if (Array.isArray(error.errors)) {
        setErrors(
          Object.fromEntries(error.errors.map((item) => [item.field, item.message]))
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="card-mhdp p-4 p-lg-5 text-center">
        <div className="card-mhdp-icon mx-auto mb-3" style={{ background: 'rgba(61,220,151,.15)', color: '#1c7c54' }}>
          <i className="bi bi-check2-circle" aria-hidden="true" />
        </div>
        <h2 className="h5 mb-2">{t('contact.formSent')}</h2>
        <p className="text-mhdp-muted">{t('contact.formSentText')}</p>
        <button type="button" className="btn btn-mhdp-ghost btn-sm" onClick={() => setSent(false)}>
          {t('contact.formAgain')}
        </button>
      </div>
    );
  }

  return (
    <form className="card-mhdp contact-form p-4 p-lg-5" onSubmit={handleSubmit} noValidate>
      <h2 className="h6 mb-3">{t('contact.formTitle')}</h2>

      {globalError && (
        <div className="alert alert-danger d-flex align-items-start gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill mt-1" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      )}

      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="nom" className="form-label">
            {t('contact.formName')} <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            id="nom"
            name="nom"
            className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
            value={form.nom}
            onChange={handleChange}
            autoComplete="name"
            minLength={5}
            maxLength={30}
            required
          />
          {errors.nom && <div className="invalid-feedback d-block">{errors.nom}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="email" className="form-label">
            {t('contact.formEmail')} <span className="text-danger">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            maxLength={150}
            required
          />
          {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="telephone" className="form-label">
            {t('contact.formPhone')}
          </label>
          <input
            type="tel"
            id="telephone"
            name="telephone"
            className={`form-control ${errors.telephone ? 'is-invalid' : ''}`}
            value={form.telephone}
            onChange={handleChange}
            autoComplete="tel"
            inputMode="numeric"
            pattern="\+?[0-9]+"
            title="Chiffres uniquement ; le symbole + est autorisé en début de numéro."
            maxLength={30}
          />
          {errors.telephone && <div className="invalid-feedback d-block">{errors.telephone}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="sujet" className="form-label">
            {t('contact.formSubject')}
          </label>
          <input
            type="text"
            id="sujet"
            name="sujet"
            className={`form-control ${errors.sujet ? 'is-invalid' : ''}`}
            value={form.sujet}
            onChange={handleChange}
            maxLength={30}
          />
          {errors.sujet && <div className="invalid-feedback d-block">{errors.sujet}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="message" className="form-label">
            {t('contact.formMessage')} <span className="text-danger">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            className={`form-control ${errors.message ? 'is-invalid' : ''}`}
            value={form.message}
            onChange={handleChange}
            maxLength={5000}
            required
          />
          {errors.message && <div className="invalid-feedback d-block">{errors.message}</div>}
          <div className="form-text">{form.message.length} / 5000 {t('contact.formChars')}</div>
        </div>
      </div>

      <button type="submit" className="btn btn-mhdp-primary mt-4" disabled={submitting}>
        {submitting ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            {t('contact.formSending')}
          </>
        ) : (
          <>
            <i className="bi bi-send me-2" aria-hidden="true" />
            {t('contact.formSubmit')}
          </>
        )}
      </button>
    </form>
  );
}
