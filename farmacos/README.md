# Fármacos — fichas estruturadas

Fichas de fármacos em formato padronizado — **a fonte única de tudo que o app mostra sobre cada fármaco**.
O script `scripts/build.py` lê estas fichas e gera `app/dados.js`.

**Duas camadas em cada ficha:**

- **Camada de uso (obrigatória):** os campos do cabeçalho entre `---` — `classe_app`, `subclasse`,
  `marcas`, `uso`, `dose`, `apresentacoes`, `farmacocinetica`, `alertas`, `interacoes`, `gestacao`,
  `desmame`. Uma linha cada. É o que aparece na ficha do app e na busca. O build falha se faltar
  `farmaco`, `classe_app`, `subclasse`, `uso`, `dose` ou `alertas`.
- **Camada de estudo (opcional):** o texto abaixo do cabeçalho, no molde do tipo da ficha (alvos,
  mecanismo, circuitos, cinética...). No app aparece recolhida em **"Aprofundar"**. No momento, é
  preenchida só para psicofármacos — a fluoxetina é o exemplo. Ficha sem texto abaixo do cabeçalho
  simplesmente não mostra o "Aprofundar".

## Ficha completa (formato novo, em migração)

Pedido do Markim (2026-12-10): fichas tão completas quanto as de um bulário comercial, mas organizadas
para o plantão. A ficha completa troca os campos longos do cabeçalho por **4 abas** no corpo (5 com
Aprofundar), como títulos `##`, nesta ordem; cada seção é um `###`, com uma afirmação por item e a fonte entre parênteses
(`(bula)`, `(NICE)`...). Seção sem fonte aberta **não entra** (regra 3 de `docs/MIGRACAO.md`). Exemplo:
`heparina.md`.

| Aba | Seções (`###`), na ordem, só as que tiverem fonte |
|---|---|
| `## Dose` | uma seção **por indicação** (dose adulto, via, duração e link para a conduta); ajuste por exame (ex.: nomograma, alvo de INR); Dose esquecida; Troca (de e para outro fármaco); Pediatria; Apresentações e preparo (forma, concentração, diluição, velocidade, sonda) |
| `## Ajustes` | Renal (faixas de ClCr, diálise); Hepático; Idoso; Peso extremo; Gestação; Lactação |
| `## Segurança` | Contraindicações; Alertas graves; Efeitos adversos; Interações; Monitorização; Superdose e reversão; Perioperatório |
| `## Sobre` | Mecanismo; Farmacocinética (início, pico, meia-vida, eliminação); Nomes comerciais |
| `## Aprofundar` (opcional; nas psiquiátricas) | Alvos (afinidades, Ki como ordem de grandeza); Do bloqueio ao efeito (o que a bula não explica: autorreceptor, plasticidade). Circuitos (tabela Via | O que o fármaco faz | Na prática: rafe, hipocampo, amígdala, estriado, CSTC, vias periféricas dos efeitos adversos). Só fonte aberta (revisão no PMC, ChEMBL); o que já está em Sobre não se repete. Exemplo: `fluoxetina.md` |

- Cabeçalho da ficha completa: `farmaco`, `classe_app`, `subclasse`, `marcas`, `uso` (uma linha: para que
  serve), `alertas` (só o que mata, 1–2 itens; aparece em destaque acima das abas), `status`, `atualizado`.
  Os campos `dose`, `apresentacoes`, `farmacocinetica`, `interacoes` e `gestacao` saem: o conteúdo vai
  para as abas.
- **Selos** (opcionais, no cabeçalho): `sus:` (ex.: `RENAME`), `farmacia_popular: sim`,
  `alta_vigilancia: sim` (lista do ISMP), `receituario:` (ex.: `controle especial (C1)`, `B1 (azul)`,
  `antimicrobiano`). Cada selo precisa de fonte na linha `**Fontes:**`.
- **Dose por peso:** nas abas, `{peso:…}` funciona como nas condutas (`conteudo/README.md`) e a ficha ganha o campo de peso no topo. No cabeçalho e na ficha antiga, não: o build recusa.
- **"Usado nas condutas"** é montado pelo build: toda conduta que liga para `#farmaco-<id>` aparece no fim
  da aba Dose (e no fim da ficha antiga). Não escrever essa lista à mão.
- Sem `## Dose` no corpo, a ficha continua no formato antigo (campos do cabeçalho + "Aprofundar").

`classe_app` usa os códigos do filtro do app: `AD` antidepressivos, `AN` ansiolíticos e hipnóticos,
`EH` estabilizadores, `AP` antipsicóticos, `TD` TDAH, `SV` sono e vigília, `DQ` dependência; e, para as fichas de emergência, `CV` cardiovasculares, `SB` sedação,
analgesia e bloqueio, `NA` neurológicos e antídotos, `EN` corticoides e endócrinos, `AT` antitrombóticos, `ED` eletrólitos e diversos. Para outras áreas, acrescentar
o código no objeto `C` de `app/index.html`.

Origem: da molécula ao desfecho clínico. Pasta
compartilhada entre todos os guias em `arquivo/` — presentes (paciente crítico, plantão,
psiquiatria) e futuros (cardiologia, gastro etc.) — um fármaco citado em mais de um guia
tem uma única ficha aqui, nunca uma cópia por guia.

**Três moldes, conforme o perfil de uso do fármaco:**

- **`TEMPLATE-psicofarmaco.md`** — molécula → receptor → circuito → sintoma → efeito
  adverso, farmacocinética definindo o *timing*. Uso contínuo em psiquiatria.
- **`TEMPLATE-cronico.md`** — uso contínuo fora de psiquiatria (anti-hipertensivo,
  anticoagulante oral, hipoglicemiante...). Mecanismo consolidado, sem a profundidade
  de receptor/circuito.
- **`TEMPLATE-emergencia.md`** — uso agudo (vasopressor, indução, antídoto). Eixo
  organizador é dose por contexto/indicação, não receptor — a mesma droga pode ter
  doses bem diferentes a depender da situação clínica.

O front matter de cada ficha declara `tipo_ficha:` (`psicofarmaco`, `cronico` ou
`emergencia`) e `guias_relacionados:` (lista de guias que citam o fármaco).

Fármaco de uso duplo (ex.: midazolam — indução aguda e ansiolítico crônico) ganha **uma
ficha só**, no molde do uso dominante; o uso secundário vira seção extra dentro dela,
nunca um arquivo novo.

> Material de estudo e consulta pessoal. Não substitui bula, diretriz ou julgamento clínico. Doses e condutas devem ser conferidas na fonte primária antes de qualquer aplicação assistencial.

## Índice

| Fármaco | Tipo | Classe | Aprofundar | Ficha |
|---|---|---|---|---|
| AAS (ácido acetilsalicílico) | emergencia | Antiagregante | — | [acido-acetilsalicilico.md](acido-acetilsalicilico.md) |
| Adenosina | emergencia | Antiarrítmico | — | [adenosina.md](adenosina.md) |
| Adrenalina (epinefrina) | emergencia | Catecolamina | — | [adrenalina.md](adrenalina.md) |
| Agomelatina | psicofarmaco | Melatoninérgico | sim | [agomelatina.md](agomelatina.md) |
| Alprazolam | psicofarmaco | BZD | sim | [alprazolam.md](alprazolam.md) |
| Amiodarona | emergencia | Antiarrítmico | — | [amiodarona.md](amiodarona.md) |
| Amitriptilina | psicofarmaco | Tricíclico | sim | [amitriptilina.md](amitriptilina.md) |
| Apixabana | cronico | Anticoagulante oral direto | — | [apixabana.md](apixabana.md) |
| Aripiprazol | psicofarmaco | Atípico (agonista parcial) | sim | [aripiprazol.md](aripiprazol.md) |
| Asenapina | psicofarmaco | Atípico | — | [asenapina.md](asenapina.md) |
| Atomoxetina | psicofarmaco | Não estimulante | — | [atomoxetina.md](atomoxetina.md) |
| Atropina | emergencia | Anticolinérgico | — | [atropina.md](atropina.md) |
| Bicarbonato de sódio 8,4% | emergencia | Alcalinizante | — | [bicarbonato-sodio.md](bicarbonato-sodio.md) |
| Biperideno | emergencia | Anticolinérgico | — | [biperideno.md](biperideno.md) |
| Bromazepam | psicofarmaco | BZD | sim | [bromazepam.md](bromazepam.md) |
| Buprenorfina | psicofarmaco | Agonista parcial µ | — | [buprenorfina.md](buprenorfina.md) |
| Bupropiona | psicofarmaco | IRDN | sim | [bupropiona.md](bupropiona.md) |
| Buspirona | psicofarmaco | Azapirona | — | [buspirona.md](buspirona.md) |
| Carbamazepina | psicofarmaco | Estabilizador | — | [carbamazepina.md](carbamazepina.md) |
| Cariprazina | psicofarmaco | Atípico (agonista parcial) | — | [cariprazina.md](cariprazina.md) |
| Cetamina | emergencia | Anestésico dissociativo | — | [cetamina.md](cetamina.md) |
| Cisatracúrio | emergencia | Bloqueador neuromuscular | — | [cisatracurio.md](cisatracurio.md) |
| Citalopram | psicofarmaco | ISRS | sim | [citalopram.md](citalopram.md) |
| Clomipramina | psicofarmaco | Tricíclico | sim | [clomipramina.md](clomipramina.md) |
| Clonazepam | psicofarmaco | BZD | sim | [clonazepam.md](clonazepam.md) |
| Clonidina | cronico | Agonista α2 | — | [clonidina.md](clonidina.md) |
| Clopidogrel | emergencia | Antiagregante | — | [clopidogrel.md](clopidogrel.md) |
| Cloreto de potássio (KCl) | emergencia | Repositor de potássio | — | [cloreto-potassio.md](cloreto-potassio.md) |
| Cloreto de sódio hipertônico | emergencia | Salina hipertônica | — | [cloreto-sodio-hipertonico.md](cloreto-sodio-hipertonico.md) |
| Clorpromazina | psicofarmaco | Típico | sim | [clorpromazina.md](clorpromazina.md) |
| Clozapina | psicofarmaco | Atípico | sim | [clozapina.md](clozapina.md) |
| Dabigatrana | cronico | Anticoagulante oral direto | — | [dabigatrana.md](dabigatrana.md) |
| Deslanosídeo | emergencia | Digitálico | — | [deslanosideo.md](deslanosideo.md) |
| Desvenlafaxina | psicofarmaco | IRSN | sim | [desvenlafaxina.md](desvenlafaxina.md) |
| Dexametasona | emergencia | Corticoide | — | [dexametasona.md](dexametasona.md) |
| Dexmedetomidina | emergencia | Agonista α2 | — | [dexmedetomidina.md](dexmedetomidina.md) |
| Diazepam | psicofarmaco | BZD | sim | [diazepam.md](diazepam.md) |
| Dipirona (metamizol) | emergencia | Analgésico e antitérmico | — | [dipirona.md](dipirona.md) |
| Dissulfiram | psicofarmaco | Aversivo | — | [dissulfiram.md](dissulfiram.md) |
| Dobutamina | emergencia | Inotrópico β1 | — | [dobutamina.md](dobutamina.md) |
| Dopamina | emergencia | Catecolamina | — | [dopamina.md](dopamina.md) |
| Duloxetina | psicofarmaco | IRSN | sim | [duloxetina.md](duloxetina.md) |
| Enoxaparina | emergencia | Heparina de baixo peso molecular | — | [enoxaparina.md](enoxaparina.md) |
| Escetamina (spray nasal) | psicofarmaco | Antagonista NMDA | sim | [escetamina.md](escetamina.md) |
| Escitalopram | psicofarmaco | ISRS | sim | [escitalopram.md](escitalopram.md) |
| Eszopiclona | psicofarmaco | Hipnótico Z | sim | [eszopiclona.md](eszopiclona.md) |
| Etomidato | emergencia | Hipnótico | — | [etomidato.md](etomidato.md) |
| Fenitoína | emergencia | Anticonvulsivante | — | [fenitoina.md](fenitoina.md) |
| Fenobarbital | emergencia | Barbitúrico | — | [fenobarbital.md](fenobarbital.md) |
| Fentanil | emergencia | Opioide | — | [fentanil.md](fentanil.md) |
| Flumazenil | emergencia | Antagonista benzodiazepínico | — | [flumazenil.md](flumazenil.md) |
| Fluoxetina | psicofarmaco | ISRS | sim | [fluoxetina.md](fluoxetina.md) |
| Fluvoxamina | psicofarmaco | ISRS | sim | [fluvoxamina.md](fluvoxamina.md) |
| Furosemida EV | emergencia | Diurético de alça | — | [furosemida.md](furosemida.md) |
| Gabapentina | cronico | Gabapentinoide | — | [gabapentina.md](gabapentina.md) |
| Glicose 50% | emergencia | Glicose hipertônica | — | [glicose-50.md](glicose-50.md) |
| Gluconato de cálcio 10% | emergencia | Sal de cálcio | — | [gluconato-calcio.md](gluconato-calcio.md) |
| Haloperidol | psicofarmaco | Típico | sim | [haloperidol.md](haloperidol.md) |
| Heparina não fracionada | emergencia | Anticoagulante parenteral | — | [heparina.md](heparina.md) |
| Hidralazina EV | emergencia | Vasodilatador | — | [hidralazina.md](hidralazina.md) |
| Hidrocortisona | emergencia | Corticoide | — | [hidrocortisona.md](hidrocortisona.md) |
| Hidroxizina | psicofarmaco | Anti-histamínico ansiolítico | — | [hidroxizina.md](hidroxizina.md) |
| Imipramina | psicofarmaco | Tricíclico | sim | [imipramina.md](imipramina.md) |
| Insulina regular | emergencia | Insulina | — | [insulina-regular.md](insulina-regular.md) |
| Lamotrigina | psicofarmaco | Estabilizador | — | [lamotrigina.md](lamotrigina.md) |
| Levomepromazina | psicofarmaco | Típico | sim | [levomepromazina.md](levomepromazina.md) |
| Lidocaína (antiarrítmico) | emergencia | Antiarrítmico | — | [lidocaina.md](lidocaina.md) |
| Lisdexanfetamina | psicofarmaco | Estimulante (pró-fármaco) | sim | [lisdexanfetamina.md](lisdexanfetamina.md) |
| Lítio | psicofarmaco | Estabilizador | — | [litio.md](litio.md) |
| Lorazepam | psicofarmaco | BZD | sim | [lorazepam.md](lorazepam.md) |
| Lurasidona | psicofarmaco | Atípico | sim | [lurasidona.md](lurasidona.md) |
| Melatonina | psicofarmaco | Agonista de receptor de melatonina | — | [melatonina.md](melatonina.md) |
| Metadona | psicofarmaco | Agonista µ total | — | [metadona.md](metadona.md) |
| Metilfenidato | psicofarmaco | Estimulante | sim | [metilfenidato.md](metilfenidato.md) |
| Metilprednisolona | emergencia | Corticoide | — | [metilprednisolona.md](metilprednisolona.md) |
| Metoclopramida | emergencia | Antiemético D2 | — | [metoclopramida.md](metoclopramida.md) |
| Metoprolol EV | emergencia | Betabloqueador | — | [metoprolol.md](metoprolol.md) |
| Midazolam | psicofarmaco | BZD | — | [midazolam.md](midazolam.md) |
| Mirtazapina | psicofarmaco | NaSSA | sim | [mirtazapina.md](mirtazapina.md) |
| Moclobemida | psicofarmaco | IMAO-A reversível | sim | [moclobemida.md](moclobemida.md) |
| Modafinil | psicofarmaco | Promotor de vigília | — | [modafinil.md](modafinil.md) |
| Lemborexante | psicofarmaco | Antagonista da orexina | — | [lemborexante.md](lemborexante.md) |
| Morfina | emergencia | Opioide | — | [morfina.md](morfina.md) |
| Naloxona | emergencia | Antagonista opioide | — | [naloxona.md](naloxona.md) |
| Naltrexona | psicofarmaco | Antagonista opioide | — | [naltrexona.md](naltrexona.md) |
| Nimodipina | emergencia | Bloqueador de canal de cálcio | — | [nimodipina.md](nimodipina.md) |
| Nitroglicerina EV | emergencia | Nitrato | — | [nitroglicerina.md](nitroglicerina.md) |
| Nitroprussiato de sódio | emergencia | Vasodilatador | — | [nitroprussiato.md](nitroprussiato.md) |
| Noradrenalina (norepinefrina) | emergencia | Vasopressor | — | [noradrenalina.md](noradrenalina.md) |
| Nortriptilina | psicofarmaco | Tricíclico | sim | [nortriptilina.md](nortriptilina.md) |
| Olanzapina | psicofarmaco | Atípico | sim | [olanzapina.md](olanzapina.md) |
| Ondansetrona | emergencia | Antiemético 5-HT3 | — | [ondansetrona.md](ondansetrona.md) |
| Paliperidona | psicofarmaco | Atípico | sim | [paliperidona.md](paliperidona.md) |
| Paroxetina | psicofarmaco | ISRS | sim | [paroxetina.md](paroxetina.md) |
| Prednisona | emergencia | Corticoide | — | [prednisona.md](prednisona.md) |
| Pregabalina | psicofarmaco | Gabapentinoide | sim | [pregabalina.md](pregabalina.md) |
| Prometazina | emergencia | Anti-histamínico fenotiazínico | — | [prometazina.md](prometazina.md) |
| Propofol | emergencia | Hipnótico | — | [propofol.md](propofol.md) |
| Propranolol | cronico | Betabloqueador não seletivo | — | [propranolol.md](propranolol.md) |
| Quetiapina | psicofarmaco | Atípico | — | [quetiapina.md](quetiapina.md) |
| Risperidona | psicofarmaco | Atípico | sim | [risperidona.md](risperidona.md) |
| Rivaroxabana | cronico | Anticoagulante oral direto | — | [rivaroxabana.md](rivaroxabana.md) |
| Rocurônio | emergencia | Bloqueador neuromuscular | — | [rocuronio.md](rocuronio.md) |
| Sertralina | psicofarmaco | ISRS | sim | [sertralina.md](sertralina.md) |
| Succinilcolina (suxametônio) | emergencia | Bloqueador neuromuscular | — | [succinilcolina.md](succinilcolina.md) |
| Sulfato de magnésio | emergencia | Sal de magnésio | — | [sulfato-magnesio.md](sulfato-magnesio.md) |
| Tiamina (vitamina B1) | emergencia | Vitamina | — | [tiamina.md](tiamina.md) |
| Topiramato | psicofarmaco | Anticonvulsivante | — | [topiramato.md](topiramato.md) |
| Tranilcipromina | psicofarmaco | IMAO irreversível | sim | [tranilcipromina.md](tranilcipromina.md) |
| Trazodona | psicofarmaco | SARI | sim | [trazodona.md](trazodona.md) |
| Trifluoperazina | psicofarmaco | Típico | — | [trifluoperazina.md](trifluoperazina.md) |
| Valproato / divalproato | psicofarmaco | Estabilizador | — | [valproato-divalproato.md](valproato-divalproato.md) |
| Varfarina | cronico | Antagonista da vitamina K | — | [varfarina.md](varfarina.md) |
| Venlafaxina | psicofarmaco | IRSN | sim | [venlafaxina.md](venlafaxina.md) |
| Vortioxetina | psicofarmaco | Multimodal | sim | [vortioxetina.md](vortioxetina.md) |
| Zolpidem | psicofarmaco | Hipnótico Z | sim | [zolpidem.md](zolpidem.md) |
| Zopiclona | psicofarmaco | Hipnótico Z | sim | [zopiclona.md](zopiclona.md) |
| Ziprasidona | psicofarmaco | Atípico | — | [ziprasidona.md](ziprasidona.md) |
| Zuclopentixol | psicofarmaco | Típico (tioxanteno) | — | [zuclopentixol.md](zuclopentixol.md) |

## Estrutura

```
.
├── README.md                  # este arquivo — índice e convenções
├── TEMPLATE-psicofarmaco.md
├── TEMPLATE-cronico.md
├── TEMPLATE-emergencia.md
└── <nome-generico>.md     # uma por fármaco (68 hoje)
```

## Como adicionar um fármaco

1. Escolher o molde certo (psicofarmaco / cronico / emergencia) e copiá-lo para
   `<nome-generico>.md`, em minúsculas e sem acento (`acido-valproico.md`).
2. Preencher o *front matter* YAML — é o que alimenta o índice e qualquer parsing futuro.
3. Preencher os blocos do molde escolhido. Bloco sem dado confiável fica com `—`, nunca
   com informação estimada.
4. Acrescentar a linha correspondente na tabela do índice acima.
5. Rodar `python3 scripts/build.py` (ou só fazer o push: a publicação gera `app/dados.js` sozinha).
6. Registrar as fontes usadas (por chave — ver `referencias/README.md`) no fim da ficha
   e atualizar `atualizado:` no front matter. Só marcar `status: revisado` depois de
   conferir de fato contra a fonte primária.
7. Conferir as tabelas do(s) guia(s) relevante(s) (`guias_relacionados:`) que citam o
   fármaco — a ficha nova não fica numa seção única lá, o conteúdo costuma estar
   espalhado por tabela clínica — e atualizar o que a ficha mudar. A ficha é a fonte
   revisada; o guia é o resumo compilado que fica em cache no celular.

## Convenções

- **Front matter** obrigatório em toda ficha, com os campos do molde correspondente.
- **Ki em nM**, como ordem de grandeza — valores variam entre ensaios; nunca citar como número exato.
- **Doses em mg/dia**, salvo indicação explícita em contrário.
- **Negrito** reservado ao que muda conduta (dose-alvo, contraindicação, interação maior).
- Uma afirmação clínica por linha nas tabelas; evitar parágrafo dentro de célula.
- Nomes comerciais só quando ajudam o reconhecimento no Brasil.
- Títulos em nível `##` e `###` apenas — mantém os âncoras estáveis para links cruzados.
- Links entre fichas sempre relativos (`x.md`, mesma pasta), para funcionar no GitHub e em build estático.

## Status

Cada ficha declara no front matter:

- `rascunho` — esqueleto preenchido, sem revisão
- `revisado` — conferido contra fonte primária
- `desatualizado` — precisa de nova conferência

## Fontes de referência

Ver `referencias/fontes.md` — registro central compartilhado com `procedimentos/` e
`escalas/`. Toda ficha cita por chave (`**Fontes:** stahl, pdsp-ki`), nunca por extenso.
