'use strict';

// Photo de profil des administrateurs (facultative).
// Sans photo, le frontend affiche l'avatar par defaut (profil.png).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('admin_users', 'photo', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('admin_users', 'photo');
  },
};
