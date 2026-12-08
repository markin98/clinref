// Teste do service worker e do app no navegador: funciona sem sinal, se atualiza sozinho, não trava
// com rede lenta. Roda no CI a cada PR.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/offline.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const REPO = path.resolve(__dirname, '..');
const SITE = fs.mkdtempSync(path.join(os.tmpdir(), 'clinref-site-'));
const PORTA = 8123, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let srv, falhas = 0;
const ok = (c, msg) => { console.log((c ? 'ok    ' : 'FALHA ') + msg); if (!c) falhas++; };
const pausa = ms => new Promise(r => setTimeout(r, ms));

// Imita o workflow de publicação: copia, gera dados.js, carimba a versão. "titulo" muda a conduta
// de agitação para dar para ver qual versão está na tela.
function publicar(origem, versao, titulo) {
  // esvazia em vez de apagar a pasta: o Windows recusa apagar a raiz que o servidor está servindo
  for (const f of fs.readdirSync(SITE)) fs.rmSync(path.join(SITE, f), { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  fs.cpSync(origem, SITE, { recursive: true, filter: s => !/[\\/](\.git|node_modules)$/.test(s) });
  if (fs.existsSync(path.join(SITE, 'conteudo')))
    execFileSync(PY, [path.join(SITE, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  for (const f of ['sw.js', 'app/index.html']) {
    const p = path.join(SITE, f);
    if (fs.existsSync(p)) fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('__VERSAO__', versao));
  }
  if (titulo) {
    const p = path.join(SITE, 'app/dados.js');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('"Agitação aguda"', `"${titulo}"`));
  }
  fs.writeFileSync(path.join(SITE, 'versao.json'), JSON.stringify({ v: versao }));
}
async function ligar() {
  srv = spawn(PY, [path.join(__dirname, 'servidor.py'), SITE, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/sw.js'); await r.text(); if (r.ok) return; } catch (e) {} await pausa(100); }
  throw new Error('o servidor de teste não subiu');
}
const desligar = () => new Promise(r => { srv.on('exit', r); srv.kill(); });
const erro = sim => sim ? fs.writeFileSync(path.join(SITE, '.erro'), '') : fs.rmSync(path.join(SITE, '.erro'), { force: true });
const lento = sim => sim ? fs.writeFileSync(path.join(SITE, '.lento'), '') : fs.rmSync(path.join(SITE, '.lento'), { force: true });
const titulo = page => page.evaluate(() => window.CR && CR.T.agitacao && CR.T.agitacao.t).catch(() => null);
// abre de verdade: um goto que só muda o # não recarrega a página
const abrir = async (page, u, o) => { await page.goto('about:blank'); return page.goto(BASE + u, o); };
// a recarga feita pelo app derruba o waitForFunction; por isso a espera é aqui fora
async function esperarTitulo(page, t, ms = 8000) {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await pausa(200)) if (await titulo(page) === t) return true;
  return false;
}
async function esperarSW(page, cache) {
  for (const t0 = Date.now(); Date.now() - t0 < 20000; await pausa(250)) {
    const pronto = await page.evaluate(async n => {
      const r = await navigator.serviceWorker.getRegistration();
      return !!(r && r.active && r.active.state === 'activated' && !r.installing && !r.waiting &&
        navigator.serviceWorker.controller && (await caches.keys()).includes(n));
    }, cache).catch(() => false);
    if (pronto) return true;
  }
  return false;
}
const voltarDoSegundoPlano = page => page.evaluate(() => {
  Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
});

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    // 1. primeira visita guarda tudo; sem servidor, o app e os guias abrem
    publicar(REPO, 'v1'); await ligar();
    let ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    let page = await ctx.newPage();
    await abrir(page, '/app/');
    ok(await esperarSW(page, 'clinref-v1'), 'primeira visita: service worker ativo e cópia guardada');
    // sem isto o cache HTTP do Chrome (max-age=600) responderia no lugar do service worker
    await (await ctx.newCDPSession(page)).send('Network.clearBrowserCache');
    await desligar();
    await abrir(page, '/app/#tema-agitacao');
    ok(await page.locator('#ttl').textContent() === 'Agitação aguda', 'sem sinal: conduta abre');
    await page.evaluate(() => document.fonts.ready);
    ok(await page.evaluate(() => [...document.fonts].some(f => f.family.replace(/"/g, '') === 'Figtree' && f.status === 'loaded')),
      'sem sinal: fonte Figtree carrega');
    await abrir(page, '/app/#farmacos');
    ok(await page.locator('#flist a.row').count() >= 50, 'sem sinal: lista de fármacos completa');
    await abrir(page, '/arquivo/plantao/guia_bolso_plantao.html');
    ok((await page.content()).length > 10000, 'sem sinal: guia antigo abre');

    // 2. publicação nova aparece na próxima abertura (o Pages manda max-age=600)
    publicar(REPO, 'v2', 'Agitação v2'); await ligar();
    await abrir(page, '/app/#tema-agitacao');
    ok(await titulo(page) === 'Agitação v2', 'abrir com sinal mostra a publicação nova');
    ok(await esperarSW(page, 'clinref-v2') && !(await page.evaluate(() => caches.keys())).includes('clinref-v1'),
      'cópia guardada trocada pela da versão nova');

    // 3. app aberto em segundo plano: recarrega ao voltar, menos no meio de uma escala
    await abrir(page, '/app/#ferramenta-ciwa');
    await esperarSW(page, 'clinref-v2');
    publicar(REPO, 'v3', 'Agitação v3');
    await voltarDoSegundoPlano(page); await pausa(1500);
    ok(await titulo(page) === 'Agitação v2', 'no meio de uma escala, não recarrega');
    await page.evaluate(() => { location.hash = 'inicio'; });
    ok(await esperarTitulo(page, 'Agitação v3'), 'na troca de tela seguinte, recarrega com a versão nova');
    publicar(REPO, 'v4', 'Agitação v4');
    await abrir(page, '/app/#tema-agitacao');
    await esperarSW(page, 'clinref-v4');  // publicar no meio da instalação apagaria arquivos dela
    publicar(REPO, 'v5', 'Agitação v5');
    await voltarDoSegundoPlano(page);
    ok(await esperarTitulo(page, 'Agitação v5'), 'numa conduta, recarrega sozinho ao voltar do segundo plano');
    await esperarSW(page, 'clinref-v5');

    // 4. rede lenta: abre a cópia em ~3 s e a versão nova chega na abertura seguinte
    publicar(REPO, 'v6', 'Agitação v6'); lento(true);
    await page.goto('about:blank');
    const t0 = Date.now(); await page.goto(BASE + '/app/#tema-agitacao', { timeout: 15000 });
    const dt = Date.now() - t0;
    ok(dt < 4500 && await titulo(page) === 'Agitação v5', `rede lenta: abre a cópia em ${dt} ms (a rede leva 6 s)`);
    await pausa(13000); lento(false);
    await abrir(page, '/app/#tema-agitacao');
    ok(await titulo(page) === 'Agitação v6', 'depois da rede lenta, a versão nova aparece');

    // 5. servidor respondendo erro (Pages fora do ar): abre a cópia, não a página de erro
    erro(true);
    await abrir(page, '/app/#tema-agitacao');
    ok(await titulo(page) === 'Agitação v6', 'servidor com erro 503: abre a cópia do aparelho');
    erro(false);
    await ctx.close(); await desligar();
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
    if (srv && srv.exitCode === null) srv.kill();
  }
  await browser.close();
  fs.rmSync(SITE, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
})();
