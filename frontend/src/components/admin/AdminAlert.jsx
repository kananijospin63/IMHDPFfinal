// Bandeau d'alerte réutilisable dans l'administration.
export default function AdminAlert({ tone = 'info', title, children, onClose }) {
  const icon = {
    info: 'bi-info-circle',
    success: 'bi-check-circle',
    warning: 'bi-exclamation-triangle',
    danger: 'bi-x-octagon',
  }[tone];

  return (
    <div className={`admin-alert tone-${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <i className={`bi ${icon}`} aria-hidden="true" />
      <div className="flex-grow-1">
        {title && <strong className="d-block">{title}</strong>}
        <div className="small">{children}</div>
      </div>
      {onClose && (
        <button type="button" className="btn btn-sm btn-link text-reset p-0" onClick={onClose} aria-label="Fermer">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
