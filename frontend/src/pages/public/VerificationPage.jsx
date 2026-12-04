// Vérification publique d'une carte (accès par QR Code ou saisie manuelle).
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/public/PageHeader.jsx';
import { ErrorState, LoadingState } from '../../components/public/StateMessage.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { resolveAssetUrl } from '../../services/api.js';
import { verifyCard } from '../../services/verificationService.js';
import { PAGE_INTROS } from '../../utils/content.js';
import { formatDate, formatDateTime, initials } from '../../utils/format.js';

const STATUS_DISPLAY = {
  active: { label: 'Carte valide', icon: 'bi-patch-check-fill', tone: 'success' },
  expiree: { label: 'Carte expirée', icon: 'bi-clock-fill', tone: 'warning' },
  revoquee: { label: 'Carte révoquée', icon: 'bi-x-octagon-fill', tone: 'danger' },
};

const TOKEN_PATTERN = /[a-f0-9]{64}/i;

function extractToken(value) {
  const match = String(value).trim().match(TOKEN_PATTERN);
  return match ? match[0].toLowerCase() : '';
}

function CardResult({ result }) {
  const status = STATUS_DISPLAY[result.statut] || STATUS_DISPLAY.expiree;
  const typeLabel = result.typeLibelle || (result.type === 'membre' ? 'Carte de membre' : 'Carte de service');
  const holder = result.titulaire || {};
  const qrSrc = resolveAssetUrl(result.qrCodePath);

  return (
    <div className="card-mhdp overflow-hidden">
      <div className={`verification-banner tone-${status.tone}`}>
        <i className={`bi ${status.icon}`} aria-hidden="true" />
        <div>
          <h2 className="h5 mb-1">{status.label}</h2>
          <p className="small mb-0">
            {result.valide
              ? 'Cette carte est authentique et actuellement valide.'
              : 'Cette carte ne permet plus d’attester une fonction active auprès de MHDP.'}
          </p>
        </div>
      </div>

      <div className="p-4 p-lg-5">
        <div className="row g-4 align-items-center">
          <div className="col-md-4 text-center">
            {holder.photo ? (
              <img src={resolveAssetUrl(holder.photo)} alt="" className="person-avatar-img mx-auto" loading="lazy" />
            ) : (
              <span className="person-avatar person-avatar-lg mx-auto" aria-hidden="true">
                {initials(holder.nom, holder.prenom)}
              </span>
            )}
          </div>

          <div className="col-md-8">
            <span className="badge-mhdp mb-2">{typeLabel}</span>
            <h3 className="h5 mb-1">
              {holder.prenom} {holder.nom}
            </h3>
            {holder.fonction && <p className="text-mhdp-muted mb-3">{holder.fonction}</p>}

            <dl className="row small mb-0">
              <dt className="col-5 col-sm-4 text-mhdp-muted fw-normal">Numéro de carte</dt>
              <dd className="col-7 col-sm-8 mb-2">{result.numeroCarte}</dd>

              {holder.matricule && (
                <>
                  <dt className="col-5 col-sm-4 text-mhdp-muted fw-normal">Matricule</dt>
                  <dd className="col-7 col-sm-8 mb-2">{holder.matricule}</dd>
                </>
              )}

              <dt className="col-5 col-sm-4 text-mhdp-muted fw-normal">Émise le</dt>
              <dd className="col-7 col-sm-8 mb-2">{formatDate(result.dateEmission) || '—'}</dd>

              <dt className="col-5 col-sm-4 text-mhdp-muted fw-normal">Valable jusqu’au</dt>
              <dd className="col-7 col-sm-8 mb-0">
                {formatDate(result.dateExpiration) || 'Sans date limite'}
              </dd>
            </dl>
          </div>
        </div>

        {result.motifRevocation && (
          <div className="verification-note tone-danger mt-4">
            <i className="bi bi-info-circle me-2" aria-hidden="true" />
            <span>
              <strong>Motif de révocation :</strong> {result.motifRevocation}
            </span>
          </div>
        )}

        {result.expireBientot && !result.motifRevocation && (
          <div className="verification-note tone-warning mt-4">
            <i className="bi bi-clock-history me-2" aria-hidden="true" />
            <span>
              Cette carte arrive à échéance dans{' '}
              <strong>
                {result.joursRestants} jour{result.joursRestants > 1 ? 's' : ''}
              </strong>
              .
            </span>
          </div>
        )}

        <div className="row g-4 align-items-center mt-1">
          <div className="col-md-8">
            <p className="small text-mhdp-muted mb-1">
              <i className="bi bi-shield-check me-2" aria-hidden="true" />
              Vérification effectuée le {formatDateTime(result.verifieLe) || formatDate(new Date())}.
            </p>
            <p className="small text-mhdp-muted mb-0">
              <i className="bi bi-building me-2" aria-hidden="true" />
              Émetteur : {result.emetteur?.nom || 'MHDP'}
              {result.emetteur?.sigle ? ` (${result.emetteur.sigle})` : ''}
            </p>
          </div>

          {qrSrc ? (
            <div className="col-md-4 text-md-end">
              <span className="admin-card-qr">
                <img
                  src={qrSrc}
                  alt={`QR Code de la carte ${result.numeroCarte}`}
                  className="verification-qr"
                />
              </span>
              <p className="small text-mhdp-muted mt-2 mb-0">
                Comparez ce code à celui imprimé sur la carte.
              </p>
            </div>
          ) : (
            <div className="col-md-4 text-md-end">
              <span className="verification-qr-missing">
                <i className="bi bi-qr-code" aria-hidden="true" />
                <small>QR Code non disponible</small>
              </span>
            </div>
          )}
        </div>

        <p className="small text-mhdp-muted mt-4 mb-0">
          <i className="bi bi-info-circle me-2" aria-hidden="true" />
          Seules les informations nécessaires à l’authentification sont affichées.
        </p>

        <div className="mt-4 d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-mhdp-outline btn-sm" onClick={() => window.print()}>
            <i className="bi bi-printer me-2" aria-hidden="true" />
            Imprimer ce justificatif
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VerificationPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');

  const { data, loading, error } = useApiResource(
    () => (token ? verifyCard(token) : Promise.resolve(null)),
    [token]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const value = extractToken(input);

    if (!value) {
      setInputError('Le code de vérification est invalide (64 caractères attendus).');
      return;
    }

    setInputError('');
    navigate(`/verification/${value}`);
  };

  return (
    <>
      <PageHeader {...PAGE_INTROS.verification} />

      <section className="section">
        <div className="container" style={{ maxWidth: 860 }}>
          {!token && (
            <>
              <div className="card-mhdp p-4 p-lg-5 mb-4">
                <h2 className="h5 mb-2">Saisir un code de vérification</h2>
                <p className="text-mhdp-muted small">
                  Le code se trouve dans le QR Code imprimé sur la carte. Vous pouvez coller le lien
                  complet ou uniquement le code.
                </p>

                <form onSubmit={handleSubmit} className="row g-2 align-items-start">
                  <div className="col-sm">
                    <label htmlFor="token" className="visually-hidden">
                      Code de vérification
                    </label>
                    <input
                      type="text"
                      id="token"
                      className={`form-control ${inputError ? 'is-invalid' : ''}`}
                      value={input}
                      onChange={(event) => {
                        setInput(event.target.value);
                        setInputError('');
                      }}
                      placeholder="Coller le lien ou le code de la carte"
                      autoComplete="off"
                      spellCheck="false"
                    />
                    {inputError && <div className="invalid-feedback d-block">{inputError}</div>}
                  </div>
                  <div className="col-sm-auto">
                    <button type="submit" className="btn btn-mhdp-primary w-100">
                      <i className="bi bi-search me-2" aria-hidden="true" />
                      Vérifier
                    </button>
                  </div>
                </form>
              </div>

              <div className="row g-3">
                <div className="col-md-4">
                  <div className="card-mhdp p-3 h-100">
                    <h3 className="h6 mb-1">1. Scanner</h3>
                    <p className="small text-mhdp-muted mb-0">
                      Scannez le QR Code présent sur la carte.
                    </p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card-mhdp p-3 h-100">
                    <h3 className="h6 mb-1">2. Consulter</h3>
                    <p className="small text-mhdp-muted mb-0">
                      Le statut de la carte s’affiche automatiquement.
                    </p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card-mhdp p-3 h-100">
                    <h3 className="h6 mb-1">3. Confirmer</h3>
                    <p className="small text-mhdp-muted mb-0">
                      Les informations affichées proviennent de nos serveurs.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {token && loading && <LoadingState label="Vérification de la carte…" />}

          {token && !loading && error && (
            <ErrorState message={error} onRetry={() => navigate('/verification')} />
          )}

          {token && !loading && !error && data && <CardResult result={data} />}

          {token && (
            <div className="text-center mt-4">
              <button
                type="button"
                className="btn btn-mhdp-ghost btn-sm"
                onClick={() => navigate('/verification')}
              >
                <i className="bi bi-arrow-left me-2" aria-hidden="true" />
                Vérifier une autre carte
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
