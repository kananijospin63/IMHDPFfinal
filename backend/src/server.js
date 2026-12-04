// Point d’entrée : vérification de la configuration, connexion PostgreSQL, écoute HTTP.
import app from './app.js';
import env from './config/env.js';
import { connectDatabase, closeDatabase } from './config/database.js';

let server;

async function start() {
  try {
    await connectDatabase();
    console.log(`[db] connecté à ${env.db.host}:${env.db.port}/${env.db.name}`);
  } catch (error) {
    console.error('[db] connexion impossible :', error.message);
    console.error(
      '[db] vérifiez les variables DB_* de backend/.env et que PostgreSQL est démarré.'
    );
    process.exit(1);
  }

  server = app.listen(env.port, () => {
    console.log(`[api] MHDP démarré sur http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`[api] santé : http://localhost:${env.port}/api/health`);
  });
}

async function shutdown(signal) {
  console.log(`[api] arrêt demandé (${signal})...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closeDatabase();
  process.exit(0);
}

['SIGINT', 'SIGTERM'].forEach((signal) => {
  process.on(signal, () => {
    shutdown(signal).catch((error) => {
      console.error('[api] erreur pendant l’arrêt :', error);
      process.exit(1);
    });
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('[api] promesse rejetée non gérée :', reason);
});

start();
