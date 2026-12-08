// Teste do tema: app, página inicial e guias antigos seguem o aparelho (inclusive a barra do sistema)
// e o app respeita a escolha manual.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/tema.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const REPO = path.resolve(__dirname, '..'), PORTA = 8128, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

(async () => {
  execFileSync(PY, [path.join(REPO, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  const srv = spawn(PY, [path.join(__dirname, 'servidor.py'), REPO, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ colorScheme: 'dark' })).newPage();
    // a cor de barra que vale é a da meta cujo media casa com o tema do aparelho
    const barra = () => page.evaluate(() => [...document.querySelectorAll('meta[name=theme-color]')]
      .filter(m => !m.media || matchMedia(m.media).matches).map(m => m.content.toUpperCase())[0]);
    const fundo = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const escuro = async () => { await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(200); };
    const claro = async () => { await page.emulateMedia({ colorScheme: 'light' }); await page.waitForTimeout(200); };

    await page.goto(BASE + '/app/');
    ok(await barra() === '#0E1014' && await fundo() === 'rgb(14, 16, 20)', 'app, aparelho escuro: tela e barra escuras', await barra());
    await claro();
    ok(await barra() === '#F3F4F7' && await fundo() === 'rgb(243, 244, 247)', 'app, aparelho muda p/ claro: tela e barra claras', await barra());
    await escuro();
    await page.click('#thm');  // segue o celular → claro
    ok(await barra() === '#F3F4F7' && await fundo() === 'rgb(243, 244, 247)', 'app, escolha "claro" com aparelho escuro: tela e barra claras', await barra());
    await page.click('#thm');  // → escuro
    await claro();
    ok(await barra() === '#0E1014' && await fundo() === 'rgb(14, 16, 20)', 'app, escolha "escuro" com aparelho claro: tela e barra escuras', await barra());
    await page.click('#thm');  // → segue o celular
    ok(await barra() === '#F3F4F7' && await fundo() === 'rgb(243, 244, 247)', 'app, volta a "segue o celular": acompanha o aparelho', await barra());

    await escuro();
    await page.goto(BASE + '/');
    await page.waitForURL(/\/app\/$/);
    ok(true, 'página inicial abre o app');
    await page.goto(BASE + '/?anterior');
    ok(await barra() === '#10161C', 'página dos guias anteriores, aparelho escuro: barra escura', await barra());

    await page.goto(BASE + '/arquivo/plantao/guia_bolso_plantao.html');
    await page.evaluate(() => localStorage.removeItem('gb-theme')); await page.reload();
    ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'guia antigo abre escuro com aparelho escuro');
    await claro();
    ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', 'guia antigo, sem escolha manual: muda junto com o aparelho');
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
  }
  await browser.close();
  srv.kill();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
})();
