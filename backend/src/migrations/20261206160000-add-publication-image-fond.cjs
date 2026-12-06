'use strict';

// Image de fond du contenu d'une publication.
//
// Le texte de la publication peut desormais etre mis en forme (gras, italique,
// souligne, couleur, taille) et s'afficher sur une image de fond. Cette image
// est distincte de la couverture : la couverture illustre la carte dans les
// listes, l'image de fond habille la page de l'article.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('publications', 'image_fond', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });

    // Opacite de l'image de fond, en pourcentage (0-100). Permet de garder le
    // texte lisible quelle que soit la photo choisie.
    await queryInterface.addColumn('publications', 'image_fond_opacite', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 30,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('publications', 'image_fond_opacite');
    await queryInterface.removeColumn('publications', 'image_fond');
  },
};
