// Annuaire public : agents et membres actifs.
import { Agent, Membre } from '../models/index.js';
import { PERSON_STATUS } from '../constants/roles.js';

const AGENT_ATTRIBUTES = ['id', 'matricule', 'nom', 'prenom', 'fonction', 'service', 'photo', 'bio'];
const MEMBRE_ATTRIBUTES = ['id', 'matricule', 'nom', 'prenom', 'qualite', 'photo'];

export async function listActiveAgents({ limit, offset } = {}) {
  const { rows, count } = await Agent.findAndCountAll({
    where: { statut: PERSON_STATUS.ACTIF },
    attributes: AGENT_ATTRIBUTES,
    order: [
      ['nom', 'ASC'],
      ['prenom', 'ASC'],
    ],
    limit,
    offset,
  });

  return { rows, count };
}

export async function listActiveMembres({ limit, offset } = {}) {
  const { rows, count } = await Membre.findAndCountAll({
    where: { statut: PERSON_STATUS.ACTIF },
    attributes: MEMBRE_ATTRIBUTES,
    order: [
      ['nom', 'ASC'],
      ['prenom', 'ASC'],
    ],
    limit,
    offset,
  });

  return { rows, count };
}
