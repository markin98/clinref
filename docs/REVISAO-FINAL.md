# Revisão final — padronização, duplicidades e apresentações

Plano da última etapa, depois de fechadas as fichas e a atualização por diretriz. Junta a proposta do
PR #23 (fechado sem merge em 2026-12-08), as decisões do Markim sobre ela e o que foi ficando para
esta etapa. Nada daqui muda dose sem conferir na fonte (`referencias/fontes.md`).

## 1. Estrutura comum das condutas

### Decisões já tomadas (Markim, 2026-12-07 e 2026-12-08)

- **Tipos:** Protocolo, Classe de fármacos e Referência. O tipo **Agrupadora foi rejeitado**.
- **Quadros bem diferentes viram condutas próprias**, não uma conduta com muitos cards (seção 2).
  Protocolo integrado com ramos (PCR, IOT, arritmias, AVE) pode manter os ramos juntos.
- **Títulos aprovados:** **Destino** e **Sinais de alerta** (no lugar de "O que vigiar"). Os outros títulos
  fixos da tabela abaixo ainda precisam de revisão.
- **Build:** campo `tipo:` no cabeçalho e avisos **não bloqueantes** aprovados.

### Regras comuns propostas (a confirmar na revisão)

1. **Abertura:** uma frase antes do primeiro `##` dizendo quando usar a conduta.
2. **O primeiro card é o que se faz primeiro.** Ele abre sozinho; o que é consulta vai para depois.
3. **De 2 a 7 cards.** Mais que isso, juntar seções afins e dividir por dentro com `###`. Conduta curta
   demais para 2 cards pode ficar sem `##`.
4. **Títulos fixos para funções que se repetem**; complemento depois de travessão pode
   ("Reconhecer — até 10 s").
5. **Dose mora na ficha do fármaco.** A conduta aponta para `#farmaco-<ficha>` e só escreve a dose quando
   não há ficha ou quando o esquema é próprio da conduta.
6. **Última seção, quando houver:** "Em outras condutas", com links para as condutas vizinhas.

### Títulos fixos

| Função | Título | Hoje aparece como | Situação |
|---|---|---|---|
| Identificar o quadro, gravidade, o que exclui | Reconhecer | Reconhecimento, Critérios, Definições | a revisar |
| O que fazer, em ordem | Conduta | Passo a passo, Primeiros 10 minutos, Tratamento | a revisar |
| Para onde vai o paciente | **Destino** | Quando internar, Interna ou vai para casa, Gatilho e alta | aprovado |
| Complicações e piora a vigiar | **Sinais de alerta** | O que vigiar, Complicações | aprovado |
| Acompanhamento depois | Seguimento | Seguimento, Profilaxia secundária | a revisar |
| Escolher entre opções | Escolha rápida | Escolha rápida pelo sintoma/contexto | a revisar |
| Trocar ou suspender | Troca e desmame | Troca, Suspensão e desmame | a revisar |
| Exames e cuidados durante o uso | Monitorização | Monitorização e contraindicações | a revisar |
| Links para condutas vizinhas | Em outras condutas | Em outras condutas | a revisar |

### Ordem-base por tipo (proposta do #23)

- **Protocolo:** Reconhecer → Conduta (pode virar vários cards por cenário) → Sinais de alerta → Destino →
  Em outras condutas.
- **Classe de fármacos:** um card por subclasse ou droga → Escolha rápida (pode subir para o primeiro card) →
  Troca e desmame → Monitorização → Em outras condutas.
- **Referência:** um card por tabela ou critério, o mais consultado primeiro; "Em outras condutas" no fim,
  apontando para o protocolo que a usa.

A classificação de cada conduta do #23 (57 condutas, antes da migração do Plantão) tem de ser refeita
sobre as 106 atuais.

### Casos que pedem mais que renomear

- `intubacao-sequencia-rapida` (11 cards → até 7, juntando preparação e confirmação).
- `alcool-recaida`, `olho-vermelho`, `tabaco` (sem `##`): ganham cards ou ficam corridas.
- `antimicrobianos-ev` e `ist` (seção "Doses"): conferir com as fichas.

### Como executar

1. `conteudo/README.md` ganha as regras, os títulos e os tipos; o cabeçalho ganha `tipo:`.
2. O build passa a avisar (sem falhar): sem frase de abertura, mais de 7 cards, título fixo com outro nome.
3. Ajuste em lotes por área, só de forma (renomear, reordenar, abertura, juntar cards), sem mudar texto
   clínico. Um PR por lote, com o antes e depois dos títulos.

## 2. Condutas que reúnem quadros diferentes → condutas próprias

Primeiro caso: `toxindromes-antidotos` (cada intoxicação ou síndrome com conduta própria). Depois, os
outros agrupamentos (alguns já separados em cards no #34):

`emergencias-neuropsiquiatricas`, `estimulantes-cannabis`, `orl-oftalmo-pele`, `colica-nefretica-gota`,
`constipacao-diarreia-colera-rabdomiolise`, `neutropenia-febril-lise-tumoral`, `sindromes-febris`.
IST e ITU são abordagens sindrômicas coerentes (ficam), mas nefrolitíase é diagnóstico à parte; olho
vermelho é tema próprio.

Sobreposições a resolver junto, escolhendo uma conduta dona e trocando as outras por link:

- Lítio: `toxindromes-antidotos` × `estabilizadores-humor`.
- Síndrome serotoninérgica: `toxindromes-antidotos` × `emergencias-neuropsiquiatricas`.
- Cocaína: `toxindromes-antidotos` × `estimulantes-cannabis` (× `agitacao`).
- Wernicke: **resolvido no #44** — esquema só em `emergencias-neuropsiquiatricas`.
- Nefrolitíase: `itu` × `colica-nefretica-gota`.

## 3. Duplicidades e redundâncias

Base: [`INVENTARIO-DUPLICIDADES.md`](INVENTARIO-DUPLICIDADES.md) (do #23; linhas de 2026-12-07):

- **Doses repetidas conduta × ficha** (psicofármacos): apontar para a ficha. **8 divergências** a decidir
  na fonte, não por maioria: midazolam IM, olanzapina na mania, clorpromazina, desvenlafaxina,
  trazodona, amitriptilina, imipramina, clonazepam. Harmonizar o contexto em lurasidona, clozapina,
  lítio, valproato e metilfenidato.
- **Blocos repetidos** (6) e **condutas sobrepostas** (9): choque × XABCDE × choque cardiogênico, SCA ×
  SCA-ECG, arritmias × referência, AVE × 48 h × referência, PCR × pós-RCE, BZD × desmame.
- Repetir o levantamento sobre a `main` atual: a migração do Plantão e as fichas de emergência
  (CV, SB, NA, ED) criaram condutas e doses novas depois do inventário.

## 4. Fichas de fármaco

- **Todas as apresentações, não só a ampola** (Markim, 2026-12-08): ampola, comprimido, gotas,
  suspensão, gel. As fichas NA (#44) já saem assim, conferidas na RENAME 2024 (`rename-2024`).
  Completar as fichas de emergência anteriores, que só trazem a forma injetável: adrenalina,
  amiodarona, atropina, cetamina, dobutamina, dopamina, etomidato, fentanil, furosemida, hidralazina,
  lidocaína, metoprolol, morfina, nitroglicerina, nitroprussiato, noradrenalina, propofol, rocurônio
  (as de uso só hospitalar podem não ter outra forma; dizer isso quando for o caso).
- Conferir se a ficha e `apresentacoes-ampolas` dizem o mesmo; se a ficha tiver a apresentação, a
  tabela pode virar só o link.
- **Dose por apresentação** (Markim, 2026-12-08): cada dose dita também na forma que se tem na mão
  ("300 mg = 6 mL = 2 ampolas"; "1 g = 2 comprimidos de 500 mg ou 40 gotas").
- **Campo `dose:` organizado** (Markim, 2026-12-08): um item por indicação, na ordem
  "Indicação — via: dose e velocidade · repetir/máximo (fonte)", e o app mostrando uma linha por item
  (hoje `dose` sai num bloco só em `app/index.html`). As fichas ED diversos (dipirona, ondansetrona,
  metoclopramida, hidrocortisona) já foram escritas nessa ordem, ainda em texto corrido; as demais
  ficam para esta etapa.

## 5. Pendências de conteúdo deixadas para depois

- Reescrever `crise-convulsiva` pelas fases do AES 2016 (`aes-estado-de-mal`: 5, 20 e 40 min; fenobarbital
  como alternativa na segunda fase; fase refratária com anestésico e EEG contínuo).
- Opcional: tirar os links "guia anterior" e o `/?anterior` quando nada mais apontar para `arquivo/`.

## 6. Trechos sem fonte — procurar ou tirar

Lista única do que ficou sem fonte aberta conferida (regra 3 de `docs/MIGRACAO.md`). **Todo PR que deixar um
trecho sem fonte acrescenta a linha aqui, no mesmo PR**; quem resolver apaga a linha e diz no PR o que fez
(achou a fonte e registrou a chave, ou tirou o trecho como "removido sem fonte"). Levantamento de 2026-12-11,
conferido contra o texto da `main` (9359784).

Situação: **aberto** = nenhuma fonte do registro cobre o trecho; **conferir** = a conduta já cita uma fonte
do registro, falta ver se o trecho está nela; **decidir** = há fonte, mas diverge de outra (Markim escolhe).

| Onde | Trecho | O que já se tentou ou onde procurar | Situação |
|---|---|---|---|
| `arritmias-ecg` | Adenosina: metade da dose em transplantado cardíaco ou por acesso central | AHA bloqueia leitura automática; tentar ficha técnica espanhola (Adenocor, CIMA) | aberto |
| `arritmias-ecg` | Heparina 60–80 UI/kg em bolus na FA instável com cardioversão | A ficha da heparina tem 80 UI/kg do CHEST 2012, mas para TEV | aberto |
| `arritmias-ecg` | Metoprolol 2,5–5 mg EV até 3 doses; amiodarona 300 mg ou 5–7 mg/kg na FA | `acc-aha-fa-2023` | conferir |
| `arritmias-ecg` | Fontes em texto livre: "SBC, Diretriz de FA", "Bulas registradas na ANVISA" | Trocar por chaves ou tirar | aberto |
| `ave-primeiras-48h` | AAS 100–300 mg em 24–48 h | `aha-asa-ave-isquemico`; NICE NG128 (300 mg) | conferir |
| `cetoacidose-hipoglicemia-diabetes` | SF 0,9% 1.000 mL na 1ª hora; NaCl 0,45% se Na > 135 | `ada-crises-hiperglicemicas` | conferir |
| `cefaleia` | Dexametasona 10 mg EV "reduz recorrência" ("o guia registra") | Só `guia-plantao` | aberto |
| `lombalgia` | Dexa-Citoneurin 1 ampola IM a cada 3 dias (×3) | Fonte em texto livre | aberto |
| `anafilaxia-alergia` | Metilprednisolona 125 mg ou hidrocortisona 500 mg EV | Tentar WAO 2020 (PMC) | aberto |
| `faringoamigdalite` | Prednisona 60 mg 1×/dia por 1–3 dias | Fontes em texto livre | aberto |
| `hipertensao-intracraniana` | Manitol 20% 0,25–1 g/kg até 6/6 h; NaCl 20% 0,7 mL/kg (equivalência calculada) | `ncs-edema-cerebral` | conferir |
| `crise-tireotoxica-mixedema` | Levotiroxina por SNG ao passar de EV para enteral | `ata-hipotireoidismo` | conferir |
| `pre-eclampsia-eclampsia` | Hidralazina 5 mg EV a cada 20 min, máximo 30 mg | `ms-gestacao-alto-risco` | conferir |
| `reversao-anticoagulacao` | CCP 4F 50 U/kg para anti-Xa; idarucizumabe 5 g; ingestão < 2 h → carvão | Fonte "Guia de Plantão" (texto livre); tentar bula do Praxbind e diretriz de reversão aberta | aberto |
| `hemocomponentes` | Ácido tranexâmico 1 ampola em 50–100 mL, ou 2–3 ampolas 8/8 h; crioprecipitado 1 U/10 kg | A bula brasileira (`fresenius-acido-tranexamico`) dá 500–1.000 mg 3×/dia (2–4 ampolas) | aberto |
| `farmacos/succinilcolina.md` | No Brasil: frasco-ampola de pó de 100 mg, reconstituído com 10 mL = 10 mg/mL | Só o guia antigo (`guia-plantao`); procurar bula brasileira aberta | aberto |
| `farmacos/lorazepam.md` | Saíram: marca Lorax; "1–4 mg por dose" na abstinência alcoólica (a ficha cita só a escolha no idoso e no cirrótico e a dose de 2 mg EV na convulsão de abstinência; o esquema de rotina fica na conduta, que traz 1–4 mg sem fonte aberta); catatonia na conduta de neuropsiquiatria: dose e vias reescritas pela diretriz da BAP 2023 (EV, IM, VO; 8–24 mg/dia na catatonia maligna) e pelo Rasmussen 2016 | Bula brasileira (Bulário Anvisa); fonte aberta para 1–4 mg na abstinência | aberto |
| `farmacos/bromazepam.md` | Saíram: marcas Lexotan e Somalium; comprimidos de 3 e 6 mg e gotas de 2,5 mg/mL; "fluvoxamina ↑" sem o valor; "cognição em idosos" como alerta (a ficha espanhola fala em amnésia e dose menor). A ficha usa só a ficha técnica espanhola, porque não há bula americana (o bromazepam não é vendido nos EUA) | Bula brasileira (Bulário Anvisa) | aberto |
| `farmacos/lisdexanfetamina.md` | Saíram: marca Venvanse e apresentações brasileiras (cápsulas de 30, 50 e 70 mg, só essas); "abuso menor que anfetamina IR" e "desmame: ver BZD" da ficha antiga; "pode abrir e dissolver" sem a lista de veículos da bula. Sem Aprofundar por enquanto. A conduta de psicoestimulantes diz que "não há síndrome de abstinência fisiológica": a bula descreve dependência física e sintomas de retirada (seção 9.3) | Bula brasileira (Bulário Anvisa); Aprofundar | aberto |
| `farmacos/deslanosideo.md` | Ficha inteira em `rascunho` | Só texto de bula.com.br; Bulário Anvisa pela API foi negado | aberto |
| `farmacos/sertralina.md` | Saíram: TAG no uso; "para cardiopatas"; "preferida na gestação e na amamentação"; comprimido de 75 mg; desmame "proporcional, a cada 2–4 semanas" | Fora da bula americana; procurar bula brasileira (Bulário Anvisa) e diretriz aberta (CANMAT, NICE) | aberto |
| `farmacos/fluoxetina.md` | Saíram: TDPM e usos fora da bula (TAG, ansiedade social, TEPT, compulsão alimentar); gotas; "pode parar de vez a partir de 20 mg" e "ponte no desmame de paroxetina e venlafaxina"; tamoxifeno, codeína e tramadol (CYP2D6) e clopidogrel e omeprazol (CYP2C19) | Fora da bula do Prozac; procurar bula brasileira e as bulas do tamoxifeno e do clopidogrel | aberto |
| `farmacos/fluoxetina.md` (Aprofundar) | Saíram da tabela de circuitos (refeita com fontes abertas) o hipotálamo (apetite, anorexia) e o 5-HT2A medular na função sexual; saiu a tabela de efeito adverso → mecanismo (Stahl); norfluoxetina no 5-HT2C (Ki 20–40 nM); ocupação de ~80% do SERT com 20 mg; "TOC pede 40–80 mg por saturação do CSTC"; biodisponibilidade 60–80%, Vd 12–43 L/kg e autoinibição do CYP2D6; disfunção sexual em 25–70% | Stahl e UpToDate não são abertos; procurar revisão aberta (PMC) por item | aberto |
| `farmacos/escitalopram.md`, `paroxetina.md`, `fluvoxamina.md`, `citalopram.md` | Saíram: gotas do escitalopram ("1 gota = 1 mg"), comprimido de 15 mg no Brasil, CR 12,5/25 mg da paroxetina, "mais sedativa", "ganho de peso"; desmame "a cada 2–4 semanas"; marca Cipramil (citalopram, ficha nova) sem fonte | Bula brasileira (Bulário Anvisa) | aberto |
| `farmacos/venlafaxina.md`, `desvenlafaxina.md`, `duloxetina.md` | Saíram: "abaixo de 150 mg age como ISRS" (a Sansone 2014 só diz que o NET entra com dose maior, sem limiar); "ponte com fluoxetina" no desmame; uso "depressão refratária" e "dor" da venlafaxina; "poucas interações, boa na hepatopatia" da desvenlafaxina (a bula limita a 100 mg na hepatopatia); apresentações brasileiras sem conferir | Bula brasileira (Bulário Anvisa); diretriz aberta (CANMAT, NICE) para o limiar de dose e a ponte | aberto |
| `farmacos/bupropiona.md`, `mirtazapina.md`, `trazodona.md` | Saíram: bupropiona no TDAH (2ª linha) e para potencializar ISRS como uso; máximo de 450 mg (a bula do XL de 2026 limita a 300 mg); mirtazapina 7,5 mg no idoso, "doses baixas sedam mais", náusea e metanfetamina como usos, "insônia de rebote" e desmame de 15 mg a cada 2 semanas; trazodona Retard 150 mg, desmame de 25–50 mg por semana e "mais consumo de álcool após a desintoxicação" | Bula brasileira (Bulário Anvisa); diretriz aberta (CANMAT, NICE) | aberto |
| `farmacos/vortioxetina.md` | Saíram: "depressão com queixa cognitiva" como uso (a bula só mostra o DSST, talvez pela melhora da depressão); idoso 5 mg; comprimido de 15 mg e gotas de 20 mg/mL; prurido como efeito comum (na bula, só na superdose) | Bula brasileira do Brintellix (Bulário Anvisa) | aberto |
| `farmacos/tranilcipromina.md`, `moclobemida.md`, `agomelatina.md`, `escetamina.md` (fichas novas) | Não entraram: apresentações e marcas brasileiras; farmacocinética da tranilcipromina além da duração da inibição (a bula do Parnate não tem a seção); Ki da tranilcipromina e da moclobemida (no ChEMBL, valores incoerentes com a inibição irreversível e com a potência clínica); ajuste renal da escetamina (só em figura da bula) | Bula brasileira (Bulário Anvisa); revisão aberta de farmacocinética da tranilcipromina (PMC) | aberto |
| `farmacos/amitriptilina.md`, `nortriptilina.md` | Saíram: insônia como uso e desmame "10–25% a cada 2–4 semanas" (amitriptilina); "tricíclico de escolha no idoso", tabagismo (2ª linha), meia-vida 18–44 h e CYP2D6 da nortriptilina (a bula não tem farmacocinética); marcas Tryptanol, Amytril e Pamelor sem fonte | Bula brasileira (Bulário Anvisa); diretriz aberta (tabagismo: INCA/MS) | aberto |
| `farmacos/clomipramina.md`, `imipramina.md` | Saíram: desmame "10–25% a cada 2–4 semanas" (as duas); "subir 25 mg a cada 3–4 dias" (clomipramina; a bula sobe até ~100 mg em 2 semanas); clomipramina SR 75 mg e drágeas como apresentação brasileira (a liberação prolongada de 75 mg só foi conferida na Espanha); imipramina pamoato em cápsulas de 75 e 150 mg; meia-vida de 8–20 h (o CIMA dá 9–20 h); "gestação possível, dados razoáveis" (a ficha espanhola contraindica). Ficaram as duas versões, americana e espanhola, onde divergem (troca com a fluoxetina, observação na superdose, adolescente na depressão, hepatopatia) | Bula brasileira (Bulário Anvisa) | aberto |
| `farmacos/alprazolam.md`, `clonazepam.md`, `diazepam.md` | Saíram: marcas Frontal, Apraz, Clonotril e Compaz; clonazepam para acatisia e como ponte no início do ISRS; clonazepam SL 0,25 mg; "desmame: trocar para BZD de meia-vida longa" (alprazolam); diazepam como "base para desmame de outros BZD" no uso e "IM errática"; abstinência alcoólica "10–20 mg a cada 1–2 h guiado por CIWA" na ficha do diazepam (a bula dá 10 mg 3–4×/dia; o esquema por CIWA segue na conduta). Ficaram as duas versões, americana e espanhola, onde divergem (diluição do diazepam EV, gestação, lactação) | Bula brasileira (Bulário Anvisa); conduta de abstinência alcoólica | aberto |
| `parada-cardiorrespiratoria-pos-rce` | Saíram por não estarem na diretriz aberta: glicemia 140–180; reaquecimento 0,25–0,5 °C/h; hipotermia 32–34 °C como opção e SF gelado; amiodarona 900 mg/24 h; vasopressina 0,03 U/min; AAS, clopidogrel e heparina (ficam na conduta de SCA); midazolam e fenitoína como 1ª e 2ª linha (a diretriz pede levetiracetam ou valproato); volume 1–2 L; lista de exames de laboratório, RX e FAST | AHA 2025 Part 11 (o site recusa leitura automática; sem texto aberto no PMC): conferir duração ≥ 36 h e PAM ≥ 65 | aberto |
| `farmacos/vitamina-k.md` | Sem selo RENAME | Fitomenadiona não achada na RENAME 2024, nem como "vitamina K" | conferir |
| `cefaleia`, `crise-convulsiva`, `disturbi-calcio-magnesio`, `disturbi-potasio`, `hipertensao-intracraniana`, `meningite`, `vertigem` | Tabelas "Esquema do guia" (doses vindas só do guia antigo) | Conferir dose a dose | aberto |
| Psiquiatria | Hipomania e transtorno de pânico; zonas I–IV do AUDIT | DSM-5-TR não aberto; manual da OMS (AUDIT) | aberto |
| Todo o repositório | 11 referências citadas sem link; 57 condutas e 44 fichas com fonte fora do registro | Lista no fim do `python scripts/build.py` | aberto |
| `avaliacao-inicial-xabcde` | Saíram sem fonte aberta: SpO₂ ≥ 94% no trauma; 2º/5º espaço intercostal na punção; toracotomia no hemotórax > 1.500 mL ou 200 mL/h; tórax instável; lesão inalatória; tamponamento e pericardiocentese; 1 L de cristaloide em bolus; cabeceira a 30° e NaCl 20%/manitol (ficam na conduta de HIC); avaliação secundária AMPLA; tríade letal; tabela de choque indiferenciado (repetia a conduta de choque) | ATLS (pago); diretriz aberta de trauma torácico | aberto |
| `sedoanalgesia-pos-iot` | Saíram sem fonte aberta: esquema sem peso (4 ampolas de fentanil e de midazolam + 160 mL); dexmedetomidina e propofol reduzem tempo de VM; midazolam na instabilidade; cisatracúrio no nefro/hepatopata; bloqueio por 24–48 h pós-IOT; etomidato e propofol em bolus para cardioversão (o restante fica em arritmias). Mudou: fentanil 1–2 → 0,7–2,5 mcg/kg/h; midazolam até 0,2 → 0,02–0,1 (máx. 0,2); cetamina de ~26 mL/h → 0,1–0,4 mg/kg/h | Texto completo da PADIS; dose de cardioversão | aberto |
| `choque`, `choque-perfusao`, `choque-cardiogenico` | Saíram sem fonte aberta: "até 1/3 chega com PA normal"; regra quente/frio; início de vasopressor pela lista de sinais graves; VCI para excluir volume; hipocalcemia, hipofosfatemia, acidose, auto-PEEP, hipotireoidismo e bomba no choque refratário; confundidores do TEC; gradiente térmico dorso da mão–pé; PP < 25% da sistólica (ficou < 40 mmHg) e ressalva no idoso; clareamento de lactato 10–20% em 2 h e lista de causas de lactato. Mudou: noradrenalina 0,05–0,1 → 0,05–0,15; vasopressina 0,03 fixa → 0,01–0,07; adrenalina 0,01–0,5 → 0,05–2; dobutamina até 20 → 15 | Revisão aberta de choque refratário; texto da SSC sobre vasopressina 0,03 U/min | aberto |
| `arritmias-ecg` | Saíram sem fonte aberta: metade da dose de adenosina no transplantado ou por acesso central; sotalol EV; morfina na sedação da cardioversão; heparina 60–80 UI/kg em bolus junto da cardioversão; "juncional não paroxística / intoxicação digitálica" e corte de FC 120; betabloqueador no QT longo congênito; alvo de K 4,5–5,5; TV sustentada > 30 s. Mudou (agora RCUK 2026, ACC/AHA 2023, bula): energias (FA ≥ 200 J; flutter/TSV 70–120 J; TV 120–150 J); midazolam 3–5 mg → até 2,5 mg; diazepam 5 → 5–15 mg; fentanil 1–2 mcg/kg → 50–100 mcg; procainamida 20–50 mg/min até 17 mg/kg → 10–15 mg/kg (máx. 1 g) em 20 min; atropina 1 → 0,5–1 mg; magnésio 1–2 g → 2 g em 10 min; bradicardia < 60 → < 50 | ACC/AHA SVT, AHA 2025 (site recusa); conferir se há procainamida e isoprenalina no serviço | conferir |
| `arritmias-ecg-referencia` | Saíram sem fonte aberta: PR mínimo de 120 ms; arritmia sinusal respiratória × não respiratória; bradicardia "benigna" por hipertensão intracraniana, cateter nasoenteral, dor e medo. Mudou: bradicardia sinusal < 60 → < 50; Brugada passou a dizer que só um "sim" fecha TV | Diretriz ou texto aberto de ECG com os valores normais de PR | conferir |
| `asma-dpoc-crise` | Saíram sem fonte aberta: fenoterol (gotas e jatos) e a dose pediátrica; volume/gotas da nebulização de ipratrópio; adrenalina SC/IM na crise refratária; DPOC com salmeterol+fluticasona e tiotrópio em doses fixas. Mudaram: hidrocortisona 200 mg/dia (GINA 2024, não relida) → 100 mg 6/6 h (SIGN 158); terbutalina 20/20 min → máx. 0,5 mg em 4 h (bula FDA); corticoide na DPOC 40 mg por 5 dias (GOLD; NICE usa 30 mg) | GINA bloqueou o acesso automático; bula profissional do Berotec gotas não achada em fonte primária (só cópias de terceiros) | decidir |
| `endocardite` | Empírico trocado pelo da ESC 2023 (saíram vancomicina+ceftriaxona, vancomicina+gentamicina/cefepime e gentamicina 1 mg/kg 8/8 h); "estável: aguardar culturas" e clindamicina na profilaxia saíram; profilaxia segue a SBC 2026, mais ampla que a ESC 2023 | Conferido via revisões no PMC (texto integral da ESC bloqueado). Oxacilina no lugar de (flu)cloxacilina é adaptação | decidir |
| `febre-reumatica` | Saíram fenobarbital na coreia e o "1–5 semanas após a infecção"; profilaxia passou de 3–4 semanas para 21 dias e de "10 anos ou 21" para 25 anos na cardite sem sequela importante (SBC 2026). Faltam doses de naproxeno/ibuprofeno e AAS pediátrico | SBC 2009 (SciELO/cardiol.br) não abriu; procurar para doses pediátricas | aberto |
| `crise-hipertensiva` | Reescrita em passos. Saíram: hidralazina VO 25–50 mg (sem fonte), captopril 50 mg (fica 25 mg), preparo do nitroprussiato/nitroglicerina (mora em `aminas-vasoativas`). Doses orais com apoio fraco (captopril: estudo observacional; clonidina: resumo de revisão de 1986). Metas: diretriz SBC 2025 (encefalopatia e dissecção divergem do posicionamento de 2020; HIC aponta para a conduta própria, que usa 130–140, e a SBC 2025 dá < 140 / < 180). Esmolol sem ficha. Nitroglicerina: a SBC dá 5–15 mg/h, mantida a bula (ficha). `pre-eclampsia-eclampsia` diz "preparo em Crise hipertensiva": apontar para `aminas-vasoativas` | conferir |
| `insuficiencia-cardiaca-descompensada` | Reescrita pela DBIC 2026. Mudou: perfil C recebe diurético junto com o suporte ao débito (saiu "diurético no perfil frio é erro"); nitroprussiato se PAS ≥ 90 e dobutamina se < 90; furosemida 1–2× a dose oral (ficha diz ≥ 2× — alinhar ficha); betabloqueador mantido salvo FC < 50, BAV 2º/3º ou choque. Saíram sem fonte: dose de morfina diluída, restrição de sódio, "dispneia ao esforço leve" na alta, reduzir betabloqueador no frio. Divergências NICE × DBIC: VNI, nitroprussiato. | Conferir com o Markim; alinhar `farmacos/furosemida.md` (≥ 2× e "perfusão antes do diurético") | decidir |
| `pneumonia-comunitaria` | Reescrita em passos. Mudou: CURB-65 com cortes da SBPT (ureia > 50, FR > 30, PAS < 90/PAD < 60); duração 3–5 dias se estável e ≥ 5 na grave (antes 5–7; SBPT 2018 ainda diz 7–10); cobertura de *Pseudomonas* sem 2º antipseudomonas obrigatório; saiu ciprofloxacino; vancomicina só 15 mg/kg 12/12 h; corticoide na grave (novo); drenagem por pH ≤ 7,2 (antes LDH > 1000 e glicose < 40–60). | ATS 2025, ATS/IDSA 2019, SBPT 2018, NICE NG250, revisão pleural 2026 | conferir |
| `sindromes-toracicas-especificas` | Reescrita em passos. Enoftalmia passou a "aparente"; destruição de 1ª–2ª costelas saiu (ficou invasão de costelas e vértebras); furosemida e corticoide: pouca evidência. Novo: stent, anticoagulação, urgência no Horner doloroso. Pancoast e veia cava apoiados em revisões e um relato de caso (StatPearls recusou leitura automática). | revisões no PMC, NICE NG122 | conferir |
| `sindrome-coronariana-aguda` | Saiu: ACC/AHA 2025 e "SBC IAM" como fontes (não foram abertos); faixa de FC/QRS do RIVA; "diurético contraindicado no VD"; "AAS 650 + colchicina" sem dose; prazos por tipo de ruptura e pericardiocentese; "IAM de VD em 1/3 dos inferiores"; morfina proibida em DPOC. Mudou: porta-balão ≤ 90 → 60 min no centro com hemodinâmica; contraindicações e doses revistas; metoprolol VO 25–50 → 50–100 mg 12/12 h; captopril pela bula. A linha antiga da metade da TNK ≥ 75 anos pode ser apagada (fontes: STREAM via `sbc-idoso-farmacoinvasiva-2023`; `aus-sca-2025` usa ≥ 70) | Resolvido com fonte; divergências para decidir: corte de idade da TNK (75 × 70) e enoxaparina > 75 anos no sem supra (SBC 0,75 mg/kg × bula sem ajuste) | decidir |
| `sindrome-coronariana-aguda-ecg` | Saiu: artéria de V5–V6 e "DI/aVL = diagonal ou circunflexa" e a nota sobre juntar lateral; "circunflexa é a maior causa de IAM com ECG pouco alterado"; T invertida difusa (TEP, HSA); "dor piora deitado" na pericardite; posologia de pericardite 3–6 meses → ≥ 3 meses. Mudou: prednisona "20 mg" → só 0,25–0,5 mg/kg/dia | Resolvido; artéria das derivações laterais: não achei fonte aberta com texto | aberto |
| `sincope` | Saíram sem fonte aberta: beta-HCG; "idoso com trauma associado" como critério de internação; "calor, aglomeração" como gatilho isolado; intoxicação e AIT vertebrobasilar no diferencial. Mudou: morte súbita familiar de < 50 para < 40 anos (NICE CG109). A diretriz ESC 2018 não abre por curl (403): critérios de ECG vêm da reprodução no consenso EUSEM, e a lista de alto risco por história e exame está incompleta; chave `diretrizes-sincope` deixou de ser citada | ESC 2018 aberta, se houver acesso | aberto |
| `aminas-vasoativas` | Saíram sem fonte aberta: diluição de noradrenalina 5 ampolas + 180 mL (100 mcg/mL) e "iniciar a 10 mL/h"; faixas de dopamina e "dose renal" (dose fica na ficha). Padrão passou a 4 ampolas + 234 mL (64 mcg/mL, InCor) | Conferir a diluição padrão do serviço onde se dá plantão | conferir |

Decidido pelo Markim em 2026-12-30: tiamina no Wernicke fica em 500 mg EV 8/8 h (`msd-wernicke`), apesar de a EFNS 2010
(`efns-wernicke`) dar 200 mg 3×/dia.

Já resolvidos antes deste levantamento (não voltar à lista): succinilcolina 1,5 mg/kg (`das-2025`), heparina por
peso no TEV (CHEST 2012), adrenalina na PCR (AHA 2025), emulsão lipídica (`cmaj-last`), diluente da noradrenalina
(`walker-norepinefrina`), ampola brasileira do ácido tranexâmico (`fresenius-acido-tranexamico`). Não estão mais
no texto: lidocaína "máx. 3 mg/kg" na PCR, furosemida na hipercalemia, prednisona na pericardite e na farmacodermia.
