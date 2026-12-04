// États de chargement, d'erreur et de liste vide.
export function LoadingState({ label = 'Chargement…' }) {
  return (
    <div className="text-center py-5" role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <p className="text-mhdp-muted mt-3 mb-0">{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
      <span>
        <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />
        {message || 'Impossible de charger les données pour le moment.'}
      </span>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = 'bi-inbox', title, text }) {
  return (
    <div className="card-mhdp p-5 text-center">
      <div className="card-mhdp-icon mx-auto mb-3">
        <i className={`bi ${icon}`} aria-hidden="true" />
      </div>
      <h2 className="h6 mb-2">{title}</h2>
      {text && <p className="text-mhdp-muted mb-0 small">{text}</p>}
    </div>
  );
}
