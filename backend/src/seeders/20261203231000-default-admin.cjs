'use strict';

// Création du premier compte administrateur.
// Les identifiants proviennent uniquement de backend/.env (jamais du code).
const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface, Sequelize) {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const motDePasse = process.env.ADMIN_PASSWORD || '';
    const nom = process.env.ADMIN_NOM || 'Administrateur MHDP';

    if (!email || !motDePasse) {
      console.warn(
        '[seed] ADMIN_EMAIL et ADMIN_PASSWORD absents de backend/.env : aucun administrateur créé.'
      );
      return;
    }

    if (motDePasse.length < 4) {
      throw new Error('ADMIN_PASSWORD doit contenir au moins 4 caractères.');
    }

    if (motDePasse.length < 10) {
      console.warn(
        '[seed] ADMIN_PASSWORD fait moins de 10 caractères : mot de passe faible, ' +
          'à changer avant la mise en production.'
      );
    }

    const existant = await queryInterface.sequelize.query(
      'SELECT id FROM admin_users WHERE email = :email LIMIT 1',
      {
        replacements: { email },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (existant.length > 0) {
      console.log(`[seed] administrateur ${email} déjà présent : rien à faire.`);
      return;
    }

    const rounds = Number.parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12;
    const hash = await bcrypt.hash(motDePasse, rounds);
    const now = new Date();

    await queryInterface.bulkInsert('admin_users', [
      {
        nom,
        email,
        mot_de_passe: hash,
        role: 'super_admin',
        actif: true,
        derniere_connexion: null,
        created_at: now,
        updated_at: now,
      },
    ]);

    console.log(`[seed] administrateur ${email} créé (rôle super_admin).`);
  },

  async down(queryInterface) {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (!email) return;
    await queryInterface.bulkDelete('admin_users', { email });
  },
};
