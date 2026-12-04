// Badge de statut coloré (publications, messages, cartes, personnes).
const TONES = {
  publie: 'success',
  approuve: 'success',
  active: 'success',
  actif: 'success',
  lu: 'info',
  brouillon: 'warning',
  expiree: 'warning',
  en_attente: 'warning',
  inactif: 'muted',
  nouveau: 'blue',
  archive: 'muted',
  revoquee: 'danger',
  rejete: 'danger',
  inconnu: 'muted',
};

const LABELS = {
  publie: 'Publié',
  brouillon: 'Brouillon',
  nouveau: 'Nouveau',
  lu: 'Lu',
  archive: 'Archivé',
  en_attente: 'En attente',
  approuve: 'Approuvé',
  rejete: 'Rejeté',
  active: 'Active',
  expiree: 'Expirée',
  revoquee: 'Révoquée',
  actif: 'Actif',
  inactif: 'Inactif',
};

export default function StatusBadge({ status, label }) {
  if (!status) return null;
  const tone = TONES[status] || 'muted';

  return <span className={`admin-status tone-${tone}`}>{label || LABELS[status] || status}</span>;
}
