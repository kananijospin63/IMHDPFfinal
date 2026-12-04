// Helpers partagés par les suites de vérification de l'API MHDP.
// Aucune dépendance externe : `fetch` natif de Node 18+.
//
// L'API doit être démarrée sur MHDP_TEST_API (http://127.0.0.1:5000/api par défaut)
// et un administrateur de test doit exister (voir tests/README.md).

export const API = (process.env.MHDP_TEST_API || 'http://127.0.0.1:5000/api').replace(/\/+$/, '');
export const ORIGIN = API.replace(/\/api$/, '');

export const CREDENTIALS = {
  email: process.env.MHDP_TEST_EMAIL,
  password: process.env.MHDP_TEST_PASSWORD,
};

/* ------------------------------------------------------------------ */
/* Compteurs et assertions                                             */
/* ------------------------------------------------------------------ */

export function createReporter(title) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  if (title) console.log(`\n=== ${title} ===`);

  return {
    section(name) {
      console.log(`\n-- ${name} --`);
    },
    check(name, condition, detail) {
      if (condition) {
        passed += 1;
        console.log(`  ok   ${name}`);
        return true;
      }
      failed += 1;
      const suffix = detail === undefined ? '' : ` — ${truncate(detail)}`;
      failures.push(`${name}${suffix}`);
      console.log(`  FAIL ${name}${suffix}`);
      return false;
    },
    get passed() {
      return passed;
    },
    get failed() {
      return failed;
    },
    summary() {
      console.log(`\n${'='.repeat(52)}`);
      console.log(`Résultat : ${passed} réussies, ${failed} échec(s).`);
      if (failed > 0) {
        console.log('\nÉchecs :');
        failures.forEach((item) => console.log(`  - ${item}`));
      }
      return failed === 0;
    },
  };
}

function truncate(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (!text) return String(value);
  return text.length > 220 ? `${text.slice(0, 220)}…` : text;
}

/* ------------------------------------------------------------------ */
/* Client HTTP                                                         */
/* ------------------------------------------------------------------ */

/**
 * Appelle l'API et renvoie `{ status, headers, body, text }`.
 * `body` vaut null si la réponse n'est pas du JSON.
 */
export async function request(method, path, { token, body, headers = {}, raw = false } = {}) {
  const finalHeaders = { Accept: 'application/json', ...headers };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;
  // Avec `raw: true`, le corps est déjà sérialisé (ou volontairement invalide) :
  // c'est alors à l'appelant de fournir le Content-Type.
  if (body !== undefined && !raw) finalHeaders['Content-Type'] = 'application/json';

  // `fetch` (undici) interdit un corps sur GET/HEAD : on l'ignore silencieusement.
  const methodAllowsBody = !['GET', 'HEAD'].includes(method.toUpperCase());

  const response = await fetch(`${API}${path}`, {
    method,
    headers: finalHeaders,
    body: body === undefined || !methodAllowsBody ? undefined : raw ? body : JSON.stringify(body),
  });

  const text = await response.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  return { status: response.status, headers: response.headers, body: parsed, text };
}

/** Connexion administrateur ; lève une erreur explicite si les identifiants manquent. */
export async function loginOrExit() {
  if (!CREDENTIALS.email || !CREDENTIALS.password) {
    console.error(
      'MHDP_TEST_EMAIL et MHDP_TEST_PASSWORD sont requis (administrateur de test).'
    );
    process.exit(2);
  }

  const response = await request('POST', '/auth/login', {
    body: { email: CREDENTIALS.email, password: CREDENTIALS.password },
  });

  const token = response.body?.data?.token;
  if (response.status !== 200 || !token) {
    console.error(
      `Connexion impossible (HTTP ${response.status}). ` +
        "Vérifiez l'administrateur de test et que l'API tourne sur " + API
    );
    process.exit(2);
  }

  return { token, admin: response.body.data.admin, response };
}

/** Vérifie que l'API répond avant de lancer une suite. */
export async function assertApiUp() {
  try {
    const health = await request('GET', '/health');
    if (health.status !== 200) throw new Error(`HTTP ${health.status}`);
  } catch (error) {
    console.error(`API injoignable sur ${API} : ${error.message}`);
    process.exit(2);
  }
}

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

/** Vérifie qu'un corps de réponse ne contient aucune des chaînes interdites. */
export function leaksNothing(payload, forbidden = []) {
  const raw = JSON.stringify(payload ?? {});
  return forbidden.filter((needle) => needle && raw.includes(needle));
}

export function randomSuffix(length = 8) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let index = 0; index < length; index += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Date au format `AAAA-MM-JJ`, exprimée en heure locale (comme la base et la page
 * de vérification). À utiliser pour toute date relative à « aujourd'hui » :
 * `todayIso()` est en UTC et peut différer d'un jour en début de matinée.
 */
export function localIso(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
