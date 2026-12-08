// Contenus éditoriaux du site public.
// Attention : ces textes sont des contenus de travail, à valider par MHDP avant
// mise en production. Ils sont statiques car aucune table « projets » ou « domaines »
// n'existe dans le schéma ; les projets publiés passent par les publications (catégorie « projet »).

// `image` : photo de fond du bandeau de page (fichiers de `public/`, les memes
// visuels que le heros de la page d'accueil).
export const PAGE_INTROS = {
  about: {
    eyebrow: 'Qui sommes-nous',
    title: 'Présentation de MHDP',
    lead: 'Mission for Human Dignity and Protection œuvre pour la protection des personnes vulnérables et la promotion de la dignité humaine.',
    image: '/hero-1.webp',
  },
  domaines: {
    eyebrow: 'Domaines d’intervention',
    title: 'Nos axes d’action',
    lead: 'Nos interventions s’organisent autour de la protection, de la promotion de la dignité et du renforcement des capacités locales.',
    image: '/hero-2.webp',
  },
  projets: {
    eyebrow: 'Projets et réalisations',
    title: 'Ce que nous construisons',
    lead: 'Découvrez les projets et réalisations publiés par les équipes de MHDP.',
    image: '/hero-2.webp',
  },
  actualites: {
    eyebrow: 'Actualités',
    title: 'Publications et communiqués',
    lead: 'Suivez la vie de l’organisation : communiqués, rapports et actualités de terrain.',
    image: '/hero-1.webp',
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Écrivez-nous',
    lead: 'Une question, une demande de partenariat ou un signalement ? Notre équipe vous répond.',
    image: '/hero-2.webp',
  },
  membres: {
    eyebrow: 'Nos membres',
    title: 'Les membres de MHDP',
    lead: 'Les membres soutiennent et portent les actions de l’organisation sur le terrain.',
    image: '/hero-1.webp',
  },
  verification: {
    eyebrow: 'Vérification',
    title: 'Vérifier une carte MHDP',
    lead: 'Contrôlez l’authenticité d’une carte de service ou d’une carte de membre à partir du QR Code.',
    image: '/hero-2.webp',
  },
};

export const ABOUT_PARAGRAPHS = [
  'Mission for Human Dignity and Protection (MHDP) est une organisation engagée pour la protection des personnes vulnérables et la défense des droits fondamentaux. Elle agit au plus près des communautés, en partenariat avec les acteurs locaux.',
  'L’organisation structure son action autour de trois exigences : protéger les personnes en situation de vulnérabilité, promouvoir la dignité humaine et renforcer les capacités des acteurs qui accompagnent les populations.',
];

export const VALUES = [
  { icon: 'bi-gem', title: 'Dignité', text: 'Chaque personne est considérée dans son intégrité et ses droits.' },
  { icon: 'bi-shield-check', title: 'Intégrité', text: 'Nos actions reposent sur l’honnêteté et la cohérence.' },
  { icon: 'bi-people', title: 'Solidarité', text: 'Nous agissons avec et pour les communautés.' },
  { icon: 'bi-eye', title: 'Transparence', text: 'Nos engagements et nos résultats sont rendus lisibles.' },
  { icon: 'bi-clipboard-check', title: 'Redevabilité', text: 'Nous répondons de nos actes envers les personnes servies.' },
];

export const DOMAIN_DETAILS = [
  {
    icon: 'bi-shield-check',
    title: 'Protection des personnes vulnérables',
    text: 'Identification, orientation et accompagnement des personnes en situation de vulnérabilité.',
    points: [
      'Écoute et évaluation des situations signalées',
      'Orientation vers les services et partenaires compétents',
      'Suivi des personnes accompagnées',
    ],
  },
  {
    icon: 'bi-people',
    title: 'Promotion de la dignité humaine',
    text: 'Sensibilisation et défense des droits fondamentaux au sein des communautés.',
    points: [
      'Actions de sensibilisation communautaire',
      'Plaidoyer auprès des acteurs locaux',
      'Diffusion d’informations accessibles à tous',
    ],
  },
  {
    icon: 'bi-mortarboard',
    title: 'Renforcement des capacités',
    text: 'Formation et appui aux acteurs engagés dans la protection des populations.',
    points: [
      'Formation des équipes et des bénévoles',
      'Appui méthodologique aux organisations partenaires',
      'Partage d’outils de suivi et d’évaluation',
    ],
  },
];

export const APPROACH_STEPS = [
  {
    icon: 'bi-search',
    title: 'Identifier',
    text: 'Recueillir les situations et comprendre les besoins réels des personnes concernées.',
  },
  {
    icon: 'bi-diagram-3',
    title: 'Orienter',
    text: 'Mobiliser les partenaires compétents et construire une réponse coordonnée.',
  },
  {
    icon: 'bi-graph-up-arrow',
    title: 'Accompagner',
    text: 'Suivre les personnes et mesurer l’effet des actions engagées.',
  },
];
