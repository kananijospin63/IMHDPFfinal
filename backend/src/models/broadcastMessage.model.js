// Message de diffusion (« broadcast ») envoyé à plusieurs audiences à la fois :
// abonnés de la newsletter, membres de l'organisation et agents.
// Les destinataires sont figés dans `broadcast_recipients` au moment de
// l'envoi : la traçabilité reste intacte même si une audience change ensuite.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export const BROADCAST_AUDIENCES = Object.freeze({
  ABONNES: 'abonnes',
  MEMBRES: 'membres',
  AGENTS: 'agents',
});

export const BROADCAST_AUDIENCE_VALUES = Object.freeze(
  Object.values(BROADCAST_AUDIENCES)
);

export const BROADCAST_STATUS = Object.freeze({
  EN_ATTENTE: 'en_attente',
  ENVOYE: 'envoye',
  ECHEC: 'echec',
});

class BroadcastMessage extends Model {}

BroadcastMessage.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    objet: {
      type: DataTypes.STRING(190),
      allowNull: false,
      validate: { notEmpty: { msg: "L'objet du message est obligatoire." } },
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: { notEmpty: { msg: 'Le message est obligatoire.' } },
    },
    audiences: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: BROADCAST_STATUS.EN_ATTENTE,
      validate: {
        isIn: { args: [Object.values(BROADCAST_STATUS)], msg: 'Statut inconnu.' },
      },
    },
    destinatairesTotal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    destinatairesEnvoyes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    destinatairesEchoues: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    erreur: { type: DataTypes.TEXT, allowNull: true },
    envoyeLe: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    modelName: 'BroadcastMessage',
    tableName: 'broadcast_messages',
    underscored: true,
  }
);

export default BroadcastMessage;
