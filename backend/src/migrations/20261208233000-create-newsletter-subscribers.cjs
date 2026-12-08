'use strict';

// Abonnés à la newsletter MHDP. Migration additive : aucune table existante
// n'est modifiée et aucune donnée n'est supprimée.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('newsletter_subscribers', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      email: { type: Sequelize.STRING(190), allowNull: false, unique: true },
      nom: { type: Sequelize.STRING(120), allowNull: true },
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'actif',
      },
      source: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'admin',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('newsletter_subscribers', ['statut']);
    await queryInterface.addIndex('newsletter_subscribers', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('newsletter_subscribers');
  },
};
