// Cartes des membres.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { CARD_STATUS, CARD_STATUS_VALUES } from '../constants/roles.js';

class CarteMembre extends Model {}

CarteMembre.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    membreId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'membre_id',
      references: { model: 'membres', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    numeroCarte: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'numero_carte',
      validate: { notEmpty: { msg: 'Le numéro de carte est obligatoire.' } },
    },
    token: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      validate: { is: { args: [/^[a-f0-9]{64}$/], msg: 'Jeton de vérification invalide.' } },
    },
    dateEmission: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'date_emission',
    },
    dateExpiration: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'date_expiration',
    },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: CARD_STATUS.ACTIVE,
      validate: { isIn: { args: [CARD_STATUS_VALUES], msg: 'Statut inconnu.' } },
    },
    qrCodePath: { type: DataTypes.STRING(255), allowNull: true, field: 'qr_code_path' },
    motifRevocation: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'motif_revocation',
    },
  },
  {
    sequelize,
    modelName: 'CarteMembre',
    tableName: 'cartes_membres',
    underscored: true,
  }
);

export default CarteMembre;
