// Agents de l'organisation.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { PERSON_STATUS, PERSON_STATUS_VALUES } from '../constants/roles.js';

class Agent extends Model {}

Agent.init(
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
    fonction: { type: DataTypes.STRING(120), allowNull: true },
    service: { type: DataTypes.STRING(120), allowNull: true },
    telephone: { type: DataTypes.STRING(40), allowNull: true },
    email: {
      type: DataTypes.STRING(150),
      allowNull: true,
      set(value) {
        this.setDataValue('email', value ? String(value).trim().toLowerCase() : null);
      },
      validate: { isEmail: { msg: "L'adresse email est invalide." } },
    },
    photo: { type: DataTypes.STRING(255), allowNull: true },
    bio: { type: DataTypes.TEXT, allowNull: true },
    dateEmbauche: { type: DataTypes.DATEONLY, allowNull: true, field: 'date_embauche' },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: PERSON_STATUS.ACTIF,
      validate: { isIn: { args: [PERSON_STATUS_VALUES], msg: 'Statut inconnu.' } },
    },
  },
  {
    sequelize,
    modelName: 'Agent',
    tableName: 'agents',
    underscored: true,
  }
);

export default Agent;
