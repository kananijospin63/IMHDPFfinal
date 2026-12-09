// Page de connexion à l'administration.
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/images/logo-mhdp-original.jpeg';
import useAuth from '../../hooks/useAuth.js';
import { ORGANIZATION } from '../../utils/constants.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/admin';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setGlobalError('');
  };

  const validate = () => {
    const nextErrors = {};
    const email = form.email.trim();

    if (!email) {
      nextErrors.email = "L'adresse email est obligatoire.";
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = "L'adresse email est invalide.";
    }

    if (!form.password) {
      nextErrors.password = 'Le mot de passe est obligatoire.';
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
      await login(form.email.trim(), form.password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setGlobalError(error.message || 'Connexion impossible.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <aside className="login-aside">
          <div className="d-flex align-items-center gap-3 mb-4">
            <span className="mhdp-brand-mark" aria-hidden="true">
              <img src={logo} alt="Logo MHDP" className="mhdp-brand-logo" />
            </span>
            <div>
              <strong className="d-block fs-5 text-white">{ORGANIZATION.name}</strong>
              <small className="text-mhdp-gold">Human Dignity &amp; Protection</small>
            </div>
          </div>

          <h1 className="h3 text-white mb-3">Espace d’administration</h1>
          <p style={{ color: 'rgba(255,255,255,0.72)' }}>
            Gérez les publications, les messages, les agents et les cartes de service de
            l’organisation depuis un espace unique et sécurisé.
          </p>

          <ul className="list-unstyled d-grid gap-3 mt-4 mb-0" style={{ color: 'rgba(255,255,255,0.8)' }}>
            <li>
              <i className="bi bi-shield-lock me-2 text-mhdp-gold" aria-hidden="true" />
              Accès réservé aux administrateurs
            </li>
            <li>
              <i className="bi bi-qr-code-scan me-2 text-mhdp-gold" aria-hidden="true" />
              Cartes et QR Codes vérifiables
            </li>
            <li>
              <i className="bi bi-clock-history me-2 text-mhdp-gold" aria-hidden="true" />
              Historique des opérations
            </li>
          </ul>
        </aside>

        <div className="login-form">
          <Link to="/" className="d-inline-flex align-items-center gap-2 text-mhdp-muted small mb-4">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Retour au site public
          </Link>

          <h2 className="h4 mb-1">Connexion</h2>
          <p className="text-mhdp-muted small mb-4">
            Saisissez vos identifiants administrateur pour continuer.
          </p>

          {globalError && (
            <div className="alert alert-danger d-flex align-items-start gap-2" role="alert">
              <i className="bi bi-exclamation-triangle-fill mt-1" aria-hidden="true" />
              <span>{globalError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Adresse email
              </label>
              <div className="input-group">
                <span className="input-group-text bg-white" aria-hidden="true">
                  <i className="bi bi-envelope" />
                </span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="username"
                  placeholder="admin@mhdp.org"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  disabled={submitting}
                  required
                />
              </div>
              {errors.email && (
                <div className="invalid-feedback d-block" id="email-error">
                  {errors.email}
                </div>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label">
                Mot de passe
              </label>
              <div className="input-group">
                <span className="input-group-text bg-white" aria-hidden="true">
                  <i className="bi bi-lock" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Votre mot de passe"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-pressed={showPassword}
                  tabIndex={-1}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                </button>
              </div>
              {errors.password && (
                <div className="invalid-feedback d-block" id="password-error">
                  {errors.password}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-mhdp-primary w-100" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Connexion…
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2" aria-hidden="true" />
                  Se connecter
                </>
              )}
            </button>
          </form>

          <p className="small text-mhdp-muted mt-4 mb-0">
            Mot de passe oublié ? Contactez un super administrateur pour réinitialiser votre accès.
          </p>
        </div>
      </div>
    </div>
  );
}
