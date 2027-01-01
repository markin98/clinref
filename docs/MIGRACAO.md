# Guia de migração — ClinRef novo

> **Concluída (2027-01-01):** os guias antigos (`arquivo/`) e o conversor foram removidos; ficam no histórico do git. O que segue é registro.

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
3. **Atualizar pela diretriz vigente, sempre com a fonte.** O conversor é mecânico. Em cada
   conduta: conferir doses e recomendações contra o guia antigo e contra a diretriz vigente; onde
   ela mudou, atualizar o texto, **desde que a fonte tenha sido aberta e o trecho conferido**. Cada
   mudança vai listada no PR (antes → depois, fonte com link). *Decisão do Markim (2026-12-08):*
   **sem fonte, sai** — antes de tirar, sempre procurar outra fonte aberta (bula FDA, ficha técnica
   europeia, NICE, PMC/Europe PMC, consenso aberto); só se nenhuma confirmar, o trecho sai do texto e
   vai no PR como "removido sem fonte". O que ficar sem fonte (não achou, ou não deu para abrir) entra
   no mesmo PR na lista única da seção 6 de `docs/REVISAO-FINAL.md`.
   `fontes:` cita pelas **chaves** do registro central `referencias/fontes.md`, que guarda o link de
   cada fonte (ver `referencias/README.md`); `status: revisado` só com todas as doses conferidas em
   fonte aberta, senão `migrado`; `atualizado:` com a data.
   *Decisão do Markim (2026-12-07), reafirmada em 2026-12-08: "atualizar pela diretriz sempre".* Antes
   disso a regra era migração fiel; as sugestões listadas nos PRs #12–#15, #24 e #27–#30 (migrados
   ainda pela regra antiga) entram num lote próprio de atualização.
   **Noradrenalina:** manter as duas apresentações como opção (2 mg/mL em ampola de 4 mL e
   4 mg/4 mL), com a diluição de cada uma.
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

### Etapa 2 — Dose por peso no app ✔ (PR #7)

Feita. Sintaxe e exemplos em `conteudo/README.md` (`{peso:K1[-K2]:UNIDADE[:CASAS][:MAX]}`).

- Sem peso, a conduta mostra a dose por kg; com peso, a conta e a dose por kg entre parênteses.
- Campo "Peso do paciente" no topo de toda conduta com `{peso…}`; chip "Peso N kg" no cabeçalho.
- **O peso vale entre telas, mas expira em 12 h** — o peso do paciente de ontem não vira a conta de
  hoje sem ninguém ver. Fora de 30–250 kg, avisa e não calcula.
- `{peso…}` só funciona em condutas; o build recusa em ficha e recusa sintaxe errada.
- O conversor já transforma cada `span.wv` do guia antigo em `{peso…}` (os 51 do Crítico passam
  na validação). Na migração, conferir a unidade e o texto em volta.
- Testes: `testes/test_build.py` (validação) e `testes/peso.js` (navegador); rodam no CI.

### Etapa 3 — Emergência e reanimação, cardio, neuro e tox (guia Paciente Crítico)

Primeira onda ✔ (PRs #12–#15): XABCDE, PCR (+ pós-RCE), choque (+ perfusão, cardiogênico), IOT,
sedoanalgesia, VM, arritmias/ECG (+ referência), SCA (+ ECG). As sugestões de atualização por
diretriz ficaram listadas nesses PRs, para decisão.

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
| `apresentacoes` | `apresentacoes-ampolas` (emerg) → fichas | *Decisão do Markim (2026-12-08):* a tabela entra já como conduta; depois, fichas de emergência (só camada de uso) em lotes por grupo para os fármacos citados em ≥ 2 condutas, e cada lote tira suas linhas da conduta. *Ampliada pelo Markim (2026-12-08):* ficha para todo fármaco citado em ≥ 2 condutas, também fora da tabela de ampolas (corticoides, antitrombóticos, analgésicos, antimicrobianos e demais), em lotes por grupo |
| `calc` | ferramentas | etapa 5 |

### Etapa 5 — Escalas e calculadoras

- Migrar as calculadoras do Plantão (`#calc`: DHE, dengue, TFG, infusões) e as escalas do Crítico
  para `TOOL` em `app/index.html`, no padrão das que já existem (CIWA-Ar, PHQ-9): resultado fixo
  embaixo, `aria-live`, botões ≥ 44 px.
- Escalas novas sugeridas (uso livre): COWS, AUDIT/AUDIT-C, ASSIST (OMS), GAD-7, C-SSRS.
- Checklists DSM (material do CERSAM): episódio depressivo, mania/hipomania, TAG, pânico, TEPT,
  insônia — no molde do checklist de transtorno por uso (`TOOL.tus`), critérios **parafraseados**
  (o repositório é público).
- Lista "Formulários DSM": corrigir GAGE → **CAGE** e PANS → **PANSS**; **"SGIT" sai da lista**
  (o Markim não identificou o que era).

### Etapa 6 — Troca da página inicial

Concluída nesta etapa: a raiz abre o app, o atalho instalado inicia em `app/`, e os guias antigos
foram movidos para `arquivo/`. Os links históricos e o cache offline apontam para o novo local.
As áreas de `conteudo/areas.json` não têm pendências.
## 4. Prompts prontos para o Claude Code

Colar um por vez, na pasta do repositório:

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

## 6. Evoluções planejadas do app

Estas ideias ficam para uma etapa própria, depois da mudança global de cores por categoria:

- **Condutas recolhíveis:** cada título de seção agora abre e fecha seu conteúdo em um card; nenhum card nasce
  aberto, e a busca abre o que tem o termo.
- **Estrutura mínima comum:** revisar as condutas migradas e propor uma ordem-base de seções e um
  conjunto mínimo de títulos reutilizáveis. Na revisão e padronização final, analisar e corrigir
  duplicidades e redundâncias. Seções específicas continuam opcionais; fechar o padrão antes de
  reorganizar o conteúdo clínico. Plano em [`REVISAO-FINAL.md`](REVISAO-FINAL.md) (inclui a proposta do PR #23).
