// Carte d'une personne (agent ou membre).
import { resolveAssetUrl } from '../../services/api.js';
import { initials, truncate } from '../../utils/format.js';

export default function PersonCard({ person, roleLabel, secondaryLabel, badge }) {
  return (
    <article className="card-mhdp p-4 h-100 text-center">
      {person.photo ? (
        <img src={resolveAssetUrl(person.photo)} alt="" className="person-avatar-img mx-auto mb-3" loading="lazy" />
      ) : (
        <span className="person-avatar mx-auto mb-3" aria-hidden="true">
          {initials(person.nom, person.prenom)}
        </span>
      )}

      <h3 className="h6 mb-1">
        {person.prenom} {person.nom}
      </h3>

      {roleLabel && <p className="small text-mhdp-muted mb-1">{roleLabel}</p>}
      {secondaryLabel && <p className="small text-mhdp-muted mb-2">{secondaryLabel}</p>}

      {badge && <span className="badge-mhdp">{badge}</span>}

      {person.bio && <p className="small text-mhdp-muted mt-3 mb-0">{truncate(person.bio, 120)}</p>}
    </article>
  );
}
