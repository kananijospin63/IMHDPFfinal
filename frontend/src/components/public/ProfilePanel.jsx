// Panneau lateral de profil, fixe sur le bord droit de l'ecran.
//
// Le widget se deploye depuis un onglet vertical (double chevron) pour
// afficher une fiche profil complete : photo circulaire, nom, fonction et
// liens vers les reseaux sociaux.
//
// Reglages (tous optionnels, voir `PROFILE_PANEL` dans utils/constants.js) :
//   - title        titre d'en-tete du panneau ;
//   - photo        chemin de la photo de profil ;
//   - name         nom affiche ;
//   - role         fonction / titre affiche ;
//   - socials      liste de liens { key, label, icon, href, color } ;
//   - openByDefault etat ouvert au chargement ;
//   - accent       couleur d'accentuation.
//
// Le panneau est en `position: fixed` : il flotte au-dessus du contenu et ne
// bloque jamais la navigation (il est refermable d'un clic).

import { useEffect, useRef, useState } from 'react';

const DEFAULTS = {
  title: 'Follow',
  photo: '/Follow.jpeg',
  name: '',
  role: '',
  socials: [],
  openByDefault: false,
  accent: '#0645A8',
};

export default function ProfilePanel({
  title = DEFAULTS.title,
  photo = DEFAULTS.photo,
  name = DEFAULTS.name,
  role = DEFAULTS.role,
  socials = DEFAULTS.socials,
  openByDefault = DEFAULTS.openByDefault,
  accent = DEFAULTS.accent,
}) {
  const [open, setOpen] = useState(openByDefault);
  const panelRef = useRef(null);

  // Echap referme le panneau, quelle que soit la position du focus.
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Le panneau ne doit pas piéger le focus quand il est replie.
  useEffect(() => {
    if (!panelRef.current) return;
    panelRef.current.setAttribute('aria-hidden', open ? 'false' : 'true');
  }, [open]);

  const panelId = 'profile-panel';

  return (
    <div className={`profile-panel ${open ? 'is-open' : 'is-closed'}`} ref={panelRef}>
      {/* Onglet lateral : double chevron, ferme vers la droite quand le
          panneau est ouvert, vers la gauche quand il est replie. */}
      <button
        type="button"
        className="profile-panel-toggle"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Masquer le profil' : 'Afficher le profil'}
        title={open ? 'Masquer le profil' : 'Afficher le profil'}
      >
        <i className={`bi ${open ? 'bi-chevron-double-right' : 'bi-chevron-double-left'}`} aria-hidden="true" />
      </button>

      <aside
        id={panelId}
        className="profile-panel-body"
        style={{ '--profile-accent': accent }}
        aria-label={title}
      >
        <header className="profile-panel-header">
          <h2 className="profile-panel-title">{title}</h2>
        </header>

        <div className="profile-panel-content">
          {photo && (
            <div className="profile-panel-photo">
              <img src={photo} alt={name ? `Portrait de ${name}` : 'Portrait'} />
            </div>
          )}

          {name && <p className="profile-panel-name">{name}</p>}
          {role && <p className="profile-panel-role">{role}</p>}

          {socials.length > 0 && (
            <ul className="profile-panel-socials">
              {socials.map((social) => {
                const isMail = social.href?.startsWith('mailto:');
                return (
                  <li key={social.key}>
                    <a
                      href={social.href}
                      className="profile-panel-social"
                      style={{ '--social-color': social.color }}
                      target={isMail ? undefined : '_blank'}
                      rel={isMail ? undefined : 'noopener noreferrer'}
                      aria-label={social.label}
                      title={social.label}
                    >
                      <i className={`bi ${social.icon}`} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
