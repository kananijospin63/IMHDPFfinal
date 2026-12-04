// En-tête commun aux pages d'administration : titre, description, actions.
import { Link } from 'react-router-dom';

export default function AdminPageHeader({ eyebrow, title, description, actions, backTo, backLabel }) {
  return (
    <div className="admin-page-header">
      <div className="flex-grow-1">
        {backTo && (
          <Link to={backTo} className="admin-back-link">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            {backLabel || 'Retour'}
          </Link>
        )}
        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
        <h1 className="h3 mt-2 mb-1">{title}</h1>
        {description && <p className="text-mhdp-muted mb-0">{description}</p>}
      </div>
      {actions && <div className="admin-page-actions">{actions}</div>}
    </div>
  );
}
