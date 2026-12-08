// Fiche d'une carte : aperçu visuel, QR Code, validité, révocation et historique.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useApiResource from '../../hooks/useApiResource.js';
import {
  deleteCard,
  getCard,
  regenerateCardQr,
  revokeCard,
} from '../../services/adminService.js';
import { resolveAssetUrl } from '../../services/api.js';
import { CARD_ACTION_LABELS } from '../../utils/constants.js';
import { formatDate, formatDateTime, initials } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import CardPrintable from '../../components/admin/CardPrintable.jsx';

const CARD_META = {
  service: {
    title: 'Carte de service',
    listPath: '/admin/cartes-service',
    ownerPath: '/admin/agents',
    ownerLabel: 'Agent',
    listLabel: 'cartes de service',
  },
  membre: {
    title: 'Carte de membre',
    listPath: '/admin/cartes-membres',
    ownerPath: '/admin/membres',
    ownerLabel: 'Membre',
    listLabel: 'cartes de membres',
  },
};

export default function CarteDetailPage({ type }) {
  const meta = CARD_META[type];
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: card, loading, error, reload } = useApiResource(() => getCard(type, id), [type, id]);

  const [feedback, setFeedback] = useState(null);
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [motif, setMotif] = useState('');
  const [revoking, setRevoking] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);

  const handlePrint = () => {
    // La feuille imprimable doit être présente dans le DOM avant l'appel à print().
    // Le navigateur applique alors les règles @media print de main.css.
    window.requestAnimationFrame(() => window.print());
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    setFeedback(null);

    try {
      await regenerateCardQr(type, id);
      setFeedback({ tone: 'success', message: 'QR Code régénéré.' });
      reload();
    } catch (regenError) {
      setFeedback({ tone: 'danger', message: regenError.message });
    } finally {
      setRegenerating(false);
    }
  };

  const handleRevoke = async () => {
    setRevoking(true);

    try {
      await revokeCard(type, id, motif.trim());
      setConfirmRevoke(false);
      setMotif('');
      setFeedback({ tone: 'success', message: 'Carte révoquée. Le statut public est mis à jour.' });
      reload();
    } catch (revokeError) {
      setFeedback({ tone: 'danger', message: revokeError.message });
    } finally {
      setRevoking(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      await deleteCard(type, id);
      navigate(meta.listPath, { replace: true });
    } catch (deleteError) {
      setFeedback({ tone: 'danger', message: deleteError.message });
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-table-loading">
        <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
        <span>Chargement de la carte…</span>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <AdminPageHeader
          eyebrow={meta.title}
          title="Carte introuvable"
          backTo={meta.listPath}
          backLabel={`Retour aux ${meta.listLabel}`}
        />
        <AdminAlert tone="danger">{error}</AdminAlert>
      </>
    );
  }

  const titulaire = card.titulaire;
  const isRevoked = card.statut === 'revoquee';
  const historiques = card.historiques || [];

  return (
    <>
      <AdminPageHeader
        eyebrow={meta.title}
        title={card.numeroCarte}
        description={titulaire ? `${titulaire.prenom} ${titulaire.nom} — ${titulaire.matricule}` : ''}
        backTo={meta.listPath}
        backLabel={`Retour aux ${meta.listLabel}`}
        actions={
          <>
            <button
              type="button"
              className="btn btn-mhdp-ghost"
              onClick={() => setPrintOpen(true)}
              disabled={!card.qrCodePath}
              title={
                card.qrCodePath
                  ? 'Aperçu et impression de la carte'
                  : 'Générez d’abord le QR Code pour imprimer la carte'
              }
            >
              <i className="bi bi-printer me-2" aria-hidden="true" />
              Imprimer
            </button>
            {!isRevoked && (
              <Link to={`${meta.listPath}/${id}/modifier`} className="btn btn-mhdp-ghost">
                <i className="bi bi-pencil me-2" aria-hidden="true" />
                Modifier
              </Link>
            )}
            {!isRevoked && (
              <button
                type="button"
                className="btn btn-mhdp-danger"
                onClick={() => setConfirmRevoke(true)}
              >
                <i className="bi bi-slash-circle me-2" aria-hidden="true" />
                Révoquer
              </button>
            )}
          </>
        }
      />

      {feedback && (
        <AdminAlert tone={feedback.tone} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AdminAlert>
      )}

      {isRevoked && (
        <AdminAlert tone="warning" title="Carte révoquée">
          Cette carte est définitivement invalide et ne peut plus être modifiée ni réactivée. Pour
          réémettre une carte au même titulaire, créez une nouvelle carte.
        </AdminAlert>
      )}

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <div className="admin-card-visual mb-4">
            <div className="admin-card-visual-header">
              <div>
                <span className="section-eyebrow text-white-50">MHDP</span>
                <div className="admin-card-visual-number mt-1">{card.numeroCarte}</div>
              </div>
              <StatusBadge status={card.statutEffectif} />
            </div>
            <div className="admin-card-visual-holder">
              <strong>{titulaire ? `${titulaire.prenom} ${titulaire.nom}` : '—'}</strong>
              <span>
                {titulaire?.fonction || meta.ownerLabel}
                {titulaire?.service ? ` · ${titulaire.service}` : ''}
              </span>
            </div>
          </div>

          <div className="admin-form-card">
            <div className="admin-form-section">
              <h2>Validité</h2>
              <dl className="admin-detail-list">
                <dt>Émission</dt>
                <dd>{formatDate(card.dateEmission) || '—'}</dd>
                <dt>Expiration</dt>
                <dd>{card.dateExpiration ? formatDate(card.dateExpiration) : 'Sans échéance'}</dd>
                <dt>Statut enregistré</dt>
                <dd>
                  <StatusBadge status={card.statut} />
                </dd>
                <dt>Statut effectif</dt>
                <dd>
                  <StatusBadge status={card.statutEffectif} />
                  {card.statut === 'active' && card.statutEffectif === 'expiree' && (
                    <span className="small text-mhdp-muted ms-2">(date d’expiration dépassée)</span>
                  )}
                </dd>
                {card.motifRevocation && (
                  <>
                    <dt>Motif de révocation</dt>
                    <dd>{card.motifRevocation}</dd>
                  </>
                )}
                <dt>Titulaire</dt>
                <dd>
                  {titulaire ? (
                    <Link to={`${meta.ownerPath}/${titulaire.id}`}>
                      {titulaire.prenom} {titulaire.nom}
                    </Link>
                  ) : (
                    '—'
                  )}
                </dd>
                <dt>Jeton de vérification</dt>
                <dd className="text-mhdp-muted small text-break">{card.token}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="admin-form-card mb-4">
            <div className="admin-form-section">
              <h2>QR Code</h2>
              <div className="text-center">
                {card.qrCodePath ? (
                  <span className="admin-card-qr">
                    <img src={resolveAssetUrl(card.qrCodePath)} alt={`QR Code de la carte ${card.numeroCarte}`} />
                  </span>
                ) : (
                  <p className="small text-mhdp-muted">Aucun QR Code généré.</p>
                )}
                <div className="d-grid gap-2 mt-3">
                  <button
                    type="button"
                    className="btn btn-mhdp-outline"
                    onClick={handleRegenerate}
                    disabled={regenerating}
                  >
                    {regenerating && (
                      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    )}
                    <i className="bi bi-arrow-repeat me-2" aria-hidden="true" />
                    Régénérer le QR Code
                  </button>
                  <a
                    href={`${window.location.origin}/verification/${card.token}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-mhdp-ghost"
                  >
                    <i className="bi bi-box-arrow-up-right me-2" aria-hidden="true" />
                    Ouvrir la page publique
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-form-card">
            <div className="admin-form-section">
              <h2>Historique</h2>
              {historiques.length === 0 ? (
                <p className="small text-mhdp-muted mb-0">Aucune opération enregistrée.</p>
              ) : (
                <ul className="admin-timeline">
                  {historiques.map((entry) => (
                    <li className="admin-timeline-item" key={entry.id}>
                      <span className="admin-timeline-action">
                        {CARD_ACTION_LABELS[entry.action] || entry.action}
                      </span>
                      <span className="admin-timeline-meta">
                        {formatDateTime(entry.createdAt)}
                        {entry.admin?.nom ? ` · ${entry.admin.nom}` : ''}
                      </span>
                      {entry.commentaire && (
                        <p className="small text-mhdp-muted mb-0 mt-1">{entry.commentaire}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="admin-form-section">
              <h2>Zone sensible</h2>
              <p className="small text-mhdp-muted">
                La suppression efface la carte et son historique. La révocation conserve la traçabilité et
                reste l’option recommandée.
              </p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => setConfirmDelete(true)}
              >
                <i className="bi bi-trash me-2" aria-hidden="true" />
                Supprimer la carte
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmRevoke}
        title="Révoquer cette carte ?"
        message="La carte sera immédiatement invalide lors des vérifications publiques."
        confirmLabel="Révoquer"
        tone="warning"
        busy={revoking}
        onConfirm={handleRevoke}
        onCancel={() => {
          setConfirmRevoke(false);
          setMotif('');
        }}
      >
        <div className="mt-3">
          <label className="form-label small" htmlFor="motif-detail">
            Motif de révocation (facultatif)
          </label>
          <textarea
            id="motif-detail"
            className="form-control"
            rows={3}
            maxLength={1000}
            value={motif}
            onChange={(event) => setMotif(event.target.value)}
            placeholder="Ex. perte de la carte, fin de contrat…"
          />
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer définitivement cette carte ?"
        message={`La carte ${card.numeroCarte} et son historique seront perdus. Cette action est irréversible.`}
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      {printOpen && (
        <PrintPreviewDialog
          card={card}
          type={type}
          onClose={() => setPrintOpen(false)}
          onPrint={handlePrint}
        />
      )}
    </>
  );
}

/**
 * Aperçu avant impression : affiche le recto et le verso à leur taille réelle.
 * Le bouton « Imprimer » laisse le navigateur produire le PDF ou lancer l'imprimante.
 */
function PrintPreviewDialog({ card, type, onClose, onPrint }) {
  const verifyUrl = `${window.location.origin}/verification/${card.token}`;
  // Les deux faces sont affichées par défaut ; l'administrateur peut isoler
  // une face pour vérifier la photo ou le QR Code avant impression.
  const [face, setFace] = useState('both');
  const faces = [
    { key: 'both', label: 'Les deux faces' },
    { key: 'recto', label: 'Recto' },
    { key: 'verso', label: 'Verso' },
  ];

  // Classe de repli pour les moteurs sans :has() : elle isole la feuille imprimable.
  useEffect(() => {
    document.body.classList.add('is-printing-card');
    return () => document.body.classList.remove('is-printing-card');
  }, []);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="admin-dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="admin-dialog admin-print-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-print-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-dialog-body">
          <span className="admin-dialog-icon tone-primary" aria-hidden="true">
            <i className="bi bi-printer" />
          </span>
          <div className="flex-grow-1 min-w-0">
            <h2 className="h5 mb-2" id="admin-print-title">
              Imprimer la carte
            </h2>
            <p className="text-mhdp-muted small mb-0">
              {type === 'membre'
                ? 'Carte verticale 85,6 × 135,6 mm : recto et verso imprimés chacun sur une page. Vérifiez que le QR Code reste net et scannable.'
                : 'Format CR80 (85,6 × 54 mm), recto et verso sur une feuille A4. Vérifiez le QR Code après impression : il doit rester net et scannable.'}
            </p>
          </div>
        </div>

        {card.statutEffectif !== 'active' && (
          <div className="admin-print-warning">
            <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />
            Cette carte est <strong>{card.statutEffectif === 'revoquee' ? 'révoquée' : 'expirée'}</strong>.
            Le document imprimé portera cette mention et ne pourra pas servir de justificatif valide.
          </div>
        )}

        <div className="admin-print-faces" role="group" aria-label="Face de la carte à afficher">
          {faces.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`btn btn-sm ${face === item.key ? 'btn-mhdp-primary' : 'btn-mhdp-ghost'}`}
              aria-pressed={face === item.key}
              onClick={() => setFace(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="card-print-preview">
          <CardPrintable
            card={card}
            type={type}
            qrSrc={resolveAssetUrl(card.qrCodePath)}
            verifyUrl={verifyUrl}
            face={face}
          />
        </div>

        <div className="admin-dialog-actions">
          <button type="button" className="btn btn-mhdp-ghost" onClick={onClose}>
            Fermer
          </button>
          <button type="button" className="btn btn-mhdp-primary" onClick={onPrint}>
            <i className="bi bi-printer me-2" aria-hidden="true" />
            Lancer l’impression
          </button>
        </div>
      </div>
    </div>
  );
}
