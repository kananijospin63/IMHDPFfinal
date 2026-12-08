'use strict';

// Réglages SEO globaux (ligne unique id = 1). Additif : aucune table existante
// n'est touchée, aucune donnée n'est modifiée.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('seo_settings', {
      id: { type: Sequelize.INTEGER, primaryKey: true, allowNull: false },
      site_name: { type: Sequelize.STRING(150), allowNull: false, defaultValue: 'MHDP' },
      site_description: { type: Sequelize.TEXT, allowNull: true },
      site_url: { type: Sequelize.STRING(255), allowNull: true },
      default_title: { type: Sequelize.STRING(180), allowNull: true },
      default_description: { type: Sequelize.TEXT, allowNull: true },
      default_keywords: { type: Sequelize.TEXT, allowNull: true },
      default_og_image: { type: Sequelize.STRING(500), allowNull: true },
      default_twitter_image: { type: Sequelize.STRING(500), allowNull: true },
      logo_url: { type: Sequelize.STRING(500), allowNull: true },
      organization_name: { type: Sequelize.STRING(200), allowNull: true },
      organization_email: { type: Sequelize.STRING(190), allowNull: true },
      organization_phone: { type: Sequelize.STRING(60), allowNull: true },
      organization_address: { type: Sequelize.TEXT, allowNull: true },
      twitter_handle: { type: Sequelize.STRING(100), allowNull: true },
      facebook_page: { type: Sequelize.STRING(255), allowNull: true },
      indexing_enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      robots_txt: { type: Sequelize.TEXT, allowNull: true },
      structured_data: { type: Sequelize.JSONB, allowNull: true },
      google_verify_token: { type: Sequelize.STRING(255), allowNull: true },
      gsc_client_id: { type: Sequelize.STRING(255), allowNull: true },
      gsc_client_secret: { type: Sequelize.STRING(500), allowNull: true },
      gsc_refresh_token: { type: Sequelize.TEXT, allowNull: true },
      gsc_property: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // Ligne de configuration par défaut, créée seulement si elle n'existe pas.
    await queryInterface.sequelize.query(
      `INSERT INTO seo_settings (id, site_name, robots_txt, created_at, updated_at)
       VALUES (1, 'MHDP', $robots, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      {
        bind: {
          robots:
            'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nSitemap: /sitemap.xml\n',
        },
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('seo_settings');
  },
};
