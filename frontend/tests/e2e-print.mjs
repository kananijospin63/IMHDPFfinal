// Contrôle E2E de la phase 6 via Chrome headless (CDP sur le port de debug).
// Vérifie : connexion admin → fiche carte → ouverture de l'aperçu d'impression.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import fs from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const BASE = 'http://127.0.0.1:5174';
const API = 'http://127.0.0.1:5000/api';

const email = process.env.MHDP_TEST_EMAIL;
const password = process.env.MHDP_TEST_PASSWORD;

if (!email || !password) {
  console.error('MHDP_TEST_EMAIL / MHDP_TEST_PASSWORD requis.');
  process.exit(1);
}

// Profil Chrome jetable. Il est placé dans `.chrome-profiles/`, ignoré par git :
// supprimer un profil Chrome sous Windows est peu fiable (les processus enfants
// gardent des verrous après le `kill`), on ne tente donc pas le nettoyage ici.
const PROFILE_ROOT = 'D:/MHDP/frontend/tests/.chrome-profiles';
const profile = `${PROFILE_ROOT}/print-${Date.now()}`;
fs.mkdirSync(profile, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--window-size=1440,1000',
  'about:blank',
], { stdio: 'ignore' });

let passed = 0;
let failed = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) { passed += 1; console.log(`  ok   ${name}`); }
  else { failed += 1; failures.push(`${name}${detail ? ` — ${detail}` : ''}`); console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`); }
}

async function cdpTargets() {
  const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
  return res.json();
}

let ws;
let msgId = 0;
const pending = new Map();

function send(method, params = {}, sessionId) {
  const id = ++msgId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
}

async function waitFor(cond, timeout = 20000, label = 'condition') {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { if (await cond()) return true; } catch { /* ignore */ }
    await sleep(300);
  }
  console.log(`  (délai dépassé : ${label})`);
  return false;
}

try {
  await sleep(2500);
  const targets = await cdpTargets();
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('Aucune page Chrome trouvée.');

  const { WebSocket } = await import('node:worker_threads').then(() => ({ WebSocket: globalThis.WebSocket }));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');

  const consoleErrors = [];
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails?.exception?.description || 'exception');
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  });

  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || ''));
    return r.result.value;
  };

  console.log('\n=== 1. Connexion administrateur ===');
  await send('Page.navigate', { url: `${BASE}/admin/connexion` });
  await waitFor(async () => (await evaluate('document.readyState')) === 'complete', 20000, 'chargement');
  await sleep(1200);

  check('page de connexion chargée', await evaluate("!!document.querySelector('input[type=email], input[type=password]')"));

  const loginOk = await evaluate(`(async () => {
    const set = (sel, val) => {
      const el = document.querySelector(sel);
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    };
    const inputs = [...document.querySelectorAll('input')];
    const emailInput = inputs.find(i => i.type === 'email') || inputs[0];
    const passInput = inputs.find(i => i.type === 'password');
    if (!emailInput || !passInput) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(emailInput, ${JSON.stringify(email)});
    emailInput.dispatchEvent(new Event('input', { bubbles: true }));
    setter.call(passInput, ${JSON.stringify(password)});
    passInput.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 300));
    const form = emailInput.closest('form');
    if (form) form.requestSubmit();
    else passInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    return true;
  })()`);
  check('formulaire de connexion soumis', loginOk === true);

  const loggedIn = await waitFor(async () => {
    const token = await evaluate("localStorage.getItem('mhdp_admin_token')");
    return Boolean(token);
  }, 20000, 'token de session');
  check('jeton de session enregistré', loggedIn);

  console.log('\n=== 2. Fiche carte de service ===');
  // Récupère un numéro de carte réel via l'API admin.
  const cards = await fetch(`${API}/admin/cartes-service?limit=5`, {
    headers: { Authorization: `Bearer ${await evaluate("localStorage.getItem('mhdp_admin_token')")}` },
  }).then((r) => r.json()).catch(() => null);
  const payload = cards?.data;
  const firstCard = Array.isArray(payload) ? payload[0] : payload?.rows?.[0];
  check('liste admin des cartes accessible', Boolean(firstCard), 'aucune carte renvoyée');

  if (firstCard) {
    await send('Page.navigate', { url: `${BASE}/admin/cartes-service/${firstCard.id}` });
    await waitFor(async () => (await evaluate('document.readyState')) === 'complete', 20000, 'chargement');
    await sleep(1500);

    check('titre de la fiche affiche le numéro', await evaluate(`document.body.innerText.includes(${JSON.stringify(firstCard.numeroCarte)})`));
    check('bouton Imprimer présent', await evaluate(`[...document.querySelectorAll('button')].some(b => b.innerText.trim().toLowerCase().includes('imprimer'))`));

    console.log('\n=== 3. Ouverture de l’aperçu d’impression ===');
    await evaluate(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim().toLowerCase().includes('imprimer'));
      if (btn) btn.click();
      return Boolean(btn);
    })()`);
    await sleep(1200);

    // Attendre le montage effectif de la feuille : un délai fixe suffit en
    // général, mais devient trop court quand plusieurs tests navigateur
    // s'enchaînent (Chrome encore occupé à démarrer). On attend la condition
    // réelle — classe sur <body> et deux faces — avant de mesurer.
    await waitFor(
      async () =>
        (await evaluate('document.body.className')).includes('is-printing-card') &&
        (await evaluate("document.querySelectorAll('.card-print-face').length")) === 2,
      15000,
      'aperçu d’impression monté'
    );

    const hasSheet = await evaluate("!!document.querySelector('.card-print-sheet')");
    check('feuille imprimable montée dans le DOM', hasSheet);

    const faces = await evaluate("document.querySelectorAll('.card-print-face').length");
    check('2 faces de carte (recto + verso)', faces === 2, `reçu ${faces}`);

    const qr = await evaluate("!!document.querySelector('.card-print-qr img')");
    check('QR Code présent dans l’aperçu', qr);

    const verifyUrl = await evaluate("document.querySelector('.card-print-back-url')?.textContent || ''");
    check('URL de vérification imprimée au verso', verifyUrl.includes('/verification/'), `reçu ${verifyUrl}`);

    const bodyClass = await evaluate("document.body.className");
    check('classe is-printing-card appliquée', bodyClass.includes('is-printing-card'), `reçu ${bodyClass}`);

    // Mesures réelles de la carte à l'écran.
    const dims = await evaluate(`(() => {
      const el = document.querySelector('.card-print-face');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { w: r.width, h: r.height };
    })()`);
    // 85,6 mm à 96 dpi ≈ 323,6 px ; 54 mm ≈ 204,1 px (plus la transformation Bootstrap).
    check('largeur de carte proche du format CR80 (≈324 px)', dims && Math.abs(dims.w - 323.6) < 3, `reçu ${dims?.w}`);
    check('hauteur de carte proche du format CR80 (≈204 px)', dims && Math.abs(dims.h - 204.1) < 3, `reçu ${dims?.h}`);

    console.log('\n=== 4. Captures ===');
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('D:/MHDP/frontend/tests/output/e2e-print-preview.png', Buffer.from(shot.data, 'base64'));
    console.log('  capture de l’aperçu : tests/output/e2e-print-preview.png');

    console.log('\n=== 5. Aucune erreur JavaScript ===');
    check('aucune exception JavaScript', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
  }
} catch (error) {
  failed += 1;
  failures.push(`exception : ${error.message}`);
  console.log(`  FAIL exception — ${error.message}`);
} finally {
  try { ws?.close(); } catch { /* ignore */ }
  // `chrome.kill()` ne tue que le processus racine : les processus enfants (GPU,
  // renderers) survivraient et garderaient le profil verrouillé. `/T` tue l'arbre.
  if (process.platform === 'win32') {
    try { spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* ignore */ }
  }
  chrome.kill();
  await sleep(600);
}

console.log(`\n${'='.repeat(52)}`);
console.log(`Résultat : ${passed} assertions réussies, ${failed} échec(s).`);
if (failed > 0) { console.log('\nÉchecs :'); failures.forEach((f) => console.log(`  - ${f}`)); process.exit(1); }
