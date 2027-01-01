# ClinRef

## App ClinRef — `app/`

Um app único, organizado por assunto, com busca, favoritos, escalas que calculam e tema que segue
o celular. Fica em `https://SEU-USUARIO.github.io/clinref/`. Os três guias antigos saíram em 2027-01; estão no histórico do git.

- **Conteúdo:** `conteudo/condutas/*.md` (uma conduta por arquivo) e `farmacos/*.md` (uma ficha por
  fármaco). Como escrever: `conteudo/README.md` e `farmacos/README.md`.
- **Build e publicação:** `python3 scripts/build.py` gera `app/dados.js` (não versionado). A cada
  push na `main`, o GitHub Actions (`.github/workflows/publicar.yml`) gera o arquivo e publica o site
  — dá para editar um `.md` pelo celular, no próprio site do GitHub, e o app se atualiza.
- **Sem sinal e atualização:** depois da primeira visita o app abre sem internet. Com sinal, sempre
  busca a versão publicada (espera até 3 s; depois disso, abre a cópia do aparelho). Se ficou aberto
  em segundo plano, recarrega sozinho ao voltar quando há versão nova — menos no meio de uma escala.
  Teste: `node testes/offline.js` (roda no CI a cada PR).
- **Migrado até agora:** Psiquiatria (13 condutas), Dependências (6) e 50 fichas de fármaco.

---

# Como publicar no GitHub Pages

## Passo a passo

1. Crie uma conta em **github.com** (gratuita).
2. Clique em **New repository**. Nome do repositório: `clinref`. Marque **Public** e crie.
3. Na página do repositório: **Add file → Upload files**. Arraste **todo o conteúdo desta pasta**,
   incluindo a subpasta `icones`. Clique em **Commit changes**.
4. Vá em **Settings → Pages**. Em *Source*, escolha **GitHub Actions**. Cada push na `main` publica
   o site sozinho (workflow **Publicar**); para publicar na hora, rode o workflow em **Actions**.
5. Aguarde 1 a 2 minutos. O endereço será:
   `https://SEU-USUARIO.github.io/clinref/`

## No celular

1. Abra esse endereço no **Chrome**.
2. Toque num guia.
3. Menu ⋮ → **Adicionar à tela inicial**.
4. O atalho aparece com o ícone próprio do guia e abre em tela cheia, sem barra do navegador.

Repita para os três. A página inicial (`index.html`) também pode ser adicionada: vira um atalho único
chamado **ClinRef**, que leva aos três guias.

## Funciona sem sinal

Depois da primeira visita, os guias ficam guardados no aparelho e abrem
mesmo sem internet — inclusive em plantão sem cobertura.
Com sinal, a versão nova publicada aparece sozinha na próxima abertura.

## Se quiser deixar privado

O GitHub Pages em repositório público deixa os arquivos acessíveis a quem tiver o link.
Não há dado de paciente aqui, mas se preferir restringir, alternativas são o
Netlify (com proteção por senha) ou manter os arquivos apenas no aparelho.

## Conteúdo desta pasta

- `index.html` — página inicial, que leva ao app
- `sw.js` — faz funcionar sem internet
- `manifest-clinref.webmanifest` e `icones/` (raiz) — atalho da página inicial
- `farmacos/`, `procedimentos/`, `escalas/` — fichas estruturadas (fármaco, conduta/
  procedimento, escala clínica), compartilhadas — cada item tem uma única ficha, nunca uma cópia por guia
- `referencias/` — registro central das fontes usadas nas fichas (`fontes.md`), citadas
  por chave em vez de reescritas por extenso em cada arquivo

## Atualizar depois

Faça o push (ou edite pelo site do GitHub) na `main`: o workflow **Publicar** gera os dados e
publica. No celular, a versão nova aparece na próxima abertura com sinal.
