// Service d'administration des agents.
import { Op } from 'sequelize';
import { Agent, CarteService } from '../../models/index.js';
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
      { fonction: { [Op.iLike]: `%${recherche}%` } },
    ];
  }

  return where;
}

export async function listAgents({ page, limit, offset, recherche, statut } = {}) {
  const { rows, count } = await Agent.findAndCountAll({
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
        model: CarteService,
        as: 'cartes',
        attributes: ['id', 'numeroCarte', 'statut', 'dateExpiration'],
        required: false,
      },
    ],
  });

  return { rows, count };
}

export async function getAgentById(id) {
  const agent = await Agent.findByPk(id, {
    include: [
      {
        model: CarteService,
        as: 'cartes',
        attributes: ['id', 'numeroCarte', 'statut', 'dateEmission', 'dateExpiration'],
        required: false,
      },
    ],
  });

  if (!agent) throw ApiError.notFound('Agent introuvable.');
  return agent;
}

export async function createAgent(payload) {
  return Agent.create(payload);
}

export async function updateAgent(id, payload) {
  const agent = await Agent.findByPk(id);
  if (!agent) throw ApiError.notFound('Agent introuvable.');

  const previousPhoto = agent.photo;
  await agent.update(payload);

  if (payload.photo !== undefined && previousPhoto && previousPhoto !== payload.photo) {
    removeUploadedFile(previousPhoto);
  }

  return agent;
}

export async function deleteAgent(id) {
  const agent = await Agent.findByPk(id);
  if (!agent) throw ApiError.notFound('Agent introuvable.');

  const photo = agent.photo;
  // Les cartes de service sont supprimées en cascade (contrainte de la base).
  await agent.destroy();
  if (photo) removeUploadedFile(photo);

  return { id: Number(id) };
}
