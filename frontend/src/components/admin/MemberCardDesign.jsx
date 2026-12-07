// Carte de membre MHDP ASBL — recto et verso, prets a imprimer.
//
// Deux visuels distincts, aux memes dimensions et a la meme identite
// graphique :
//   - RECTO : logo, initiales, bandeau « CARTE DE MEMBRE », cadre photo et
//     six champs d'identification vides ;
//   - VERSO : slogan, conditions d'utilisation, QR Code, sceau, coordonnees
//     et cadre de signature.
//
// Les champs restent vides : ils sont personnalises a l'impression pour
// chaque membre. Aucune donnee n'est inventee.
//
// Palette : #0645A8 (bleu principal), #06358C (bleu fonce), #0879E8 (bleu
// secondaire), #16C9F2 (cyan), #FFFFFF (blanc).
import logoAlpha from '../../assets/images/logo-mhdp-alpha.png';
// Version du logo limitée au symbole (les mains protégeant une personne),
// pour la placer à côté du bloc d'initiales M H / D P.
import logoSymbole from '../../assets/images/logo-mhdp-symbole.png';

/** Logo officiel, sur fond blanc (le PNG transparent reste lisible partout). */
function MhdpLogo({ className = '', src = logoAlpha }) {
  return (
    <span className={`mhmc-logo ${className}`.trim()} aria-hidden="true">
      <img src={src} alt="" />
    </span>
  );
}

/**
 * Initiales MHDP en quatre cases : M et H en haut, D et P en bas.
 * Dessinees en CSS pour rester nettes a toute taille d'impression.
 */
function MhdpInitials() {
  return (
    <span className="mhmc-initials" aria-hidden="true">
      <span className="mhmc-initials-row">
        <span>M</span>
        <span>H</span>
      </span>
      <span className="mhmc-initials-row">
        <span>D</span>
        <span>P</span>
      </span>
    </span>
  );
}

/** Vagues decoratives bleues et cyan, en pied de bloc. */
function Waves() {
  return (
    <svg
      className="mhmc-waves"
      viewBox="0 0 600 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0,40 C60,8 120,8 180,32 C240,56 300,56 360,30 C420,4 480,4 540,26 C570,36 585,38 600,34 L600,60 L0,60 Z"
        fill="#0879E8"
      />
      <path
        d="M0,48 C70,22 130,22 190,42 C250,62 310,62 370,40 C430,18 490,18 550,36 C575,44 588,45 600,42 L600,60 L0,60 Z"
        fill="#16C9F2"
        opacity="0.85"
      />
    </svg>
  );
}

/** Illustration du globe terrestre, en bas a droite du recto. */
function GlobeIllustration() {
  return (
    <svg
      className="mhmc-globe"
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="60" cy="60" r="52" fill="#0879E8" opacity="0.22" />
      <circle cx="60" cy="60" r="46" fill="#0645A8" />
      {/* Continents stylises */}
      <path
        d="M32,32 C42,22 58,20 66,26 C72,31 66,38 58,40 C50,42 44,50 38,52 C30,54 24,44 26,38 Z"
        fill="#16C9F2"
        opacity="0.9"
      />
      <path
        d="M70,44 C80,40 92,44 94,54 C96,64 86,68 80,64 C74,60 74,58 68,56 C62,54 62,48 70,44 Z"
        fill="#16C9F2"
        opacity="0.9"
      />
      <path
        d="M52,62 C62,58 72,62 74,72 C76,82 68,92 58,92 C48,92 42,82 44,72 C45,67 48,64 52,62 Z"
        fill="#16C9F2"
        opacity="0.9"
      />
      {/* Meridiens */}
      <circle cx="60" cy="60" r="46" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.55" />
      <ellipse cx="60" cy="60" rx="20" ry="46" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.45" />
      <ellipse cx="60" cy="60" rx="34" ry="46" fill="none" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.3" />
      <line x1="14" y1="60" x2="106" y2="60" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.45" />
      <line x1="18" y1="38" x2="102" y2="38" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
      <line x1="18" y1="82" x2="102" y2="82" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}

/** Sceau circulaire officiel : symbole, initiales et inscription circulaire. */
function OfficialSeal() {
  return (
    <svg
      className="mhmc-seal"
      viewBox="0 0 140 140"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path
          id="mhmc-seal-arc"
          d="M70,70 m-53,0 a53,53 0 1,1 106,0 a53,53 0 1,1 -106,0"
          fill="none"
        />
      </defs>

      <circle cx="70" cy="70" r="66" fill="#0645A8" />
      <circle cx="70" cy="70" r="62" fill="none" stroke="#16C9F2" strokeWidth="2" />
      <circle cx="70" cy="70" r="48" fill="#FFFFFF" />
      <circle cx="70" cy="70" r="48" fill="none" stroke="#0645A8" strokeWidth="1.6" />

      {/* Inscription circulaire */}
      <text
        className="mhmc-seal-text"
        fill="#FFFFFF"
        fontSize="7.4"
        fontWeight="700"
        letterSpacing="0.5"
      >
        <textPath href="#mhmc-seal-arc" startOffset="50%" textAnchor="middle">
          MISSION FOR HUMAN DIGNITY AND PROTECTION
        </textPath>
      </text>

      {/* Symbole : deux mains protegeant une personne */}
      <g transform="translate(70,60) scale(0.78)">
        <path
          d="M-16,4 C-20,-6 -14,-18 -8,-22 C-4,-25 -2,-21 -5,-17 C-8,-13 -12,-8 -11,-2 C-10,3 -13,7 -16,4 Z"
          fill="#0645A8"
        />
        <path
          d="M16,4 C20,-6 14,-18 8,-22 C4,-25 2,-21 5,-17 C8,-13 12,-8 11,-2 C10,3 13,7 16,4 Z"
          fill="#0645A8"
        />
        <circle cx="0" cy="-9" r="4" fill="#0645A8" />
        <path
          d="M-7,-3 L0,-3 L0,7 L-7,7 Z M0,-3 L7,-3 L7,7 L0,7 Z"
          fill="#0645A8"
        />
        <path d="M-1,-1 L-8,3 M1,-1 L8,3" stroke="#0645A8" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-2.4,8 L-3.4,15 M2.4,8 L3.4,15" stroke="#0645A8" strokeWidth="2.6" strokeLinecap="round" />
      </g>

      {/* Initiales */}
      <text x="70" y="106" textAnchor="middle" fill="#0645A8" fontSize="9" fontWeight="800">
        MHDP ASBL
      </text>
    </svg>
  );
}

/** Champ d'identification : etiquette bleu fonce + espace blanc a remplir. */
function IdentityField({ label }) {
  return (
    <div className="mhmc-field">
      <span className="mhmc-field-label">{label}</span>
      <span className="mhmc-field-space" />
    </div>
  );
}

/* ---------------------------------------------------------------- RECTO --- */

function CardRecto() {
  return (
    <div className="mhmc-face mhmc-recto">
      <header className="mhmc-recto-head">
        <MhdpLogo className="mhmc-recto-logo" src={logoSymbole} />
        <MhdpInitials />
        <div className="mhmc-recto-brand">
          <p className="mhmc-recto-name">Mission for Human Dignity and Protection</p>
          <p className="mhmc-recto-slogan">Restoring dignity, Protecting lives.</p>
        </div>
      </header>

      <div className="mhmc-title-band">Carte de membre</div>

      <div className="mhmc-recto-body">
        <div className="mhmc-photo-frame">
          <span className="mhmc-photo-hint" aria-hidden="true" />
        </div>

        <div className="mhmc-fields">
          <IdentityField label="Nom :" />
          <IdentityField label="Postnom :" />
          <IdentityField label="Prénom :" />
          <IdentityField label="N° Membre :" />
          <IdentityField label="Catégorie :" />
          <IdentityField label="Date d'adhésion :" />
        </div>
      </div>

      <footer className="mhmc-recto-foot">
        <Waves />
        <div className="mhmc-recto-foot-text">
          <p className="mhmc-recto-org">
            Mission Humanitaire pour la Dignité et la Protection
          </p>
          <p className="mhmc-recto-org-short">(MHDP ASBL)</p>
        </div>
        <GlobeIllustration />
      </footer>
    </div>
  );
}

/* --------------------------------------------------------------- VERSO --- */

const CONDITIONS = [
  "Cette carte est personnelle et non transférable.",
  "Elle est valable pour la durée de l’adhésion à MHDP ASBL.",
  "En cas de perte, veuillez contacter le siège de l’organisation.",
  "Toute utilisation frauduleuse est passible de sanctions conformément aux statuts et règlements.",
];

const CONTACTS = [
  { icon: 'bi-geo-alt', label: 'Localisation', value: 'Bukavu, Sud-Kivu, RDC' },
  { icon: 'bi-telephone', label: 'Téléphone', value: '+243 976786973' },
  { icon: 'bi-telephone', label: 'Téléphone', value: '+243 080200173' },
  { icon: 'bi-envelope', label: 'E-mail', value: 'info@mhdp.org' },
  { icon: 'bi-globe', label: 'Site web', value: 'www.mhdp.org' },
];

function CardVerso() {
  return (
    <div className="mhmc-face mhmc-verso">
      <header className="mhmc-verso-head">
        <h2 className="mhmc-verso-slogan">
          Ensemble pour un monde
          <br />
          plus digne et plus sécurisé
        </h2>
        <Waves />
      </header>

      <section className="mhmc-conditions">
        <h3 className="mhmc-conditions-title">Conditions d’utilisation</h3>
        <ol className="mhmc-conditions-list">
          {CONDITIONS.map((condition, index) => (
            <li key={index} className="mhmc-condition">
              <span className="mhmc-condition-number">{index + 1}</span>
              <span className="mhmc-condition-text">{condition}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mhmc-verso-bottom">
        <div className="mhmc-verso-left">
          <div className="mhmc-qr">
            <span className="mhmc-qr-hint">QR Code</span>
          </div>
          <OfficialSeal />
        </div>

        <div className="mhmc-verso-divider" />

        <div className="mhmc-verso-right">
          <ul className="mhmc-contacts">
            {CONTACTS.map((contact, index) => (
              <li key={index} className="mhmc-contact">
                <span className="mhmc-contact-icon">
                  <i className={`bi ${contact.icon}`} aria-hidden="true" />
                </span>
                <span className="mhmc-contact-body">
                  <span className="mhmc-contact-label">{contact.label} :</span>
                  <span className="mhmc-contact-value">{contact.value}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mhmc-signature">
            <div className="mhmc-signature-band">Le Secrétaire Général</div>
            <div className="mhmc-signature-space" />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------- API --- */

export default function MemberCardDesign() {
  return (
    <div className="mhmc-sheet">
      <div className="mhmc-side">
        <div className="mhmc-side-label">Visuel 1 — Recto</div>
        <CardRecto />
      </div>
      <div className="mhmc-side">
        <div className="mhmc-side-label">Visuel 2 — Verso</div>
        <CardVerso />
      </div>
    </div>
  );
}
