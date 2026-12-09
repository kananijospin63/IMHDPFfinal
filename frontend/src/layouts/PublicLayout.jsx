// Layout du site public : en-tete, contenu de la page, pied de page.
import { Outlet } from 'react-router-dom';
import PublicHeader from '../components/public/PublicHeader.jsx';
import PublicFooter from '../components/public/PublicFooter.jsx';
import SeoHead from '../components/public/SeoHead.jsx';
import useCardTilt from '../hooks/useCardTilt.js';

export default function PublicLayout() {
  // Survol 3D des cartes : un seul ecouteur pour tout le site public.
  useCardTilt();

  return (
    <div className="public-site d-flex flex-column min-vh-100">
      <SeoHead />
      <PublicHeader />
      <main id="contenu" className="flex-grow-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
