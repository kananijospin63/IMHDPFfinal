// Declaration des routes publiques et administratives.
//
// Les ecrans sont charges a la demande (React.lazy) : le visiteur du site
// public ne telecharge que les pages qu'il ouvre reellement. Le bloc
// d'administration (tableau de bord, listes, formulaires) est en outre
// isole dans un chunk distinct, ce qui reduit fortement le premier
// chargement de la page d'accueil.
import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import HomePage from '../pages/public/HomePage.jsx';

const AboutPage = lazy(() => import('../pages/public/AboutPage.jsx'));
const DomainesPage = lazy(() => import('../pages/public/DomainesPage.jsx'));
const ProjetsPage = lazy(() => import('../pages/public/ProjetsPage.jsx'));
const ActualitesPage = lazy(() => import('../pages/public/ActualitesPage.jsx'));
const PublicationDetailPage = lazy(() => import('../pages/public/PublicationDetailPage.jsx'));
const ContactPage = lazy(() => import('../pages/public/ContactPage.jsx'));
const PublicMembresPage = lazy(() => import('../pages/public/MembresPage.jsx'));
const PublicVerificationPage = lazy(() => import('../pages/public/VerificationPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage.jsx'));

const LoginPage = lazy(() => import('../pages/admin/LoginPage.jsx'));
const AdminLayout = lazy(() => import('../layouts/AdminLayout.jsx'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage.jsx'));
const PublicationsPage = lazy(() => import('../pages/admin/PublicationsPage.jsx'));
const PublicationFormPage = lazy(() => import('../pages/admin/PublicationFormPage.jsx'));
const MessagesPage = lazy(() => import('../pages/admin/MessagesPage.jsx'));
const MessageDetailPage = lazy(() => import('../pages/admin/MessageDetailPage.jsx'));
const CommentairesPage = lazy(() => import('../pages/admin/CommentairesPage.jsx'));
const AdminAgentsPage = lazy(() => import('../pages/admin/AgentsPage.jsx'));
const AgentFormPage = lazy(() => import('../pages/admin/AgentFormPage.jsx'));
const AdminMembresPage = lazy(() => import('../pages/admin/MembresPage.jsx'));
const MembreFormPage = lazy(() => import('../pages/admin/MembreFormPage.jsx'));
const AdminVerificationPage = lazy(() => import('../pages/admin/VerificationPage.jsx'));
const HistoriquePage = lazy(() => import('../pages/admin/HistoriquePage.jsx'));
const UtilisateursPage = lazy(() => import('../pages/admin/UtilisateursPage.jsx'));
const ProfilPage = lazy(() => import('../pages/admin/ProfilPage.jsx'));
const MemberCardDesignPage = lazy(() => import('../pages/admin/MemberCardDesignPage.jsx'));
const CartesAdmin = lazy(() => import('../pages/admin/cartesRoutes.jsx'));

// Ecran de chargement partage, le temps que le chunk arrive.
function RouteFallback() {
  return (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: '50vh' }}
      role="status"
      aria-live="polite"
    >
      <div className="spinner-border text-primary" aria-hidden="true" />
      <span className="visually-hidden">Chargement de la page…</span>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Site public */}
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="a-propos" element={<AboutPage />} />
          <Route path="domaines" element={<DomainesPage />} />
          <Route path="projets" element={<ProjetsPage />} />
          <Route path="actualites" element={<ActualitesPage />} />
          <Route path="actualites/:slug" element={<PublicationDetailPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="membres" element={<PublicMembresPage />} />
          <Route path="verification" element={<PublicVerificationPage />} />
          <Route path="verification/:token" element={<PublicVerificationPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Authentification */}
        <Route path="/admin/connexion" element={<LoginPage />} />

        {/* Administration protegee */}
        <Route path="/admin" element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />

            {/* Publications */}
            <Route path="publications" element={<PublicationsPage />} />
            <Route path="publications/nouvelle" element={<PublicationFormPage />} />
            <Route path="publications/:id" element={<PublicationFormPage />} />

            {/* Messages */}
            <Route path="messages" element={<MessagesPage />} />
            <Route path="messages/:id" element={<MessageDetailPage />} />

            {/* Commentaires */}
            <Route path="commentaires" element={<CommentairesPage />} />

            {/* Agents */}
            <Route path="agents" element={<AdminAgentsPage />} />
            <Route path="agents/nouveau" element={<AgentFormPage />} />
            <Route path="agents/:id" element={<AgentFormPage />} />

            {/* Cartes de service */}
            <Route path="cartes-service" element={<CartesAdmin.CartesServicePage />} />
            <Route path="cartes-service/nouvelle" element={<CartesAdmin.CarteServiceFormPage />} />
            <Route path="cartes-service/:id" element={<CartesAdmin.CarteServiceDetailPage />} />
            <Route path="cartes-service/:id/modifier" element={<CartesAdmin.CarteServiceFormPage />} />

            {/* Membres */}
            <Route path="membres" element={<AdminMembresPage />} />
            <Route path="membres/nouveau" element={<MembreFormPage />} />
            <Route path="membres/:id" element={<MembreFormPage />} />

            {/* Cartes des membres */}
            <Route path="cartes-membres" element={<CartesAdmin.CartesMembresPage />} />
            <Route path="cartes-membres/nouvelle" element={<CartesAdmin.CarteMembreFormPage />} />
            <Route path="cartes-membres/:id" element={<CartesAdmin.CarteMembreDetailPage />} />
            <Route path="cartes-membres/:id/modifier" element={<CartesAdmin.CarteMembreFormPage />} />

            {/* Modele imprime de la carte de membre */}
            <Route path="modele-carte-membre" element={<MemberCardDesignPage />} />

            {/* Controle et tracabilite */}
            <Route path="verification" element={<AdminVerificationPage />} />
            <Route path="historique" element={<HistoriquePage />} />

            {/* Profil de l'administrateur connecte */}
            <Route path="profil" element={<ProfilPage />} />

            {/* Gestion des comptes administrateurs */}
            <Route path="utilisateurs" element={<UtilisateursPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
