// Avatar d'un administrateur : photo de profil ou visuel par défaut.
import profilParDefaut from '../../assets/images/profil.png';
import { resolveAssetUrl } from '../../services/api.js';

export default function AdminAvatar({ admin, size = 'md', className = '' }) {
  // Photo televersee si elle existe, sinon visuel par defaut (profil.png),
  // ce qui couvre aussi les comptes crees plus tard.
  const src = resolveAssetUrl(admin?.photo) || profilParDefaut;

  return (
    <span className={`admin-avatar admin-avatar-${size} ${className}`.trim()}>
      <img src={src} alt="" />
    </span>
  );
}
