// Reinitialisation (ou creation) du compte administrateur principal.
// Usage : npm run admin:reset
// Les identifiants viennent de backend/.env : ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NOM.
import bcrypt from 'bcrypt';
import env from '../config/env.js';
import { sequelize } from '../config/database.js';
import { AdminUser } from '../models/index.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@mhdp.org').trim().toLowerCase();
  const motDePasse = process.env.ADMIN_PASSWORD || '';
  const nom = (process.env.ADMIN_NOM || 'Administrateur MHDP').trim();

  if (!EMAIL_PATTERN.test(email)) {
    throw new Error(`ADMIN_EMAIL invalide : « ${email} ».`);
  }

  if (motDePasse.length < 4) {
    throw new Error('ADMIN_PASSWORD doit contenir au moins 4 caractères.');
  }

  const hash = await bcrypt.hash(motDePasse, env.security.bcryptSaltRounds);
  const existant = await AdminUser.findOne({ where: { email } });

  if (existant) {
    await existant.update({
      nom,
      motDePasse: hash,
      role: 'super_admin',
      actif: true,
      derniereConnexion: null,
    });
    console.log(`[admin] mot de passe reinitialise pour ${email} (id ${existant.id}).`);
  } else {
    const cree = await AdminUser.create({
      nom,
      email,
      motDePasse: hash,
      role: 'super_admin',
      actif: true,
    });
    console.log(`[admin] compte ${email} cree (id ${cree.id}, super_admin).`);
  }

  console.log('[admin] identifiants actifs :', email, '/', motDePasse);
}

main()
  .then(async () => {
    await sequelize.close();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('[admin] echec :', error.message);
    await sequelize.close().catch(() => {});
    process.exit(1);
  });
