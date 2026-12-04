// Journal des opérations sur les cartes de service.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { CARD_ACTION_VALUES } from '../constants/roles.js';

class HistoriqueCarte extends Model {}

HistoriqueCarte.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    carteServiceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'carte_service_id',
      references: { model: 'cartes_service', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    adminUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'admin_user_id',
      references: { model: 'admin_users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    action: {
      type: DataTypes.STRING(40),
      allowNull: false,
      validate: { isIn: { args: [CARD_ACTION_VALUES], msg: 'Action inconnue.' } },
    },
    ancienStatut: { type: DataTypes.STRING(20), allowNull: true, field: 'ancien_statut' },
    nouveauStatut: { type: DataTypes.STRING(20), allowNull: true, field: 'nouveau_statut' },
    commentaire: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    modelName: 'HistoriqueCarte',
    tableName: 'historique_cartes',
    underscored: true,
    updatedAt: false,
  }
);

export default HistoriqueCarte;
