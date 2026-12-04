// Avatar d'un administrateur : photo de profil ou visuel par défaut.
import profilParDefaut from '../../assets/images/profil.png';

export default function AdminAvatar({ admin, size = 'md', className = '' }) {
  // `admin.avatar` n'est pas encore alimenté : le visuel par défaut s'applique
  // donc à tous les comptes, y compris ceux créés plus tard.
  const src = admin?.avatar || profilParDefaut;

  return (
    <span className={`admin-avatar admin-avatar-${size} ${className}`.trim()}>
      <img src={src} alt="" />
    </span>
  );
}
