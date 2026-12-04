// Membres de l'organisation.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { PERSON_STATUS, PERSON_STATUS_VALUES } from '../constants/roles.js';

class Membre extends Model {}

Membre.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    matricule: {
      type: DataTypes.STRING(40),
      allowNull: false,
      unique: true,
      validate: { notEmpty: { msg: 'Le matricule est obligatoire.' } },
    },
    nom: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: { msg: 'Le nom est obligatoire.' } },
    },
    prenom: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: { msg: 'Le prénom est obligatoire.' } },
    },
    qualite: { type: DataTypes.STRING(120), allowNull: true },
    email: {
      type: DataTypes.STRING(150),
      allowNull: true,
      set(value) {
        this.setDataValue('email', value ? String(value).trim().toLowerCase() : null);
      },
      validate: { isEmail: { msg: "L'adresse email est invalide." } },
    },
    telephone: { type: DataTypes.STRING(40), allowNull: true },
    adresse: { type: DataTypes.TEXT, allowNull: true },
    photo: { type: DataTypes.STRING(255), allowNull: true },
    dateAdhesion: { type: DataTypes.DATEONLY, allowNull: true, field: 'date_adhesion' },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: PERSON_STATUS.ACTIF,
      validate: { isIn: { args: [PERSON_STATUS_VALUES], msg: 'Statut inconnu.' } },
    },
  },
  {
    sequelize,
    modelName: 'Membre',
    tableName: 'membres',
    underscored: true,
  }
);

export default Membre;
