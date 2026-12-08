// Alt / titre / description d'une image du site public.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class SeoImageMetadata extends Model {}

SeoImageMetadata.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    path: { type: DataTypes.STRING(500), allowNull: false, unique: true },
    alt: { type: DataTypes.STRING(300) },
    title: { type: DataTypes.STRING(200) },
    description: { type: DataTypes.TEXT },
  },
  { sequelize, modelName: 'SeoImageMetadata', tableName: 'seo_image_metadata', underscored: true }
);

export default SeoImageMetadata;
