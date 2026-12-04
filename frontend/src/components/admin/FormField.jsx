// Champ de formulaire : libellé, contrôle et message d'erreur associé.
export default function FormField({ label, htmlFor, error, hint, required, className, children }) {
  return (
    <div className={className || 'mb-3'}>
      {label && (
        <label className="form-label" htmlFor={htmlFor}>
          {label}
          {required && (
            <span className="text-danger ms-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error && (
        <div className="invalid-feedback d-block" id={htmlFor ? `${htmlFor}-error` : undefined}>
          {error}
        </div>
      )}
      {!error && hint && <div className="form-text">{hint}</div>}
    </div>
  );
}
