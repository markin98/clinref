// Teste das referências: fontes de conduta e de ficha, página da referência (link externo + onde é
// citada), lista de todas, busca e link externo no corpo da conduta.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/referencias.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const REPO = path.resolve(__dirname, '..');
const SITE = fs.mkdtempSync(path.join(os.tmpdir(), 'clinref-ref-'));
const PORTA = 8129, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let srv, falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

(async () => {
  // site com uma referência de teste (com link) citada pela conduta de exemplo
  fs.cpSync(REPO, SITE, { recursive: true, filter: s => !/[\\/](\.git|node_modules)$/.test(s) });
  const reg = path.join(SITE, 'referencias/fontes.md');
  fs.appendFileSync(reg, '\n## Teste\n\n| Chave | Fonte | Versão/Ano | Situação | Link |\n|---|---|---|---|---|\n| ref-teste | Diretriz de teste | 2026 | vigente | https://doi.org/10.0/teste |\n| ref-sem-link | Diretriz sem link de teste | 2026 | vigente | |\n');
  const ex = fs.readFileSync(path.join(__dirname, 'exemplos/peso-teste.md'), 'utf8')
    .replace('fontes: testes/peso.js', 'fontes: ref-teste, ref-sem-link') + '\nVer a [diretriz original](https://example.org/diretriz).\n';
  fs.writeFileSync(path.join(SITE, 'conteudo/condutas/peso-teste.md'), ex);
  execFileSync(PY, [path.join(SITE, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  srv = spawn(PY, [path.join(__dirname, 'servidor.py'), SITE, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/app/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }

  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    const hrefs = sel => page.locator(sel).evaluateAll(as => as.map(a => a.getAttribute('href')));
    const titulo = () => page.locator('#ttl').textContent();

    await page.goto(BASE + '/app/#tema-peso-teste');
    let h = await hrefs('#v-det .rows a.row');
    ok(JSON.stringify(h.slice(-2)) === '["#referencia-ref-teste","#referencia-ref-sem-link"]', 'conduta: fontes do registro viram links para a página de cada referência', h);
    const ext = page.locator('#v-det p a[href="https://example.org/diretriz"]');
    ok(await ext.getAttribute('target') === '_blank' && /noopener/.test(await ext.getAttribute('rel')), 'conduta: link externo no corpo abre fora do app');

    await page.click('#v-det details.fontes > summary');
    await page.click('#v-det a.row[href="#referencia-ref-teste"]');
    await page.waitForFunction(() => location.hash === '#referencia-ref-teste');
    await page.waitForFunction(t => document.getElementById('ttl').textContent === t, 'Diretriz de teste', { timeout: 3000 }).catch(() => {});
    ok(await titulo() === 'Diretriz de teste', 'referência: abre a página dela', await titulo());
    const fora = page.locator('#v-det a.go');
    ok(await fora.getAttribute('href') === 'https://doi.org/10.0/teste' && await fora.getAttribute('target') === '_blank' && /noopener/.test(await fora.getAttribute('rel')),
      'referência: link para a fonte original, fora do app', await fora.getAttribute('href'));
    h = await hrefs('#v-det .rows a.row');
    ok(JSON.stringify(h) === '["#tema-peso-teste"]', 'referência: "Citada em" leva à conduta que a cita', h);

    await page.goto(BASE + '/app/#referencia-ref-sem-link');
    ok(/Link ainda não registrado/.test(await page.locator('#v-det').textContent()), 'referência sem link: avisa que falta o link');

    await page.goto(BASE + '/app/#farmaco-fluoxetina');
    h = await hrefs('#v-det .rows a.row');
    ok(h.includes('#referencia-fda-fluoxetina') && h.includes('#referencia-chembl'), 'ficha: fontes da linha **Fontes:** viram links', h);
    await page.goto(BASE + '/app/#referencia-chembl');
    ok((await hrefs('#v-det .rows a.row')).includes('#farmaco-fluoxetina'), 'referência: "Citada em" leva à ficha que a cita');

    await page.goto(BASE + '/app/#tema-agitacao');
    ok(/Fontes/.test(await page.locator('#v-det').textContent()) && await page.locator('#v-det p.src').count() > 0, 'conduta com fontes em texto: o texto continua aparecendo');

    await page.goto(BASE + '/app/#ferramentas');
    ok(await page.locator('#tools a.row[href="#referencias"]').count() === 1, 'Escalas e cálculos: atalho para todas as referências');
    await page.click('#tools a.row[href="#referencias"]');
    await page.waitForFunction(() => location.hash === '#referencias');
    await page.waitForFunction(t => document.getElementById('ttl').textContent === t, 'Referências', { timeout: 3000 }).catch(() => {});
    const lista = page.locator('#v-det a.row[href="#referencia-ref-teste"]');
    ok(await titulo() === 'Referências' && /1 citação/.test(await lista.textContent()), 'todas as referências: lista com o número de citações', await titulo());

    await page.goto(BASE + '/app/#inicio');
    await page.evaluate(() => { location.hash = 'busca'; });
    await page.fill('#sq', 'diretriz de teste');
    await page.waitForTimeout(200);
    ok(await page.locator('#sr a.row[href="#referencia-ref-teste"]').count() === 1, 'busca: acha a referência pelo nome');
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
  }
  await browser.close();
  await new Promise(r => { srv.on('exit', r); srv.kill(); });
  fs.rmSync(SITE, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
})();
