// Teste das escalas do paciente crítico (Glasgow, qSOFA, Wells TVP e TEP, HAS-BLED, BPS) e das tabelas
// de consulta (Killip, classes de choque do ATLS): pontos de cada item, cortes de cada faixa e a
// interpretação. Os valores esperados aqui foram copiados do guia anterior (seção escalas): se um
// ponto ou um corte mudar no app, este teste falha.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/ferramentas.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const REPO = path.resolve(__dirname, '..'), PORTA = 8131, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };
const fmt = v => String(v).replace('.', ',').replace('-', '−');

// itens sim/não: pontos de cada item, na ordem da tela; casos: [itens marcados, escore, trecho da interpretação]
const MARCAR = {
  depressao: { pts: [1, 1, 1, 1, 1, 1, 1, 1, 1], casos: [
    [[0, 2, 3, 4], '4', 'Critério A não preenchido'], [[0, 2, 3, 4, 5], '5', 'Critério A preenchido'],
    [[2, 3, 4, 5, 6], '5', 'Critério A não preenchido'], [[1, 2, 3, 4, 5], '5', 'Critério A preenchido']] },
  mania: { pts: [1, 1, 1, 1, 1, 1, 1, 1, 1], casos: [
    [[2, 3, 4], '3', 'Critério A não marcado'], [[0, 2, 3, 4], '4', 'Critérios A e B preenchidos'],
    [[1, 2, 3, 4], '4', 'Critério B não preenchido'], [[1, 2, 3, 4, 5], '5', 'Critérios A e B preenchidos']] },
  tag: { pts: [1, 1, 1, 1, 1, 1, 1, 1], casos: [
    [[0, 2, 3, 4], '4', 'Critérios não preenchidos'], [[0, 1, 2, 3], '4', 'Critérios não preenchidos'], [[0, 1, 2, 3, 4], '5', 'Critérios A, B e C preenchidos']] },
  panico: { pts: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], casos: [
    [[0, 1, 2], '3', 'Menos de 4 sintomas'], [[0, 1, 2, 3], '4', 'Ataque de pânico (4 ou mais sintomas)']] },
  sirs: { pts: [1, 1, 1, 1], casos: [
    [[], '0', 'Abaixo de 2'], [[0], '1', 'Abaixo de 2'], [[0, 1], '2', '≥ 2 · SIRS presente'], [[0, 1, 2, 3], '4', '≥ 2 · SIRS presente']] },
  qsofa: { pts: [1, 1, 1], casos: [
    [[], '0', 'Abaixo de 2'], [[0], '1', 'Abaixo de 2'], [[0, 1], '2', '≥ 2 · alto risco'], [[0, 1, 2], '3', '≥ 2 · alto risco']] },
  'wells-tvp': { pts: [1, 1, 1, 1, 1, 1, 1, 1, 1, -2], casos: [
    [[9], '−2', '≤ 0 · baixa probabilidade'], [[], '0', '≤ 0 · baixa probabilidade'], [[0, 9], '−1', '≤ 0 · baixa probabilidade'],
    [[0], '1', '1–2 · probabilidade intermediária'], [[0, 1], '2', '1–2 · probabilidade intermediária'],
    [[0, 1, 2], '3', '≥ 3 · alta probabilidade'], [[0, 1, 2, 3, 4, 5, 6, 7, 8], '9', '≥ 3 · alta probabilidade']] },
  'wells-tep': { pts: [3, 3, 1.5, 1.5, 1.5, 1, 1], casos: [
    [[], '0', '≤ 4 · TEP improvável'], [[0, 5], '4', '≤ 4 · TEP improvável'], [[2, 3, 5], '4', '≤ 4 · TEP improvável'],
    [[0, 2], '4,5', '> 4 · TEP provável'], [[0, 1, 2, 3, 4, 5, 6], '12,5', '> 4 · TEP provável']] },
  cage: { pts: [1, 1, 1, 1], casos: [
    [[], '0', '0–1 · rastreio negativo'], [[3], '1', '0–1 · rastreio negativo'], [[0, 1], '2', '≥ 2 · rastreio positivo'], [[0, 1, 2, 3], '4', '≥ 2 · rastreio positivo']] },
  'has-bled': { pts: [1, 1, 1, 1, 1, 1, 1, 1, 1], casos: [
    [[], '0', 'Abaixo de 3'], [[0, 1], '2', 'Abaixo de 3'], [[1, 2, 8], '3', '≥ 3 · alto risco de sangramento'],
    [[0, 1, 2, 3, 4, 5, 6, 7, 8], '9', '≥ 3 · alto risco de sangramento']] },
};
// um valor por domínio: pontos das opções, na ordem da tela; casos: [escolhas, escore, interpretação, discriminado]
const DOMINIOS = {
  nihss: { ops: [[0, 1, 2, 3], [0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4, 0], [0, 1, 2, 3, 4, 0], [0, 1, 2, 3, 4, 0], [0, 1, 2, 3, 4, 0], [0, 1, 2, 0], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 0], [0, 1, 2]], casos: [
    [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], '0', 'Total de 0 a 42'],
    [[3, 2, 2, 2, 3, 3, 4, 4, 4, 4, 0, 2, 3, 2, 2], '40', 'Total de 0 a 42']],
    falta: 'Faltam 14 de 15 itens' },
  'cha2ds2-va': { ops: [[0, 1], [0, 1], [0, 1, 2], [0, 1], [0, 2], [0, 1]], casos: [
    [[0, 0, 0, 0, 0, 0], '0', '0 · sem indicação pelo escore', 'C 0 + H 0 + A 0 + D 0 + S 0 + V 0 = 0'],
    [[0, 1, 0, 0, 0, 0], '1', '1 · considerar anticoagulação'], [[0, 0, 1, 1, 0, 0], '2', '≥ 2 · anticoagular'],
    [[0, 0, 2, 0, 0, 0], '2', '≥ 2 · anticoagular'], [[1, 1, 2, 1, 2, 1], '8', '≥ 2 · anticoagular']],
    falta: 'Faltam 5 de 6 itens' },
  cows: { ops: [[0, 1, 2, 4], [0, 1, 2, 3, 5], [0, 1, 2, 3, 4], [0, 1, 2, 4], [0, 1, 3, 5], [0, 1, 2, 4], [0, 1, 2, 5], [0, 1, 2, 4], [0, 1, 2, 4], [0, 3, 5], [0, 1, 2, 4]], casos: [
    [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], '0', 'Abaixo de 5'], [[1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], '5', '5–12 · leve'],
    [[2, 2, 2, 2, 1, 1, 1, 1, 1, 0, 0], '13', '13–24 · moderada'], [[4, 5, 4, 4, 5, 2, 2, 0, 0, 0, 0], '26', '25–36 · moderadamente grave'],
    [[4, 5, 4, 4, 5, 4, 5, 4, 4, 5, 4], '48', '> 36 · abstinência grave']],
    falta: 'Faltam 10 de 11 itens' },
  audit: { ops: [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 2, 4], [0, 2, 4]], casos: [
    [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], '0', '0–7 · baixo risco'], [[1, 1, 1, 1, 1, 1, 1, 0, 0, 0], '7', '0–7 · baixo risco'],
    [[1, 1, 1, 1, 1, 1, 1, 1, 0, 0], '8', '8–14 · consumo de risco ou nocivo'], [[2, 2, 2, 2, 2, 2, 0, 0, 2, 0], '14', '8–14 · consumo de risco ou nocivo'],
    [[2, 2, 2, 2, 2, 2, 1, 0, 2, 0], '15', '≥ 15 · provável dependência'], [[4, 4, 4, 4, 4, 4, 4, 4, 4, 4], '40', '≥ 15 · provável dependência']],
    falta: 'Faltam 9 de 10 itens' },
  gad7: { ops: Array(7).fill([0, 1, 2, 3]), casos: [
    [[0, 0, 0, 0, 0, 0, 0], '0', '0–4 · mínima'], [[1, 1, 1, 1, 0, 0, 0], '4', '0–4 · mínima'], [[1, 1, 1, 1, 1, 0, 0], '5', '5–9 · leve'],
    [[3, 3, 3, 0, 0, 0, 0], '9', '5–9 · leve'], [[3, 3, 3, 1, 0, 0, 0], '10', '10–14 · moderada'], [[2, 2, 2, 2, 2, 2, 2], '14', '10–14 · moderada'],
    [[3, 2, 2, 2, 2, 2, 2], '15', '15–21 · grave'], [[3, 3, 3, 3, 3, 3, 3], '21', '15–21 · grave']],
    falta: 'Faltam 6 de 7 itens' },
  // NEWS2: duas faixas valem o mesmo (≤ 8 e ≥ 25 irpm valem 3); o clique por data-v pega a primeira
  news2: { ops: [[3, 1, 0, 2, 3], [3, 2, 1, 0], [0, 2], [3, 2, 1, 0, 3], [3, 1, 0, 1, 2, 3], [0, 3], [3, 1, 0, 1, 2]], casos: [
    [[0, 0, 0, 0, 0, 0, 0], '0', '0–4 · risco baixo', 'FR 0 + SpO₂ 0 + O₂ 0 + PAS 0 + FC 0 + Consc 0 + T 0 = 0'],
    [[1, 1, 2, 0, 0, 0, 0], '4', '0–4 · risco baixo'],
    [[0, 0, 0, 0, 0, 3, 0], '3', '3 em um parâmetro · risco baixo a médio'],
    [[2, 1, 0, 0, 1, 0, 1], '5', '5–6 · risco médio'],
    [[3, 2, 2, 0, 0, 0, 0], '7', '≥ 7 · risco alto']],
    falta: 'Faltam 6 de 7 itens' },
  'news2-escala2': { ops: [[3, 1, 0, 2, 3], [3, 2, 1, 0, 1, 2, 3], [0, 2], [3, 2, 1, 0, 3], [3, 1, 0, 1, 2, 3], [0, 3], [3, 1, 0, 1, 2]], casos: [
    [[0, 0, 0, 0, 0, 0, 0], '0', '0–4 · risco baixo'], [[0, 3, 2, 0, 0, 0, 0], '5', '5–6 · risco médio']],
    falta: 'Faltam 6 de 7 itens' },
  sofa: { ops: [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]], casos: [
    [[0, 0, 0, 0, 0, 0], '0', 'Abaixo de 2', 'Resp 0 + Coag 0 + Fíg 0 + CV 0 + SNC 0 + Renal 0 = 0'],
    [[1, 0, 0, 0, 0, 0], '1', 'Abaixo de 2'], [[1, 1, 0, 0, 0, 0], '2', '≥ 2 pontos'], [[4, 4, 4, 4, 4, 4], '24', '≥ 2 pontos']],
    falta: 'Faltam 5 de 6 itens' },
  glasgow: { ops: [[4, 3, 2, 1], [5, 4, 3, 2, 1], [6, 5, 4, 3, 2, 1]], casos: [
    [[4, 5, 6], '15', '13–15 · TCE leve', 'O4V5M6 = 15'], [[3, 4, 6], '13', '13–15 · TCE leve', 'O3V4M6 = 13'],
    [[2, 4, 6], '12', '9–12 · TCE moderado', 'O2V4M6 = 12'], [[1, 2, 6], '9', '9–12 · TCE moderado', 'O1V2M6 = 9'],
    [[1, 2, 5], '8', '≤ 8 · TCE grave', 'O1V2M5 = 8'], [[1, 1, 1], '3', '≤ 8 · TCE grave', 'O1V1M1 = 3']],
    falta: 'Falta: resposta verbal, resposta motora' },
  bps: { ops: [[1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4]], casos: [
    [[1, 1, 1], '3', '≤ 5 · no alvo'], [[2, 2, 1], '5', '≤ 5 · no alvo'], [[2, 2, 2], '6', '> 5 · dor não controlada'],
    [[4, 4, 4], '12', '> 5 · dor não controlada']],
    falta: 'Falta: membros superiores, adaptação à ventilação' },
};

(async () => {
  execFileSync(PY, [path.join(REPO, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  const srv = spawn(PY, [path.join(__dirname, 'servidor.py'), REPO, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/app/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    const abrir = async id => { await page.goto(BASE + '/app/#ferramentas'); await page.goto(BASE + '/app/#ferramenta-' + id); await page.waitForSelector('#v-det.on'); };
    const res = async () => ({ sc: (await page.textContent('#sc')).trim(), lv: (await page.innerText('#lv')).trim() });
    // alvos de toque da ferramenta aberta: nenhum menor que 44 px de altura
    const alvosPequenos = () => page.$$eval('#v-det button, #v-det label.chk, #v-det a.go', l => l.filter(e => e.getBoundingClientRect().height < 44).map(e => e.textContent.trim()));

    await page.goto(BASE + '/app/#ferramentas');
    const lista = await page.$$eval('#tools a.row', l => l.map(a => a.getAttribute('href')));
    for (const id of [...Object.keys(MARCAR), ...Object.keys(DOMINIOS), 'killip', 'atls'])
      ok(lista.includes('#ferramenta-' + id), `lista de escalas tem ${id}`);
    ok(await page.locator('#tools details[data-a="outros"]').count() === 0, 'toda escala e calculadora tem categoria');
    ok(await page.locator('#tools details[open]').count() === 1 && await page.isVisible('#tools a.row[href="#ferramenta-glasgow"]'), 'categorias recolhidas, emergência aberta');
    ok(!lista.some(h => /#escalas$/.test(h)), 'lista de escalas não aponta mais para o guia anterior (#escalas)');
    ok(!lista.some(h => /guia_bolso_plantao\.html#calc$/.test(h)), 'calculadoras do Plantão não apontam mais para o guia anterior');

    for (const [id, { pts, casos }] of Object.entries(MARCAR)) {
      await abrir(id);
      const n = await page.locator('#v-det input[type=checkbox]').count();
      ok(n === pts.length, `${id}: ${pts.length} itens`, n);
      ok((await alvosPequenos()).length === 0, `${id}: alvos de toque ≥ 44 px`, await alvosPequenos());
      for (let i = 0; i < pts.length; i++) {
        await page.check(`#v-det input[data-i="${i}"]`);
        const r = await res();
        ok(r.sc === fmt(pts[i]), `${id}: item ${i + 1} vale ${fmt(pts[i])}`, r.sc);
        await page.uncheck(`#v-det input[data-i="${i}"]`);
      }
      for (const [marcados, sc, lv] of casos) {
        await abrir(id);
        for (const i of marcados) await page.check(`#v-det input[data-i="${i}"]`);
        const r = await res();
        ok(r.sc === sc && r.lv.startsWith(lv), `${id}: itens [${marcados}] → ${sc}, "${lv}"`, r);
      }
    }

    for (const [id, { ops, casos, falta }] of Object.entries(DOMINIOS)) {
      await abrir(id);
      const vistos = await page.$$eval('#v-det .seg', gs => gs.map(g => [...g.querySelectorAll('button')].map(b => +b.dataset.v)));
      ok(JSON.stringify(vistos) === JSON.stringify(ops), `${id}: opções e pontos de cada domínio`, vistos);
      ok((await alvosPequenos()).length === 0, `${id}: alvos de toque ≥ 44 px`, await alvosPequenos());
      let r = await res();
      ok(r.sc === '—' && r.lv.startsWith('Incompleta'), `${id}: sem resposta, sem escore`, r);
      await page.click(`#v-det button[data-q="0"][data-v="${ops[0][0]}"]`);
      r = await res();
      ok(r.sc === '—' && r.lv.includes(falta), `${id}: incompleta diz o que falta`, r);
      ok(await page.getAttribute(`#v-det button[data-q="0"][data-v="${ops[0][0]}"]`, 'aria-pressed') === 'true', `${id}: opção escolhida fica marcada (aria-pressed)`);
      for (const [esc, sc, lv, disc] of casos) {
        for (let q = 0; q < esc.length; q++) {
          // escala longa: centraliza o botão para a barra de resultado fixa não ficar por cima
          const sel = `#v-det button[data-q="${q}"][data-v="${esc[q]}"]`;
          await page.$eval(sel, b => b.scrollIntoView({ block: 'center' }));
          await page.click(sel);
        }
        r = await res();
        ok(r.sc === sc && r.lv.startsWith(lv) && (!disc || r.lv.includes(disc)), `${id}: [${esc}] → ${sc}, "${lv}"${disc ? ', ' + disc : ''}`, r);
      }
    }

    // opções com o mesmo ponto (≤ 8 e ≥ 25 irpm valem 3): marca só a escolhida
    await abrir('news2');
    await page.click('#v-det button[data-q="0"][data-o="4"]');
    const marcadas = await page.$$eval('#v-det button[data-q="0"][aria-pressed="true"]', l => l.map(b => b.textContent.trim()));
    ok(JSON.stringify(marcadas) === JSON.stringify(['3≥ 25']), 'news2: ≥ 25 irpm marca só essa opção, não a de ≤ 8', marcadas);

    // CIWA-Ar: um botão por degrau com o texto do formulário; degrau sem texto fica entre os vizinhos
    await abrir('ciwa');
    await page.click('#zero');
    const item = i => page.locator('#v-det .item').nth(i);
    const marcado = async i => (await item(i).locator('button[aria-pressed="true"]').textContent()).trim();
    ok(await marcado(0) === '0sem náusea e sem vômitos', 'ciwa: degrau 0 descrito', await marcado(0));
    ok((await item(0).locator('button[data-v="1"]').textContent()) === '1náusea leve, sem vômitos', 'ciwa: degrau 1 descrito');
    ok((await item(0).locator('button[data-v="2"]').getAttribute('aria-label')) === '2: entre 1 e 4' && (await item(0).locator('.entre span').first().textContent()) === 'entre 1 e 4', 'ciwa: degrau 2 fica entre 1 e 4');
    ok(await item(0).locator('button[data-v]').count() === 8 && await item(9).locator('button[data-v]').count() === 5, 'ciwa: 0 a 7 e orientação 0 a 4');
    await item(0).locator('button[data-v="2"]').click();
    await item(1).locator('button[data-v="4"]').click();
    let r0 = await res();
    ok(r0.sc === '6', 'ciwa: um toque por item soma', r0);
    await page.waitForTimeout(700);
    const topo = await item(2).evaluate(e => e.getBoundingClientRect().top);
    ok(topo > 40 && topo < 130, 'ciwa: o próximo item sobe sozinho', topo);
    // o clique da CIWA não pode agir na escala seguinte
    await page.evaluate(() => { location.hash = 'ferramenta-phq9'; });
    await page.click('#v-det button[data-q="0"][data-v="3"]');
    r0 = await res();
    ok(r0.sc === '3', 'phq9 depois da CIWA soma só o dele', r0);
    await abrir('ciwa');
    await page.click('#zero');

    // ASSIST: soma das perguntas 2 a 7 (tabaco sem a 5); faixas do álcool diferem das outras substâncias
    for (const [campos, sc, lv] of [
      [{ sub: 'alc', q2: 2 }, '2', 'Risco baixo (0–10)'],
      [{ sub: 'alc', q2: 6, q3: 5, q6: 3 }, '14', 'Risco moderado (11–26)'],
      [{ sub: 'can', q2: 2, q3: 3 }, '5', 'Risco moderado (4–26)'],
      [{ sub: 'tab', q2: 2, q5: 8 }, '2', 'Risco baixo (0–3)'],
      [{ sub: 'tab', q2: 6, q3: 6, q4: 7, q5: 8, q6: 6, q7: 6 }, '31', 'Risco alto'],
    ]) {
      await abrir('assist');
      for (const [k, v] of Object.entries(campos)) await page.selectOption(`#v-det #k-${k}`, String(v));
      const r = await res();
      ok(r.sc === sc && r.lv.startsWith(lv), `assist ${JSON.stringify(campos)} → ${sc}, "${lv}"`, r);
    }

    await abrir('killip');
    const killip = await page.$$eval('#v-det tbody tr', l => l.map(tr => [...tr.children].map(c => c.textContent.trim())));
    ok(JSON.stringify(killip.map(l => [l[0], l[2]])) === JSON.stringify([['I', '~5%'], ['II', '~10%'], ['III', '~40%'], ['IV', '~80%']]), 'killip: 4 classes e mortalidade', killip);
    await abrir('atls');
    const atls = await page.$$eval('#v-det .tc', l => l.map(c => [c.querySelector('.k').textContent, c.querySelector('dd').textContent]));
    ok(JSON.stringify(atls) === JSON.stringify([['Classe I', '< 15% (< 750 mL)'], ['Classe II', '15–30% (750–1.500 mL)'], ['Classe III', '31–40% (1.500–2.000 mL)'], ['Classe IV', '> 40% (> 2.000 mL)']]), 'atls: 4 classes e perda de sangue', atls);

    // condutas que citam a escala levam até ela
    for (const [tema, alvo] of [['avaliacao-inicial-xabcde', 'glasgow'], ['choque', 'qsofa'], ['choque', 'atls'], ['sindrome-coronariana-aguda', 'killip'], ['sedoanalgesia-pos-iot', 'bps'], ['ansiedade-depressao', 'gad7'], ['alcool-recaida', 'cage'], ['abstinencia-alcool', 'cage']]) {
      await page.goto(BASE + '/app/#tema-' + tema);
      ok(await page.locator(`#v-det a[href="#ferramenta-${alvo}"]`).count() > 0, `conduta ${tema} linka #ferramenta-${alvo}`);
    }
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
  }
  await browser.close();
  srv.kill();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
})();
