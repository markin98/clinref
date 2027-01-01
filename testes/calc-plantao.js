// Teste das calculadoras do plantão (dengue, TFG, infusão contínua, gotejamento, QTc, PAM).
// Os valores esperados foram conferidos à mão a partir das fórmulas citadas em cada ferramenta: se uma conta mudar no app, este teste falha.
//
// Uso:  npm i --no-save playwright && npx playwright install chromium
//       node testes/calc-plantao.js
// CHROME=<caminho do chrome.exe> usa um Chromium já instalado.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const REPO = path.resolve(__dirname, '..'), PORTA = 8134, BASE = `http://localhost:${PORTA}`;
const PY = process.platform === 'win32' ? 'python' : 'python3';
let falhas = 0;
const ok = (c, msg, visto) => { console.log((c ? 'ok    ' : 'FALHA ') + msg + (c || visto === undefined ? '' : ` — veio: ${JSON.stringify(visto)}`)); if (!c) falhas++; };

// [ferramenta, campos preenchidos, resultado em destaque, trechos que a explicação precisa ter]
const CASOS = [
  // 70 kg: 60 × 70 = 4200; ⅓ = 1400; C: 700 na 1ª h; 1750 em 6 h (292 mL/h) e em 8 h (219 mL/h); D: 1400
  ['dengue', { peso: 70 }, '4.200 mL/dia', ['1.400 mL (⅓)', '1ª hora: 700 mL', '1.750 mL em 6 h (292 mL/h)', '(219 mL/h)', '1.400 mL em até 20 min']],
  // mulher 60 a, Cr 1,0: 142 × (1/0,7)^−1,2 × 0,9938^60 × 1,012 = 64,5; CG (80 × 60)/72 × 0,85 = 56,7
  ['tfg', { cr: 1, idade: 60, sexo: 'f', peso: 60 }, '64', ['G2', 'Cockcroft-Gault: 57 mL/min']],
  // homem 50 a, Cr 0,8: 142 × (0,8/0,9)^−0,302 × 0,9938^50 = 107,8
  ['tfg', { cr: 0.8, idade: 50, sexo: 'm' }, '108', ['G1', 'informe o peso']],
  // 0,2 × 70 × 60 / 16 = 52,5 mL/h; 14 mcg/min
  ['infusao', { peso: 70, conc: 16, dose: 0.2 }, '52,5 mL/h', ['14 mcg/min']],
  // 21 × 16 / 60 / 70 = 0,08 mcg/kg/min; 5,6 mcg/min
  ['infusao', { peso: 70, conc: 16, taxa: 21 }, '0,08', ['5,6 mcg/min']],
  // 1000 mL / 8 h = 125 mL/h; 41,7 gotas
  ['gotejamento', { vol: 1000, h: 8 }, '125 mL/h', ['42 gotas/min', '125 microgotas/min']],
  // RR 0,667 s: 400/0,8165 = 490; 400/0,8736 = 458
  ['qtc', { qt: 400, fc: 90 }, '490 ms', ['Fridericia: 458 ms']],
  // RR 0,6 s: 440/0,7746 = 568; 440/0,8434 = 522
  ['qtc', { qt: 440, fc: 100 }, '568 ms', ['Fridericia: 522 ms', 'Acima de 500 ms']],
  // exemplo do próprio artigo do PREVENT: mulher de 50 anos, DCVA em 10 anos = 3,6% (IMC não entra nesta equação)
  ['prevent', { sexo: 'f', idade: 50, ct: 240, hdl: 55, pas: 160, tfg: 90, antiHas: 1 }, '3,6%', ['Risco baixo']],
  ['prevent', { sexo: 'm', idade: 70, ct: 260, hdl: 35, pas: 170, tfg: 45, fuma: 1, dm: 1 }, '31,3%', ['Risco alto', 'Com diabetes']],
  ['prevent', { sexo: 'm', idade: 80, ct: 200, hdl: 50, pas: 120, tfg: 90 }, '—', ['idade (30 a 79)']],
  // exemplo da tabela S12A: 50 anos, CT 200, HDL 45, PAS 160 tratada, diabetes, TFG 90 → DCVA 9,2% (mulher) e 10,2% (homem)
  ['prevent', { sexo: 'f', idade: 50, ct: 200, hdl: 45, pas: 160, tfg: 90, antiHas: 1, dm: 1 }, '9,2%', ['Com diabetes']],
  ['prevent', { sexo: 'm', idade: 50, ct: 200, hdl: 45, pas: 160, tfg: 90, antiHas: 1, dm: 1 }, '10,2%', ['Risco intermediário']],
  ['prevent', { sexo: 'm', idade: 50, ct: 200, hdl: 45, pas: 201, tfg: 151 }, '—', ['PAS (90 a 200)', 'TFG (15 a 150)']],
  // homem 170 cm: 50 + 0,91 × 17,6 = 66,0 kg; mulher 160 cm: 45,5 + 0,91 × 7,6 = 52,4 kg
  ['vc', { sexo: 'm', alt: 170 }, '396 mL', ['66 kg', '264–528 mL', '396–528 mL']],
  ['vc', { sexo: 'f', alt: 160 }, '314 mL', ['52,4 kg', '210–419 mL']],
  ['vc', { sexo: 'm', alt: 1.7 }, '—', ['centímetros']],
  ['pam', { pas: 120, pad: 80 }, '93 mmHg', ['PAS + 2 × PAD']],
  ['pam', { pas: 80, pad: 50 }, '60 mmHg', ['abaixo de 65']],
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
        else await page.fill(sel, String(v));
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
