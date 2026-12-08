// Carte MHDP imprimable : gabarit vertical unique (recto / verso).
// Composant pur : aucun appel réseau, aucune impression déclenchée ici.
// Les cartes de service et les cartes de membres partagent exactement le même
// design ; seules les données affichées changent (voir MemberCardDesign).
import MemberCardDesign from './MemberCardDesign.jsx';

export default function CardPrintable({ card, type, qrSrc, verifyUrl, face = 'both' }) {
  if (!card) return null;

  const normalized = {
    ...card,
    type: card.type || type || 'service',
    statutEffectif: card.statutEffectif || card.statut || 'active',
  };

  return (
    <MemberCardDesign
      card={normalized}
      type={normalized.type}
      qrSrc={qrSrc}
      face={face}
      verifyUrl={verifyUrl}
    />
  );
}
