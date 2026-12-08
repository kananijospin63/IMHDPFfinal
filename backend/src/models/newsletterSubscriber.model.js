// Abonnés de la newsletter (table créée par migration, jamais par sync force).
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class NewsletterSubscriber extends Model {}

NewsletterSubscriber.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: {
      type: DataTypes.STRING(190),
      allowNull: false,
      unique: true,
      validate: { isEmail: { msg: 'Adresse email invalide.' } },
    },
    nom: { type: DataTypes.STRING(120), allowNull: true },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'actif',
      validate: { isIn: { args: [['actif', 'desabonne']], msg: 'Statut inconnu.' } },
    },
    source: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'admin',
    },
  },
  {
    sequelize,
    modelName: 'NewsletterSubscriber',
    tableName: 'newsletter_subscribers',
    underscored: true,
  }
);

export default NewsletterSubscriber;
