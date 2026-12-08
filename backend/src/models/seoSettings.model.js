// Réglages SEO globaux (ligne unique id = 1).
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class SeoSettings extends Model {}

SeoSettings.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, defaultValue: 1 },
    siteName: { type: DataTypes.STRING(150), allowNull: false, field: 'site_name' },
    siteDescription: { type: DataTypes.TEXT, field: 'site_description' },
    siteUrl: { type: DataTypes.STRING(255), field: 'site_url' },
    defaultTitle: { type: DataTypes.STRING(180), field: 'default_title' },
    defaultDescription: { type: DataTypes.TEXT, field: 'default_description' },
    defaultKeywords: { type: DataTypes.TEXT, field: 'default_keywords' },
    defaultOgImage: { type: DataTypes.STRING(500), field: 'default_og_image' },
    defaultTwitterImage: { type: DataTypes.STRING(500), field: 'default_twitter_image' },
    logoUrl: { type: DataTypes.STRING(500), field: 'logo_url' },
    organizationName: { type: DataTypes.STRING(200), field: 'organization_name' },
    organizationEmail: { type: DataTypes.STRING(190), field: 'organization_email' },
    organizationPhone: { type: DataTypes.STRING(60), field: 'organization_phone' },
    organizationAddress: { type: DataTypes.TEXT, field: 'organization_address' },
    twitterHandle: { type: DataTypes.STRING(100), field: 'twitter_handle' },
    facebookPage: { type: DataTypes.STRING(255), field: 'facebook_page' },
    indexingEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'indexing_enabled' },
    robotsTxt: { type: DataTypes.TEXT, field: 'robots_txt' },
    structuredData: { type: DataTypes.JSONB, field: 'structured_data' },
    googleVerifyToken: { type: DataTypes.STRING(255), field: 'google_verify_token' },
    gscClientId: { type: DataTypes.STRING(255), field: 'gsc_client_id' },
    gscClientSecret: { type: DataTypes.STRING(500), field: 'gsc_client_secret' },
    gscRefreshToken: { type: DataTypes.TEXT, field: 'gsc_refresh_token' },
    gscProperty: { type: DataTypes.STRING(255), field: 'gsc_property' },
  },
  { sequelize, modelName: 'SeoSettings', tableName: 'seo_settings', underscored: true }
);

export default SeoSettings;
