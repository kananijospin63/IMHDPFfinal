// Application Express : middlewares globaux, fichiers statiques, routes, erreurs.
// Ne demarre pas le serveur (voir server.js).
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import env from './config/env.js';
import apiRouter from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { ApiError } from './utils/http.js';

const app = express();

// Derriere un reverse proxy en production (HTTPS, IP client reelle).
if (env.isProduction) app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    // Les images/QR Codes sont servis au frontend sur un autre origine en developpement.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

/**
 * En developpement, le site est souvent ouvert via 127.0.0.1, [::1] ou l'IP
 * du reseau local (telephone, autre poste). Ces origines doivent etre acceptees
 * meme si CLIENT_URL ne liste que `localhost` : sinon l'envoi du formulaire de
 * contact echoue en 403 et le message n'arrive jamais au tableau de bord.
 */
const LOCAL_ORIGIN_PATTERN =
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d{1,5})?$/i;

// Deploiements de previsualisation Vercel (URL generée a chaque push).
const VERCEL_PREVIEW_PATTERN = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i;

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  // Les URL Vercel changent a chaque deploiement (domaine de projet, alias,
  // previsualisation) : les accepter evite un 403 apres chaque renommage.
  if (env.allowVercelPreviews && VERCEL_PREVIEW_PATTERN.test(origin)) return true;
  return !env.isProduction && LOCAL_ORIGIN_PATTERN.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) return callback(null, true);
      // Origine inconnue : requete refusee proprement (403) sans exposer la configuration.
      return callback(ApiError.forbidden('Origine non autorisee.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Fichiers televerses et QR Codes generes.
// `path.resolve` (et non `join`) permet d'utiliser un disque persistant Render
// via un chemin absolu (ex. UPLOAD_DIR=/var/data/uploads).
app.use(
  '/uploads',
  express.static(path.resolve(env.backendRoot, env.upload.dir), {
    maxAge: '7d',
    index: false,
  })
);
app.use(
  '/qrcodes',
  express.static(path.resolve(env.backendRoot, env.qrcode.dir), {
    maxAge: '7d',
    index: false,
  })
);

app.use('/api', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
