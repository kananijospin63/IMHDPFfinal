'use strict';

// Réglages SEO propres à chaque publication (relation 1:1, sans modifier la
// table publications existante).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('seo_publications', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      publication_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: 'publications', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      meta_title: { type: Sequelize.STRING(180), allowNull: true },
      meta_description: { type: Sequelize.TEXT, allowNull: true },
      focus_keyword: { type: Sequelize.STRING(120), allowNull: true },
      secondary_keywords: { type: Sequelize.TEXT, allowNull: true },
      canonical_url: { type: Sequelize.STRING(500), allowNull: true },
      indexable: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      follow_links: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      og_title: { type: Sequelize.STRING(180), allowNull: true },
      og_description: { type: Sequelize.TEXT, allowNull: true },
      og_image: { type: Sequelize.STRING(500), allowNull: true },
      twitter_card: { type: Sequelize.STRING(40), allowNull: true, defaultValue: 'summary_large_image' },
      twitter_title: { type: Sequelize.STRING(180), allowNull: true },
      twitter_description: { type: Sequelize.TEXT, allowNull: true },
      twitter_image: { type: Sequelize.STRING(500), allowNull: true },
      schema_type: { type: Sequelize.STRING(40), allowNull: true, defaultValue: 'NewsArticle' },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('seo_publications', ['publication_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('seo_publications');
  },
};
