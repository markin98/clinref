// Teste das calculadoras de distúrbios hidroeletrolíticos e ácido-base (sódio, potássio, cálcio
// corrigido, bicarbonato, osmolaridade, ânion gap). Os valores esperados foram conferidos à mão a
// partir das fórmulas citadas em cada ferramenta: se uma conta mudar no app, este teste falha.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/calc-dhe.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const REPO = path.resolve(__dirname, '..'), PORTA = 8133, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

// [ferramenta, campos preenchidos, resultado em destaque, trechos que a explicação precisa ter]
const CASOS = [
  // homem < 65 a, 70 kg: água corporal 42 L; Δ por litro de NaCl 3% = (513 − 120) / 43 = 9,14
  ['sodio', { peso: 70, sexo: 'm', idade: 'a', na: 120 }, '0,9 mEq/L', ['água corporal 42 L', '150 mL de NaCl 3%: +1,4', 'SF 0,9%: +0,8']],
  // mulher ≥ 65 a, 60 kg: água corporal 27 L; (513 − 118) / 28 = 14,11
  ['sodio', { peso: 60, sexo: 'f', idade: 'i', na: 118 }, '1,4 mEq/L', ['água corporal 27 L', '+2,1']],
  // hipernatremia: 42 × (160/140 − 1) = 6 L; 6000/72 = 83, 6000/48 = 125; SG 5%: −160/43 = −3,7
  ['sodio', { peso: 70, sexo: 'm', idade: 'a', na: 160 }, '6 L', ['83–125 mL/h', 'SG 5%: -3,7']],
  ['sodio', { peso: 70, sexo: 'm', idade: 'a', na: 140 }, 'Normal', ['135 e 145']],
  // 40 mEq: 40/2,56 = 15,6 · 40/1,34 = 29,9 · 40/0,805 = 50 · 40/8 = 5
  ['potassio', { meq: 40 }, '40 mEq', ['15,6 mL de KCl 19,1%', '29,9 mL de KCl 10%', '50 mL de xarope', '5 comprimido']],
  // Payne: 8 − 2 + 4 = 10
  ['calcio-corrigido', { ca: 8, alb: 2 }, '10', ['cálcio − albumina + 4']],
  // 0,3 × 70 × (22 − 10) = 252; ⅓ = 84, ½ = 126
  ['bicarbonato', { peso: 70, hco3: 10, alvo: 22 }, '252 mEq', ['252 mL de NaHCO₃ 8,4%', '84–126 mL']],
  ['bicarbonato', { peso: 70, hco3: 24, alvo: 22 }, '0', ['sem déficit']],
  // 2 × 140 + 180/18 + 60/6 = 300; efetiva 290; gap 320 − 300 = 20
  ['osmolaridade', { na: 140, gli: 180, ur: 60 }, '300', ['efetiva 290']],
  ['osmolaridade', { na: 140, gli: 180, ur: 60, med: 320 }, '300', ['gap osmolar 20']],
  // 140 − (104 + 24) = 12; corrigido 12 + 2,5 × (4 − 2) = 17
  ['anion-gap', { na: 140, cl: 104, hco3: 24 }, '12', ['informe a albumina']],
  ['anion-gap', { na: 140, cl: 104, hco3: 24, alb: 2 }, '12', ['corrigido pela albumina: 17']],
];

(async () => {
  execFileSync(PY, [path.join(REPO, 'scripts/build.py')], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  const srv = spawn(PY, [path.join(__dirname, 'servidor.py'), REPO, String(PORTA)], { stdio: 'inherit' });
  for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/app/'); await r.text(); if (r.ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    const abrir = async id => { await page.goto(BASE + '/app/#ferramentas'); await page.goto(BASE + '/app/#ferramenta-' + id); await page.waitForSelector('#v-det.on'); };
    const res = async () => ({ sc: (await page.textContent('#sc')).trim(), lv: (await page.innerText('#lv')).trim() });

    await page.goto(BASE + '/app/#ferramentas');
    const lista = await page.$$eval('#tools a.row', l => l.map(a => a.getAttribute('href')));
    for (const id of new Set(CASOS.map(c => c[0]))) ok(lista.includes('#ferramenta-' + id), `lista de calculadoras tem ${id}`);

    for (const [id, campos, sc, trechos] of CASOS) {
      await abrir(id);
      const vazio = await res();
      ok(vazio.sc === '—' && /Preencha/.test(vazio.lv), `${id}: sem dados pede para preencher`, vazio);
      for (const [k, v] of Object.entries(campos)) {
        const sel = `#v-det #k-${k}`;
        if (await page.locator(`#v-det select#k-${k}`).count()) await page.selectOption(sel, String(v));
        else await page.fill(sel, String(v).replace('.', ','));
      }
      const r = await res();
      const nome = `${id} ${JSON.stringify(campos)}`;
      ok(r.sc === sc, `${nome}: ${sc}`, r.sc);
      for (const t of trechos) ok(r.lv.includes(t), `${nome}: mostra "${t}"`, r.lv);
      const pequenos = await page.$$eval('#v-det input, #v-det select, #v-det a.go', l => l.filter(e => e.getBoundingClientRect().height < 44).length);
      ok(pequenos === 0, `${id}: campos e links com ≥ 44 px`, pequenos);
    }
  } catch (e) {
    console.log('ERRO ' + e.message); falhas++;
  }
  await browser.close();
  srv.kill();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
})();
