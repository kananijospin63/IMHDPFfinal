// Carte MHDP imprimable (format CR80 : 85,6 × 54 mm).
// Composant pur : il ne fait aucun appel réseau et n'imprime rien lui-même.
import logo from '../../assets/images/logo-mhdp.webp';
import MemberCardDesign from './MemberCardDesign.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { ORGANIZATION } from '../../utils/constants.js';
import { formatDate, initials } from '../../utils/format.js';

const TYPE_LABELS = {
  service: 'Carte de service',
  membre: 'Carte de membre',
};

const STATUS_LABELS = {
  active: 'Valide',
  expiree: 'Expirée',
  revoquee: 'Révoquée',
};

/** Bloc identité de l'organisation, réutilisé sur les deux faces. */
function BrandMark({ compact = false }) {
  return (
    <div className={`card-print-brand ${compact ? 'is-compact' : ''}`}>
      <span className="card-print-logo" aria-hidden="true">
        <img src={logo} alt="Logo MHDP" className="card-print-logo-img" />
      </span>
      <span className="card-print-brand-text">
        <strong>{ORGANIZATION.name}</strong>
        <small>{compact ? 'Vérification' : ORGANIZATION.fullName}</small>
      </span>
    </div>
  );
}

/** Recto : identité du titulaire, numéro, dates et QR Code de vérification. */
function CardFront({ card, qrSrc }) {
  const titulaire = card.titulaire || {};
  const typeLabel = TYPE_LABELS[card.type] || 'Carte MHDP';
  const statusLabel = STATUS_LABELS[card.statutEffectif] || STATUS_LABELS.active;
  const isInvalid = card.statutEffectif !== 'active';
  const photoUrl = titulaire.photo ? resolveAssetUrl(titulaire.photo) : null;

  return (
    <div className={`card-print-face card-print-front ${isInvalid ? 'is-invalid' : ''}`}>
      <div className="card-print-front-head">
        <BrandMark />
        <span className="card-print-type">{typeLabel}</span>
      </div>

      <div className="card-print-front-body">
        <div className="card-print-identity">
          <span className="card-print-avatar">
            {photoUrl ? (
              <img src={photoUrl} alt="" />
            ) : (
              <span aria-hidden="true">{initials(titulaire.nom, titulaire.prenom)}</span>
            )}
          </span>
          <div className="card-print-identity-text">
            <strong className="card-print-name">
              {titulaire.prenom} {titulaire.nom}
            </strong>
            {titulaire.fonction && (
              <span className="card-print-role">{titulaire.fonction}</span>
            )}
            {titulaire.matricule && (
              <span className="card-print-matricule">Matricule {titulaire.matricule}</span>
            )}
          </div>
        </div>

        <div className="card-print-qr">
          {qrSrc ? (
            <img src={qrSrc} alt={`QR Code de vérification de la carte ${card.numeroCarte}`} />
          ) : (
            <span className="card-print-qr-missing">QR</span>
          )}
        </div>
      </div>

      <div className="card-print-front-foot">
        <div className="card-print-numbers">
          <span className="card-print-number">{card.numeroCarte}</span>
          <span className="card-print-dates">
            Émise le {formatDate(card.dateEmission) || '—'}
            {card.dateExpiration
              ? ` · Valable jusqu'au ${formatDate(card.dateExpiration)}`
              : ' · Sans échéance'}
          </span>
        </div>
        <span className={`card-print-status tone-${card.statutEffectif}`}>{statusLabel}</span>
      </div>
    </div>
  );
}

/** Verso : mentions légales, conditions d'utilisation et adresse de vérification. */
function CardBack({ card, verifyUrl }) {
  return (
    <div className="card-print-face card-print-back">
      <div className="card-print-back-head">
        <BrandMark compact />
        <span className="card-print-back-number">{card.numeroCarte}</span>
      </div>

      <p className="card-print-back-legal">
        Cette carte est la propriété de {ORGANIZATION.fullName} ({ORGANIZATION.name}). Elle est
        strictement personnelle et doit être présentée à toute demande d'un tiers autorisé.
        Toute utilisation par un tiers non titulaire est frauduleuse.
      </p>

      <p className="card-print-back-instructions">
        En cas de perte ou de vol, contactez immédiatement MHDP afin que la carte soit révoquée.
      </p>

      <div className="card-print-back-verify">
        <span className="card-print-back-label">Vérifier l'authenticité</span>
        <span className="card-print-back-url">{verifyUrl}</span>
        <span className="card-print-back-hint">
          Scannez le QR Code du recto ou saisissez l'adresse ci-dessus.
        </span>
      </div>

      <div className="card-print-back-foot">
        <span>{ORGANIZATION.email}</span>
        <span>{ORGANIZATION.phone}</span>
        <span>{ORGANIZATION.address}</span>
      </div>
    </div>
  );
}

export default function CardPrintable({ card, type, qrSrc, verifyUrl, face = 'both' }) {
  if (!card) return null;

  const normalized = {
    ...card,
    type: card.type || type || 'service',
    statutEffectif: card.statutEffectif || card.statut || 'active',
  };

  // Les cartes de membres utilisent le gabarit vertical actualisé du menu
  // « Cartes des membres » : données réelles, photo et QR Code du système.
  if (normalized.type === 'membre') {
    return (
      <MemberCardDesign
        membre={normalized.titulaire}
        numeroCarte={normalized.numeroCarte}
        qrSrc={qrSrc}
        face={face}
      />
    );
  }

  return (
    <div className="card-print-sheet">
      <CardFront card={normalized} qrSrc={qrSrc} />
      <CardBack card={normalized} verifyUrl={verifyUrl} />
    </div>
  );
}
