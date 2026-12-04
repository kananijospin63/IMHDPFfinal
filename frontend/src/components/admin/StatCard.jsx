// Carte d'indicateur du tableau de bord.
import { Link } from 'react-router-dom';

export default function StatCard({ label, value, icon, hint, to, tone = 'blue' }) {
  const content = (
    <>
      <span className={`admin-stat-icon tone-${tone}`} aria-hidden="true">
        <i className={`bi ${icon}`} />
      </span>
      <div className="flex-grow-1 min-w-0">
        <span className="admin-stat-label">{label}</span>
        <span className="admin-stat-value">{value}</span>
        {hint && <span className="admin-stat-hint">{hint}</span>}
      </div>
      {to && <i className="bi bi-chevron-right admin-stat-chevron" aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className="admin-stat-card is-link">
        {content}
      </Link>
    );
  }

  return <div className="admin-stat-card">{content}</div>;
}
