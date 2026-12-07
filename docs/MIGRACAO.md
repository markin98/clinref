# Guia de migração — ClinRef novo

Roteiro para terminar a migração dos três guias antigos para o app em `app/`, no Claude Code
no PC. Cada etapa vira um branch e um PR. Escrito em 07/12/2026, junto com o PR #4.

---

## 0. Preparar o PC (uma vez)

```bash
git clone https://github.com/markin98/clinref.git
cd clinref
git checkout app-novo          # ou main, se o PR #4 já tiver sido mergeado
pip install beautifulsoup4     # só o conversor usa; o build não tem dependência
python3 scripts/build.py       # deve terminar com "ok: 19 condutas, 50 fármacos..."
python3 -m http.server 8000    # abrir http://localhost:8000/app/ no navegador
```

Para ver como no celular: no Chrome, F12 → ícone de dispositivo → 390 px de largura.

## 1. Como o app funciona (resumo)

| Peça | Onde | Observação |
|---|---|---|
| Condutas | `conteudo/condutas/<id>.md` | uma por arquivo; regras em `conteudo/README.md` |
| Fichas de fármaco | `farmacos/<nome>.md` | camada de uso obrigatória; "Aprofundar" só em psicofármacos, por enquanto |
| Áreas e pendências | `conteudo/areas.json` | `pendentes` = links para o guia antigo até migrar |
| Escalas e calculadoras | objeto `TOOL` em `app/index.html` | são código, não Markdown |
| Dados do app | `app/dados.js` | **gerado** por `scripts/build.py` — nunca editar à mão |
| Publicação | `.github/workflows/publicar.yml` | a cada push em `main`: gera `dados.js`, carimba a versão e publica no Pages |
| Offline e atualização | `sw.js` + fim de `app/index.html` | teste: `node testes/offline.js` (roda no CI) |
| Conversor | `scripts/converter_guia.py` | seção ou item de guia antigo → `.md` de conduta |

## 2. Regras que valem para todas as etapas

1. **Uma informação, um lugar.** Antes de criar uma conduta, procurar se o tema já existe
   (`grep -ril "<tema>" conteudo/`). Se a dose de um fármaco está na ficha dele, a conduta aponta
   para a ficha (`[haloperidol](#farmaco-haloperidol)`) em vez de repetir o número.
2. **Temas repetidos entre guias** (agitação, abstinência alcoólica, CIWA, Wernicke, distonia,
   SNM, risco suicida): já estão migrados em Psiquiatria/Dependências. Ao migrar Plantão e
   Crítico, **não converter de novo** — comparar com o guia antigo, levar para a conduta existente
   só o que faltar e remover a pendência.
3. **Conferir conteúdo, não só formato.** O conversor é mecânico. Em cada conduta: conferir doses
   contra o guia antigo e contra a diretriz da fonte; corrigir o que estiver desatualizado; trocar
   `fontes:` pela referência real; `status: revisado` só depois disso; `atualizado:` com a data.
4. **Acessibilidade:** não introduzir cor nova sem contraste ≥ 4,5:1 nos dois temas; texto ≥ 13 px;
   alvos de toque ≥ 44 px. Rodar a auditoria (seção 5) antes do PR.
5. **Ao migrar um tema:** apagar a linha dele em `pendentes` de `conteudo/areas.json`.
6. **Build tem que passar.** Ele recusa ficha sem camada de uso, área inexistente e link quebrado.
7. **Decisões já tomadas — não reabrir:**
   - sem marcação "disponível no CERSAM AD";
   - Crítico, Plantão e Psiquiatria **não** viram categorias: o app é organizado por assunto;
   - "Aprofundar" (camada de estudo) só para psicofármacos por enquanto;
   - o docx "Guia PCR Profissional" foi descartado (o Crítico já cobre melhor);
   - do "GUIA_AD" só entra o que tem evidência (fissura já reescrita); nada de clorpromazina ou
     valproato "para fissura".

## 3. Etapas

### Etapa 2 — Dose por peso no app (fazer ANTES de migrar o Crítico)

O Crítico tem ~50 doses que se recalculam pelo peso (`span.wv` no HTML antigo); o conversor marca
cada uma com ⚖ e lista os atributos no terminal. O app ainda não tem esse recurso.

Especificação proposta:
- Sintaxe no Markdown: `{peso:K1[-K2]:UNIDADE[:CASAS][:MAX]}` — ex.: `{peso:1-1.5:mg}`,
  `{peso:0.06:g:1:4.5}` (levetiracetam 60 mg/kg, máx 4,5 g).
- Sem peso informado, mostra `1–1,5 mg/kg`; com peso, mostra `70–105 mg (1–1,5 mg/kg)`.
- Campo "Peso (kg)" no topo de qualquer conduta que tenha `{peso…}`, lembrado entre telas
  (localStorage) e com botão para limpar. O valor aparece como chip no cabeçalho.
- `scripts/build.py` valida a sintaxe; a função `md()` de `app/index.html` faz a troca.

### Etapa 3 — Emergência e reanimação, cardio, neuro e tox (guia Paciente Crítico)

| Seção antiga (`#id`) | Conduta nova (slug) | Área |
|---|---|---|
| `xabcde` | `avaliacao-inicial-xabcde` | emerg |
| `pcr` | `parada-cardiorrespiratoria` | emerg |
| `choque` | `choque` | emerg |
| `iot` | `intubacao-sequencia-rapida` | emerg |
| `sedacao` | `sedoanalgesia-pos-iot` | emerg |
| `vm` | `ventilacao-mecanica-inicial` | emerg |
| `ecg` | `arritmias-ecg` | cardio |
| `sca` | `sindrome-coronariana-aguda` | cardio |
| `ave` | `ave` | neuro |
| `tox` | `toxindromes-antidotos` | tox |
| `escalas` | → ferramentas (Glasgow, RASS etc.) no objeto `TOOL` | — |

```bash
python3 scripts/converter_guia.py critico pcr parada-cardiorrespiratoria "Parada cardiorrespiratória" emerg 1
```

Seções longas (VM, choque) podem virar mais de uma conduta se ficarem com mais de ~3 telas.

### Etapa 4 — Guia de Plantão

Cada seção do Plantão é um pacote de itens dobráveis; **cada item vira uma conduta**:

```bash
python3 scripts/converter_guia.py plantao neu --listar
python3 scripts/converter_guia.py plantao "neu:Hipertensão intracraniana" hipertensao-intracraniana "Hipertensão intracraniana" neuro 3
```

| Seção antiga | Área | Atenção |
|---|---|---|
| `card` | cardio | aminas vasoativas: cruzar com o Crítico (choque) — um lugar só |
| `res`, `air` | resp | via aérea/sedação: cruzar com `intubacao-sequencia-rapida` |
| `neu` | neuro | agitação, abstinência, CIWA, distonia, SNM, pós-tentativa **já existem** em psiq/dep — só completar |
| `gas` | gi | |
| `ren` | renal | DHE: as contas vão para calculadoras (etapa 5) |
| `inf` | infecto | |
| `div`, `pal` | pal | |
| `apresentacoes` | fichas | criar ficha (só camada de uso) para fármaco citado em ≥ 2 condutas; o resto pode ficar numa conduta "Apresentações disponíveis" |
| `calc` | ferramentas | etapa 5 |

### Etapa 5 — Escalas e calculadoras

- Migrar as calculadoras do Plantão (`#calc`: DHE, dengue, TFG, infusões) e as escalas do Crítico
  para `TOOL` em `app/index.html`, no padrão das que já existem (CIWA-Ar, PHQ-9): resultado fixo
  embaixo, `aria-live`, botões ≥ 44 px.
- Escalas novas sugeridas (uso livre): COWS, AUDIT/AUDIT-C, ASSIST (OMS), GAD-7, C-SSRS.
- Checklists DSM (material do CERSAM): episódio depressivo, mania/hipomania, TAG, pânico, TEPT,
  insônia — no molde do checklist de transtorno por uso (`TOOL.tus`), critérios **parafraseados**
  (o repositório é público).
- Lista "Formulários DSM": corrigir GAGE → **CAGE** e PANS → **PANSS**; **"SGIT" não foi
  identificado — perguntar ao Markim** antes de incluir.

### Etapa 6 — Troca da página inicial

Offline, ícone próprio do app (`app/manifest.webmanifest`) e atualização sozinha já foram feitos
na Etapa 1b (PR #6).

- `manifest-clinref.webmanifest`: `start_url` apontando para `app/`.
- `index.html` da raiz passa a abrir o app; os guias antigos vão para um link "Versão anterior".
- Só depois de **todas** as pendências de `areas.json` zeradas: arquivar `guias/` (mover para
  `arquivo/`) e remover as linhas "guia anterior".

## 4. Prompts prontos para o Claude Code

Colar um por vez, na pasta do repositório:

> **Etapa 2:** Leia `docs/MIGRACAO.md` e `conteudo/README.md`. Implemente a dose por peso da
> Etapa 2 em `app/index.html` e `scripts/build.py`, com uma conduta de teste. Rode o build e a
> auditoria da seção 5 e abra um PR.

> **Etapa 3:** Leia `docs/MIGRACAO.md`. Migre a seção `pcr` do guia Paciente Crítico seguindo a
> tabela da Etapa 3 e as regras da seção 2: converta, revise doses e fontes, converta as doses
> por peso para `{peso…}`, apague a pendência em `areas.json`, rode o build e a auditoria. Depois
> repita para as outras seções da tabela, um commit por conduta, e abra um PR.

> **Etapa 4:** Leia `docs/MIGRACAO.md`. Migre a seção `<id>` do Plantão, item por item, cruzando
> com as condutas que já existem (regra 2 da seção 2). Um commit por conduta; PR no fim da seção.

## 5. Conferência antes de cada PR

```bash
python3 scripts/build.py
pip install playwright && playwright install chromium   # uma vez
npm i axe-core                                           # uma vez
```

Pedir ao Claude Code: "abra `app/index.html` no Playwright a 390 px, nos temas claro e escuro,
em cada conduta nova, tire screenshots e rode o axe-core (wcag2a, wcag2aa); corrija o que aparecer".
O objetivo é zero violações — o app saiu do PR #4 assim.
