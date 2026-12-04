// Instance Sequelize unique partagee par l'application (ES Modules).
import { Sequelize } from 'sequelize';
import env from './env.js';

export const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'postgres',
  logging: env.db.logging ? (message) => console.log(`[sql] ${message}`) : false,
  define: {
    underscored: true,
    timestamps: true,
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  ...(env.db.ssl
    ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } }
    : {}),
});

/** Verifie que la base est joignable. Leve une erreur explicite sinon. */
export async function connectDatabase() {
  await sequelize.authenticate();
}

/** Ferme proprement le pool de connexions. */
export async function closeDatabase() {
  await sequelize.close();
}

export default sequelize;
