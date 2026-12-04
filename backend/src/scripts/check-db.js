// Script de vérification technique : configuration + connexion PostgreSQL.
// Usage : npm run db:check
import { sequelize, connectDatabase, closeDatabase } from '../config/database.js';
import env from '../config/env.js';

async function main() {
  console.log(`[check] environnement : ${env.nodeEnv}`);
  console.log(`[check] cible : ${env.db.user}@${env.db.host}:${env.db.port}/${env.db.name}`);

  await connectDatabase();
  const [rows] = await sequelize.query(
    'SELECT current_database() AS database, current_user AS "user", version() AS version'
  );

  console.log('[check] connexion PostgreSQL : OK');
  console.log(`[check] base : ${rows[0].database} | utilisateur : ${rows[0].user}`);
  console.log(`[check] serveur : ${rows[0].version.split(',')[0]}`);
}

main()
  .catch((error) => {
    console.error('[check] échec :', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
