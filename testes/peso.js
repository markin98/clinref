// Teste da dose por peso no navegador: sem peso, com peso, teto, tabela, peso inválido, limpar,
// lembrar entre telas, expirar em 12 h e conduta sem {peso} sem o campo.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/peso.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const REPO = path.resolve(__dirname, '..');
const SITE = fs.mkdtempSync(path.join(os.tmpdir(), 'clinref-peso-'));
const PORTA = 8124, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let srv, falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

(async () => {
  // site com a conduta de exemplo
  fs.cpSync(REPO, SITE, { recursive: true, filter: s => !/[\\/](\.git|node_modules)$/.test(s) });
  fs.copyFileSync(path.join(__dirname, 'exemplos/peso-teste.md'), path.join(SITE, 'conteudo/condutas/peso-teste.md'));
  execFileSync(PY, [path.join(SITE, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  srv = spawn(PY, [path.join(__dirname, 'servidor.py'), SITE, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/app/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }

  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    const doses = () => page.locator('.wv').allTextContents();
    const status = () => page.locator('#ps').textContent();
    const chip = () => page.evaluate(() => { const c = document.getElementById('pchip'); return c && !c.hidden ? c.textContent : null; });
    const digitar = async v => { if (await page.locator('#pw').isHidden()) await page.click('.peso-btn'); await page.fill('#pi', v); await page.waitForTimeout(500); };

    await page.goto(BASE + '/app/#tema-peso-teste');
    let d = await doses();
    ok(d[0] === '1–1,5 mg/kg', 'sem peso: faixa por kg', d[0]);
    ok(d[1] === '0,05–1 mcg/kg/min', 'sem peso: /kg entra antes do /min', d[1]);
    ok(d[2] === '0,75 mg/kg, máx 50 mg', 'sem peso: mostra o teto', d[2]);
    ok(d[3] === '0,3 mg/kg', 'sem peso: dose dentro de tabela', d[3]);
    ok(await chip() === null && await page.locator('#ps').isHidden(), 'sem peso: campo compacto, sem chip e sem aviso');

    await digitar('70');
    d = await doses();
    ok(d[0] === '70–105 mg (1–1,5 mg/kg)', 'com 70 kg: faixa calculada', d[0]);
    ok(d[1] === '4–70 mcg/min (0,05–1 mcg/kg/min)', 'com 70 kg: casas zero arredonda', d[1]);
    ok(d[2] === '50 mg (0,75 mg/kg, máx 50 mg)', 'com 70 kg: 52,5 mg vira o teto de 50 mg', d[2]);
    ok(d[3] === '21 mg (0,3 mg/kg)', 'com 70 kg: dose dentro de tabela', d[3]);
    ok(await chip() === null && await page.locator('#ps').isHidden(), 'com peso: o próprio campo mostra o peso, sem chip nem aviso', await chip());

    await page.evaluate(() => { location.hash = 'tema-agitacao'; });
    ok(await page.locator('#pi').count() === 0, 'conduta sem {peso}: sem campo de peso');
    await page.evaluate(() => { location.hash = 'tema-peso-teste'; });
    ok(await page.inputValue('#pi') === '70' && (await doses())[0].startsWith('70–105'), 'peso lembrado ao voltar para a conduta');
    await page.reload();
    ok(await page.inputValue('#pi') === '70', 'peso lembrado depois de reabrir o app');

    await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('cr-peso')); p.t -= 13 * 3600e3; localStorage.setItem('cr-peso', JSON.stringify(p)); });
    await page.reload();
    ok(await page.inputValue('#pi') === '' && (await doses())[0] === '1–1,5 mg/kg', 'peso de mais de 12 h atrás não vale mais');

    await digitar('500');
    ok(await page.locator('#ps').isVisible() && /2–250 kg/.test(await status()) && (await doses())[0] === '1–1,5 mg/kg', 'peso 500: avisa a faixa e não calcula', await status());
    await digitar('12');
    ok((await page.locator('.wv').first().textContent()).startsWith('12–18 mg'), 'peso de criança (12 kg) calcula');
    await digitar('82.5');
    ok((await doses())[0] === '82,5–123,8 mg (1–1,5 mg/kg)', 'peso com decimal', (await doses())[0]);
    await page.click('#px');
    await page.waitForTimeout(100);
    ok(await page.inputValue('#pi') === '' && (await doses())[0] === '1–1,5 mg/kg' && await chip() === null, 'limpar: volta às doses por kg');
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
  }
  await browser.close();
  await new Promise(r => { srv.on('exit', r); srv.kill(); });
  fs.rmSync(SITE, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
})();
