// Insertion de fiches agents de demonstration (idempotent, par matricule).
// Usage : npm run db:seed:agents
import { sequelize } from '../config/database.js';
import { Agent } from '../models/index.js';

const AGENTS = [
  {
    matricule: 'MHDP-AGT-2026-001',
    nom: 'Kanani Christophe',
    prenom: 'Jospin',
    fonction: 'Développeur junior web et mobile',
    service: 'JOVIM CODE',
    bio: [
      'Nationalité : Congolaise (RDC)',
      'Profession : Développeur junior web et mobile',
      'Technologies : JavaScript, React, Flutter, Dart et Firebase',
      'Marque / activité : JOVIM CODE',
      "Domaine : Informatique et développement d'applications",
      'Formation : Université Lumière de Bujumbura — Informatique de Gestion',
    ].join('\n'),
  },
  {
    matricule: 'MHDP-AGT-2026-002',
    nom: 'Bahavu Benediction',
    prenom: 'Divin',
    fonction: 'Développeur junior web et mobile',
    service: 'JOVIM CODE',
    bio: [
      'Nationalité : Congolaise (RDC)',
      'Profession : Développeur junior web et mobile',
      'Technologies : JavaScript, React, Flutter, Dart et Firebase',
      'Marque / activité : JOVIM CODE',
      "Domaine : Informatique et développement d'applications",
      'Formation : Université Lumière de Bujumbura — Informatique de Gestion',
    ].join('\n'),
  },
];

async function main() {
  for (const data of AGENTS) {
    const existant = await Agent.findOne({ where: { matricule: data.matricule } });

    if (existant) {
      await existant.update({ ...data, statut: 'actif' });
      console.log(`[agents] ${data.prenom} ${data.nom} mis à jour (${data.matricule}).`);
    } else {
      const cree = await Agent.create({ ...data, statut: 'actif' });
      console.log(`[agents] ${data.prenom} ${data.nom} créé (id ${cree.id}).`);
    }
  }
}

main()
  .then(async () => {
    await sequelize.close();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('[agents] échec :', error.message);
    await sequelize.close().catch(() => {});
    process.exit(1);
  });
