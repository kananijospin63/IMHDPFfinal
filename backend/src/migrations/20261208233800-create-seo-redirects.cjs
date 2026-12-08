'use strict';

// Redirections 301 / 302 gérées depuis le tableau de bord SEO.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('seo_redirects', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      source_url: { type: Sequelize.STRING(500), allowNull: false, unique: true },
      target_url: { type: Sequelize.STRING(500), allowNull: false },
      code: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 301 },
      active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      hits: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      note: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // Anciennes adresses encore diffusées : redirections conservées à l'identique.
    // eslint-disable-next-line no-await-in-loop
    for (const row of [
      { source: '/presentation', target: '/a-propos' },
      { source: '/actualites', target: '/publications' },
    ]) {
      // eslint-disable-next-line no-await-in-loop
      await queryInterface.sequelize.query(
        `INSERT INTO seo_redirects (source_url, target_url, code, active, created_at, updated_at)
         VALUES ($source, $target, 301, TRUE, NOW(), NOW())
         ON CONFLICT (source_url) DO NOTHING`,
        { bind: row }
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('seo_redirects');
  },
};
