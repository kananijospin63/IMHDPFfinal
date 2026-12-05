// Liens vers les réseaux sociaux, aux couleurs officielles de chaque plateforme.
import { SOCIAL_LINKS } from '../../utils/constants.js';

export default function SocialLinks({ variant = 'footer', className = '' }) {
  return (
    <ul className={`social-links social-links-${variant} ${className}`.trim()}>
      {SOCIAL_LINKS.map((social) => (
        <li key={social.key}>
          <a
            href={social.href}
            className="social-link"
            style={{ '--social-color': social.color }}
            target={social.href.startsWith('mailto:') ? undefined : '_blank'}
            rel={social.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
            aria-label={social.label}
            title={social.label}
          >
            <i className={`bi ${social.icon}`} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
