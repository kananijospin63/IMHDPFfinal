// Journal des opérations sur les cartes des membres.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { CARD_ACTION_VALUES } from '../constants/roles.js';

class HistoriqueCarteMembre extends Model {}

HistoriqueCarteMembre.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    carteMembreId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'carte_membre_id',
      references: { model: 'cartes_membres', key: 'id' },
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
    modelName: 'HistoriqueCarteMembre',
    tableName: 'historique_cartes_membres',
    underscored: true,
    updatedAt: false,
  }
);

export default HistoriqueCarteMembre;
