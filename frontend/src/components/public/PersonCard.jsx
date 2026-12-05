// Carte d'une personne (agent ou membre).
//
// La photo occupe la majeure partie de la carte (format carre). Sous la
// photo, seules quatre informations sont affichees :
//   1. le nom complet
//   2. la fonction / qualite
//   3. le service
//   4. le badge (Agent ou Membre)
// La biographie n'est pas affichee sur la carte : elle alourdit la mise en
// page sans apporte d'information dans une grille.
import { resolveAssetUrl } from '../../services/api.js';
import { initials } from '../../utils/format.js';

export default function PersonCard({ person, roleLabel, secondaryLabel, badge }) {
  return (
    <article className="card-mhdp person-card h-100 text-center">
      <div className="person-card-media">
        {person.photo ? (
          <img
            src={resolveAssetUrl(person.photo)}
            alt=""
            className="person-avatar-img"
            loading="lazy"
          />
        ) : (
          <span className="person-avatar" aria-hidden="true">
            {initials(person.nom, person.prenom)}
          </span>
        )}
      </div>

      <div className="person-card-body">
        <h3 className="person-card-name">{person.prenom} {person.nom}</h3>

        {roleLabel && <p className="person-card-role">{roleLabel}</p>}
        {secondaryLabel && <p className="person-card-service">{secondaryLabel}</p>}

        {badge && <span className="badge-mhdp">{badge}</span>}
      </div>
    </article>
  );
}
