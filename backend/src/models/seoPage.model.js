// Métadonnées SEO d'une page statique du site public.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class SeoPage extends Model {}

SeoPage.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    path: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(180) },
    description: { type: DataTypes.TEXT },
    keywords: { type: DataTypes.TEXT },
    canonicalUrl: { type: DataTypes.STRING(500), field: 'canonical_url' },
    indexable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    followLinks: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'follow_links' },
    ogTitle: { type: DataTypes.STRING(180), field: 'og_title' },
    ogDescription: { type: DataTypes.TEXT, field: 'og_description' },
    ogImage: { type: DataTypes.STRING(500), field: 'og_image' },
    schemaJson: { type: DataTypes.JSONB, field: 'schema_json' },
  },
  { sequelize, modelName: 'SeoPage', tableName: 'seo_pages', underscored: true }
);

export default SeoPage;
