// Gestion des comptes administrateurs : liste, création, modification,
// activation, réinitialisation du mot de passe et suppression.
import bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import env from '../../config/env.js';
import { AdminUser } from '../../models/index.js';
import { ADMIN_ROLES } from '../../constants/roles.js';
import { ApiError } from '../../utils/http.js';

// Le hash du mot de passe ne doit jamais sortir de la base.
const SAFE_ATTRIBUTES = [
  'id',
  'nom',
  'email',
  'role',
  'actif',
  'photo',
  'derniereConnexion',
  'createdAt',
  'updatedAt',
];

/** Échappe les jokers SQL pour qu'une recherche « 100% » ne matche pas tout. */
function escapeLike(value) {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

async function findUserOrFail(id) {
  const user = await AdminUser.findByPk(id);
  if (!user) {
    throw ApiError.notFound('Compte introuvable.');
  }
  return user;
}

/**
 * Empêche de supprimer le dernier super administrateur actif : sans lui, plus
 * personne ne peut gérer les comptes et l'administration devient inaccessible.
 */
async function assertNotLastSuperAdmin(user, action) {
  if (user.role !== ADMIN_ROLES.SUPER_ADMIN) return;

  const autres = await AdminUser.count({
    where: { role: ADMIN_ROLES.SUPER_ADMIN, actif: true, id: { [Op.ne]: user.id } },
  });

  if (autres === 0) {
    throw ApiError.unprocessable(
      `Impossible de ${action} : ce compte est le dernier super administrateur actif.`
    );
  }
}

async function assertEmailAvailable(email, currentId = null) {
  const existant = await AdminUser.findOne({ where: { email } });
  if (existant && existant.id !== currentId) {
    throw ApiError.conflict('Cette adresse email est déjà utilisée.', [
      { field: 'email', message: 'Cette adresse email est déjà utilisée.' },
    ]);
  }
}

export async function listUsers({ limit, offset, recherche, role, actif } = {}) {
  const where = {};

  if (recherche) {
    const like = `%${escapeLike(recherche)}%`;
    where[Op.or] = [{ nom: { [Op.iLike]: like } }, { email: { [Op.iLike]: like } }];
  }

  if (role) where.role = role;
  if (typeof actif === 'boolean') where.actif = actif;

  const { rows, count } = await AdminUser.findAndCountAll({
    where,
    attributes: SAFE_ATTRIBUTES,
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
  });

  return { rows: rows.map((row) => row.toJSON()), count };
}

export async function getUserById(id) {
  const user = await findUserOrFail(id);
  return user.toJSON();
}

export async function createUser({ nom, email, role, motDePasse }) {
  await assertEmailAvailable(email);

  const hash = await bcrypt.hash(motDePasse, env.security.bcryptSaltRounds);
  const user = await AdminUser.create({ nom, email, role, motDePasse: hash, actif: true });

  return user.toJSON();
}

export async function updateUser(id, { nom, email, role }) {
  const user = await findUserOrFail(id);

  if (email !== user.email) {
    await assertEmailAvailable(email, user.id);
  }

  if (role !== user.role) {
    await assertNotLastSuperAdmin(user, 'changer le rôle');
  }

  await user.update({ nom, email, role });
  return user.toJSON();
}

export async function setUserStatus(id, actif, requesterId) {
  const user = await findUserOrFail(id);

  if (user.id === requesterId && !actif) {
    throw ApiError.unprocessable('Vous ne pouvez pas désactiver votre propre compte.');
  }

  if (!actif) {
    await assertNotLastSuperAdmin(user, 'désactiver ce compte');
  }

  await user.update({ actif });
  return user.toJSON();
}

export async function resetPassword(id, motDePasse) {
  const user = await findUserOrFail(id);

  const hash = await bcrypt.hash(motDePasse, env.security.bcryptSaltRounds);
  await user.update({ motDePasse: hash });

  return { id: user.id };
}

export async function deleteUser(id, requesterId) {
  const user = await findUserOrFail(id);

  if (user.id === requesterId) {
    throw ApiError.unprocessable('Vous ne pouvez pas supprimer votre propre compte.');
  }

  await assertNotLastSuperAdmin(user, 'supprimer ce compte');
  await user.destroy();

  return { id };
}
