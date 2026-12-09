// Declaration des routes publiques et administratives.
//
// Les ecrans sont charges a la demande (React.lazy) : le visiteur du site
// public ne telecharge que les pages qu'il ouvre reellement. Le bloc
// d'administration (tableau de bord, listes, formulaires) est en outre
// isole dans un chunk distinct, ce qui reduit fortement le premier
// chargement de la page d'accueil.
import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import HomePage from '../pages/public/HomePage.jsx';

const AboutPage = lazy(() => import('../pages/public/AboutPage.jsx'));
const DomainesPage = lazy(() => import('../pages/public/DomainesPage.jsx'));
const ProjetsPage = lazy(() => import('../pages/public/ProjetsPage.jsx'));
const PublicationsPage = lazy(() => import('../pages/public/PublicationsPage.jsx'));
const PublicationDetailPage = lazy(() => import('../pages/public/PublicationDetailPage.jsx'));
const ContactPage = lazy(() => import('../pages/public/ContactPage.jsx'));
const DonationPage = lazy(() => import('../pages/public/DonationPage.jsx'));
const PublicMembresPage = lazy(() => import('../pages/public/MembresPage.jsx'));
const PublicVerificationPage = lazy(() => import('../pages/public/VerificationPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage.jsx'));

const LoginPage = lazy(() => import('../pages/admin/LoginPage.jsx'));
const AdminLayout = lazy(() => import('../layouts/AdminLayout.jsx'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage.jsx'));
const PublicationsPageAdmin = lazy(() => import('../pages/admin/PublicationsPage.jsx'));
const PublicationFormPage = lazy(() => import('../pages/admin/PublicationFormPage.jsx'));
const MessagesPage = lazy(() => import('../pages/admin/MessagesPage.jsx'));
const NewsletterPage = lazy(() => import('../pages/admin/NewsletterPage.jsx'));
const BroadcastPage = lazy(() => import('../pages/admin/BroadcastPage.jsx'));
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

// Les six ecrans « cartes » vivent dans un seul module : on le charge une seule
// fois (un chunk partage) tout en exposant chaque page comme un vrai composant.
// Attention : `lazy(() => import(module))` renvoie le composant par defaut du
// module, pas ses exports nommes — d'ou le passage par `module[nom]`.
const chargerCartes = () => import('../pages/admin/cartesRoutes.jsx');
const lazyNomme = (charger, nom) =>
  lazy(() => charger().then((module) => ({ default: module[nom] })));

const CartesServicePage = lazyNomme(chargerCartes, 'CartesServicePage');
const CarteServiceFormPage = lazyNomme(chargerCartes, 'CarteServiceFormPage');
const CarteServiceDetailPage = lazyNomme(chargerCartes, 'CarteServiceDetailPage');
const CartesMembresPage = lazyNomme(chargerCartes, 'CartesMembresPage');
const CarteMembreFormPage = lazyNomme(chargerCartes, 'CarteMembreFormPage');
const CarteMembreDetailPage = lazyNomme(chargerCartes, 'CarteMembreDetailPage');

// Module SEO : un seul chunk pour les 11 écrans du menu.
const chargerSeo = () => import('../pages/admin/seoRoutes.jsx');
const SeoOverviewPage = lazyNomme(chargerSeo, 'SeoOverviewPage');
const SeoPagesPage = lazyNomme(chargerSeo, 'SeoPagesPage');
const SeoPublicationsPage = lazyNomme(chargerSeo, 'SeoPublicationsPage');
const SeoImagesPage = lazyNomme(chargerSeo, 'SeoImagesPage');
const SeoSocialPage = lazyNomme(chargerSeo, 'SeoSocialPage');
const SeoSitemapPage = lazyNomme(chargerSeo, 'SeoSitemapPage');
const SeoRobotsPage = lazyNomme(chargerSeo, 'SeoRobotsPage');
const SeoStructuredDataPage = lazyNomme(chargerSeo, 'SeoStructuredDataPage');
const SeoRedirectsPage = lazyNomme(chargerSeo, 'SeoRedirectsPage');
const SeoAnalysisPage = lazyNomme(chargerSeo, 'SeoAnalysisPage');
const SeoSettingsPage = lazyNomme(chargerSeo, 'SeoSettingsPage');

// Ancienne adresse d'un article (/actualites/:slug) : les liens deja partages
// doivent continuer a fonctionner.
function LegacyPublicationRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/publications/${slug}`} replace />;
}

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
          <Route path="presentation" element={<Navigate to="/a-propos" replace />} />
          <Route path="domaines" element={<DomainesPage />} />
          <Route path="projets" element={<ProjetsPage />} />

          {/* Publications : vue globale + trois sous-vues du menu */}
          <Route path="publications" element={<PublicationsPage />} />
          <Route path="publications/actualites" element={<PublicationsPage view="actualites" />} />
          <Route path="publications/rapports" element={<PublicationsPage view="rapports" />} />
          <Route path="publications/galeries" element={<PublicationsPage view="galeries" />} />
          <Route path="publications/:slug" element={<PublicationDetailPage />} />

          {/* Anciennes adresses « actualites » */}
          <Route path="actualites" element={<Navigate to="/publications" replace />} />
          <Route path="actualites/:slug" element={<LegacyPublicationRedirect />} />

          <Route path="contact" element={<ContactPage />} />
          <Route path="faire-un-don" element={<DonationPage />} />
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
            <Route path="publications" element={<PublicationsPageAdmin />} />
            <Route path="publications/nouvelle" element={<PublicationFormPage />} />
            <Route path="publications/:id" element={<PublicationFormPage />} />

            {/* Newsletter */}
            <Route path="newsletter" element={<NewsletterPage />} />

            {/* Diffusion de messages aux abonnes / membres / agents */}
            <Route path="diffusion" element={<BroadcastPage />} />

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

            {/* Controle et tracabilite */}
            <Route path="verification" element={<AdminVerificationPage />} />
            <Route path="historique" element={<HistoriquePage />} />

            {/* SEO – Référencement */}
            <Route path="seo" element={<SeoOverviewPage />} />
            <Route path="seo/pages" element={<SeoPagesPage />} />
            <Route path="seo/publications" element={<SeoPublicationsPage />} />
            <Route path="seo/images" element={<SeoImagesPage />} />
            <Route path="seo/social" element={<SeoSocialPage />} />
            <Route path="seo/sitemap" element={<SeoSitemapPage />} />
            <Route path="seo/robots" element={<SeoRobotsPage />} />
            <Route path="seo/structured-data" element={<SeoStructuredDataPage />} />
            <Route path="seo/redirects" element={<SeoRedirectsPage />} />
            <Route path="seo/analysis" element={<SeoAnalysisPage />} />
            <Route path="seo/settings" element={<SeoSettingsPage />} />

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
