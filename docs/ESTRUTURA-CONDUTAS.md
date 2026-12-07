# Estrutura mínima comum das condutas — proposta

Proposta para aprovação do Markim (2026-12-07). Nada aqui muda o conteúdo clínico: é a forma
de organizar as seções. Depois de aprovada, vira regra em `conteudo/README.md` e as condutas
são ajustadas em lotes.

## Onde estamos (57 condutas)

- O cabeçalho (`titulo`, `area`, `ordem`, `tags`, `fontes`, `status`, `atualizado`) já é igual em todas.
- As seções `##` variam muito: 223 títulos, 218 diferentes entre si. A mesma função aparece com nomes
  diferentes: "Reconhecer", "Reconhecimento", "Reconhecimento — até 10 s"; "Quando internar",
  "Interna ou vai para casa", "Gatilho e alta", "Sedação e destino".
- Número de cards (`##`) por conduta: 3 sem nenhum (`alcool-recaida`, `olho-vermelho`, `tabaco`),
  1 com um só (`antimicrobianos-ev`), a maioria entre 2 e 6, e `intubacao-sequencia-rapida` com 11.
- 30 condutas têm uma frase de abertura antes do primeiro `##` (fica sempre visível, fora dos cards).
- Só `choque` e `toxindromes-antidotos` têm uma seção de links para outras condutas.

Uma forma única para todas não cabe: um protocolo de PCR, uma tabela de antidepressivos e os
critérios de Sgarbossa servem a usos diferentes. A proposta são **regras comuns** e **quatro tipos**,
cada um com uma ordem-base curta.

## Regras comuns (todas as condutas)

1. **Abertura:** uma frase antes do primeiro `##` dizendo quando usar a conduta (ou o que ela cobre).
2. **O primeiro card é o que se faz primeiro.** Ele abre sozinho; o que é consulta vai para depois.
3. **De 2 a 7 cards.** Mais que isso, juntar seções afins e dividir por dentro com `###`.
   Conduta curta demais para 2 cards pode ficar sem `##`.
4. **Títulos fixos para funções que se repetem** (tabela abaixo). Complemento depois de travessão
   pode: "Reconhecer — até 10 s".
5. **Dose mora na ficha do fármaco.** A conduta aponta para `#farmaco-<ficha>`; só escreve a dose
   quando não há ficha ou quando o esquema é próprio da conduta. O inventário de doses repetidas
   está sendo feito à parte.
6. **Última seção, quando houver:** "Em outras condutas", com os links para as condutas vizinhas.

### Títulos fixos

| Função | Título | Hoje aparece como |
|---|---|---|
| Identificar o quadro, gravidade, o que exclui | **Reconhecer** | Reconhecimento, Critérios, Definições, Qual síndrome é |
| O que fazer, em ordem | **Conduta** | Passo a passo, Primeiros 10 minutos, Tratamento |
| Para onde vai o paciente | **Destino** | Quando internar, Interna ou vai para casa, Gatilho e alta, Sedação e destino |
| Complicações a vigiar | **O que vigiar** | Complicações, Complicações da trombólise |
| Acompanhamento depois | **Seguimento** | Seguimento, Profilaxia secundária |
| Escolher entre opções | **Escolha rápida** | Escolha rápida pelo sintoma/contexto |
| Trocar ou suspender | **Troca e desmame** | Troca, Troca e desmame de…, Suspensão e desmame |
| Exames e cuidados durante o uso | **Monitorização** | Monitorização e contraindicações, Exames por medicação |
| Links para condutas vizinhas | **Em outras condutas** | Em outras condutas |

Nem toda conduta usa todos: são nomes a usar **quando** a seção existe.

## Os quatro tipos

### 1. Protocolo — o que fazer à beira do leito

Ordem-base: **Reconhecer → Conduta → (cards por cenário) → O que vigiar → Destino → Em outras condutas**.
"Conduta" pode virar vários cards quando o atendimento se divide (ritmo chocável × não chocável,
trombólise × trombectomia).

`abstinencia-alcool`, `acidente-perfurocortante`, `agitacao`, `arritmias-ecg`,
`avaliacao-inicial-xabcde`, `ave-isquemico`, `ave-primeiras-48h`, `choque`, `choque-cardiogenico`,
`crise-hipertensiva`, `endocardite`, `epistaxe`, `faringoamigdalite`, `febre-reumatica`, `fissura`,
`hemorragia-intracraniana`, `hemorragia-subaracnoidea`, `hiv`, `influenza-srag`,
`insuficiencia-cardiaca-descompensada`, `intubacao-sequencia-rapida`, `parada-cardiorrespiratoria`,
`parada-cardiorrespiratoria-pos-rce`, `risco-e-crises`, `sedoanalgesia-pos-iot`, `sifilis`, `sincope`,
`sindrome-coronariana-aguda`, `toxindromes-antidotos`, `ventilacao-mecanica-inicial`.

### 2. Classe de fármacos — escolher, trocar, acompanhar

Ordem-base: **um card por subclasse ou droga → Escolha rápida → Troca e desmame → Monitorização →
Em outras condutas**. Aqui a "Escolha rápida" pode subir para o primeiro card, se for o que se consulta mais.

`alcool-recaida`, `aminas-vasoativas`, `antidepressivos`, `antimicrobianos-ev`, `antipsicoticos`,
`benzodiazepinicos`, `decisao-terapeutica`, `desmame-bzd`, `estabilizadores-humor`,
`gestacao-lactacao`, `monitorizacao-interacoes`, `opioides`, `psicoestimulantes`, `tabaco`.

### 3. Referência — tabela, critério ou escala para consultar

Sem ordem fixa: um card por tabela ou critério, **o mais consultado primeiro**, e "Em outras
condutas" no fim apontando para o protocolo que a usa.

`arritmias-ecg-referencia`, `ave-referencia`, `choque-perfusao`, `diagnostico-dual`,
`sindrome-coronariana-aguda-ecg`.

### 4. Agrupadora — várias doenças curtas num arquivo

**Um card por doença**; dentro dele, `### Reconhecer`, `### Conduta`, `### Destino` quando couber.

`emergencias-neuropsiquiatricas`, `estimulantes-cannabis`, `ist`, `itu`,
`neutropenia-febril-lise-tumoral`, `olho-vermelho`, `orl-oftalmo-pele`, `sindromes-febris`.

## O que muda se for aprovado

1. `conteudo/README.md` ganha as regras comuns, os títulos fixos e os quatro tipos; o cabeçalho
   ganha o campo `tipo:` (protocolo · classe · referencia · agrupadora).
2. Ajuste em lotes por área, só de forma (renomear e reordenar seções, frase de abertura,
   juntar cards), sem mudar texto clínico. Cada lote é uma PR, com o antes e depois dos títulos.
3. Casos que pedem mais que renomear, para decidir no lote:
   - `intubacao-sequencia-rapida` (11 cards → até 7, juntando preparação e confirmação);
   - `alcool-recaida`, `olho-vermelho`, `tabaco` (sem `##`): ganham cards ou ficam corridas;
   - `antimicrobianos-ev` e `ist` (seção "Doses"): conferir com as fichas, conforme o inventário de duplicidades.
4. Opcional: o build passa a **avisar** (sem falhar) quando falta a frase de abertura, quando há
   mais de 7 cards ou quando um título fixo aparece com outro nome.

## Decisões do Markim

1. Os quatro tipos e a classificação acima servem? (algum arquivo no tipo errado?)
2. Os títulos fixos: aprova os nomes, em especial **Destino** e **O que vigiar**?
3. Campo `tipo:` no cabeçalho e o aviso no build: sim ou não?
