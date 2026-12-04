'use strict';

// Journal des opérations sur les cartes de service.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('historique_cartes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      carte_service_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'cartes_service', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      admin_user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'admin_users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      action: { type: Sequelize.STRING(40), allowNull: false },
      ancien_statut: { type: Sequelize.STRING(20), allowNull: true },
      nouveau_statut: { type: Sequelize.STRING(20), allowNull: true },
      commentaire: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('historique_cartes', ['carte_service_id']);
    await queryInterface.addIndex('historique_cartes', ['admin_user_id']);
    await queryInterface.addIndex('historique_cartes', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('historique_cartes');
  },
};
