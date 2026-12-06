// Lecture et validation centralisées des variables d’environnement.
// Aucun secret n'est code en dur : tout provient de backend/.env.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(currentDir, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

// Neon (et la plupart des hebergeurs PostgreSQL) fournit une URL unique
// `postgresql://user:password@host/db?sslmode=require`. Elle est acceptee en
// priorite ; sinon les variables DB_* separees restent utilisees.
const databaseUrl = (process.env.DATABASE_URL || '').trim();

function toInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toBoolean(value, fallback) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function parseDatabaseUrl(value) {
  // Retire channel_binding et autres paramètres non supportés par node-postgres
  const cleaned = value.replace(/[&?]channel_binding=[^&]*/g, '').replace(/\?&/, '?');
  const url = new URL(cleaned);
  return {
    host: url.hostname,
    port: toInteger(url.port, 5432),
    name: decodeURIComponent(url.pathname.replace(/^\//, '')),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
  };
}

const parsedDatabaseUrl = databaseUrl ? parseDatabaseUrl(databaseUrl) : null;

const REQUIRED_VARIABLES = parsedDatabaseUrl
  ? ['JWT_SECRET']
  : ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET'];

const missingVariables = REQUIRED_VARIABLES.filter(
  (name) => !process.env[name] || process.env[name].trim() === ''
);

if (missingVariables.length > 0) {
  throw new Error(
    `Variables d'environnement manquantes : ${missingVariables.join(', ')}. ` +
      'Copiez backend/.env.example vers backend/.env puis complétez les valeurs ' +
      '(ou fournissez DATABASE_URL).'
  );
}

if (isProduction && process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET doit contenir au moins 32 caractères en production.');
}

export const env = {
  nodeEnv,
  isProduction,
  isTest: nodeEnv === 'test',
  port: toInteger(process.env.PORT, 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  publicUrl: process.env.PUBLIC_URL || process.env.CLIENT_URL || 'http://localhost:5173',
  // Autorise les URL Vercel (`*.vercel.app`) en plus de CLIENT_URL.
  // Actif par defaut : le domaine d'un projet Vercel change (alias de projet,
  // URL de previsualisation generee a chaque push). Sans cela, chaque nouveau
  // domaine renvoie 403 « Origine non autorisee » et le site parait hors ligne.
  // Un domaine personnalise doit, lui, etre ajoute a CLIENT_URL.
  allowVercelPreviews: toBoolean(process.env.ALLOW_VERCEL_PREVIEWS, true),

  db: {
    host: parsedDatabaseUrl?.host || process.env.DB_HOST,
    port: parsedDatabaseUrl?.port || toInteger(process.env.DB_PORT, 5432),
    name: parsedDatabaseUrl?.name || process.env.DB_NAME,
    user: parsedDatabaseUrl?.user || process.env.DB_USER,
    password: parsedDatabaseUrl?.password || process.env.DB_PASSWORD,

    logging: toBoolean(process.env.DB_LOGGING, false),
    // Neon impose TLS : une DATABASE_URL implique donc SSL. Sinon, SSL est actif
    // en production et pilotable par DB_SSL en developpement.
    ssl: parsedDatabaseUrl ? true : toBoolean(process.env.DB_SSL, isProduction),
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    issuer: process.env.JWT_ISSUER || 'mhdp-api',
  },

  security: {
    bcryptSaltRounds: toInteger(process.env.BCRYPT_SALT_ROUNDS, 12),
    loginMaxAttempts: toInteger(process.env.LOGIN_MAX_ATTEMPTS, 5),
    loginWindowMinutes: toInteger(process.env.LOGIN_WINDOW_MINUTES, 15),
  },

  upload: {
    dir: process.env.UPLOAD_DIR || 'uploads',
    maxSizeMb: toInteger(process.env.MAX_UPLOAD_SIZE_MB, 5),
    get maxSizeBytes() {
      return this.maxSizeMb * 1024 * 1024;
    },
  },

  qrcode: {
    dir: process.env.QRCODE_DIR || 'qrcodes',
  },

  // Modération des commentaires publics (true = validation par un administrateur).
  comments: {
    moderation: toBoolean(process.env.COMMENT_MODERATION, true),
  },

  backendRoot,
};

export default env;
