// Déclaration des routes publiques et administratives.
import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import HomePage from '../pages/public/HomePage.jsx';
import AboutPage from '../pages/public/AboutPage.jsx';
import DomainesPage from '../pages/public/DomainesPage.jsx';
import ProjetsPage from '../pages/public/ProjetsPage.jsx';
import ActualitesPage from '../pages/public/ActualitesPage.jsx';
import PublicationDetailPage from '../pages/public/PublicationDetailPage.jsx';
import ContactPage from '../pages/public/ContactPage.jsx';
import PublicAgentsPage from '../pages/public/AgentsPage.jsx';
import PublicMembresPage from '../pages/public/MembresPage.jsx';
import PublicVerificationPage from '../pages/public/VerificationPage.jsx';
import NotFoundPage from '../pages/public/NotFoundPage.jsx';
import LoginPage from '../pages/admin/LoginPage.jsx';
import DashboardPage from '../pages/admin/DashboardPage.jsx';
import PublicationsPage from '../pages/admin/PublicationsPage.jsx';
import PublicationFormPage from '../pages/admin/PublicationFormPage.jsx';
import MessagesPage from '../pages/admin/MessagesPage.jsx';
import MessageDetailPage from '../pages/admin/MessageDetailPage.jsx';
import CommentairesPage from '../pages/admin/CommentairesPage.jsx';
import AdminAgentsPage from '../pages/admin/AgentsPage.jsx';
import AgentFormPage from '../pages/admin/AgentFormPage.jsx';
import AdminMembresPage from '../pages/admin/MembresPage.jsx';
import MembreFormPage from '../pages/admin/MembreFormPage.jsx';
import AdminVerificationPage from '../pages/admin/VerificationPage.jsx';
import HistoriquePage from '../pages/admin/HistoriquePage.jsx';
import UtilisateursPage from '../pages/admin/UtilisateursPage.jsx';
import ProfilPage from '../pages/admin/ProfilPage.jsx';
import {
  CartesServicePage,
  CarteServiceFormPage,
  CarteServiceDetailPage,
  CartesMembresPage,
  CarteMembreFormPage,
  CarteMembreDetailPage,
} from '../pages/admin/cartesRoutes.jsx';

export default function AppRoutes() {
  return (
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
        <Route path="agents" element={<PublicAgentsPage />} />
        <Route path="membres" element={<PublicMembresPage />} />
        <Route path="verification" element={<PublicVerificationPage />} />
        <Route path="verification/:token" element={<PublicVerificationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Authentification */}
      <Route path="/admin/connexion" element={<LoginPage />} />

      {/* Administration protégée */}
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
          <Route path="cartes-service" element={<CartesServicePage />} />
          <Route path="cartes-service/nouvelle" element={<CarteServiceFormPage />} />
          <Route path="cartes-service/:id" element={<CarteServiceDetailPage />} />
          <Route path="cartes-service/:id/modifier" element={<CarteServiceFormPage />} />

          {/* Membres */}
          <Route path="membres" element={<AdminMembresPage />} />
          <Route path="membres/nouveau" element={<MembreFormPage />} />
          <Route path="membres/:id" element={<MembreFormPage />} />

          {/* Cartes des membres */}
          <Route path="cartes-membres" element={<CartesMembresPage />} />
          <Route path="cartes-membres/nouvelle" element={<CarteMembreFormPage />} />
          <Route path="cartes-membres/:id" element={<CarteMembreDetailPage />} />
          <Route path="cartes-membres/:id/modifier" element={<CarteMembreFormPage />} />

          {/* Contrôle et traçabilité */}
          <Route path="verification" element={<AdminVerificationPage />} />
          <Route path="historique" element={<HistoriquePage />} />

          {/* Profil de l'administrateur connecté */}
          <Route path="profil" element={<ProfilPage />} />

          {/* Gestion des comptes administrateurs */}
          <Route path="utilisateurs" element={<UtilisateursPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
