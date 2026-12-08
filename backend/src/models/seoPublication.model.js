// Paramètres SEO d'une publication (table séparée, relation 1:1).
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class SeoPublication extends Model {}

SeoPublication.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    publicationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'publication_id',
      references: { model: 'publications', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    metaTitle: { type: DataTypes.STRING(180), field: 'meta_title' },
    metaDescription: { type: DataTypes.TEXT, field: 'meta_description' },
    focusKeyword: { type: DataTypes.STRING(120), field: 'focus_keyword' },
    secondaryKeywords: { type: DataTypes.TEXT, field: 'secondary_keywords' },
    canonicalUrl: { type: DataTypes.STRING(500), field: 'canonical_url' },
    indexable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    followLinks: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'follow_links' },
    ogTitle: { type: DataTypes.STRING(180), field: 'og_title' },
    ogDescription: { type: DataTypes.TEXT, field: 'og_description' },
    ogImage: { type: DataTypes.STRING(500), field: 'og_image' },
    twitterCard: { type: DataTypes.STRING(40), defaultValue: 'summary_large_image', field: 'twitter_card' },
    twitterTitle: { type: DataTypes.STRING(180), field: 'twitter_title' },
    twitterDescription: { type: DataTypes.TEXT, field: 'twitter_description' },
    twitterImage: { type: DataTypes.STRING(500), field: 'twitter_image' },
    schemaType: { type: DataTypes.STRING(40), defaultValue: 'NewsArticle', field: 'schema_type' },
  },
  { sequelize, modelName: 'SeoPublication', tableName: 'seo_publications', underscored: true }
);

export default SeoPublication;
