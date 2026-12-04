// Layout du site public : en-tete, contenu de la page, pied de page.
import { Outlet } from 'react-router-dom';
import PublicHeader from '../components/public/PublicHeader.jsx';
import PublicFooter from '../components/public/PublicFooter.jsx';

export default function PublicLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <PublicHeader />
      <main id="contenu" className="flex-grow-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
