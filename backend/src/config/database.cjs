// Configuration Sequelize CLI (CommonJS impose par sequelize-cli).
// Les valeurs proviennent uniquement de backend/.env ou des variables
// d'environnement de l'hebergeur (Render) : jamais du code.
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const toInteger = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const shared = {
  dialect: 'postgres',
  logging: false,
  define: {
    underscored: true,
    timestamps: true,
  },
};

// Neon fournit une URL unique : elle est acceptee en priorite.
const databaseUrl = (process.env.DATABASE_URL || '').trim();

function fromUrl(value) {
  const url = new URL(value);
  return {
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, '')),
    host: url.hostname,
    port: toInteger(url.port, 5432),
  };
}

const base = databaseUrl
  ? { ...fromUrl(databaseUrl), ...shared }
  : {
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      host: process.env.DB_HOST,
      port: toInteger(process.env.DB_PORT, 5432),
      ...shared,
    };

// Neon impose TLS. On l'active des que DATABASE_URL est utilisee, en production,
// ou explicitement via DB_SSL=true.
const sslEnabled =
  databaseUrl.length > 0 ||
  String(process.env.DB_SSL).toLowerCase() === 'true' ||
  process.env.NODE_ENV === 'production';

if (sslEnabled) {
  base.dialectOptions = { ssl: { require: true, rejectUnauthorized: false } };
}

module.exports = {
  development: base,
  test: { ...base, database: process.env.DB_NAME_TEST || `${process.env.DB_NAME}_test` },
  production: base,
};
