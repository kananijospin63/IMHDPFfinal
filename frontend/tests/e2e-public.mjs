// E2E — page publique de vérification.
// Usage : npm run test:e2e:public   (serveur Vite et API démarrés)
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import fs from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9335;
const BASE = 'http://127.0.0.1:5174';

// Profil Chrome jetable. Il est placé dans `.chrome-profiles/`, ignoré par git :
// supprimer un profil Chrome sous Windows est peu fiable (les processus enfants
// gardent des verrous après le `kill`), on ne tente donc pas le nettoyage ici.
const PROFILE_ROOT = 'D:/MHDP/frontend/tests/.chrome-profiles';
const profile = `${PROFILE_ROOT}/public-${Date.now()}`;
fs.mkdirSync(profile, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--window-size=1200,1400', 'about:blank',
], { stdio: 'ignore' });

let passed = 0; let failed = 0; const failures = [];
const check = (name, cond, detail = '') => {
  if (cond) { passed += 1; console.log(`  ok   ${name}`); }
  else { failed += 1; failures.push(`${name}${detail ? ` — ${detail}` : ''}`); console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`); }
};

let ws; let msgId = 0; const pending = new Map();
const send = (method, params = {}) => {
  const id = ++msgId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
};

try {
  await sleep(2500);
  const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(m.error.message)) : resolve(m.result);
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');

  const consoleErrors = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(m.params.exceptionDetails?.exception?.description || 'exception');
    }
  });

  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) return `EXCEPTION: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`;
    return r.result.value;
  };
  const waitFor = async (cond, timeout = 20000) => {
    const t = Date.now();
    while (Date.now() - t < timeout) { if (await cond()) return true; await sleep(300); }
    return false;
  };

  console.log('\n=== 1. Page de saisie (sans jeton) ===');
  await send('Page.navigate', { url: `${BASE}/verification` });
  await waitFor(async () => (await evaluate('document.readyState')) === 'complete');
  await sleep(1200);
  check('formulaire de saisie présent', await evaluate("!!document.querySelector('#token')"));
  check('titre « Vérifier une carte MHDP »', (await evaluate('document.body.innerText')).includes('Vérifier une carte MHDP'));

  console.log('\n=== 2. Saisie d’un jeton invalide ===');
  await evaluate(`(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    const el = document.querySelector('#token');
    setter.call(el, 'pas-un-jeton'); el.dispatchEvent(new Event('input', {bubbles:true}));
    el.closest('form').requestSubmit();
    return true;
  })()`);
  await sleep(900);
  check('message d’erreur de saisie affiché', (await evaluate('document.body.innerText')).includes('64 caractères'));

  console.log('\n=== 3. Vérification d’une carte révoquée ===');
  const revokedToken = 'b'.repeat(64);
  await send('Page.navigate', { url: `${BASE}/verification/${revokedToken}` });
  await waitFor(async () => (await evaluate('document.readyState')) === 'complete');
  await sleep(2000);
  const body = await evaluate('document.body.innerText');
  check('bandeau « Carte révoquée »', body.includes('Carte révoquée'), body.slice(0, 160));
  check('numéro de carte affiché', body.includes('CS-2026-0002'), 'numéro absent');
  check('nom du titulaire affiché', body.includes('Traoré'), 'titulaire absent');
  check('motif de révocation affiché', body.includes('Fin de mission'), 'motif absent');
  check('horodatage de vérification affiché', body.includes('Vérification effectuée le'), 'horodatage absent');
  check('émetteur affiché', body.includes('Mission for Human Dignity and Protection'), 'émetteur absent');
  check('QR Code de contrôle présent', await evaluate("!!document.querySelector('.verification-qr')"));
  check('bouton d’impression du justificatif', await evaluate(`[...document.querySelectorAll('button')].some(b => b.innerText.includes('justificatif'))`));

  console.log('\n=== 4. Vérification d’une carte active ===');
  await send('Page.navigate', { url: `${BASE}/verification/${'a'.repeat(64)}` });
  await waitFor(async () => (await evaluate('document.readyState')) === 'complete');
  await sleep(2000);
  const body2 = await evaluate('document.body.innerText');
  check('bandeau « Carte valide »', body2.includes('Carte valide'), body2.slice(0, 160));
  check('numéro CS-2026-0001', body2.includes('CS-2026-0001'), 'numéro absent');
  check('titulaire Aminata Diallo', body2.includes('Aminata Diallo'), 'titulaire absent');
  check('matricule affiché', body2.includes('AG-001'), 'matricule absent');
  check('libellé du type de carte', body2.includes('Carte de service'), 'type absent');

  console.log('\n=== 5. Capture ===');
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('D:/MHDP/frontend/tests/output/e2e-public-verification.png', Buffer.from(shot.data, 'base64'));
  console.log('  capture : tests/output/e2e-public-verification.png');

  console.log('\n=== 6. Aucune exception JavaScript ===');
  check('aucune exception', consoleErrors.length === 0, consoleErrors.slice(0, 2).join(' | '));
} catch (error) {
  failed += 1; failures.push(`exception : ${error.message}`);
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
