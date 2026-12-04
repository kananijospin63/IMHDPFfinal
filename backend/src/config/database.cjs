// Configuration Sequelize CLI (CommonJS impose par sequelize-cli).
// Les valeurs proviennent uniquement de backend/.env.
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

const base = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: toInteger(process.env.DB_PORT, 5432),
  ...shared,
};

if (String(process.env.DB_SSL).toLowerCase() === 'true') {
  base.dialectOptions = { ssl: { require: true, rejectUnauthorized: false } };
}

module.exports = {
  development: base,
  test: { ...base, database: process.env.DB_NAME_TEST || `${process.env.DB_NAME}_test` },
  production: base,
};
