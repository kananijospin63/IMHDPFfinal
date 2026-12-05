// Verification des erreurs console et des requetes reseau en echec.
// Usage : node tests/console-check.mjs [base]
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import fs from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9344;
const BASE = process.argv[2] || 'http://localhost:4180';

const PROFILE_ROOT = 'D:/MHDP/frontend/tests/.chrome-profiles';
const profile = `${PROFILE_ROOT}/console-${Date.now()}`;
fs.mkdirSync(profile, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

let ws; let msgId = 0; const pending = new Map();
const send = (method, params = {}) => {
  const id = ++msgId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
};
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'erreur JS');
  return r.result.value;
};

try {
  await sleep(2500);
  const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  const erreurs = [];
  const requetesEchouees = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(m.error.message)) : resolve(m.result);
      return;
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      erreurs.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
    }
    if (m.method === 'Runtime.exceptionThrown') {
      erreurs.push((m.params.exceptionDetails?.exception?.description || 'exception').slice(0, 200));
    }
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) {
      requetesEchouees.push(`${m.params.response.status} ${m.params.response.url.slice(0, 110)}`);
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });

  const PAGES = ['/', '/contact', '/actualites', '/a-propos', '/services', '/verification'];
  let total = 0;

  for (const chemin of PAGES) {
    erreurs.length = 0;
    requetesEchouees.length = 0;
    await send('Page.navigate', { url: `${BASE}${chemin}` });
    for (let i = 0; i < 50; i += 1) {
      const ok = await evaluate(
        `Boolean(document.querySelector('#root') && document.querySelector('#root').childElementCount > 0)`
      );
      if (ok) break;
      await sleep(150);
    }
    await sleep(1200);

    // Les erreurs reseau 4xx attendues (ex. ressource absente) sont listees
    // pour information ; on ne retient comme echec que les erreurs JS.
    const bloquantes = erreurs.filter((e) => !/favicon/i.test(e));
    total += bloquantes.length;
    if (bloquantes.length === 0) {
      console.log(`  ok   ${chemin} — aucune erreur console`);
    } else {
      console.log(`  FAIL ${chemin} — ${bloquantes.length} erreur(s)`);
      bloquantes.slice(0, 4).forEach((e) => console.log(`         ${e}`));
    }
    if (requetesEchouees.length) {
      requetesEchouees.slice(0, 3).forEach((r) => console.log(`         [reseau] ${r}`));
    }
  }

  console.log('\n====================================================');
  console.log(total === 0 ? 'Aucune erreur console detectee.' : `${total} erreur(s) console au total.`);
  console.log('====================================================');
  if (total > 0) process.exitCode = 1;
} catch (error) {
  console.error('Erreur du script :', error);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* ignore */ }
  chrome.kill();
}
