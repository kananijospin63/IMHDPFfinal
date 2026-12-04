'use strict';

// Table des comptes administrateurs.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('admin_users', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      nom: { type: Sequelize.STRING(100), allowNull: false },
      email: { type: Sequelize.STRING(150), allowNull: false, unique: true },
      mot_de_passe: { type: Sequelize.STRING(255), allowNull: false },
      role: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: 'admin',
      },
      actif: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      derniere_connexion: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('admin_users', ['role']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('admin_users');
  },
};
