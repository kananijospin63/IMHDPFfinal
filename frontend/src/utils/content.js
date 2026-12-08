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
    en: {
      eyebrow: 'Who we are',
      title: 'About MHDP',
      lead: 'Mission for Human Dignity and Protection works to protect vulnerable people and promote human dignity.',
    },
  },
  domaines: {
    eyebrow: 'Domaines d’intervention',
    title: 'Nos axes d’action',
    lead: 'Nos interventions s’organisent autour de la protection, de la promotion de la dignité et du renforcement des capacités locales.',
    image: '/hero-2.webp',
    en: {
      eyebrow: 'Areas of intervention',
      title: 'Our areas of action',
      lead: 'Our work is organised around protection, the promotion of dignity and the strengthening of local capacities.',
    },
  },
  projets: {
    eyebrow: 'Projets et réalisations',
    title: 'Ce que nous construisons',
    lead: 'Découvrez les projets et réalisations publiés par les équipes de MHDP.',
    image: '/hero-2.webp',
    en: {
      eyebrow: 'Projects and achievements',
      title: 'What we are building',
      lead: 'Discover the projects and achievements published by the MHDP teams.',
    },
  },
  actualites: {
    eyebrow: 'Actualités',
    title: 'Publications et communiqués',
    lead: 'Suivez la vie de l’organisation : communiqués, rapports et actualités de terrain.',
    image: '/hero-1.webp',
    en: {
      eyebrow: 'News',
      title: 'Publications and statements',
      lead: 'Follow the life of the organisation: statements, reports and field news.',
    },
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Écrivez-nous',
    lead: 'Une question, une demande de partenariat ou un signalement ? Notre équipe vous répond.',
    image: '/hero-2.webp',
    en: {
      eyebrow: 'Contact',
      title: 'Write to us',
      lead: 'A question, a partnership request or a report? Our team will answer you.',
    },
  },
  membres: {
    eyebrow: 'Nos membres',
    title: 'Les membres de MHDP',
    lead: 'Les membres soutiennent et portent les actions de l’organisation sur le terrain.',
    image: '/hero-1.webp',
    en: {
      eyebrow: 'Our members',
      title: 'The members of MHDP',
      lead: 'Members support and carry the organisation’s work in the field.',
    },
  },
  verification: {
    eyebrow: 'Vérification',
    title: 'Vérifier une carte MHDP',
    lead: 'Contrôlez l’authenticité d’une carte de service ou d’une carte de membre à partir du QR Code.',
    image: '/hero-2.webp',
    en: {
      eyebrow: 'Verification',
      title: 'Verify an MHDP card',
      lead: 'Check the authenticity of a service card or a membership card using the QR code.',
    },
  },
};

/** Bandeau de page traduit : `pageIntro('domaines', lang)`. */
export function pageIntro(key, lang) {
  const intro = PAGE_INTROS[key];
  if (!intro) return {};
  const pick = (field) => (lang === 'en' && intro.en && intro.en[field]) || intro[field];
  return {
    eyebrow: pick('eyebrow'),
    title: pick('title'),
    lead: pick('lead'),
    image: intro.image,
  };
}

export const ABOUT_PARAGRAPHS = [
  'Mission for Human Dignity and Protection (MHDP) est une organisation engagée pour la protection des personnes vulnérables et la défense des droits fondamentaux. Elle agit au plus près des communautés, en partenariat avec les acteurs locaux.',
  'L’organisation structure son action autour de trois exigences : protéger les personnes en situation de vulnérabilité, promouvoir la dignité humaine et renforcer les capacités des acteurs qui accompagnent les populations.',
];

export const ABOUT_PARAGRAPHS_EN = [
  'Mission for Human Dignity and Protection (MHDP) is an organisation committed to protecting vulnerable people and defending fundamental rights. It works closely with communities, in partnership with local actors.',
  'The organisation structures its work around three requirements: protecting people in vulnerable situations, promoting human dignity and strengthening the capacities of those who support communities.',
];

export const VALUES = [
  {
    icon: 'bi-gem',
    title: 'Dignité',
    text: 'Chaque personne est considérée dans son intégrité et ses droits.',
    en: {
      title: 'Dignity',
      text: 'Every person is considered in their integrity and their rights.',
    },
  },
  {
    icon: 'bi-shield-check',
    title: 'Intégrité',
    text: 'Nos actions reposent sur l’honnêteté et la cohérence.',
    en: {
      title: 'Integrity',
      text: 'Our actions are based on honesty and consistency.',
    },
  },
  {
    icon: 'bi-people',
    title: 'Solidarité',
    text: 'Nous agissons avec et pour les communautés.',
    en: {
      title: 'Solidarity',
      text: 'We act with and for communities.',
    },
  },
  {
    icon: 'bi-eye',
    title: 'Transparence',
    text: 'Nos engagements et nos résultats sont rendus lisibles.',
    en: {
      title: 'Transparency',
      text: 'Our commitments and results are made visible.',
    },
  },
  {
    icon: 'bi-clipboard-check',
    title: 'Redevabilité',
    text: 'Nous répondons de nos actes envers les personnes servies.',
    en: {
      title: 'Accountability',
      text: 'We answer for our actions towards the people we serve.',
    },
  },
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
    en: {
      title: 'Protection of vulnerable people',
      text: 'Identification, referral and support for people in vulnerable situations.',
      points: [
        'Listening and assessment of reported situations',
        'Referral to competent services and partners',
        'Follow-up of the people supported',
      ],
    },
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
    en: {
      title: 'Promotion of human dignity',
      text: 'Awareness-raising and advocacy for fundamental rights within communities.',
      points: [
        'Community awareness-raising activities',
        'Advocacy with local actors',
        'Sharing information accessible to all',
      ],
    },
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
    en: {
      title: 'Capacity building',
      text: 'Training and support for actors involved in protecting populations.',
      points: [
        'Training of teams and volunteers',
        'Methodological support to partner organisations',
        'Sharing monitoring and evaluation tools',
      ],
    },
  },
];

export const APPROACH_STEPS = [
  {
    icon: 'bi-search',
    title: 'Identifier',
    text: 'Recueillir les situations et comprendre les besoins réels des personnes concernées.',
    en: {
      title: 'Identify',
      text: 'Collect the situations and understand the real needs of the people concerned.',
    },
  },
  {
    icon: 'bi-diagram-3',
    title: 'Orienter',
    text: 'Mobiliser les partenaires compétents et construire une réponse coordonnée.',
    en: {
      title: 'Refer',
      text: 'Mobilise the competent partners and build a coordinated response.',
    },
  },
  {
    icon: 'bi-graph-up-arrow',
    title: 'Accompagner',
    text: 'Suivre les personnes et mesurer l’effet des actions engagées.',
    en: {
      title: 'Support',
      text: 'Follow up with people and measure the effect of the actions taken.',
    },
  },
];
