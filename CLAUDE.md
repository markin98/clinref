# ClinRef — instruções para o Claude Code

Guias clínicos de bolso do Markim (uso pessoal, publicados no GitHub Pages). Em migração dos três
guias HTML antigos (`arquivo/`) para um app único (`app/`).

- **Leia primeiro:** `docs/MIGRACAO.md` (roteiro e decisões já tomadas), `conteudo/README.md`
  (como escrever condutas) e `farmacos/README.md` (fichas de fármaco).
- Conteúdo é Markdown em `conteudo/condutas/` e `farmacos/`. **`app/dados.js` é gerado** por
  `python3 scripts/build.py` (não é versionado; a publicação gera o seu) — nunca editar à mão;
  rodar o build depois de qualquer mudança.
- Offline e atualização: `sw.js` + bloco final de `app/index.html`. Mexeu neles, ou no que o app
  carrega? Rodar `node testes/offline.js` (também roda no CI). Arquivo novo que o app precisa sem
  sinal entra em `ARQUIVOS` do `sw.js`.
- Uma informação, um lugar: não duplicar doses entre condutas; apontar para a ficha do fármaco.
- Fontes: só pelas chaves de `referencias/fontes.md` (com link); ver `referencias/README.md`.
- Conteúdo clínico: conferir dose e indicação contra a fonte; não inventar referência.
- Português do Brasil, tom direto. Negrito só no que muda conduta.
- Acessibilidade: contraste ≥ 4,5:1 (claro e escuro), texto ≥ 13 px, alvos ≥ 44 px.
- Trabalhar em branch e abrir PR; não commitar direto em `main`.
