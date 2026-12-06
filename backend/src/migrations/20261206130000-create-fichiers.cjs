'use strict';

// Stockage persistant des images téléversées.
//
// Auparavant les fichiers étaient écrits sur le disque du conteneur Render, qui
// est éphémère : chaque redéploiement les supprimait définitivement et toutes
// les photos du site renvoyaient 404. Les octets sont désormais conservés en
// base (Neon), donc ils survivent aux déploiements.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('fichiers', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      nom: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      type_mime: { type: Sequelize.STRING(60), allowNull: false },
      taille: { type: Sequelize.INTEGER, allowNull: false },
      donnees: { type: Sequelize.BLOB, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('fichiers');
  },
};
