// Barre de partage d'une publication (réseaux sociaux, email, copie du lien).
import { useState } from 'react';
import { useI18n } from '../../i18n/LanguageContext.jsx';

export default function ShareBar({ title = 'Publication MHDP', summary = '' }) {
  const [copied, setCopied] = useState(false);
  const { t } = useI18n();

  const url = typeof window === 'undefined' ? '' : window.location.href;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(summary ? `${title} — ${summary}` : title);

  const networks = [
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      icon: 'bi-whatsapp',
      href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
    },
    {
      key: 'facebook',
      label: 'Facebook',
      icon: 'bi-facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      key: 'x',
      label: 'X',
      icon: 'bi-twitter-x',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      icon: 'bi-linkedin',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      key: 'email',
      label: 'Email',
      icon: 'bi-envelope',
      href: `mailto:?subject=${encodedTitle}&body=${encodedText}%0A%0A${encodedUrl}`,
    },
  ];

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text: summary || title, url });
    } catch {
      // Partage annulé par l'utilisateur : rien à signaler.
    }
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const field = document.createElement('textarea');
        field.value = url;
        field.setAttribute('readonly', '');
        field.style.position = 'absolute';
        field.style.left = '-9999px';
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        document.body.removeChild(field);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="share-bar">
      <span className="share-bar-label">
        <i className="bi bi-share me-2" aria-hidden="true" />
        {t('contact.share')}
      </span>

      <div className="share-bar-actions">
        {canNativeShare && (
          <button type="button" className="share-btn is-native" onClick={handleNativeShare}>
            <i className="bi bi-send" aria-hidden="true" />
            <span>{t('contact.share')}</span>
          </button>
        )}

        {networks.map((network) => (
          <a
            key={network.key}
            className={`share-btn is-${network.key}`}
            href={network.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t('contact.shareOn')} ${network.label}`}
            title={`${t('contact.shareOn')} ${network.label}`}
          >
            <i className={`bi ${network.icon}`} aria-hidden="true" />
            <span>{network.label}</span>
          </a>
        ))}

        <button type="button" className="share-btn is-copy" onClick={handleCopy}>
          <i className={`bi ${copied ? 'bi-check2' : 'bi-link-45deg'}`} aria-hidden="true" />
          <span>{copied ? t('contact.linkCopied') : t('contact.copyLink')}</span>
        </button>
      </div>
    </div>
  );
}
