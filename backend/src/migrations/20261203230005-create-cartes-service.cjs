'use strict';

// Table des cartes de service des agents.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cartes_service', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      agent_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'agents', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      numero_carte: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      token: { type: Sequelize.STRING(64), allowNull: false, unique: true },
      date_emission: { type: Sequelize.DATEONLY, allowNull: false },
      date_expiration: { type: Sequelize.DATEONLY, allowNull: true },
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'active',
      },
      qr_code_path: { type: Sequelize.STRING(255), allowNull: true },
      motif_revocation: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('cartes_service', ['agent_id']);
    await queryInterface.addIndex('cartes_service', ['statut']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('cartes_service');
  },
};
