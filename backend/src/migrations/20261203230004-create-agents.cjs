'use strict';

// Table des agents.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('agents', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      matricule: { type: Sequelize.STRING(40), allowNull: false, unique: true },
      nom: { type: Sequelize.STRING(100), allowNull: false },
      prenom: { type: Sequelize.STRING(100), allowNull: false },
      fonction: { type: Sequelize.STRING(120), allowNull: true },
      service: { type: Sequelize.STRING(120), allowNull: true },
      telephone: { type: Sequelize.STRING(40), allowNull: true },
      email: { type: Sequelize.STRING(150), allowNull: true },
      photo: { type: Sequelize.STRING(255), allowNull: true },
      bio: { type: Sequelize.TEXT, allowNull: true },
      date_embauche: { type: Sequelize.DATEONLY, allowNull: true },
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'actif',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('agents', ['statut']);
    await queryInterface.addIndex('agents', ['nom', 'prenom']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('agents');
  },
};
