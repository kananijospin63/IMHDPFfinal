'use strict';

// Table des commentaires déposés sous les publications.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('commentaires', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      publication_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'publications', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      nom: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(150), allowNull: false },
      contenu: { type: Sequelize.TEXT, allowNull: false },
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'en_attente',
      },
      ip_adresse: { type: Sequelize.STRING(45), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('commentaires', ['publication_id']);
    await queryInterface.addIndex('commentaires', ['statut']);
    await queryInterface.addIndex('commentaires', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('commentaires');
  },
};
