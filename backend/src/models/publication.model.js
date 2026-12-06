// Publications : actualités, communiqués et documents.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { PUBLICATION_STATUS, PUBLICATION_STATUS_VALUES } from '../constants/roles.js';

class Publication extends Model {}

Publication.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    titre: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: { notEmpty: { msg: 'Le titre est obligatoire.' } },
    },
    slug: {
      type: DataTypes.STRING(220),
      allowNull: false,
      unique: true,
      validate: { notEmpty: { msg: 'Le slug est obligatoire.' } },
    },
    resume: { type: DataTypes.TEXT, allowNull: true },
    contenu: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: { notEmpty: { msg: 'Le contenu est obligatoire.' } },
    },
    imageCouverture: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'image_couverture',
    },
    // Image affichee en fond du contenu de l'article (distincte de la couverture).
    imageFond: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'image_fond',
    },
    // Opacite de cette image de fond, en pourcentage : 0 = invisible, 100 = opaque.
    imageFondOpacite: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
      field: 'image_fond_opacite',
      validate: { min: { args: [0], msg: 'Opacite minimale : 0.' }, max: { args: [100], msg: 'Opacite maximale : 100.' } },
    },
    categorie: {
      type: DataTypes.STRING(80),
      allowNull: false,
      defaultValue: 'actualite',
    },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: PUBLICATION_STATUS.BROUILLON,
      validate: { isIn: { args: [PUBLICATION_STATUS_VALUES], msg: 'Statut inconnu.' } },
    },
    auteurId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'auteur_id',
      references: { model: 'admin_users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    datePublication: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'date_publication',
    },
    vues: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: { args: [0], msg: 'Le nombre de vues ne peut pas être négatif.' } },
    },
  },
  {
    sequelize,
    modelName: 'Publication',
    tableName: 'publications',
    underscored: true,
  }
);

export default Publication;
