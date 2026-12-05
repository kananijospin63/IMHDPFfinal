// Comptes administrateurs.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { ADMIN_ROLE_VALUES, ADMIN_ROLES } from '../constants/roles.js';

class AdminUser extends Model {
  /** Le hash du mot de passe ne doit jamais quitter le serveur. */
  toJSON() {
    const values = { ...this.get() };
    delete values.motDePasse;
    return values;
  }
}

AdminUser.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nom: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: { msg: 'Le nom est obligatoire.' } },
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      set(value) {
        this.setDataValue('email', String(value).trim().toLowerCase());
      },
      validate: {
        isEmail: { msg: "L'adresse email est invalide." },
        notEmpty: { msg: "L'adresse email est obligatoire." },
      },
    },
    motDePasse: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'mot_de_passe',
    },
    role: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: ADMIN_ROLES.ADMIN,
      validate: { isIn: { args: [ADMIN_ROLE_VALUES], msg: 'Rôle inconnu.' } },
    },
    actif: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    photo: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    derniereConnexion: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'derniere_connexion',
    },
  },
  {
    sequelize,
    modelName: 'AdminUser',
    tableName: 'admin_users',
    underscored: true,
  }
);

export default AdminUser;
