// Redirection 301 / 302.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class SeoRedirect extends Model {}

SeoRedirect.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    sourceUrl: { type: DataTypes.STRING(500), allowNull: false, unique: true, field: 'source_url' },
    targetUrl: { type: DataTypes.STRING(500), allowNull: false, field: 'target_url' },
    code: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 301 },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    hits: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    note: { type: DataTypes.TEXT },
  },
  { sequelize, modelName: 'SeoRedirect', tableName: 'seo_redirects', underscored: true }
);

export default SeoRedirect;
