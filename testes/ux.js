// Grupos nas áreas grandes, selo de rascunho, trecho na busca e dose de adulto no destaque.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const REPO = path.resolve(__dirname, '..'), PORTA = 8131, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let srv, falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

(async () => {
  execFileSync(PY, [path.join(REPO, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  srv = spawn(PY, [path.join(__dirname, 'servidor.py'), REPO, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/app/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }

  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    const ir = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(200); };
    await page.goto(BASE + '/app/#condutas');

    const grupos = await page.locator('details[data-a="psiq"] h3.grupo').allTextContents();
    ok(grupos[0] === 'Urgência' && grupos.length === 4, 'psiquiatria dividida em grupos', grupos);
    const [links, total] = await page.evaluate(() => [
      document.querySelectorAll('details[data-a="psiq"] a.row:not(.off)').length,
      Object.values(CR.T).filter(t => t.a === 'psiq').length]);
    ok(links === total, 'nenhuma conduta fica de fora dos grupos', [links, total]);

    await ir('tema-antidepressivos');
    const st = await page.evaluate(() => CR.T.antidepressivos.st);
    ok(await page.locator('#v-det .rasc').count() === (st === 'revisado' ? 0 : 1), 'selo segue o status da conduta', st);
    const rasc = await page.evaluate(() => CR.D.find(d => d.st !== 'revisado').id);
    await ir('farmaco-' + rasc);
    ok(await page.locator('#v-det .rasc').count() === 1, 'ficha em rascunho mostra o selo');

    await ir('farmaco-ceftriaxona');
    const pill = await page.locator('#v-det .ficha', { hasText: 'Meningite' }).first().locator('.dose-pill').first().textContent();
    ok(pill.startsWith('Adulto'), 'meningite: o destaque é a dose de adulto', pill);

    await ir('busca');
    await page.fill('#sq', 'fibrinogênio');
    await page.waitForTimeout(200);
    const subs = await page.locator('#sr a.row small').allTextContents();
    ok(subs.some(s => /fibrinog[eê]nio/i.test(s) && s.includes('…')), 'busca mostra o trecho encontrado', subs.slice(0, 3));

    await page.fill('#sq', 'labirin');
    await page.waitForTimeout(200);
    const beta = await page.locator('#sr a[href="#farmaco-betaistina"]').innerText();
    ok(beta.includes('Neurologia') && beta.includes('Labirin') && !beta.includes('…'), 'card do fármaco: classe e marca, sem trecho quando a marca bate', beta);
    await page.fill('#sq', 'aymee');
    await page.waitForTimeout(200);
    const vila = await page.locator('#sr a[href="#farmaco-vilazodona"]').innerText();
    ok(vila.includes('Aymee'), 'busca por marca da CMED acha a ficha', vila);

    await page.fill('#sq', 'ciwa');
    await page.waitForTimeout(200);
    const linhas = await page.locator('#sr a.row').count(), comSelo = await page.locator('#sr a.row .nome .tag').count();
    ok(linhas > 1 && linhas === comSelo, 'todo resultado da busca tem o selo', [linhas, comSelo]);

    const longos = await page.evaluate(() => [...new Set([
      ...CR.areas.map(a => linhaBusca('tema-' + Object.keys(CR.T).find(k => CR.T[k].a === a.id), { t: '' })),
      ...CR.D.map(d => linhaFarmaco(d))].map(h => (h.match(/class="tag">([^<]*)</) || [])[1]))].filter(t => /\s/.test(t || '')));
    ok(!longos.length, 'selos com uma palavra só', longos);

    const vazios = await page.evaluate(() => CR.D.filter(d => textoDe('farmaco-' + d.id).includes('· ·')).length);
    ok(vazios === 0, 'trecho da busca não repete separador por campo vazio', vazios);
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
  } finally {
    await browser.close(); srv.kill();
    console.log('\n' + (falhas ? `${falhas} falha(s)` : 'Tudo certo'));
    process.exit(falhas ? 1 : 0);
  }
})();
