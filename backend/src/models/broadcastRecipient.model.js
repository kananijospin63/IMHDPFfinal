// Destinataire d'un message de diffusion : une ligne par personne ciblée,
// avec le statut d'envoi individuel (traçabilité complète).
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class BroadcastRecipient extends Model {}

BroadcastRecipient.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    broadcastId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'broadcast_messages', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: { isIn: { args: [['abonne', 'membre', 'agent']], msg: 'Type inconnu.' } },
    },
    referenceId: { type: DataTypes.INTEGER, allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: true },
    nom: { type: DataTypes.STRING(190), allowNull: true },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'envoye',
    },
    erreur: { type: DataTypes.STRING(255), allowNull: true },
  },
  {
    sequelize,
    modelName: 'BroadcastRecipient',
    tableName: 'broadcast_recipients',
    underscored: true,
  }
);

export default BroadcastRecipient;
