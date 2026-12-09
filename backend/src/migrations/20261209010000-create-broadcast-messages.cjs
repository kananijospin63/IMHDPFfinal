// Migration additive : table des messages de diffusion (« broadcast »).
// Ne modifie aucune table existante et ne supprime aucune donnée.
//
// Convention du projet : colonnes en snake_case (voir newsletter_subscribers),
// les modeles Sequelize utilisent `underscored: true` et exposent des attributs
// en camelCase cote JavaScript.
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const normalized = tables.map((name) =>
      String(name).replace(/public\./g, '').toLowerCase()
    );

    if (!normalized.includes('broadcast_messages')) {
      await queryInterface.createTable('broadcast_messages', {
        id: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        objet: {
          type: Sequelize.STRING(190),
          allowNull: false,
        },
        message: {
          type: Sequelize.TEXT,
          allowNull: false,
        },
        // Destinataires : JSON array ['abonnes', 'membres', 'agents'].
        audiences: {
          type: Sequelize.JSONB,
          allowNull: false,
          defaultValue: [],
        },
        // Statut de l'envoi : 'en_attente' | 'envoye' | 'echec'.
        statut: {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'en_attente',
        },
        // Compteurs de livraison.
        destinataires_total: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        destinataires_envoyes: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        destinataires_echoues: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        erreur: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        envoye_le: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW'),
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW'),
        },
      });
    }

    if (!normalized.includes('broadcast_recipients')) {
      await queryInterface.createTable('broadcast_recipients', {
        id: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        broadcast_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'broadcast_messages', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        // 'abonne' | 'membre' | 'agent'.
        type: {
          type: Sequelize.STRING(20),
          allowNull: false,
        },
        // Identifiant de la personne dans sa table d'origine.
        reference_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
        },
        email: {
          type: Sequelize.STRING(190),
          allowNull: true,
        },
        nom: {
          type: Sequelize.STRING(190),
          allowNull: true,
        },
        // 'envoye' | 'echec' | 'ignore' (pas d'adresse email).
        statut: {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'envoye',
        },
        erreur: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW'),
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW'),
        },
      });

      await queryInterface.addIndex('broadcast_recipients', ['broadcast_id']);
      await queryInterface.addIndex('broadcast_recipients', ['type', 'reference_id']);
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('broadcast_recipients');
    await queryInterface.dropTable('broadcast_messages');
  },
};
