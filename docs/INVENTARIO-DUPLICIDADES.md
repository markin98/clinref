# Inventário de duplicidades e redundâncias

> [!nota] Trazido do PR #23 (fechado sem merge em 2026-12-08). **Os números de linha são da `main` 67a7937, de 2026-12-07**: a migração do Plantão, as fichas e os cards mudaram os arquivos depois disso. Usar como lista do que conferir, achando cada trecho pelo texto. Plano em [`REVISAO-FINAL.md`](REVISAO-FINAL.md).

Levantamento somente leitura sobre a `main` 67a7937 (57 condutas, 50 fichas), feito pelo Codex em
2026-12-07 e conferido por amostragem pelo Claude. É a base da revisão final; nada foi corrigido ainda.
Cada correção vai numa PR própria, conferindo o conteúdo clínico na fonte.

## Doses repetidas (conduta × ficha)

> [!nota] Conferido pelo Claude contra os arquivos: desvenlafaxina (100 × 50 mg), trazodona (600 × 400 mg),
> olanzapina (30 × 20 mg), midazolam IM (15 × 10 mg) e clonazepam (até 6 × 2 mg/dia) batem com o relatório.
> Divergência aqui é só entre conduta e ficha: **qual número está certo se decide na fonte**, não por maioria.

### Escopo e critério
Li `conteudo/README.md` e `farmacos/README.md`; comparei dose declarada em conduta com a linha `dose:` da ficha, sem avaliar correção clínica. Considerei escrita de dose inclusive quando o link da ficha aparece junto; referências que só apontam para a ficha foram excluídas. `farmacos/README.md:3` confirma fonte única; `conteudo/README.md` declara a regra em seu trecho “Uma informação, um lugar”.

### Inventário

| Fármaco | Conduta: arquivo:linha — dose escrita | Ficha: arquivo:linha — dose | Comparação | Sugestão |
|---|---|---|---|---|
| Diazepam | `abstinencia-alcool.md:24` — 10–20 mg VO q1–2h; `:30` — 10 mg EV; `:35` — 10 mg q1–2h | `farmacos/diazepam.md:8` — abstinência 10–20 mg q1–2h | Bate | Apontar para ficha; em `:30`, preservar a via/indicação convulsão se for esquema próprio. |
| Lorazepam | `abstinencia-alcool.md:25` — 1–4 mg | `farmacos/lorazepam.md:8` — abstinência 1–4 mg guiado por CIWA | Bate | Apontar para ficha. |
| Midazolam | `abstinencia-alcool.md:30` — 10 mg IM; `agitacao.md:29,40` — 7,5–15 mg IM; `benzodiazepinicos.md:36` — IM 5–15 mg, EV 2,5–5 mg; `intubacao-sequencia-rapida.md:61` — `{peso:0.1-0.3:mg}`; `parada-cardiorrespiratoria-pos-rce.md:29` — `{peso:0.1-0.2:mg}`; `sedoanalgesia-pos-iot.md:30` — 0,02–0,2 mg/kg/h e fórmula `{peso:0.02-0.2:mL/h:1}`; `:72` — 3–5 mg; `toxindromes-antidotos.md:46` — 2,5–5 mg EV | `farmacos/midazolam.md:8` — agitação 5–10 mg IM; IV 1–2,5 mg titulado | Diverge em parte: IM até 15 excede a faixa de 5–10; via EV e sedação/indução têm contextos distintos da dose resumida na ficha | Manter como esquemas próprios de sedação/indução; apontar para ficha onde repetir dose de agitação. |
| Haloperidol | `agitacao.md:27,38–40` — IM 5 mg; VO 25–50 gotas (≈2,5–5 mg); `antipsicoticos.md:19` — VO 5–20 mg/dia, IM 5 mg, decanoato 1–4 amp/mês | `farmacos/haloperidol.md:8` — VO 2–5→5–10 mg (habitual até 20); IM 2,5–5, repetir; ≈20 mg/24h; decanoato ≈10–15× dose diária VO/mês | Bate para VO/IM; depot em amp/mês não diretamente comparável | Apontar para ficha; avaliar manter referência operacional do depot. |
| Olanzapina | `agitacao.md:30` — IM 10 mg; `antipsicoticos.md:32` — 5–20 mg/dia (até 30 em mania), IM 10 mg; `risco-e-crises.md:55` — 5 mg/dia | `farmacos/olanzapina.md:8` — 5–10→10–20 mg; IM 5–10 mg | Diverge: teto 30 mg em mania excede os 20 mg indicados na ficha; demais doses batem | Apontar para ficha; se os 30 mg forem esquema próprio de mania, explicitar essa exceção também na ficha ou manter com contexto. |
| Clorpromazina | `agitacao.md:31` — 25–50 gotas (≈25–50 mg) VO; `antipsicoticos.md:21` — 25–100 mg 2–4×/dia | `farmacos/clorpromazina.md:8` — 25–50 mg inicial; 300–800 mg/dia; IM 25–50 mg | Diverge/escopo: a faixa por tomada da conduta implica total diário variável e não explicita essa relação; dose inicial coincide | Apontar para ficha ou manter como esquema de agitação com frequência e total diário explicitados. |
| Sertralina | `antidepressivos.md:19` — 50–200 mg/dia | `farmacos/sertralina.md:8` — 25–50→50–200 mg | Bate | Apontar para ficha. |
| Escitalopram | `antidepressivos.md:20` — 10–20 mg/dia | `farmacos/escitalopram.md:8` — 5–10→10–20 mg, máx. 20; >65 anos 10 | Bate, com ressalva etária omitida na conduta | Apontar para ficha. |
| Fluoxetina | `antidepressivos.md:21` — 20–80 mg/dia | `farmacos/fluoxetina.md` — 10–20→20–60 mg, máx. 80 (conferido pelo Claude) | Bate no teto | Apontar para ficha. |
| Paroxetina | `antidepressivos.md:22` — 20–50 mg/dia | `farmacos/paroxetina.md:8` — 10–20→20–50 mg (pânico até 60) | Bate; conduta não registra exceção de pânico | Apontar para ficha. |
| Fluvoxamina | `antidepressivos.md:24` — 50–300 mg/dia | `farmacos/fluvoxamina.md:8` — 50→100–300 mg | Bate | Apontar para ficha. |
| Venlafaxina | `antidepressivos.md:34` — 75–225 mg/dia | `farmacos/venlafaxina.md:8` — XR 37,5–75→75–225 mg; máx. 375 internação | Bate; formulação XR omitida | Apontar para ficha. |
| Desvenlafaxina | `antidepressivos.md:35` — 50–100 mg/dia | `farmacos/desvenlafaxina.md:8` — 50 mg/dia; doses maiores sem ganho consistente | Diverge: conduta permite até 100 mg, ficha diz que doses maiores não têm ganho consistente | Apontar para ficha. |
| Duloxetina | `antidepressivos.md:36` — 30–120 mg/dia | `farmacos/duloxetina.md:8` — 30→60; máx. 120 | Bate | Apontar para ficha. |
| Mirtazapina | `antidepressivos.md:42` — 15–45 mg à noite; `desmame-bzd.md:48` — 7,5–15 mg | `farmacos/mirtazapina.md:8` — 15 mg à noite (idoso 7,5)→15–45 mg | Bate no primeiro; segundo é faixa de transição/insônia menor que a faixa geral | Manter 7,5–15 mg como alternativa de transição contextualizada; apontar para ficha no quadro geral. |
| Bupropiona | `antidepressivos.md:43` — 150–300 mg/dia XR; `tabaco.md:14` — SR 150 mg/dia→150 mg 2×/dia | `farmacos/bupropiona.md:8` — XL 150→300; máx. 450; tabaco SR 150→150 2×/dia | Bate | Apontar para ficha. |
| Trazodona | `antidepressivos.md:44` — 50–100 mg (sono), 300–600 mg (antidepressiva); `desmame-bzd.md:48` — 50–100 mg | `farmacos/trazodona.md:8` — insônia 25–50→50–150 à noite; depressão 150→300–400 mg | Diverge: teto antidepressivo 600 vs 400 mg; faixa de sono da conduta começa acima da dose inicial da ficha | Apontar para ficha; manter dose de transição se esse uso for esquema próprio. |
| Vortioxetina | `antidepressivos.md:45` — 5–20 mg/dia | `farmacos/vortioxetina.md:8` — 10 mg (idoso 5)→5–20 mg | Bate | Apontar para ficha. |
| Amitriptilina | `antidepressivos.md:56` — 25–150 mg à noite | `farmacos/amitriptilina.md:8` — início 10–25; dor 25–75; depressão 150–300 | Diverge por indicação: conduta mistura dor e depressão sem discriminar; 150 mg já é faixa antidepressiva na ficha | Apontar para ficha; manter faixa contextualizada por indicação, se necessário. |
| Nortriptilina | `antidepressivos.md:57` — 25–150 mg/dia; `tabaco.md:15` — 75–100 mg/dia | `farmacos/nortriptilina.md:8` — início 25; alvo 75–150; tabaco 75–100 | Bate | Apontar para ficha. |
| Clomipramina | `antidepressivos.md:58` — 75–250 mg/dia | `farmacos/clomipramina.md:8` — 25→100–250; máx. 250 | Bate | Apontar para ficha. |
| Imipramina | `antidepressivos.md:59` — 75–200 mg/dia | `farmacos/imipramina.md:8` — 25→75–150; máx. 300 internação | Diverge: teto usual da conduta 200 vs 150 na ficha; pode ser faixa própria/indicação | Apontar para ficha e especificar indicação se manter 200. |
| Risperidona | `antipsicoticos.md:30` — 1–6 mg/dia; `risco-e-crises.md:55` — 1–2 mg/dia | `farmacos/risperidona.md:8` — 0,5–1→2–6 mg (prático até 6–8) | Bate | Apontar para ficha. |
| Paliperidona | `antipsicoticos.md:31` — 3–12 mg/dia | `farmacos/paliperidona.md:8` — VO 6 mg (3–12 mg); esquema depot também descrito | Bate | Apontar para ficha. |
| Quetiapina | `antipsicoticos.md:33` — 25–800 mg/dia; também 300 mg XR | `farmacos/quetiapina.md:8` — 25–50 inicial; bipolar 300; mania/esquizofrenia 400–800 | Bate | Apontar para ficha. |
| Lurasidona | `antipsicoticos.md:35` — 40–160 mg/dia | `farmacos/lurasidona.md:8` — bipolar 20–120; esquizofrenia 40–160 | Diverge por indicação: a conduta dá faixa de esquizofrenia como geral e não inclui bipolar 20–120 | Apontar para ficha. |
| Clozapina | `antipsicoticos.md:37` — 12,5–25→200–600 mg/dia; `:72` — reduzir 25 mg/semana | `farmacos/clozapina.md:8` — 12,5→25–50/dia; usual 300–450; máx. 900 | Bate no máximo absoluto, mas a faixa 200–600 não coincide com faixa usual; redução semanal não é comparável à dose de uso | Manter titulação/retirada própria; apontar para ficha no resumo de dose. |
| Aripiprazol | `antipsicoticos.md:47` — 10–30 mg/dia; 2–5 mg adjuvante | `farmacos/aripiprazol.md:8` — psicose 10–15→10–30; adjuvante 2–5→15 | Bate | Apontar para ficha. |
| Clonazepam | `benzodiazepinicos.md:35` — 0,25–2 mg 1–3×/dia; `desmame-bzd.md:22` — 0,5–1 mg equivalente a diazepam 10; `:52` — 2 mg/dia | `farmacos/clonazepam.md:8` — 0,25–0,5 mg 2×/dia→0,5–2 mg/dia; máx. 4 | Diverge: conduta permite até 6 mg/dia pela frequência; linhas de equivalência/desmame são outro contexto | Apontar para ficha no esquema terapêutico; manter conversões identificadas como equivalência. |
| Alprazolam | `benzodiazepinicos.md:37` — 0,25–0,5 mg 2–3×/dia; `desmame-bzd.md:24` — 0,5–1 mg equivalente a diazepam 10 | `farmacos/alprazolam.md:8` — 0,25–0,5 mg 3×/dia→1–4 mg; XR 0,5–1→3–6 | Bate no esquema regular; equivalência é outro contexto | Apontar para ficha; manter equivalência no quadro de desmame. |
| Bromazepam | `desmame-bzd.md:26` — 5–6 mg equivalente a diazepam 10 | `farmacos/bromazepam.md:8` — 1,5–3 mg 2–3×/dia; 3–6 mg/dia | Não comparável: equivalência, não esquema terapêutico | Manter por ser tabela de equivalência. |
| Lorazepam | `benzodiazepinicos.md:38` — 1–2 mg; `emergencias-neuropsiquiatricas.md:55` — 1–2 mg; `desmame-bzd.md:25` — 1 mg equivalente a diazepam 10 | `farmacos/lorazepam.md:8` — 0,5–2 mg 2–3×/dia; abstinência 1–4; catatonia 1–2 repetível | Bate para teste de catatonia; equivalência é outro contexto | Apontar para ficha; manter tabela de equivalência. |
| Zolpidem | `benzodiazepinicos.md:44` — 5–10 mg à noite; `desmame-bzd.md:38,43` — 5–10 mg à noite e exemplos de equivalência | `farmacos/zolpidem.md:8` — 5–10 ao deitar; mulheres/idosos 5; SL 5; CR 6,25/12,5 | Bate | Apontar para ficha; manter equivalência contextualizada. |
| Buprenorfina | `opioides.md:29–31` — 2–4 mg SL→8–16 mg D1; 4–8 mg se abstinência precipitada; 16–24 mg/dia manutenção | `farmacos/buprenorfina.md:8` — indução 2–4→8–16 mg D1; manutenção 16–24 (pode passar) | Bate | Apontar para ficha; manter conduta de resgate como esquema próprio. |
| Metadona | `opioides.md:35,37` — início 10–30, máx. 30–40 D1; manutenção 60–120 mg/dia | `farmacos/metadona.md:8` — mesmos valores | Bate | Apontar para ficha. |
| Naltrexona | `alcool-recaida.md:13` — 50 mg/dia; `opioides.md:44` — 50 mg/dia, iniciar 25 | `farmacos/naltrexona.md:8` — 50 mg/dia, pode iniciar 25 | Bate | Apontar para ficha. |
| Topiramato | `alcool-recaida.md:14` — 25→25–50 mg/sem→100–200 mg/dia | `farmacos/topiramato.md:8` — mesma titulação/faixa | Bate | Apontar para ficha. |
| Dissulfiram | `alcool-recaida.md:15` — 250 mg/dia | `farmacos/dissulfiram.md:8` — 250 mg/dia (125–500) | Bate | Apontar para ficha. |
| Gabapentina | `alcool-recaida.md:16` — 900–1.800 mg/dia | `farmacos/gabapentina.md:8` — 300→900–1.800 mg/dia | Bate | Apontar para ficha. |
| Clonidina | `opioides.md:19` — 0,1 mg q6–8h | `farmacos/clonidina.md:8` — 0,1 mg q6–8h | Bate | Apontar para ficha. |
| Lamotrigina | `estabilizadores-humor.md:27,48–51` — 25→200 mg/dia; tabela de titulação até 200 (ou 300–400 conforme coluna) | `farmacos/lamotrigina.md:8` — semanas 1–6: 25→50→100→200 mg; com valproato metade; com carbamazepina dobro | Bate no esquema-base; tabela contém ajustes por co-medicação | Apontar para ficha, mantendo tabela se os ajustes forem necessários ao fluxo. |
| Valproato/divalproato | `estabilizadores-humor.md:26` — 500–2.000 mg/dia; mania 20–30 mg/kg/dia = 1.400–2.100 mg; nível 50–125 µg/mL | `farmacos/valproato-divalproato.md:8` — 250–500 inicial; mania ataque 20–30 mg/kg; máx. 60 mg/kg; níveis 50–125 | Bate para dose por peso/nível; conduta traz faixa diária fixa e a ficha não explicita faixa-alvo diária | Apontar para ficha ou manter faixa própria da conduta com contexto. |
| Carbamazepina | `estabilizadores-humor.md:28` — 400–1.200 mg/dia | `farmacos/carbamazepina.md:8` — titulação até 400–1.200 mg; nível 4–12 | Bate | Apontar para ficha. |
| Lítio | `estabilizadores-humor.md:17` — 300–1.200 mg/dia | `farmacos/litio.md:8` — início 300 mg 2×/dia, ajuste por litemia; manutenção/mania por nível, sem faixa em mg/dia | Não comparável: conduta dá total diário, ficha usa litemia como alvo e não declara faixa diária | Apontar para ficha e manter faixa se for resumo próprio. |
| Metilfenidato | `psicoestimulantes.md:17–19` — IR 5–20 mg 2–3×/dia (máx ~60); OROS 18–72 mg/dia; linhas de equivalência `:28–31` — 5–20 mg por tomada/18–72 mg OROS | `farmacos/metilfenidato.md:8` — IR 5–10→60; LA 10–20→60; Concerta 18–36→72 | Diverge em parte: IR até 20 mg por tomada não está na dose inicial da ficha; totais máximos batem. LA e OROS batem | Apontar para ficha; manter tabela de equivalência como esquema próprio. |
| Lisdexanfetamina | `psicoestimulantes.md:20,39` — 30–70 mg/dia; início 30 mg | `farmacos/lisdexanfetamina.md:8` — 30→30–70 mg | Bate | Apontar para ficha. |

### Repetições iguais entre condutas

- Diazepam 10 mg: `abstinencia-alcool.md:30,35`, `agitacao.md:32`, `fissura.md:18`; também aparece como parte da faixa 10–20 mg em `abstinencia-alcool.md:24`.
- Midazolam 7,5–15 mg IM: `agitacao.md:29,40` e faixa 5–15 mg em `benzodiazepinicos.md:36`; há também 3–5 mg em `sedoanalgesia-pos-iot.md:72` e `toxindromes-antidotos.md:46` (nesta última EV).
- Olanzapina IM 10 mg: `agitacao.md:30` e `antipsicoticos.md:32`; 5 mg/dia reaparece em `risco-e-crises.md:55` como dose de início.
- Mirtazapina 7,5–15 mg: `desmame-bzd.md:48` e 15 mg inicial em `antidepressivos.md:42` (faixas contextualizadas diferentes).
- Trazodona 50–100 mg: `antidepressivos.md:44` e `desmame-bzd.md:48`.
- Clonidina 0,1 mg q6–8h: `opioides.md:19` também repete as ressalvas de pressão/frequência da ficha.
- Metadona: início 10–30 mg e limite de 30–40 mg no D1 em `opioides.md:35`; manutenção 60–120 mg/dia em `:37` — os mesmos números estão juntos na ficha.
- Nortriptilina 75–100 mg/dia para tabagismo aparece em `tabaco.md:15` e na linha da ficha.

### Divergências

Contagem conservadora: **8 divergências** (contando apenas faixas com diferença numérica explícita, sem contar ausência de contexto, omissão de ressalvas ou casos “não comparáveis”): midazolam (teto IM 15 vs ficha 10), olanzapina (mania 30 vs 20), clorpromazina (faixa por tomada sem total claro vs faixa diária da ficha), desvenlafaxina (100 vs 50), trazodona (600 vs 400 e dose inicial de sono), amitriptilina (25–150 sem separar indicação vs ficha dor 25–75/depressão 150–300), imipramina (200 vs alvo usual 150), e clonazepam (até 6 mg/dia implícitos vs faixa usual 0,5–2 mg/dia). Casos adicionais que pedem harmonização contextual, mas não entram nessa contagem: lurasidona, clozapina, lítio, valproato e metilfenidato; doses em tabelas de equivalência/desmame e esquemas agudos por contexto devem ser mantidas como tais ou comparadas com uma dose contextual equivalente.

Nenhum arquivo do repositório foi alterado; não rodei testes nem build.

## Texto repetido e condutas sobrepostas

### 1. Blocos repetidos ou muito semelhantes

| Referências | Trecho resumido | Sugestão |
|---|---|---|
| conteudo/condutas/emergencias-neuropsiquiatricas.md:34-40 ↔ conteudo/condutas/abstinencia-alcool.md:26 | Wernicke/tiamina: profilaxia e tratamento, incluindo administração antes de glicose; a conduta neuropsiquiátrica contém a explicação completa e a abstinência repete o resumo terapêutico. toxindromes-antidotos.md:50 também repete uma versão resumida no contexto de intoxicação alcoólica. | Manter o bloco completo em emergencias-neuropsiquiatricas; nas outras duas trocar a explicação por link para essa seção/conduta. |
| conteudo/condutas/choque.md:25-34,47-54 ↔ conteudo/condutas/avaliacao-inicial-xabcde.md:92-101 | Classificação do choque e escolha de vasopressor aparecem nas duas; XABCDE ainda repete resumo de primeira escolha e remete à conduta Choque. Doses ignoradas nesta comparação. | choque.md é a dona; substituir a tabela e o resumo de XABCDE por link para Choque. |
| conteudo/condutas/choque.md:47-50 ↔ conteudo/condutas/choque-cardiogenico.md:13-20 | Noradrenalina como primeira linha e dobutamina após correção da PA; a conduta especializada repete princípios gerais, mas acrescenta classificação SCAI e suporte mecânico. | Manter princípios e detalhes gerais em Choque; na especializada deixar o recorte cardiogênico e trocar o resumo farmacológico por link (já existe link para Choque). |
| conteudo/condutas/toxindromes-antidotos.md:46 ↔ conteudo/condutas/agitacao.md:21,48-51 ↔ conteudo/condutas/estimulantes-cannabis.md:14 | Benzodiazepínico como primeira linha para agitação/intoxicação por cocaína ou estimulantes, com antipsicótico reservado à psicose persistente e alerta para hipertermia. | Manter o manejo de intoxicação em Toxíndromes e o quadro geral de escolha em Agitação; reduzir Estimulantes a link e observações específicas da substância. |
| conteudo/condutas/toxindromes-antidotos.md:48 ↔ conteudo/condutas/estabilizadores-humor.md:65-73 ↔ conteudo/condutas/emergencias-neuropsiquiatricas.md:67 | Intoxicação por lítio: hidratação, critérios de diálise e carvão ineficaz aparecem em Toxíndromes e na seção de estabilizadores; Emergências neuropsiquiátricas tem só uma linha de reconhecimento e link interno indireto. | Manter avaliação e tratamento da intoxicação em Estabilizadores (já possui a seção) ou em Toxíndromes, escolhendo uma dona; nos outros locais usar link. O cruzamento atual repete critérios. |
| conteudo/condutas/emergencias-neuropsiquiatricas.md:22-32 ↔ conteudo/condutas/toxindromes-antidotos.md:55 | Síndrome serotoninérgica: clônus/hiperreflexia a distinguem da SNM, com suspensão do agente, benzodiazepínico e resfriamento; resumo terapêutico e distinção aparecem em ambos. | Manter comparação diagnóstica e conduta em Emergências neuropsiquiátricas; em Toxíndromes manter apenas alerta toxicológico e link. |

### 2. Condutas sobrepostas

| Referências | Sobreposição | Sugestão |
|---|---|---|
| conteudo/condutas/choque.md:13-90 ↔ conteudo/condutas/choque-perfusao.md:11-49 | Choque geral e avaliação de perfusão (TEC, PP, lactato, POCUS); a segunda é aprofundamento já anunciado/linkado pela primeira. | Manter como principal + referência, sem duplicar explicações; preservar link. |
| conteudo/condutas/choque.md:25-54 ↔ conteudo/condutas/avaliacao-inicial-xabcde.md:92-101 | Identificação dos tipos de choque e escolha inicial de tratamento; a seção de XABCDE pode apontar à conduta dedicada. | choque.md como dona; trocar a seção de XABCDE por link/contexto mínimo de trauma. |
| conteudo/condutas/choque.md:47-54 ↔ conteudo/condutas/choque-cardiogenico.md:11-33 | Estratégia vasoativa compartilhada; o arquivo especializado acrescenta SCAI e suporte circulatório mecânico. | Manter arquivo especializado como extensão cardiogênica, com decisões gerais remetendo a Choque (link já presente). |
| conteudo/condutas/sindrome-coronariana-aguda.md:13-82 ↔ conteudo/condutas/sindrome-coronariana-aguda-ecg.md:11-77 | Mesmo tema clínico, dividido entre fluxo de SCA/reperfusão e leitura avançada do ECG, com território, padrões de alto risco e diferenciais. | Manter a divisão principal + referência ECG; garantir links nos dois sentidos e retirar eventual repetição de critérios. |
| conteudo/condutas/arritmias-ecg.md:11-87 ↔ conteudo/condutas/arritmias-ecg-referencia.md:11-54 | Manejo de taqui/bradiarritmias versus critérios de ECG, bloqueios e CHA₂DS₂-VA; a principal já aponta para o escore, a de referência cobre bradiarritmias. | Manter como guia de manejo e referência técnica; ligar explicitamente manejo de bradicardia ao bloco de bloqueios e FA ao escore, sem duplicar conteúdo. |
| conteudo/condutas/ave-isquemico.md:13-80 ↔ conteudo/condutas/ave-primeiras-48h.md:11-35 | Conduta aguda até reperfusão versus complicações e cuidados após trombólise nas primeiras 48 h; há detalhe repetido da restrição de antitrombóticos e TC de controle após 24 h. | Manter fases separadas, mas deixar a regra pós-trombólise em um bloco dono e no outro um link; o link da principal já existe. |
| conteudo/condutas/ave-isquemico.md:13-80 ↔ conteudo/condutas/ave-referencia.md:11-61 | Abordagem e reperfusão versus NIHSS, território vascular e mimics; AVE-referencia termina com link para a principal. | Manter complementaridade principal + referência e seus links; não há sobreposição suficiente para fundir. |
| conteudo/condutas/parada-cardiorrespiratoria.md:11-136 ↔ conteudo/condutas/parada-cardiorrespiratoria-pos-rce.md:11-54 | PCR até RCE versus estabilização pós-RCE, investigação e temperatura; compartilham transição e investigação da causa, mas são fases sequenciais. | Manter arquivos separados e adicionar link de transição explícito entre PCR e pós-RCE. |
| conteudo/condutas/benzodiazepinicos.md:13-60 ↔ conteudo/condutas/desmame-bzd.md:15-69 | Visão geral, risco de dependência e princípios de troca/desmame versus conversões e plano detalhado; a primeira já aponta para a segunda. | Manter benzodiazepínicos como visão geral e Desmame BZD como dona do protocolo detalhado; usar link para princípios repetidos. |

**Contagem por item:** item 1: 6 conjuntos de blocos candidatos; item 2: 9 pares de condutas sobrepostas.

Li os READMEs requeridos e comparei as 57 condutas; a pasta está limpa no git status e não alterei arquivos. O inventário separa repetições de conteúdo de extensões complementares e ignora comparação de doses. Não resta trabalho de leitura ou edição neste dispatch.
