// Resultado de calculadora: um item por linha. "150 mL de NaCl 3%: +1,8 · 1 L de SF…" parecia conta.
// Lê o código de todo `conta(...)`, então cobre também os ramos que nenhum teste preenche.
const fs = require('fs'), path = require('path');
const app = fs.readFileSync(path.resolve(__dirname, '../app/index.html'), 'utf8');

// Do "conta(" até fechar a última chave do corpo, contando chaves.
function corpo(i) {
  let n = 0;
  for (let j = app.indexOf('{', app.indexOf(')', i)); j < app.length; j++) {
    if (app[j] === '{') n++;
    else if (app[j] === '}' && !--n) return app.slice(i, j + 1);
  }
  throw new Error('conta( sem fim');
}

const contas = [...app.matchAll(/\bconta\(v\)\{/g)].map(m => corpo(m.index));
let falhas = 0;
for (const c of contas) {
  const ruim = c.split('\n').find(l => l.includes('·'));
  if (ruim) { falhas++; console.log('FALHA item separado por "·" (use <br>): ' + ruim.trim().slice(0, 140)); }
}
// Sem isto o teste passaria calado se o formato das calculadoras mudasse.
if (contas.length < 15) { falhas++; console.log(`FALHA achei só ${contas.length} calculadoras`); }
console.log(falhas ? `${falhas} falha(s)` : `Tudo certo (${contas.length} calculadoras)`);
process.exit(falhas ? 1 : 0);
