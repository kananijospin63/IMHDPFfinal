// Vérification d'une carte depuis le back-office : par numéro de carte ou par jeton.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { verifyCard } from '../../services/adminService.js';
import { resolveAssetUrl } from '../../services/api.js';
import { CARD_ACTION_LABELS } from '../../utils/constants.js';
import { formatDate, formatDateTime, initials } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import FormField from '../../components/admin/FormField.jsx';

export default function VerificationPage() {
  const [valeur, setValeur] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = valeur.trim();

    if (!trimmed) {
      setError('Saisissez un numéro de carte ou un jeton.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const { data } = await verifyCard(trimmed);
      setResult(data);
    } catch (verifyError) {
      setError(verifyError.message);
    } finally {
      setLoading(false);
    }
  };

  // L'API renvoie la carte sérialisée à plat, enrichie de `type` et `valide`.
  const card = result;
  const historiques = card?.historiques || [];
  const detailPath =
    result?.type === 'membre' ? `/admin/cartes-membres/${card?.id}` : `/admin/cartes-service/${card?.id}`;

  return (
    <>
      <AdminPageHeader
        eyebrow="Contrôle"
        title="Vérification d'une carte"
        description="Contrôlez la validité d'une carte de service ou de membre et consultez son historique."
      />

      <div className="row g-4">
        <div className="col-12 col-xl-5">
          <div className="admin-form-card">
            <div className="admin-form-section">
              <h2>Recherche</h2>
              <form onSubmit={handleSubmit} noValidate>
                <FormField
                  label="Numéro de carte ou jeton"
                  htmlFor="valeur"
                  hint="Ex. CS-2026-0001 ou le jeton hexadécimal de 64 caractères."
                >
                  <input
                    id="valeur"
                    type="text"
                    className="form-control"
                    value={valeur}
                    onChange={(event) => setValeur(event.target.value)}
                    placeholder="CS-2026-0001"
                    autoComplete="off"
                  />
                </FormField>
                <button type="submit" className="btn btn-mhdp-primary w-100" disabled={loading}>
                  {loading && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                  <i className="bi bi-search me-2" aria-hidden="true" />
                  Vérifier
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-7">
          {error && (
            <AdminAlert tone="danger" title="Carte non trouvée">
              {error}
            </AdminAlert>
          )}

          {result && (
            <>
              <AdminAlert
                tone={result.valide ? 'success' : 'danger'}
                title={result.valide ? 'Carte valide' : 'Carte non valide'}
              >
                {result.valide
                  ? 'La carte est active et n’a pas expiré.'
                  : 'Cette carte est expirée ou a été révoquée. Elle ne doit pas être acceptée.'}
              </AdminAlert>

              <div className="admin-form-card">
                <div className="admin-form-section">
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <h2 className="mb-0">{card.numeroCarte}</h2>
                    <StatusBadge status={card.statutEffectif} />
                  </div>

                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span className="admin-avatar-sm" aria-hidden="true">
                      {card.titulaire?.photo ? (
                        <img src={resolveAssetUrl(card.titulaire.photo)} alt="" />
                      ) : (
                        initials(card.titulaire?.nom, card.titulaire?.prenom)
                      )}
                    </span>
                    <span>
                      <span className="fw-semibold d-block">
                        {card.titulaire
                          ? `${card.titulaire.prenom} ${card.titulaire.nom}`
                          : 'Titulaire inconnu'}
                      </span>
                      <span className="small text-mhdp-muted">
                        {card.titulaire?.matricule || '—'}
                        {card.titulaire?.fonction ? ` · ${card.titulaire.fonction}` : ''}
                      </span>
                    </span>
                  </div>

                  <dl className="admin-detail-list">
                    <dt>Type</dt>
                    <dd>{result.type === 'membre' ? 'Carte de membre' : 'Carte de service'}</dd>
                    <dt>Émission</dt>
                    <dd>{formatDate(card.dateEmission) || '—'}</dd>
                    <dt>Expiration</dt>
                    <dd>{card.dateExpiration ? formatDate(card.dateExpiration) : 'Sans échéance'}</dd>
                    {card.motifRevocation && (
                      <>
                        <dt>Motif de révocation</dt>
                        <dd>{card.motifRevocation}</dd>
                      </>
                    )}
                  </dl>

                  <Link to={detailPath} className="btn btn-mhdp-outline btn-sm mt-3">
                    <i className="bi bi-box-arrow-up-right me-2" aria-hidden="true" />
                    Ouvrir la fiche de la carte
                  </Link>
                </div>

                <div className="admin-form-section">
                  <h2>Dernières opérations</h2>
                  {historiques.length === 0 ? (
                    <p className="small text-mhdp-muted mb-0">Aucune opération enregistrée.</p>
                  ) : (
                    <ul className="admin-timeline">
                      {historiques.slice(0, 8).map((entry) => (
                        <li className="admin-timeline-item" key={entry.id}>
                          <span className="admin-timeline-action">
                            {CARD_ACTION_LABELS[entry.action] || entry.action}
                          </span>
                          <span className="admin-timeline-meta">
                            {formatDateTime(entry.createdAt)}
                            {entry.admin?.nom ? ` · ${entry.admin.nom}` : ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}

          {!result && !error && (
            <div className="admin-empty">
              <i className="bi bi-qr-code-scan" aria-hidden="true" />
              <p className="mb-0">
                Saisissez un identifiant de carte pour afficher son statut et son historique.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
