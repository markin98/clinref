/* Service worker — guarda o site no aparelho para funcionar sem sinal e se atualiza sozinho.
   Páginas e manifests: rede primeiro (até ESPERA ms); sem sinal, a cópia guardada.
   Endereço com versão (dados.js?v=<commit>): a cópia daquela versão, se houver; senão, como página.
   Ícones e fontes: cópia guardada primeiro (não mudam).
   VERSAO é trocada pelo commit no workflow de publicação; cada publicação renova a cópia completa. */
const VERSAO = '__VERSAO__';
const CACHE = 'clinref-' + VERSAO;
const ESPERA = 3000;
const ARQUIVOS = [
  './', './index.html',
  './manifest-clinref.webmanifest','./icones/clinref.svg','./icones/clinref-192.png','./icones/clinref-512.png',
  './app/', './app/index.html', './app/dados.js?v=' + VERSAO, './app/manifest.webmanifest', './app/fontes/figtree.woff2',
  './arquivo/paciente_critico/guia_bolso_paciente_critico.html',
  './arquivo/paciente_critico/manifest-critico.webmanifest',
  './arquivo/paciente_critico/icones/critico-192.png','./arquivo/paciente_critico/icones/critico-512.png','./arquivo/paciente_critico/icones/critico.svg',
  './arquivo/plantao/guia_bolso_plantao.html',
  './arquivo/plantao/manifest-plantao.webmanifest',
  './arquivo/plantao/icones/plantao-192.png','./arquivo/plantao/icones/plantao-512.png','./arquivo/plantao/icones/plantao.svg',
  './arquivo/psiquiatria/guia_bolso_psiquiatria.html',
  './arquivo/psiquiatria/manifest-psiquiatria.webmanifest',
  './arquivo/psiquiatria/icones/psiquiatria-192.png','./arquivo/psiquiatria/icones/psiquiatria-512.png','./arquivo/psiquiatria/icones/psiquiatria.svg'
];

self.addEventListener('install', e => {
  /* cache: 'reload' evita copiar do cache HTTP do navegador uma versão já velha */
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks =>
    Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

function guardar(req, r) {
  if (r.ok || r.type === 'opaque') {
    const copia = r.clone();
    caches.open(CACHE).then(c => c.put(req, copia));
  }
  return r;
}

/* Rede primeiro; se demorar mais que ESPERA ou falhar, a cópia guardada.
   A busca continua mesmo depois do prazo e atualiza a cópia para a próxima abertura. */
function redePrimeiro(e) {
  const req = e.request;
  /* no-cache: confere com o servidor em vez de usar o cache HTTP (o Pages guarda por 10 min).
     Navegação não aceita ser recriada com opções; por isso a busca vai pela URL. */
  const busca = req.mode === 'navigate'
    ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    : new Request(req, { cache: 'no-cache' });
  const rede = fetch(busca).then(r => {
    /* navegação não pode receber resposta redirecionada (ex.: /app → /app/): devolve o redirect */
    if (req.mode === 'navigate' && r.redirected) return Response.redirect(r.url, 301);
    return guardar(req, r);
  });
  try { e.waitUntil(rede.catch(() => {})); } catch (_) { /* evento já encerrado: segue sem */ }
  const guardada = () => caches.match(req, { ignoreSearch: true });
  return new Promise(resolve => {
    let feito = false;
    const usarGuardada = () => guardada().then(hit => {
      if (hit && !feito) { feito = true; resolve(hit); }
      return hit;
    });
    const t = setTimeout(usarGuardada, ESPERA);
    rede.then(r => {
      clearTimeout(t);
      if (feito) return;
      if (r.ok || r.type === 'opaque' || r.type === 'opaqueredirect' || r.status < 400) { feito = true; resolve(r); return; }
      /* erro do servidor (ex.: Pages fora do ar): a cópia guardada, se houver; senão, o erro */
      guardada().then(hit => { if (!feito) { feito = true; resolve(hit || r); } });
    })
      .catch(() => { clearTimeout(t); usarGuardada().then(hit => {
        if (!hit && !feito) { feito = true; resolve(Response.error()); }
      }); });
  });
}

function guardadaPrimeiro(req) {
  return caches.match(req).then(hit => hit || fetch(req).then(r => guardar(req, r)));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mesmoSite = url.origin === self.location.origin;
  /* sem carimbo (rodando no PC, antes da publicação) sempre vai à rede, para ver o build novo */
  if (mesmoSite && url.searchParams.has('v') && !VERSAO.startsWith('__')) {
    /* a página da versão X pede dados.js?v=X: a cópia exata é sempre a certa, sem esperar a rede */
    e.respondWith(caches.match(req).then(hit => hit || redePrimeiro(e)));
  } else if (mesmoSite && (req.mode === 'navigate' || /\.(html|js|json|webmanifest)$|\/$/.test(url.pathname))) {
    e.respondWith(redePrimeiro(e));
  } else {
    /* ícones, fontes e o que vier de fora (as fontes do Google dos guias antigos) */
    e.respondWith(guardadaPrimeiro(req));
  }
});
