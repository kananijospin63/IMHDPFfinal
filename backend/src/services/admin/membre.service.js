// Service d'administration des membres.
import { Op } from 'sequelize';
import { CarteMembre, Membre } from '../../models/index.js';
import { ApiError } from '../../utils/http.js';
import { removeUploadedFile } from '../../middlewares/upload.middleware.js';

function buildFilters({ recherche, statut }) {
  const where = {};

  if (statut) where.statut = statut;

  if (recherche) {
    where[Op.or] = [
      { nom: { [Op.iLike]: `%${recherche}%` } },
      { prenom: { [Op.iLike]: `%${recherche}%` } },
      { matricule: { [Op.iLike]: `%${recherche}%` } },
      { qualite: { [Op.iLike]: `%${recherche}%` } },
    ];
  }

  return where;
}

export async function listMembres({ page, limit, offset, recherche, statut } = {}) {
  const { rows, count } = await Membre.findAndCountAll({
    where: buildFilters({ recherche, statut }),
    order: [
      ['nom', 'ASC'],
      ['prenom', 'ASC'],
    ],
    limit,
    offset,
    distinct: true,
    include: [
      {
        model: CarteMembre,
        as: 'cartes',
        attributes: ['id', 'numeroCarte', 'statut', 'dateExpiration'],
        required: false,
      },
    ],
  });

  return { rows, count };
}

export async function getMembreById(id) {
  const membre = await Membre.findByPk(id, {
    include: [
      {
        model: CarteMembre,
        as: 'cartes',
        attributes: ['id', 'numeroCarte', 'statut', 'dateEmission', 'dateExpiration'],
        required: false,
      },
    ],
  });

  if (!membre) throw ApiError.notFound('Membre introuvable.');
  return membre;
}

export async function createMembre(payload) {
  return Membre.create(payload);
}

export async function updateMembre(id, payload) {
  const membre = await Membre.findByPk(id);
  if (!membre) throw ApiError.notFound('Membre introuvable.');

  const previousPhoto = membre.photo;
  await membre.update(payload);

  if (payload.photo !== undefined && previousPhoto && previousPhoto !== payload.photo) {
    removeUploadedFile(previousPhoto);
  }

  return membre;
}

export async function deleteMembre(id) {
  const membre = await Membre.findByPk(id);
  if (!membre) throw ApiError.notFound('Membre introuvable.');

  const photo = membre.photo;
  await membre.destroy();
  if (photo) removeUploadedFile(photo);

  return { id: Number(id) };
}
