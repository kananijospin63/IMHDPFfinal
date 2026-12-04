# MHDP - Frontend

React (JSX) + Vite + Bootstrap 5 + Bootstrap Icons + React Router + Axios.

## Configuration
```bash
cp .env.example .env
```
`VITE_API_URL` : URL de base de l'API (défaut `http://localhost:5000/api`).

## Scripts
| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement Vite (port 5173) |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build |
| `npm run test:e2e:public` | Test navigateur de la page publique de vérification (17 assertions) |
| `npm run test:e2e:print` | Test navigateur de l'aperçu d'impression CR80 (14 assertions, identifiants admin requis) |
| `npm run test:e2e:clean` | Supprime les profils Chrome jetables de `tests/.chrome-profiles/` |

Les tests navigateur supposent le serveur Vite démarré et l'API joignable. Captures
déposées dans `tests/output/` (ignoré par git). Les profils Chrome vont dans
`tests/.chrome-profiles/` : ils ne sont pas supprimés pendant le test (les verrous Windows
sur un profil Chrome rendent la suppression peu fiable), `test:e2e:clean` s'en charge.

## Structure implémentée (phases 1 à 4)
| Fichier | Rôle |
|---|---|
| `src/main.jsx` | Montage React, import Bootstrap / Bootstrap Icons / styles |
| `src/App.jsx` | `BrowserRouter` + `AuthProvider` |
| `src/routes/AppRoutes.jsx` | Routes publiques, `/admin/connexion`, espace admin protégé, 404 |
| `src/layouts/PublicLayout.jsx` | En-tête + contenu + pied de page |
| `src/layouts/AdminLayout.jsx` | Barre latérale, en-tête, déconnexion |
| `src/components/public/PublicHeader.jsx` | Barre de contact, navigation responsive, CTA vérification |
| `src/components/public/PublicFooter.jsx` | Pied de page institutionnel |
| `src/components/public/PageHeader.jsx` | En-tête des pages internes (fil d'Ariane, surtitre, titre) |
| `src/components/public/PublicationCard.jsx` | Carte d'actualité / de projet |
| `src/components/public/PersonCard.jsx` | Carte agent / membre |
| `src/components/public/Pagination.jsx` | Pagination |
| `src/components/public/StateMessage.jsx` | États chargement / erreur / vide |
| `src/components/public/ContactForm.jsx` | Formulaire de contact validé |
| `src/components/common/ApiStatusBadge.jsx` | État de la liaison API (dev uniquement) |
| `src/pages/public/HomePage.jsx` | Accueil : hero, mission, axes, 3 dernières publications |
| `src/pages/public/AboutPage.jsx` | Présentation, mission / vision / valeurs |
| `src/pages/public/DomainesPage.jsx` | Domaines d'intervention |
| `src/pages/public/ProjetsPage.jsx` | Projets (`categorie=projet`) |
| `src/pages/public/ActualitesPage.jsx` | Actualités : filtres par catégorie, pagination |
| `src/pages/public/PublicationDetailPage.jsx` | Détail d'une publication |
| `src/pages/public/AgentsPage.jsx` | Annuaire des agents |
| `src/pages/public/MembresPage.jsx` | Annuaire des membres |
| `src/pages/public/ContactPage.jsx` | Coordonnées + formulaire |
| `src/pages/public/VerificationPage.jsx` | Vérification d'une carte (`/verification` et `/verification/:token`) — résultat enrichi et impression du justificatif |
| `src/pages/public/NotFoundPage.jsx` | Page 404 |
| `src/pages/admin/LoginPage.jsx` | Connexion administrateur (validation, erreurs, affichage du mot de passe) |
| `src/pages/admin/DashboardPage.jsx` | Tableau de bord alimenté par les statistiques réelles |
| `src/pages/admin/PublicationsPage.jsx` · `PublicationFormPage.jsx` | Liste et formulaire des publications (upload de couverture) |
| `src/pages/admin/MessagesPage.jsx` · `MessageDetailPage.jsx` | Messages reçus, détail, statut |
| `src/pages/admin/AgentsPage.jsx` · `AgentFormPage.jsx` | Fiches agents |
| `src/pages/admin/MembresPage.jsx` · `MembreFormPage.jsx` | Fiches membres |
| `src/pages/admin/CartesListPage.jsx` · `CarteFormPage.jsx` · `CarteDetailPage.jsx` | Cartes (mutualisées, prop `type`) : liste, émission, fiche avec QR et historique |
| `src/pages/admin/cartesRoutes.jsx` | Six composants de route dérivés des pages cartes |
| `src/pages/admin/VerificationPage.jsx` | Vérification d'une carte depuis le back-office |
| `src/pages/admin/HistoriquePage.jsx` | Journal des opérations sur les cartes |
| `src/components/admin/*.jsx` | `AdminPageHeader`, `StatCard`, `StatusBadge`, `DataTable`, `ConfirmDialog`, `FormField`, `ImageUploadField`, `AdminToolbar`, `AdminAlert`, `AdminPagination`, `CardPrintable` |
| `src/hooks/useAdminList.js` | Pagination, filtres et rechargement des listes d'administration |
| `src/hooks/useApiResource.js` | Chargement d'une ressource unique avec `reload`, normalisation de l'enveloppe `{ data, meta }` |
| `src/services/api.js` | Instance Axios, jeton JWT, normalisation des erreurs |
| `src/services/adminService.js` | Tous les appels `/admin/...` |
| `src/services/publicationService.js` | `/publications`, `/publications/:slug`, catégories |
| `src/services/contactService.js` | `POST /contact` |
| `src/services/directoryService.js` | `/agents`, `/membres` |
| `src/services/verificationService.js` | `/verify/:token` |
| `src/services/authService.js` | Appels `/auth/login` et `/auth/me` |
| `src/services/healthService.js` | Appel `GET /health` |
| `src/context/AuthContext.jsx` | Session admin, `login` / `logout`, revalidation via `/auth/me` |
| `src/hooks/useAuth.js` | Accès au contexte d'authentification |
| `src/hooks/useApiResource.js` | Chargement générique `{ data, loading, error, reload }` |
| `src/routes/ProtectedRoute.jsx` | Garde des routes `/admin` |
| `src/styles/variables.css` | Palette officielle + surcharges Bootstrap |
| `src/styles/main.css` | Charte : boutons, cartes, hero, header, footer, formulaires, responsive |
| `src/utils/constants.js` | Informations institutionnelles, navigation, libellés admin |
| `src/utils/content.js` | Textes éditoriaux provisoires (à valider par MHDP) |
| `src/utils/format.js` | Dates, troncature, initiales, paragraphes |

## Charte
Palette officielle appliquée via variables CSS (`--mhdp-*`) :
`#1d60f1` (bleu), `#d5a84b` (or), `#262733` (texte), `#68736e` (texte secondaire),
`#f5f7f4` (fond clair), `#0b2922` (footer). Aucune trace de l'ancienne palette café.

## Statut
Phases 1 à 7 terminées : socle, charte, espace d'administration sécurisé (connexion JWT,
routes protégées, déconnexion), site public complet (accueil, présentation, domaines,
projets, actualités + détail, agents, membres, contact, vérification de carte) et
**back-office complet** : tableau de bord, publications (CRUD + upload), messages, agents,
membres, cartes de service, cartes de membres (avec QR Code et révocation), vérification et
historique.

Les écrans de cartes sont mutualisés : `CartesListPage`, `CarteFormPage` et
`CarteDetailPage` reçoivent une prop `type` (`service` | `membre`) via
`src/pages/admin/cartesRoutes.jsx`.

L'impression des cartes (`CardPrintable`, phase 6) produit un format CR80 réel
(85,6 × 54 mm) en recto/verso, isolé du reste de l'interface par une feuille `@media print`.
Vérifié en phase 7 par un test navigateur qui contrôle les dimensions rendues.

Les textes de `src/utils/content.js` sont provisoires : ils doivent être remplacés par les
contenus officiels MHDP. Les actualités, projets, agents et membres viennent uniquement de
l'API.

Audit XSS (phase 7) : aucune occurrence de `innerHTML`, `dangerouslySetInnerHTML`, `eval(`
ou `new Function(` dans `src/`. Le rendu passe exclusivement par JSX.
