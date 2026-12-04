'use strict';

// Table des membres.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('membres', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      matricule: { type: Sequelize.STRING(40), allowNull: false, unique: true },
      nom: { type: Sequelize.STRING(100), allowNull: false },
      prenom: { type: Sequelize.STRING(100), allowNull: false },
      qualite: { type: Sequelize.STRING(120), allowNull: true },
      email: { type: Sequelize.STRING(150), allowNull: true },
      telephone: { type: Sequelize.STRING(40), allowNull: true },
      adresse: { type: Sequelize.TEXT, allowNull: true },
      photo: { type: Sequelize.STRING(255), allowNull: true },
      date_adhesion: { type: Sequelize.DATEONLY, allowNull: true },
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'actif',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('membres', ['statut']);
    await queryInterface.addIndex('membres', ['nom', 'prenom']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('membres');
  },
};
