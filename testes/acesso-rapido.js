// Teste do Acesso rápido: sem escolha da pessoa mostra os mais abertos (completando com os atalhos
// iniciais); a escolha salva no lápis vence; "Voltar aos mais acessados" desfaz a escolha.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/acesso-rapido.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const REPO = path.resolve(__dirname, '..'), PORTA = 8130, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
const INICIAIS = ['#tema-agitacao', '#tema-abstinencia-alcool', '#ferramenta-ciwa', '#tema-opioides', '#tema-desmame-bzd', '#tema-fissura'];
let srv, falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

(async () => {
  execFileSync(PY, [path.join(REPO, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  srv = spawn(PY, [path.join(__dirname, 'servidor.py'), REPO, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/app/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }

  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    const atalhos = () => page.locator('#quick a.tile').evaluateAll(as => as.map(a => a.getAttribute('href')));
    const inicio = async () => { await page.evaluate(() => { location.hash = 'inicio'; }); await page.waitForTimeout(150); };
    const abrir = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(150); await inicio(); };
    const usos = h => page.evaluate(x => (JSON.parse(localStorage.getItem('cr-usos') || '{}'))[x] || 0, h);

    await page.goto(BASE + '/app/#inicio');
    let a = await atalhos();
    ok(JSON.stringify(a) === JSON.stringify(INICIAIS), 'sem uso: os 6 atalhos iniciais', a);

    for (let i = 0; i < 3; i++) await abrir('farmaco-haloperidol');
    for (let i = 0; i < 2; i++) await abrir('tema-choque');
    a = await atalhos();
    ok(JSON.stringify(a) === JSON.stringify(['#farmaco-haloperidol', '#tema-choque', ...INICIAIS.slice(0, 4)]),
      'mais abertos primeiro, completando com os iniciais', a);

    await page.evaluate(() => { location.hash = 'farmaco-haloperidol'; });
    await page.waitForTimeout(150);
    await page.reload();
    await page.waitForTimeout(150);
    ok(await usos('#farmaco-haloperidol'.slice(1)) === 4, 'reabrir o mesmo item (recarregar) não conta de novo', await usos('farmaco-haloperidol'));
    await inicio();

    // troca: com 6 escolhidos, marcar outro pergunta qual sai e o novo entra no lugar
    await page.click('#edit-quick');
    const chips = () => page.locator('#quick-selected .qchip').evaluateAll(bs => bs.map(b => b.dataset.h));
    const antes = await chips();
    ok(antes.length === 6, 'selecionados aparecem no topo', antes);
    await page.fill('#quick-search', 'sincope');
    await page.locator('#quick-options input[value="tema-sincope"]').click();
    ok((await page.textContent('#quick-selected')).includes('Trocar qual por'), 'sétimo item: pergunta qual trocar');
    ok(!(await page.locator('#quick-options input[value="tema-sincope"]').isChecked()), 'sétimo item só marca depois da troca');
    await page.click(`#quick-selected .qchip[data-h="${antes[1]}"]`);
    const depois = await chips();
    ok(JSON.stringify(depois) === JSON.stringify(antes.map((h, i) => i === 1 ? 'tema-sincope' : h)), 'o novo entra no lugar do trocado', depois);
    await page.click('#quick-cancel');

    // escolha manual no lápis: só a CIWA
    await page.click('#edit-quick');
    for (const h of await page.locator('#quick-options input:checked').evaluateAll(cs => cs.map(c => c.value)))
      await page.locator(`#quick-options input[value="${h}"]`).uncheck();
    await page.fill('#quick-search', 'ciwa');
    await page.locator('#quick-options input[value="ferramenta-ciwa"]').check();
    ok(await page.locator('#quick-auto-wrap').isHidden(), 'sem escolha salva: sem "Voltar aos mais acessados"');
    await page.click('#quick-save');
    await page.waitForTimeout(150);
    for (let i = 0; i < 3; i++) await abrir('tema-sincope');
    a = await atalhos();
    ok(JSON.stringify(a) === '["#ferramenta-ciwa"]', 'escolha salva vence os mais abertos', a);
    await page.reload();
    a = await atalhos();
    ok(JSON.stringify(a) === '["#ferramenta-ciwa"]', 'escolha salva continua depois de reabrir o app', a);

    await page.click('#edit-quick');
    ok(await page.locator('#quick-auto').isVisible(), 'com escolha salva: oferece "Voltar aos mais acessados"');
    await page.click('#quick-auto');
    await page.waitForTimeout(150);
    a = await atalhos();
    ok(a[0] === '#farmaco-haloperidol' && a[1] === '#tema-sincope' && a.length === 6, 'voltar: mais abertos de novo', a);
    ok(await page.evaluate(() => JSON.parse(localStorage.getItem('cr-quick'))) === null, 'voltar: apaga a escolha salva');

    // acessos nomeados: os três prontos, trocar, criar, renomear e excluir
    const trocar = async nome => { await page.click('#swap-quick'); await page.locator('#sets-list .qset', { hasText: nome }).click(); await page.waitForTimeout(150); };
    await page.click('#swap-quick');
    const nomes = await page.locator('#sets-list .qset span').allTextContents();
    ok(JSON.stringify(nomes.slice(1)) === JSON.stringify(['CERSAM AD', 'Ambulatório', 'São Francisco']), 'três acessos prontos', nomes);
    await page.keyboard.press('Escape');
    for (const n of ['CERSAM AD', 'Ambulatório', 'São Francisco']) {
      await trocar(n);
      a = await atalhos();
      ok(a.length === 6, `${n}: os 6 atalhos existem no app`, a);
    }
    await page.reload();
    ok((await page.textContent('#quick-name')).includes('São Francisco'), 'o acesso em uso continua depois de reabrir');
    await page.click('#swap-quick'); await page.click('#set-new');
    await page.click('#quick-cancel'); await page.waitForTimeout(150);
    ok((await page.textContent('#quick-name')).includes('São Francisco'), 'cancelar um novo volta ao anterior');
    await page.click('#swap-quick'); await page.click('#set-new');
    await page.fill('#quick-name-input', 'Sala vermelha');
    await page.fill('#quick-search', 'ciwa');
    await page.locator('#quick-options input[value="ferramenta-ciwa"]').check();
    await page.click('#quick-save'); await page.waitForTimeout(150);
    ok((await page.textContent('#quick-name')).includes('Sala vermelha'), 'novo acesso com nome próprio');
    ok(JSON.stringify(await atalhos()) === '["#ferramenta-ciwa"]', 'novo acesso mostra o que foi escolhido');
    await page.click('#edit-quick'); await page.click('#quick-del'); await page.click('#quick-del'); await page.waitForTimeout(150);
    ok((await page.textContent('#quick-name')) === 'Acesso rápido', 'excluir volta ao acesso de sempre');
    await page.click('#swap-quick');
    ok(await page.locator('#sets-list .qset').count() === 4, 'o excluído sai da lista');
    await page.keyboard.press('Escape');
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
  } finally {
    await browser.close(); srv.kill();
    console.log('\n' + (falhas ? `${falhas} falha(s)` : 'Tudo certo'));
    process.exit(falhas ? 1 : 0);
  }
})();
