// Commentaires déposés par les visiteurs sous une publication.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { COMMENT_STATUS, COMMENT_STATUS_VALUES } from '../constants/roles.js';

class Commentaire extends Model {}

Commentaire.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    publicationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'publication_id',
      references: { model: 'publications', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    nom: {
      type: DataTypes.STRING(120),
      allowNull: false,
      validate: { notEmpty: { msg: 'Le nom est obligatoire.' } },
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: { isEmail: { msg: "L'adresse email est invalide." } },
    },
    contenu: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Le commentaire est obligatoire.' },
        len: { args: [2, 1500], msg: 'Le commentaire doit contenir entre 2 et 1500 caractères.' },
      },
    },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: COMMENT_STATUS.EN_ATTENTE,
      validate: { isIn: { args: [COMMENT_STATUS_VALUES], msg: 'Statut inconnu.' } },
    },
    ipAdresse: { type: DataTypes.STRING(45), allowNull: true, field: 'ip_adresse' },
  },
  {
    sequelize,
    modelName: 'Commentaire',
    tableName: 'commentaires',
    underscored: true,
  }
);

export default Commentaire;
