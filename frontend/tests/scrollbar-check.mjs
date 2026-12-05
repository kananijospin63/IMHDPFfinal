// Verification que la barre de defilement est invisible mais que le
// defilement reste fonctionnel sur tout le site.
//
// Usage : node tests/scrollbar-check.mjs [base]
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import fs from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9346;
const BASE = process.argv[2] || 'http://localhost:4180';

const PROFILE_ROOT = 'D:/MHDP/frontend/tests/.chrome-profiles';
const profile = `${PROFILE_ROOT}/scrollbar-${Date.now()}`;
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

let passed = 0; let failed = 0;
const check = (name, cond, detail = '') => {
  if (cond) { passed += 1; console.log(`  ok   ${name}`); }
  else { failed += 1; console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`); }
};

// Mesure la largeur occupee par la barre de defilement : si elle est
// masquee, `clientWidth` et `offsetWidth` du document coincident.
const MESURE = `(() => {
  const de = document.documentElement;
  return {
    scrollbarWidth: de.offsetWidth - de.clientWidth,
    scrollbarWidthHtml: window.innerWidth - de.clientWidth,
    styles: {
      scrollbarWidth: getComputedStyle(de).scrollbarWidth,
      webkitDisplay: (() => {
        const probe = document.createElement('div');
        probe.style.cssText = 'position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll';
        document.body.appendChild(probe);
        const valeur = getComputedStyle(probe, '::-webkit-scrollbar').display;
        probe.remove();
        return valeur;
      })(),
    },
  };
})()`;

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
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });

  const PAGES = ['/', '/contact', '/actualites', '/agents', '/services'];

  for (const chemin of PAGES) {
    await send('Page.navigate', { url: `${BASE}${chemin}` });
    for (let i = 0; i < 50; i += 1) {
      const ok = await evaluate(
        `Boolean(document.querySelector('#root') && document.querySelector('#root').childElementCount > 0)`
      );
      if (ok) break;
      await sleep(150);
    }
    await sleep(900);

    const m = await evaluate(MESURE);

    check(
      `${chemin} — aucune barre de defilement visible`,
      m.scrollbarWidth === 0 && m.scrollbarWidthHtml === 0,
      `reserve ${m.scrollbarWidth}px / ${m.scrollbarWidthHtml}px`
    );
    check(
      `${chemin} — scrollbar-width: none (Firefox)`,
      m.styles.scrollbarWidth === 'none',
      m.styles.scrollbarWidth
    );
    check(
      `${chemin} — ::-webkit-scrollbar display: none (Chrome/Edge/Safari)`,
      m.styles.webkitDisplay === 'none',
      m.styles.webkitDisplay
    );

    // Le defilement doit rester possible : on fait defiler et on verifie
    // que la position a bien change.
    const avant = await evaluate('window.scrollY');
    await evaluate('window.scrollTo(0, 600); true');
    await sleep(450);
    const apres = await evaluate('window.scrollY');
    check(
      `${chemin} — le defilement reste fonctionnel`,
      apres > avant,
      `scrollY ${avant} -> ${apres}`
    );

    // Au clavier aussi (touche Fin / Page Down).
    await evaluate('window.scrollTo(0, 0); true');
    await sleep(250);
    await send('Input.dispatchKeyEvent', {
      type: 'keyDown', key: 'PageDown', code: 'PageDown', windowsVirtualKeyCode: 34,
    });
    await send('Input.dispatchKeyEvent', {
      type: 'keyUp', key: 'PageDown', code: 'PageDown', windowsVirtualKeyCode: 34,
    });
    await sleep(450);
    const apresClavier = await evaluate('window.scrollY');
    check(
      `${chemin} — defilement au clavier operationnel`,
      apresClavier > 0,
      `scrollY = ${apresClavier}`
    );
  }

  console.log('\n====================================================');
  console.log(`Resultat : ${passed} reussies, ${failed} echec(s).`);
  console.log('====================================================');
  if (failed > 0) process.exitCode = 1;
} catch (error) {
  console.error('Erreur du script :', error);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* ignore */ }
  chrome.kill();
}
