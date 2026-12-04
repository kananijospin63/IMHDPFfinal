# 03 - Architecture frontend

Projet React (JSX) construit avec Vite. Dossier : `frontend/`.

## Rôle des dossiers (`frontend/src/`)
| Dossier | Rôle |
|---|---|
| `assets/images`, `icons`, `fonts` | Ressources statiques |
| `components/common` | Composants réutilisables (boutons, cartes, modales, champs) |
| `components/public` | Composants propres au site public (hero, listes de publications, etc.) |
| `components/admin` | Composants propres à l'administration (tableaux, formulaires, sidebar) |
| `layouts` | `PublicLayout.jsx` et `AdminLayout.jsx` |
| `pages/public` | Une page par écran public |
| `pages/admin` | Une page par écran d'administration |
| `routes` | Déclaration React Router et garde `ProtectedRoute` |
| `services` | Appels API via Axios, un fichier par module |
| `hooks` | Hooks personnalisés (ex. `useAuth`) |
| `context` | Contextes React (authentification) |
| `styles` | `variables.css` (palette), `main.css` (styles globaux) |
| `utils` | Fonctions et constantes utilitaires |

## Pages
**Public** (phase 4, toutes réalisées) :

| Route | Fichier | Contenu |
|---|---|---|
| `/` | `pages/public/HomePage.jsx` | Hero, piliers de la mission, axes d'intervention, 3 dernières publications (API), appel à l'action |
| `/a-propos` | `pages/public/AboutPage.jsx` | Présentation, encart « En bref », mission / vision / valeurs, démarche |
| `/domaines` | `pages/public/DomainesPage.jsx` | Axes d'intervention détaillés |
| `/projets` | `pages/public/ProjetsPage.jsx` | Publications filtrées sur `categorie=projet` |
| `/actualites` | `pages/public/ActualitesPage.jsx` | Liste paginée + filtres par catégorie (API) |
| `/actualites/:slug` | `pages/public/PublicationDetailPage.jsx` | Détail d'une publication (API) |
| `/agents` | `pages/public/AgentsPage.jsx` | Annuaire des agents actifs (API) |
| `/membres` | `pages/public/MembresPage.jsx` | Annuaire des membres actifs (API) |
| `/contact` | `pages/public/ContactPage.jsx` | Coordonnées + formulaire (API) |
| `/verification` | `pages/public/VerificationPage.jsx` | Saisie/collage d'un lien de carte, résultat de vérification |
| `/verification/:token` | idem | Vérification directe depuis un QR Code (résultat enrichi, phase 6) |
| `*` | `pages/public/NotFoundPage.jsx` | Page 404 |

**Admin** : Connexion, Tableau de bord (phase 3) ; Publications, Messages, Agents, Cartes de
service, Membres, Cartes de membres, Vérification, Historique (phase 5).

## Composants
| Fichier | Rôle |
|---|---|
| `components/public/PublicHeader.jsx` | Barre supérieure (coordonnées), navigation, CTA « Vérifier une carte », menu mobile |
| `components/public/PublicFooter.jsx` | Pied de page (liens organisation / personnes, accès admin) |
| `components/public/PageHeader.jsx` | En-tête de page interne (fil d'Ariane, surtitre, titre, chapô) |
| `components/public/PublicationCard.jsx` | Carte de publication (lien étiré, catégorie, date) |
| `components/public/PersonCard.jsx` | Carte agent / membre (initiales, fonction, service, biographie) |
| `components/public/Pagination.jsx` | Pagination accessible |
| `components/public/StateMessage.jsx` | `LoadingState`, `ErrorState`, `EmptyState` |
| `components/public/ContactForm.jsx` | Formulaire de contact (validation client, états succès/erreur) |
| `components/common/ApiStatusBadge.jsx` | Indicateur de disponibilité de l'API |

## Contenus statiques vs données
Les textes de présentation (piliers, valeurs, axes, démarche) sont dans
`utils/content.js` : ce sont des **contenus éditoriaux provisoires**, à faire valider par
MHDP. Les actualités, projets, agents et membres proviennent exclusivement de l'API — aucune
donnée n'est inventée côté composant.

## Principes
- Un composant = un fichier `.jsx` en PascalCase.
- Les pages orchestrent, les composants affichent.
- Aucun appel Axios direct dans les composants : passer par `services/`.
- Routes admin protégées par `ProtectedRoute`.
- Bootstrap 5 d'abord, CSS personnalisé pour la charte (voir [08](08-IDENTITE-VISUELLE.md)).

## État actuel (phases 1 à 5 terminées)
Socle : `main.jsx` (Bootstrap + icônes + charte), `App.jsx` (routeur + `AuthProvider`),
`AppRoutes.jsx`, `PublicLayout`, `PublicHeader`, `PublicFooter`, instance Axios
(`services/api.js`), styles de la charte.

Authentification : `context/AuthContext.jsx` (session revalidée via `/auth/me`),
`hooks/useAuth.js`, `routes/ProtectedRoute.jsx`, `pages/admin/LoginPage.jsx`,
`layouts/AdminLayout.jsx`, `services/authService.js`.

Site public : les 11 routes ci-dessus, alimentées par
`services/publicationService.js`, `contactService.js`, `directoryService.js` et
`verificationService.js`, avec `hooks/useApiResource.js` pour les chargements
(`{ data, loading, error, reload }`).

Administration (phase 5) : toutes les pages sont branchées sous `/admin` derrière
`ProtectedRoute`, et appellent `services/adminService.js`.

| Écran | Route | Fichier |
|---|---|---|
| Tableau de bord | `/admin` | `pages/admin/DashboardPage.jsx` |
| Publications | `/admin/publications` | `PublicationsPage.jsx` |
| Création / édition | `/admin/publications/nouvelle`, `/admin/publications/:id` | `PublicationFormPage.jsx` |
| Messages | `/admin/messages`, `/admin/messages/:id` | `MessagesPage.jsx`, `MessageDetailPage.jsx` |
| Agents | `/admin/agents`, `/admin/agents/nouveau`, `/admin/agents/:id` | `AgentsPage.jsx`, `AgentFormPage.jsx` |
| Cartes de service | `/admin/cartes-service[/nouvelle|/:id|/:id/modifier]` | `CartesListPage.jsx`, `CarteFormPage.jsx`, `CarteDetailPage.jsx` |
| Membres | `/admin/membres[/nouveau|/:id]` | `MembresPage.jsx`, `MembreFormPage.jsx` |
| Cartes des membres | `/admin/cartes-membres[/nouvelle|/:id|/:id/modifier]` | mêmes composants que les cartes de service |
| Vérification | `/admin/verification` | `VerificationPage.jsx` |
| Historique | `/admin/historique` | `HistoriquePage.jsx` |

Les trois écrans « cartes » sont mutualisés : `CartesListPage`, `CarteFormPage` et
`CarteDetailPage` reçoivent une prop `type` (`service` | `membre`) et sont exposés via
`pages/admin/cartesRoutes.jsx`, qui fournit les six composants de route.

Composants réutilisables (`components/admin/`) : `AdminPageHeader`, `StatCard`,
`StatusBadge`, `DataTable` (tableau desktop / cartes mobiles), `ConfirmDialog`,
`FormField`, `ImageUploadField` (aperçu + contrôle MIME/taille), `AdminToolbar`,
`AdminAlert`, `AdminPagination`, `CardPrintable` (carte CR80 recto/verso imprimable).

Hook de liste : `hooks/useAdminList.js` gère `page`, `params`, `reload`, `loading`,
`error`, `meta` et `setFilters` (qui réinitialise la page). Il est utilisé par toutes
les listes paginées.

Hook de ressource : `hooks/useApiResource.js` charge une ressource unique et expose
`reload`, `loading` et `error`. Il normalise l'enveloppe `{ data, meta }` renvoyée par
`adminService` — comme le fait `useAdminList` — de sorte que `data` soit toujours la
charge utile attendue (un objet pour une fiche, un tableau pour une collection). Les
services publics (`verificationService`, `publicationService`…) qui renvoient déjà une
charge utile dépouillée sont acceptés tels quels.

Reste à développer : tests automatisés et revue de sécurité (phase 7).

## Impression des cartes (phase 6)

L'impression repose sur les capacités natives du navigateur : aucune bibliothèque PDF
n'est ajoutée au bundle.

- `components/admin/CardPrintable.jsx` rend une carte au format réel CR80
  (85,6 × 54 mm) : recto (identité du titulaire, numéro, dates, QR Code de 21 mm) et
  verso (mentions légales, consigne en cas de perte, adresse de vérification). Le
  composant ne fait aucun appel réseau et n'imprime rien : il est piloté par le parent.
- `CarteDetailPage.jsx` ouvre un aperçu d'impression (`PrintPreviewDialog`) qui avertit
  lorsque la carte n'est plus active, puis appelle `window.print()`.
- La feuille `@media print` de `styles/main.css` isole `.card-print-sheet` du reste de
  l'interface : `body *` est masqué, `@page` fixe le format A4 portrait, et
  `print-color-adjust: exact` garantit les aplans de couleur.
- L'isolement est conditionné à la présence d'une feuille de carte (`:has(.card-print-sheet)`)
  doublée d'une classe `is-printing-card` posée sur `<body>`, afin que l'impression d'une
  page publique classique reste entière.
- La page publique de vérification propose également l'impression du justificatif.

## Points d'attention
- Aucun appel Axios dans un composant : tout passe par `services/`.
- Les pages ne contiennent pas de données en dur ; seuls les textes éditoriaux de
  `utils/content.js` sont localisés (à valider par MHDP).
- Les listes publiques n'exposent ni email ni téléphone des agents/membres.
- `resolveAssetUrl()` (`services/api.js`) préfixe les chemins `/uploads/...` et
  `/qrcodes/...` avec l'origine de l'API : indispensable car le front est servi sur un
  autre port que l'API.
- Une carte révoquée n'affiche ni « Modifier » ni « Révoquer » : le backend renvoie `409`
  sur toute modification, la révocation est définitive.
- Le filtre par titulaire des listes de cartes est appliqué **côté serveur**
  (`?titulaireId=`), pour que `meta.total` et la pagination restent exacts.
- L'API de vérification publique ne renvoie jamais le jeton brut, l'identifiant interne
  de la carte ni les coordonnées du titulaire : uniquement ce qui sert à l'authentification.
- `VITE_API_URL` doit pointer sur l'API ; le serveur Vite peut démarrer sur un autre port
  que 5173 si celui-ci est occupé (ajouter l'origine dans `CLIENT_URL`).

