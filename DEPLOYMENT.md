# Deploiement MHDP — Neon + Render + Vercel

Architecture cible :

```
Navigateur  →  Vercel (frontend React/Vite)  →  Render (API Express)  →  Neon (PostgreSQL)
```

| Element | Hebergeur | Role |
|---|---|---|
| Base de donnees | **Neon** | PostgreSQL manage, TLS obligatoire |
| API | **Render** | `backend/` (Node 22, Express, Sequelize) |
| Site public + admin | **Vercel** | `frontend/` (build Vite statique) |

Fichiers deja prepares dans le depot :

- `render.yaml` : blueprint Render (build, migrations, seeder, variables).
- `frontend/vercel.json` : build Vite + reecriture SPA (React Router).
- `backend/.env.example` : toutes les variables, dont `DATABASE_URL`.
- `backend/src/scripts/reset-admin.js` : reinitialisation du compte admin.

---

## 1. Neon (base de donnees)

1. Creer un compte sur <https://neon.tech> puis **New Project**.
2. Choisir la region la plus proche des utilisateurs (ex. **AWS eu-central-1 / Frankfurt**),
   PostgreSQL 16, et nommer la base `mhdp` (ou garder `neondb`).
3. Dans **Dashboard > Connection Details**, copier la chaine **Pooled connection** :

   ```
   postgresql://<user>:<password>@ep-xxxx-pooler.eu-central-1.aws.neon.tech/mhdp?sslmode=require
   ```

   C'est la valeur de `DATABASE_URL` sur Render. Le `-pooler` est important :
   il evite d'epuiser les connexions depuis Render.

4. Rien d'autre a faire : les tables sont creees par les migrations au premier
   deploiement Render.

> Le plan gratuit Neon suffit pour demarrer (0,5 Go). Pensez a activer une
> politique de restauration (branches / PITR) avant la mise en production reelle.

---

## 2. Render (API)

1. Pousser le depot sur GitHub (deja fait : `kananijospin63/IMHDPFfinal`).
2. Render Dashboard > **New > Blueprint** > selectionner le depot.
   Render detecte `render.yaml` et propose le service `mhdp-api`.
3. Renseigner les variables marquees `sync: false` :

   | Variable | Valeur |
   |---|---|
   | `DATABASE_URL` | la chaine Neon copiee a l'etape 1 |
   | `CLIENT_URL` | l'URL Vercel (provisoire : `https://mhdp.vercel.app`) |
   | `PUBLIC_URL` | la meme URL Vercel (sert aux liens des QR Codes) |
   | `ADMIN_PASSWORD` | `0022+` (a changer ensuite) |

   `JWT_SECRET` est genere automatiquement par Render (32+ caracteres).

4. **Apply** : le build execute

   ```
   npm ci --include=dev && npm run db:migrate && npm run db:seed
   ```

   puis demarre `npm start`. Les migrations et le seeder sont idempotents :
   un redeploiement ne casse rien et ne recree pas l'admin existant.

5. Verifier : `https://<service>.onrender.com/api/health` doit renvoyer
   `{"success":true,"data":{"status":"ok","database":"up",...}}`.

### Points d'attention Render

- **Plan gratuit** : le service s'endort apres ~15 min d'inactivite ; la premiere
  requete peut prendre 30–60 s. Pour un site en production, passer au plan Starter.
- **Fichiers televerses** : les images sont stockees dans PostgreSQL (table
  `fichiers`) et servies par `GET /uploads/<nom>`. Elles survivent donc aux
  redeploiements, sans disque persistant ni service externe. `UPLOAD_DIR` ne
  sert plus que de cache disque residuel (anciens fichiers) ; `QRCODE_DIR`
  n'est plus indispensable, un QR Code manquant etant regenere a la volee
  depuis le jeton de la carte (`GET /qrcodes/<jeton>.png`).
- **Migrations manuelles** : Render > service > **Shell** puis
  `npm run db:migrate`, `npm run db:seed`, `npm run db:seed:undo`.

---

## 3. Vercel (frontend)

1. Vercel Dashboard > **Add New > Project** > importer le meme depot.
2. Reglages importants :
   - **Root Directory** : `frontend`
   - **Framework Preset** : Vite (detecte)
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
3. **Environment Variables** : **aucune variable obligatoire**.
   Le site appelle `/api` sur sa propre origine et `frontend/vercel.json`
   reecrit la requete vers le service Render (voir ci-dessous).

   | Variable | Valeur |
   |---|---|
   | `VITE_API_URL` | *(laisser vide)* — uniquement pour pointer vers une API distincte |

   Ne renseignez `VITE_API_URL` que si le frontend doit joindre une autre API
   que celle reecrite dans `vercel.json`. Si la valeur pointe vers une adresse
   morte, la premiere lecture en echec bascule automatiquement sur `/api`.

4. **Deploy**, puis copier le domaine attribue (ex. `https://mhdp.vercel.app`).

`frontend/vercel.json` assure deux choses :

- **Proxy same-origin** : `/api/*`, `/uploads/*` et `/qrcodes/*` sont reecrits
  vers `https://imhdpffinal.onrender.com/...`. Le navigateur ne parle qu'a son
  propre domaine : **aucun controle CORS n'est declenche**, et le site continue
  de fonctionner si le domaine Vercel change ou si un domaine personnalise est
  ajoute.
- **Reecriture SPA** : un rechargement sur `/actualites/mon-slug` ou
  `/admin/publications` renvoie bien `index.html`.

> Si le service Render est renomme, mettez a jour les trois destinations dans
> `frontend/vercel.json`. C'est le seul endroit ou l'URL de l'API est ecrite
> cote frontend.

### Images : statique d'abord, API ensuite

Les reecritures Vercel s'appliquent **apres** la verification du systeme de
fichiers : un fichier present dans le build est servi directement, sinon la
requete part vers Render.

Les images existantes sont donc versionnees dans `frontend/public/uploads/`
(10 fichiers, ~1 Mo). Elles sont copiees telles quelles dans `dist/uploads/` au
build et restent visibles **meme si le disque de Render est vide** — ce qui est
le cas apres chaque redeploiement, le plan gratuit n'ayant pas de disque
persistant.

Consequence a connaitre : une image televersee depuis l'administration part sur
le disque de Render (elle fonctionne jusqu'au redeploiement suivant), tandis
qu'une image versionnee dans `public/uploads/` est permanente. Pour un usage
durable des televersements, ajoutez un disque persistant Render ou un stockage
externe (S3, Cloudinary).

---

## 4. Relier les deux (CORS)

**Avec le proxy de `vercel.json`, plus aucun appel cross-origin n'est fait depuis
le navigateur** : le site appelle `/api` sur son propre domaine, et la
reecriture Vercel transmet la requete au service Render.

Vercel peut neanmoins transmettre l'en-tete `Origin` du site. Deux cas :

- **Domaine `*.vercel.app`** : accepte par defaut (`ALLOW_VERCEL_PREVIEWS`,
  desormais actif sans configuration). Rien a faire, meme si le domaine du
  projet change.
- **Domaine personnalise** (ex. `https://www.mhdp.org`) : l'ajouter a
  `CLIENT_URL` dans Render, sinon les ecritures (connexion, formulaires,
  enregistrements) renvoient **403**.

Dans Render > service API > **Environment** :

```
CLIENT_URL=https://mhdp.vercel.app
PUBLIC_URL=https://mhdp.vercel.app
```

- Plusieurs domaines possibles, separes par des virgules :
  `https://mhdp.vercel.app,https://www.mhdp.org`
- Sans cela, un appel **cross-origin** renvoie **403 « Origine non autorisee »**
  (le message affiche est alors « L'API a refuse la requete »).

Apres modification : **Manual Deploy > Deploy latest commit** pour recharger l'API.

---

## 5. Compte administrateur

Identifiants actuels :

```
email    : admin@mhdp.org
mot de passe : 0022+
```

Pour les changer (local ou via le Shell Render) :

1. modifier `ADMIN_EMAIL` / `ADMIN_PASSWORD` dans les variables d'environnement ;
2. executer :

   ```bash
   npm run admin:reset
   ```

Le script met a jour le mot de passe (hash bcrypt), reactive le compte et lui
redonne le role `super_admin`. Si le compte n'existe pas, il le cree.

> Recommandation avant mise en production : utiliser un mot de passe d'au moins
> 12 caracteres. `0022+` est conserve ici uniquement parce qu'il est demande.

---

## 6. Migrations locales vers Neon (optionnel)

Pour appliquer les migrations depuis votre machine sur la base Neon :

```bash
cd backend
# dans .env : DATABASE_URL=postgresql://...neon.tech/mhdp?sslmode=require
npm run db:migrate
npm run db:seed
```

`src/config/database.cjs` et `src/config/env.js` acceptent `DATABASE_URL` en
priorite et activent TLS automatiquement (Neon l'exige).

---

## 7. Checklist de mise en production

- [ ] Neon : projet cree, `DATABASE_URL` (pooled) copiee.
- [ ] Render : service deploye, `/api/health` renvoie `database: up`.
- [ ] Render : `CLIENT_URL` et `PUBLIC_URL` = domaine Vercel definitif.
- [ ] Vercel : `vercel.json` pointe vers le bon service Render (3 reecritures).
- [ ] Vercel : `VITE_API_URL` **absente ou vide** (le proxy same-origin s'en charge).
- [ ] Connexion admin testee sur `https://<domaine>/admin/connexion`.
- [ ] Envoi d'un message de contact → visible dans le tableau de bord.
- [ ] Publication avec image → image visible sur le site public.
- [ ] Commentaire depose → visible dans **Commentaires** (moderation).
- [ ] QR Code d'une carte → pointe vers `https://<domaine>/verification/...`.
- [ ] `ADMIN_PASSWORD` change (12+ caracteres) puis `npm run admin:reset`.
- [ ] Disque persistant Render ou stockage externe pour les images.
- [ ] Sauvegardes Neon activees.

---

## 8. Depannage

| Symptome | Cause probable | Correction |
|---|---|---|
| `403 Origine non autorisee` | appel cross-origin hors liste `CLIENT_URL` | utiliser le proxy `/api` de `vercel.json` ou mettre a jour `CLIENT_URL` |
| « L'API est introuvable a cette adresse » | `VITE_API_URL` pointe vers une URL morte | vider la variable et redeployer (repli sur `/api`) |
| « Impossible de joindre le serveur » | service Render endormi (plan gratuit) ou panne | ouvrir `https://<service>.onrender.com/api/health`, reessayer |
| `database: down` sur `/api/health` | `DATABASE_URL` invalide / SSL | verifier la chaine Neon (`?sslmode=require`) |
| Table `admin_users` inexistante | migrations non executees | `npm run db:migrate` |
| Images cassees apres un redeploiement | fichiers ecrits sur le disque ephemere | corrige : elles sont en base (`fichiers`) ; re-televerser celles qui manquent |
| `Téléversement invalide.` a l'enregistrement d'une photo | champ de formulaire different de `image` | le backend n'accepte que `image` (Multer `.single('image')`) |
| Page 404 au rechargement | reecriture SPA absente | verifier `frontend/vercel.json` |
