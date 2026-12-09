// Bande d'engagements : trois reperes qui defilent en continu de droite a
// gauche, lentement.
//
// Le defilement est purement CSS : la piste contient DEUX copies identiques
// de la liste, et l'animation translate la piste de -50 %, soit exactement la
// largeur d'une liste. La seconde copie prend donc la place de la premiere
// sans coupure visible, et la boucle est parfaite.
//
// Chaque liste fait au moins 100vw : la piste est ainsi toujours plus large
// que l'ecran, ce qui evite un trou a droite sur les grands ecrans.
import { useI18n } from '../../i18n/LanguageContext.jsx';

// Contenu inchange : il etait auparavant dans le panneau du heros.
const COMMITMENTS = [
  { icon: 'bi-gem', titleKey: 'home.commitment1Title', textKey: 'home.commitment1Text' },
  { icon: 'bi-shield-check', titleKey: 'home.commitment2Title', textKey: 'home.commitment2Text' },
  { icon: 'bi-eye', titleKey: 'home.commitment3Title', textKey: 'home.commitment3Text' },
];

/**
 * Une copie de la liste.
 * `clone` marque la copie technique : elle est masquee aux lecteurs d'ecran
 * pour ne pas annoncer deux fois les memes engagements.
 */
function BandList({ t, clone = false }) {
  return (
    <ul className="engagement-band-list" aria-hidden={clone ? 'true' : undefined}>
      {COMMITMENTS.map((item) => (
        <li className="engagement-band-item" key={item.titleKey}>
          <i className={`bi ${item.icon}`} aria-hidden="true" />
          <span>
            <strong>{t(item.titleKey)}</strong>
            <span>{t(item.textKey)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function EngagementBand() {
  const { t } = useI18n();

  return (
    <section className="engagement-band" aria-label={t('home.commitmentsLabel')}>
      <div className="engagement-band-track">
        <BandList t={t} />
        <BandList t={t} clone />
      </div>
    </section>
  );
}
