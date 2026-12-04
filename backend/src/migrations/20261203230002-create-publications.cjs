'use strict';

// Table des publications (actualités, communiqués).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('publications', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      titre: { type: Sequelize.STRING(200), allowNull: false },
      slug: { type: Sequelize.STRING(220), allowNull: false, unique: true },
      resume: { type: Sequelize.TEXT, allowNull: true },
      contenu: { type: Sequelize.TEXT, allowNull: false },
      image_couverture: { type: Sequelize.STRING(255), allowNull: true },
      categorie: {
        type: Sequelize.STRING(80),
        allowNull: false,
        defaultValue: 'actualite',
      },
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'brouillon',
      },
      auteur_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'admin_users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      date_publication: { type: Sequelize.DATE, allowNull: true },
      vues: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('publications', ['statut']);
    await queryInterface.addIndex('publications', ['date_publication']);
    await queryInterface.addIndex('publications', ['auteur_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('publications');
  },
};
