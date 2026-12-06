# 07 - Routes API REST (proposition)

> Préfixe commun : `/api`. Format JSON. Les routes marquées ✅ sont implémentées
> (phases 1 à 4), les autres sont planifiées.

## Système
| Méthode | Route | Accès | Statut |
|---|---|---|---|
| GET | `/api/health` | Public | ✅ Implémentée |

Réponse : `{ success, data: { status, database, uptime, timestamp }, message }`.
`status` vaut `ok` si la base répond, `degraded` sinon.

## Authentification
| Méthode | Route | Accès | Statut |
|---|---|---|---|
| POST | `/api/auth/login` | Public (limitée en débit) | ✅ |
| GET | `/api/auth/me` | Admin (JWT) | ✅ |

### `POST /api/auth/login`
```json
{ "email": "admin@mhdp.org", "password": "…" }
```
Réponse `200` :
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOi…",
    "expiresIn": "1d",
    "admin": { "id": 1, "nom": "…", "email": "…", "role": "super_admin", "actif": true }
  },
  "message": "Connexion réussie."
}
```
Erreurs : `422` données invalides, `401` identifiants incorrects (message générique),
`403` compte désactivé, `429` trop de tentatives (`Retry-After` en secondes).

### `GET /api/auth/me`
En-tête `Authorization: Bearer <token>` → `200` avec l'administrateur courant.
`401` si le jeton manque, est expiré/invalide, ou si le compte n'existe plus.
`403` si le compte a été désactivé.

> Le jeton est signé avec `JWT_SECRET` (émetteur `JWT_ISSUER`, expiration `JWT_EXPIRES_IN`).
> Aucun mot de passe ni hash n'est renvoyé par l'API.

## Public (phase 4 — ✅ implémentées)
| Méthode | Route | Description | Statut |
|---|---|---|---|
| GET | `/api/publications` | Liste paginée des publications publiées | ✅ |
| GET | `/api/publications/categories` | Catégories réellement utilisées | ✅ |
| GET | `/api/publications/:slug` | Détail d'une publication | ✅ |
| POST | `/api/contact` | Envoi d'un message (limitée en débit) | ✅ |
| GET | `/api/agents` | Agents actifs (attributs publics) | ✅ |
| GET | `/api/membres` | Membres actifs (attributs publics) | ✅ |
| GET | `/api/verify/:token` | Vérification d'une carte via QR Code | ✅ |

### `GET /api/publications`
Paramètres : `?page=1&limit=9&categorie=projet` (`limit` plafonné à 50).
Réponse `200` :
```json
{
  "success": true,
  "data": [ { "id": 1, "titre": "…", "slug": "…", "resume": "…",
              "imageCouverture": null, "categorie": "actualite",
              "datePublication": "2026-12-01T22:22:04.025Z", "vues": 19,
              "createdAt": "2026-12-03T22:22:04.026Z",
              "auteur": { "id": 1, "nom": "…" } } ],
  "meta": { "page": 1, "limit": 9, "total": 2, "totalPages": 1 }
}
```
Le champ `contenu` n'est pas renvoyé dans la liste (allégement). Seules les publications
`publie` dont la `date_publication` est nulle ou passée apparaissent.

### `GET /api/publications/:slug`
`200` avec la publication complète (`contenu` inclus) ; incrémente `vues`.
`404` si la publication n'existe pas ou n'est pas publiée.

### `GET /api/publications/categories`
`200` → `["actualite", "projet"]` (catégories distinctes des publications publiées).

### `POST /api/contact`
```json
{ "nom": "…", "email": "…", "telephone": "…", "sujet": "…", "message": "…" }
```
`201` → `{ "success": true, "data": { "id": 12 }, "message": "Votre message a bien été envoyé. Nous vous répondrons rapidement." }`
Erreurs : `422` avec `errors: { champ: message }`, `429` au-delà de 5 envois / 10 minutes
par IP (`Retry-After` en secondes). Le message est stocké avec `statut = nouveau` et l'IP
d'origine ; aucune donnée n'est renvoyée à part l'identifiant.

### `GET /api/agents` · `GET /api/membres`
Paramètres : `?page=1&limit=12` (plafond 50). Réponse `200` paginée (`meta` inclus) :
```json
{
  "success": true,
  "data": [
    { "id": 1, "matricule": "AG-001", "nom": "Diallo", "prenom": "Aminata",
      "fonction": "Agent de protection", "service": "Protection communautaire",
      "photo": null, "bio": "…" }
  ],
  "meta": { "page": 1, "limit": 12, "total": 2, "totalPages": 1 }
}
```
Pour les membres, `fonction`/`service`/`bio` sont remplacés par `qualite`.
Seules les personnes `actif` apparaissent. **Email et téléphone ne sont jamais exposés** :
ces colonnes ne font pas partie des attributs sélectionnés par la requête.

### `GET /api/verify/:token`
Jeton opaque de 64 caractères hexadécimaux (encodé dans le QR Code).
```json
{
  "success": true,
  "data": {
    "type": "agent",
    "typeLibelle": "Carte de service",
    "valide": true,
    "statut": "active",
    "numeroCarte": "CS-2026-0001",
    "dateEmission": "2026-01-15",
    "dateExpiration": "2027-01-15",
    "qrCodePath": "/qrcodes/aaaa….png",
    "verifieLe": "2026-12-03T23:12:04.512Z",
    "joursRestants": 409,
    "expireBientot": false,
    "motifRevocation": null,
    "emetteur": {
      "nom": "Mission for Human Dignity and Protection",
      "sigle": "MHDP"
    },
    "titulaire": {
      "nom": "…",
      "prenom": "…",
      "matricule": "AG-001",
      "fonction": "…",
      "qualite": null,
      "photo": null
    }
  }
}
```
`type` vaut `agent` ou `membre`. `valide` est faux si `statut` vaut `revoquee`, ou si
`dateExpiration` est dépassée (statut alors recalculé en `expiree`).
Erreurs : `400` format de jeton invalide, `404` aucune carte ne correspond.

> **Enrichissement phase 6.** La réponse porte désormais l'horodatage serveur de la
> vérification (`verifieLe`), l'émetteur, le matricule du titulaire, le chemin du QR Code
> (pour comparaison avec la carte physique), le motif de révocation et le nombre de jours
> restants (`expireBientot` passe à vrai dans les 30 derniers jours).
> Aucune donnée interne n'est exposée : ni jeton brut, ni identifiant de carte, ni compte
> administrateur, ni email/téléphone du titulaire.
>
> **Journalisation.** Chaque consultation publique journalise une entrée `verification`
> dans l'historique de la carte concernée, sans administrateur rattaché (`adminUserId`
> nul). Cela permet de détecter l'usage anormal d'une carte.

## Administration (JWT requis, préfixe `/api/admin`) — ✅ implémentées en phase 5

Toutes les routes ci-dessous exigent `Authorization: Bearer <token>`. Le middleware
`authenticate` renvoie `401` sans jeton valide et `403` si le compte est désactivé.
Les suppressions et suppressions de cartes exigent en plus `requireRole(super_admin, admin)`.

| Ressource | Méthodes et chemins | Rôle requis |
|---|---|---|
| Tableau de bord | `GET /dashboard` | tous |
| Publications | `GET /publications` · `GET /publications/options` · `GET /publications/:id` · `POST /publications` · `PUT /publications/:id` · `PATCH /publications/:id/statut` | écriture : tous ; `DELETE` : admin |
| Messages | `GET /messages` · `GET /messages/:id` · `PATCH /messages/:id/statut` | `DELETE` : admin |
| Agents | `GET /agents` · `GET /agents/:id` · `POST /agents` · `PUT /agents/:id` | `DELETE` : admin |
| Membres | `GET /membres` · `GET /membres/:id` · `POST /membres` · `PUT /membres/:id` | `DELETE` : admin |
| Cartes de service | `GET /cartes-service` · `GET /cartes-service/:id` · `POST /cartes-service` · `PUT /cartes-service/:id` · `POST /cartes-service/:id/revoquer` · `POST /cartes-service/:id/qrcode` | `DELETE` : admin |
| Cartes de membres | idem sous `/cartes-membres` | `DELETE` : admin |
| Vérification | `POST /verification` | tous |
| Historique | `GET /historique` · `DELETE /historique` | lecture : tous ; suppression : admin |
| Utilisateurs | `GET /utilisateurs` · `GET /utilisateurs/:id` · `POST /utilisateurs` · `PUT /utilisateurs/:id` · `PATCH /utilisateurs/:id/statut` · `PATCH /utilisateurs/:id/mot-de-passe` · `DELETE /utilisateurs/:id` | `super_admin` |

### `GET /api/admin/dashboard`
`200` avec les compteurs réels :
```json
{
  "success": true,
  "data": {
    "publications": { "total": 2, "publiees": 1, "brouillons": 1, "parCategorie": [{ "categorie": "actualite", "total": 2 }] },
    "messages": { "total": 1, "nouveaux": 0, "recents": [ /* 5 derniers */ ] },
    "agents": { "total": 2, "actifs": 2 },
    "membres": { "total": 1, "actifs": 1 },
    "cartesService": { "total": 3, "actives": 1, "expirees": 0, "revoquees": 1 },
    "cartesMembres": { "total": 1, "actives": 1, "expirees": 0, "revoquees": 0 },
    "activites": [ /* 8 dernières opérations sur cartes */ ]
  }
}
```

### Publications (administration)
- `GET /publications` — paramètres `?page&limit&recherche&statut&categorie`.
  `recherche` porte sur `titre` et `resume` (`ILIKE`). Le champ `contenu` est exclu de la liste.
  Réponse paginée (`meta`).
- `GET /publications/options` — `200` → `{ categories: [...], statuts: [...] }`.
- `GET /publications/:id` — `200` publication complète ; `404` sinon.
- `POST /publications` et `PUT /publications/:id` — **`multipart/form-data`** :
  `titre` (3–200), `contenu` (≥ 20), `resume` (≤ 600), `categorie` (≤ 80, minuscules),
  `statut` (`brouillon` | `publie`), `datePublication` (ISO facultative),
  `image` (fichier facultatif, couverture), `supprimerImage` (`"true"` pour retirer
  l'image existante),
  `imageFond` (fichier facultatif, image de fond du contenu), `supprimerImageFond`
  (`"true"`), `imageFondOpacite` (entier 0–100, défaut 30).
  Deux images peuvent partir dans la même requête.
  Le `slug` est généré depuis le titre (unicité garantie par suffixe `-2`, `-3`…) et n'est
  régénéré que tant que la publication est en `brouillon`.
- `PATCH /publications/:id/statut` — corps `{ "statut": "publie" }`. Le passage en `publie`
  renseigne `datePublication` si elle est vide.
- `DELETE /publications/:id` — `200`, supprime aussi les fichiers de couverture et de fond.

Erreurs d'upload : `422` si le fichier n'est pas une image (`image/jpeg`, `image/png`,
`image/webp`, `image/gif`) ou dépasse `MAX_UPLOAD_SIZE_MB`.

#### Contenu enrichi

`contenu` accepte du HTML : le contenu est mis en forme depuis l'éditeur de
l'administration (gras, italique, souligné, barré, couleur, taille, titres, listes,
citation, liens).

**Le HTML est assaini côté serveur avant d'être stocké** (`backend/src/utils/sanitizeHtml.js`) :
liste blanche de balises et d'attributs, styles limités à quelques propriétés dont la
valeur est validée, suppression des blocs `script`/`style`/`iframe`/`object`/`embed`/`svg`
et des URL `javascript:`. Un second passage DOMPurify est appliqué à l'affichage.
Les contenus plus anciens, saisis en texte brut, restent rendus paragraph par paragraph.

### Messages (administration)
- `GET /messages` — `?page&limit&recherche&statut`. `recherche` sur `nom`, `email`, `sujet`.
- `GET /messages/:id` — `200` ; **marque automatiquement le message comme `lu`**
  (`statut` → `lu`, `luLe` renseigné) si son statut était `nouveau`.
- `PATCH /messages/:id/statut` — `{ "statut": "nouveau" | "lu" | "archive" }`.
- `DELETE /messages/:id` — réservé aux rôles `admin` et `super_admin`.

### Agents et membres
- `GET /agents` · `GET /membres` — `?page&limit&recherche&statut`.
  Chaque fiche est renvoyée avec ses cartes : `cartes: [{ id, numeroCarte, statut, dateExpiration }]`.
- `GET /agents/:id` · `GET /membres/:id` — fiche complète avec `cartes` (inclut `dateEmission`).
- `POST` / `PUT` — **`multipart/form-data`** :
  - communs : `matricule` (≤ 40, mis en majuscules), `nom`, `prenom` (2–100), `email`, `telephone`, `statut` (`actif` | `inactif`) ;
  - agent : `fonction`, `service` (≤ 120), `bio` (≤ 2000), `dateEmbauche` ;
  - membre : `qualite` (≤ 120), `adresse` (≤ 500), `dateAdhesion` ;
  - `photo` (fichier facultatif), `supprimerPhoto` (`"true"` pour retirer la photo).
  La photo précédente est supprimée du disque lors d'un remplacement.
- `DELETE` — réservé aux rôles `admin` / `super_admin`. La suppression d'une personne
  supprime en cascade ses cartes et leur historique.

### Cartes de service et cartes de membres
Structure identique pour les deux ressources ; seul le préfixe du numéro change
(`CS` pour le service, `CM` pour les membres).

- `GET /cartes-service` · `GET /cartes-membres` — paramètres :
  `?page&limit&statut&recherche&titulaireId`.
  - `statut` accepte `active`, `expiree`, `revoquee`. La valeur `expiree` cible les cartes
    encore `active` dont `dateExpiration` est dépassée.
  - `recherche` porte sur `nom`, `prenom`, `matricule` du titulaire (jointure filtrante).
  - `titulaireId` filtre sur l'identifiant du titulaire (agent ou membre) ; valeur non
    numérique → `422`.
- `GET /cartes-service/:id` — `200` avec `historiques` (20 dernières opérations).
- `POST /cartes-service` — corps JSON :
  ```json
  { "agentId": 2, "dateEmission": "2026-12-04", "dateExpiration": "2027-12-04", "statut": "active" }
  ```
  (`membreId` pour les cartes de membres ; `titulaireId` accepté comme alias).
  Le **numéro** (`CS-AAAA-NNNN`), le **jeton** (64 hex) et le **QR Code** sont générés côté
  serveur ; ils ne sont jamais acceptés depuis le client. Le titulaire doit être `actif`.
  Statut `revoquee` refusé à la création → `422`.
- `PUT /cartes-service/:id` — `{ dateEmission?, dateExpiration?, statut? }`.
  `dateExpiration` avant `dateEmission` → `422`.
  **Une carte révoquée ne peut plus être modifiée** : toute tentative renvoie `409`.
  La révocation est définitive ; une réémission passe par une nouvelle carte.
- `POST /cartes-service/:id/revoquer` — `{ "motifRevocation": "…" }` (facultatif, ≤ 1000).
  `409` si la carte est déjà révoquée.
- `POST /cartes-service/:id/qrcode` — régénère le PNG et renvoie la carte mise à jour.
  Utile pour les cartes importées sans QR Code.
- `DELETE /cartes-service/:id` — réservé aux rôles `admin` / `super_admin` ; l'historique
  de la carte est supprimé avec elle.

Forme d'une carte sérialisée :
```json
{
  "id": 5,
  "numeroCarte": "CS-2026-0003",
  "token": "a1b2…64 caractères hexadécimaux",
  "dateEmission": "2026-12-04",
  "dateExpiration": "2027-12-04",
  "statut": "active",
  "statutEffectif": "active",
  "motifRevocation": null,
  "qrCodePath": "/qrcodes/<token>.png",
  "createdAt": "2026-12-04T10:00:00.000Z",
  "updatedAt": "2026-12-04T10:00:00.000Z",
  "titulaire": {
    "id": 2, "matricule": "AG-002", "nom": "Traoré", "prenom": "Moussa",
    "fonction": "Chargé de suivi", "service": "Suivi et évaluation",
    "photo": null, "statut": "actif"
  }
}
```
`statutEffectif` diffère de `statut` lorsqu'une carte `active` a dépassé sa date d'expiration :
elle est alors affichée `expiree`. Les URL `/uploads/...` et `/qrcodes/...` sont servies par
l'API, à l'origine du serveur (sans le préfixe `/api`).

### `POST /api/admin/verification`
Corps : `{ "valeur": "CS-2026-0001" }` (ou un jeton, ou `token` / `numeroCarte`).
Recherche d'abord parmi les cartes de service, puis parmi celles des membres.

`200` — la carte sérialisée **à plat**, enrichie de deux champs :
```json
{ "success": true, "data": { "…": "…", "type": "service", "valide": true } }
```
`valide` vaut `true` uniquement si `statutEffectif` est `active`. Chaque vérification est
journalisée (`action = verification`). `404` si aucune carte ne correspond, `422` si la
valeur est vide.

### `GET /api/admin/historique`
Journal unifié des deux types de cartes.
Paramètres : `?page&limit&type&action` (`type` ∈ `service` | `membre`, `action` ∈
`creation` | `mise_a_jour` | `revocation` | `expiration` | `verification`).
`type` invalide → `400`.

```json
{
  "success": true,
  "data": [
    {
      "id": 16, "type": "service", "action": "revocation",
      "ancienStatut": "active", "nouveauStatut": "revoquee",
      "commentaire": "Perte de la carte.",
      "createdAt": "2026-12-04T10:12:00.000Z",
      "carte": { "id": 5, "numeroCarte": "CS-2026-0003" },
      "titulaire": { "id": 2, "nom": "Traoré", "prenom": "Moussa" },
      "admin": { "id": 1, "nom": "Admin Test" }
    }
  ],
  "meta": { "page": 1, "limit": 15, "total": 12, "totalPages": 1 }
}
```
`admin` vaut `null` pour une opération déclenchée hors session (le frontend affiche
« Système » dans ce cas).

### `DELETE /api/admin/historique`
Vide le journal des opérations sur les cartes.
Paramètre : `?type=service|membre|tous` (défaut `tous`). Un `type` inconnu → `422`.

```json
{ "success": true, "data": { "supprimees": 12 }, "message": "12 entree(s) d'historique supprimee(s)." }
```

### `/api/admin/utilisateurs`
Réservé aux `super_admin`. Gère les comptes administrateurs (rôles `super_admin`,
`admin`, `editeur`).

| Méthode | Chemin | Rôle |
|---|---|---|
| `GET` | `/utilisateurs` | `super_admin` |
| `GET` | `/utilisateurs/:id` | `super_admin` |
| `POST` | `/utilisateurs` | `super_admin` |
| `PUT` | `/utilisateurs/:id` | `super_admin` |
| `PATCH` | `/utilisateurs/:id/statut` | `super_admin` |
| `PATCH` | `/utilisateurs/:id/mot-de-passe` | `super_admin` |
| `DELETE` | `/utilisateurs/:id` | `super_admin` |

Paramètres de lecture : `?actif=true|false` (absent = pas de filtre), `?role`,
`?recherche=nom ou email`, plus la pagination `?page&limit`.

Champs acceptés en création : `nom`, `email`, `motDePasse`, `role`, `actif`.
Le mot de passe est haché (bcrypt) et n'est jamais renvoyé. Un `email` déjà
utilisé → `409`.

Garde-fous : un administrateur ne peut ni supprimer ni désactiver son propre
compte (`422`), ce qui garantit qu'il reste toujours un super administrateur
actif.

## Conventions
- Codes HTTP : 200, 201, 400, 401, 403, 404, 409, 422, 429, 500.
- Réponse type : `{ "success": true, "data": {}, "message": "" }`.
- Erreurs de validation : `422` avec `errors: [{ field, message }]`.
- Conflit d'unicité (matricule, email, slug) : `409`.
- Pagination : `?page=1&limit=10`, `meta` contient `page`, `limit`, `total`, `totalPages`.
- Uploads : `multipart/form-data` (Multer), un seul fichier, champ `image` ou `photo`.


## À vérifier
Compatibilité avec les URL de vérification des cartes déjà émises.
