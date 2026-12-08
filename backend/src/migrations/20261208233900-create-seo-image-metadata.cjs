'use strict';

// Alt, titres et descriptions des images utilisées sur le site public.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('seo_image_metadata', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      path: { type: Sequelize.STRING(500), allowNull: false, unique: true },
      alt: { type: Sequelize.STRING(300), allowNull: true },
      title: { type: Sequelize.STRING(200), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('seo_image_metadata');
  },
};
