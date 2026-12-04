'use strict';

// Table des messages reçus via le formulaire de contact.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('messages', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      nom: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(150), allowNull: false },
      telephone: { type: Sequelize.STRING(40), allowNull: true },
      sujet: { type: Sequelize.STRING(180), allowNull: true },
      message: { type: Sequelize.TEXT, allowNull: false },
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'nouveau',
      },
      lu_le: { type: Sequelize.DATE, allowNull: true },
      ip_adresse: { type: Sequelize.STRING(45), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('messages', ['statut']);
    await queryInterface.addIndex('messages', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('messages');
  },
};
