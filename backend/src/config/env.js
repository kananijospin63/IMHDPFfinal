// Lecture et validation centralisées des variables d’environnement.
// Aucun secret n'est code en dur : tout provient de backend/.env.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(currentDir, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

const REQUIRED_VARIABLES = [
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_SECRET',
];

const missingVariables = REQUIRED_VARIABLES.filter(
  (name) => !process.env[name] || process.env[name].trim() === ''
);

if (missingVariables.length > 0) {
  throw new Error(
    `Variables d'environnement manquantes : ${missingVariables.join(', ')}. ` +
      'Copiez backend/.env.example vers backend/.env puis complétez les valeurs.'
  );
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function toInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toBoolean(value, fallback) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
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

  db: {
    host: process.env.DB_HOST,
    port: toInteger(process.env.DB_PORT, 5432),
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    logging: toBoolean(process.env.DB_LOGGING, false),
    ssl: toBoolean(process.env.DB_SSL, false),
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
