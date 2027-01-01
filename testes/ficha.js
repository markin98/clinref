// Teste da ficha completa (abas Dose/Ajustes/Segurança/Sobre) e da conduta com "Abordagem completa".
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/ficha.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const REPO = path.resolve(__dirname, '..'), PORTA = 8131, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

(async () => {
  execFileSync(PY, [path.join(REPO, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  const srv = spawn(PY, [path.join(__dirname, 'servidor.py'), REPO, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    const erros = []; page.on('pageerror', e => erros.push(e.message));
    const visiveis = () => page.$$eval('.aba', ps => ps.map(p => !p.hidden));
    const selecionada = () => page.$$eval('[role=tab]', bs => bs.findIndex(b => b.getAttribute('aria-selected') === 'true'));

    await page.goto(BASE + '/app/#farmaco-heparina'); await page.waitForTimeout(400);
    const abas = await page.$$eval('[role=tab]', bs => bs.map(b => b.textContent));
    ok(JSON.stringify(abas) === JSON.stringify(['Dose', 'Ajustes', 'Segurança', 'Sobre']), 'heparina tem as 4 abas na ordem', abas);
    ok(JSON.stringify(await visiveis()) === JSON.stringify([true, false, false, false]), 'abre na aba Dose');
    ok(await page.isVisible('.aba:not([hidden]) >> text=Usado nas condutas'), '"Usado nas condutas" na aba Dose');
    ok(await page.isVisible('a.row[href="#tema-tromboembolismo-venoso"]'), 'lista a conduta de TVP e TEP');
    ok(await page.isVisible('.tag.sel >> text=Alta vigilância'), 'selo de alta vigilância');

    await page.click('[data-aba="2"]');
    ok(JSON.stringify(await visiveis()) === JSON.stringify([false, false, true, false]), 'clicar em Segurança mostra só Segurança');
    ok(await page.isVisible('h3 >> text=Contraindicações'), 'Segurança tem Contraindicações');

    await page.focus('[data-aba="2"]'); await page.keyboard.press('ArrowRight');
    ok(await selecionada() === 3, 'seta para a direita vai para Sobre', await selecionada());
    await page.keyboard.press('ArrowRight');
    ok(await selecionada() === 0, 'depois da última volta para a primeira', await selecionada());
    await page.keyboard.press('End');
    ok(await selecionada() === 3, 'End vai para a última', await selecionada());

    const alvo = await page.$eval('[role=tab]', b => b.getBoundingClientRect().height);
    ok(alvo >= 44, 'aba com alvo de toque ≥ 44 px', alvo);

    await page.goto(BASE + '/app/#farmaco-salbutamol'); await page.waitForTimeout(400);
    ok(await page.locator('#pi').count() === 0, 'ficha sem {peso}: sem campo de peso');

    // ficha completa com {peso}: campo de peso no topo, doses recalculadas em todas as abas
    await page.goto(BASE + '/app/#farmaco-enoxaparina'); await page.waitForTimeout(400);
    ok(await page.locator('#pi').count() === 1, 'ficha com {peso}: tem campo de peso');
    if (await page.locator('#pw').isHidden()) await page.click('.peso-btn'); await page.fill('#pi', '70'); await page.waitForTimeout(500);
    const doseAba = await page.$$eval('.aba:not([hidden]) .wv', s => s.map(x => x.textContent));
    ok(doseAba[0] === '70 mg (1 mg/kg)', 'dose por peso calculada na aba Dose', doseAba[0]);
    await page.click('[data-aba="1"]');
    const renal = await page.$$eval('.aba:not([hidden]) .wv', s => s.map(x => x.textContent));
    ok(renal.length > 0 && renal.every(t => t.startsWith('70 mg')), 'e na aba Ajustes, que estava escondida', renal);
    if (await page.locator('#pw').isHidden()) await page.click('.peso-btn'); await page.fill('#pi', ''); await page.waitForTimeout(500);

    await page.goto(BASE + '/app/#farmaco-deslanosideo'); await page.waitForTimeout(400);
    ok(await page.isVisible('a.row[href="#tema-apresentacoes-ampolas"]'), 'ficha lista as condutas que a citam');

    await page.goto(BASE + '/app/#tema-tromboembolismo-venoso'); await page.waitForTimeout(400);
    ok(await page.isVisible('.divisa >> text=Abordagem completa'), 'conduta mostra o separador "Abordagem completa"');
    const ordem = await page.$$eval('.conduta-section summary h2', hs => hs.map(h => h.textContent));
    ok(await page.locator('.conduta-section').first().evaluate(d => d.classList.contains('passo')) && ordem.indexOf('Definição') > 0, 'passos da conduta primeiro, abordagem depois', ordem);

    await page.goto(BASE + '/app/#tema-avaliacao-inicial-xabcde'); await page.waitForTimeout(400);
    const letras = await page.$$eval('.passo .selo', s => s.map(x => x.textContent));
    ok(letras.slice(0, 6).join('') === 'XABCDE', 'XABCDE: um card por letra', letras);
    await page.goto(BASE + '/app/#busca'); await page.fill('#sq', 'parada cardiorrespiratória adrenalina'); await page.waitForTimeout(300);
    await page.click('#srch a[href="#farmaco-adrenalina"]'); await page.waitForTimeout(500);
    ok(await page.$$eval('.ficha[open] h3', h => h.map(x => x.textContent).join()) === 'Parada cardiorrespiratória', 'busca abre só o card com o termo');
    await page.goto(BASE + '/app/#tema-avaliacao-inicial-xabcde'); await page.waitForTimeout(400);
    ok(await page.$$eval('.conduta-section[open]', d => d.length) === 0, 'nenhum card nasce aberto');
    ok(await page.locator('.passo:not([open]) .resumo').first().isVisible(), 'resumo aparece no card fechado');
    await page.click('.abrir');
    ok(await page.$$eval('.passo:not([open])', d => d.length) === 0, '"Abrir tudo" abre todos os passos');
    ok(await page.textContent('.abrir') === 'Fechar tudo', 'e o botão passa a fechar');
    await page.click('.abrir');
    await page.click('.passo:nth-of-type(4) > summary');
    await page.click('.passo[open] a[href="#farmaco-noradrenalina"]'); await page.waitForTimeout(400);
    await page.goBack(); await page.waitForTimeout(400);
    const abertos = await page.$$eval('.passo', d => d.map(x => x.open));
    ok(!abertos[0] && abertos[3] && await page.evaluate(() => scrollY) > 0, 'voltar da ficha mantém o passo aberto e a posição', abertos);
    ok(erros.length === 0, 'sem erro de JavaScript', erros);
  } finally {
    await browser.close(); srv.kill();
  }
  if (falhas) { console.log(`\n${falhas} falha(s)`); process.exit(1); }
  console.log('\nTudo certo');
})();
