// Messages reçus via le formulaire de contact.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { MESSAGE_STATUS, MESSAGE_STATUS_VALUES } from '../constants/roles.js';

class Message extends Model {}

Message.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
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
    telephone: { type: DataTypes.STRING(40), allowNull: true },
    sujet: { type: DataTypes.STRING(180), allowNull: true },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Le message est obligatoire.' },
        len: { args: [10, 5000], msg: 'Le message doit contenir entre 10 et 5000 caractères.' },
      },
    },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: MESSAGE_STATUS.NOUVEAU,
      validate: { isIn: { args: [MESSAGE_STATUS_VALUES], msg: 'Statut inconnu.' } },
    },
    luLe: { type: DataTypes.DATE, allowNull: true, field: 'lu_le' },
    ipAdresse: { type: DataTypes.STRING(45), allowNull: true, field: 'ip_adresse' },
  },
  {
    sequelize,
    modelName: 'Message',
    tableName: 'messages',
    underscored: true,
  }
);

export default Message;
