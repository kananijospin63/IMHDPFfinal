'use strict';

// Métadonnées SEO des pages statiques du site public.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('seo_pages', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      path: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      title: { type: Sequelize.STRING(180), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      keywords: { type: Sequelize.TEXT, allowNull: true },
      canonical_url: { type: Sequelize.STRING(500), allowNull: true },
      indexable: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      follow_links: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      og_title: { type: Sequelize.STRING(180), allowNull: true },
      og_description: { type: Sequelize.TEXT, allowNull: true },
      og_image: { type: Sequelize.STRING(500), allowNull: true },
      schema_json: { type: Sequelize.JSONB, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    const pages = [
      ['/', 'MHDP — Mission for Human Dignity and Protection', 'Protection des personnes vulnérables, promotion de la dignité humaine et renforcement des capacités locales en RDC.'],
      ['/a-propos', 'À propos — MHDP ASBL', 'Découvrez la mission, la vision, l’histoire et les valeurs de MHDP ASBL.'],
      ['/domaines', 'Domaines d’intervention — MHDP', 'Protection, dignité humaine et renforcement des capacités : nos axes d’action.'],
      ['/projets', 'Projets et réalisations — MHDP', 'Les projets et réalisations menés par MHDP ASBL.'],
      ['/publications', 'Publications — MHDP', 'Actualités, rapports et galeries publiés par MHDP ASBL.'],
      ['/publications/actualites', 'Actualités — MHDP', 'Les actualités et communiqués de MHDP ASBL.'],
      ['/publications/rapports', 'Rapports — MHDP', 'Rapports et documents publiés par MHDP ASBL.'],
      ['/publications/galeries', 'Galeries — MHDP', 'Images et galeries publiées par MHDP ASBL.'],
      ['/contact', 'Contact — MHDP', 'Contactez l’équipe de MHDP ASBL à Bukavu.'],
      ['/faire-un-don', 'Faire un don — MHDP', 'Soutenez les actions de MHDP ASBL.'],
      ['/membres', 'Nos membres — MHDP', 'Les membres qui soutiennent les actions de MHDP ASBL.'],
      ['/verification', 'Vérification de carte — MHDP', 'Vérifiez l’authenticité d’une carte MHDP par QR Code.'],
    ];

    for (const [path, title, description] of pages) {
      // eslint-disable-next-line no-await-in-loop
      await queryInterface.sequelize.query(
        `INSERT INTO seo_pages (path, title, description, created_at, updated_at)
         VALUES ($path, $title, $description, NOW(), NOW())
         ON CONFLICT (path) DO NOTHING`,
        { bind: { path, title, description } }
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('seo_pages');
  },
};
