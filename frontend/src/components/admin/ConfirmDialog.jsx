// Boîte de dialogue de confirmation (suppression, révocation, archivage).
import { useEffect } from 'react';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="admin-dialog-backdrop" role="presentation" onMouseDown={() => !busy && onCancel()}>
      <div
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-dialog-body">
          <span className={`admin-dialog-icon tone-${tone}`} aria-hidden="true">
            <i className={`bi ${tone === 'danger' ? 'bi-exclamation-triangle' : 'bi-question-circle'}`} />
          </span>
          <div>
            <h2 className="h5 mb-2" id="admin-dialog-title">
              {title}
            </h2>
            {message && <p className="text-mhdp-muted small mb-0">{message}</p>}
            {children}
          </div>
        </div>
        <div className="admin-dialog-actions">
          <button type="button" className="btn btn-mhdp-ghost" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-mhdp-primary'}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
