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
- Hipomania e transtorno de pânico (DSM-5-TR não aberto); zonas I–IV do AUDIT (manual da OMS).
- Opcional: tirar os links "guia anterior" e o `/?anterior` quando nada mais apontar para `arquivo/`.
