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
- **Dose em destaque:** no topo de cada indicação, use `> [!dose] dose curta`. O app mostra a dose como uma pílula; abaixo ficam a explicação, os limites e o contexto clínico.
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

**Modelos por perfil de consulta, alinhados aproximadamente às áreas das condutas:**

| Área mais próxima | `tipo_ficha` | Estrutura que orienta |
|---|---|---|
| Psiquiatria | `psicofarmaco` | Receptor, circuito, titulação, efeitos adversos e farmacocinética. |
| Dependências | `dependencia` | Indução, manutenção, abstinência, recaída e seguimento. |
| Infectologia | `antimicrobiano` | Dose por foco, duração, espectro, via e ajuste; separar adulto/pediatria quando a fonte diferenciar. |
| Cardiologia / emergência | `anticoagulante` | Profilaxia, tratamento, rim/peso, monitorização, reversão e pausa perioperatória. |
| Cardiologia / emergência | `antiagregante` | Ataque/manutenção, indicação, sangramento e pausa para procedimento. |
| Cardiologia / neurologia / emergência | `trombolitico` | Janela, dose/teto, cointervenções e contraindicações de sangramento. |
| Cardiologia / emergência | `hemostasia` | Reposição/reversão, alvo laboratorial, repetição e risco trombótico. |
| Cardiologia / emergência | `antiarritmico` | Ritmo-alvo, carga/manutenção, ECG, pressão e pró-arritmia. |
| Cardiologia / emergência | `hemodinamico` | Estado hemodinâmico, titulação, alvo, diluição, acesso e desmame. |
| Cardiologia / renal | `diuretico` | Indicação, resposta diurética, balanço, eletrólitos e escalonamento. |
| Respiratório / via aérea / emergência | `anestesia-inducao` | Indução, coindução, via aérea, hemodinâmica e recuperação. |
| Respiratório / via aérea / emergência | `sedoanalgesia` | Sedação/analgesia por objetivo, bolus/infusão, ventilação e despertar. |
| Respiratório / via aérea / emergência | `bloqueador-neuromuscular` | Intubação, manutenção, reversão e monitorização do bloqueio. |
| Toxicologia | `antidoto` | Dose por tóxico/síndrome, repetição, resposta e observação após reversão. |
| Neurologia / emergência | `anticonvulsivante-agudo` | Carga, repetição, velocidade, nível sérico e transição à manutenção. |
| Renal / metabólico / emergência | `reposicao-metabolica` | Cálculo, concentração, acesso, velocidade, meta e rechecagem laboratorial. |
| Renal / metabólico / emergência | `glicemia` | Bolus/infusão, ajuste por glicemia, potássio e transição entre esquemas. |
| Renal / metabólico / respiratório | `corticoide` | Indicação, duração, equivalência, desmame e efeitos metabólicos. |
| Gastro / emergência | `antiemetico` | Causa, profilaxia/resgate, repetição, QT e efeitos extrapiramidais. |
| Dor / paliativos / emergência | `analgesico-antipiretico` | Sintoma, repetição, limite diário, segurança e sinais para reavaliação. |

As abas principais (`Dose`, `Ajustes`, `Segurança`, `Sobre`) permanecem estáveis no app;
cada perfil define subseções mais próximas do uso clínico. As áreas são uma referência, não
uma regra rígida: `classe_app` continua definindo o filtro farmacológico do app, e a ficha
única acompanha o papel dominante do fármaco nas condutas.

O front matter declara `tipo_ficha:` (um dos perfis acima) e `guias_relacionados:` (lista de
guias que citam o fármaco).

Fármaco de uso duplo (ex.: midazolam — indução aguda e ansiolítico crônico) ganha **uma
ficha só**, no molde do uso dominante; o uso secundário vira seção extra dentro dela,
nunca um arquivo novo.

> Material de estudo e consulta pessoal. Não substitui bula, diretriz ou julgamento clínico. Doses e condutas devem ser conferidas na fonte primária antes de qualquer aplicação assistencial.

## Índice

| Fármaco | Tipo | Classe | Aprofundar | Ficha |
|---|---|---|---|---|
| AAS (ácido acetilsalicílico) | antiagregante | Antiagregante plaquetário | — | [acido-acetilsalicilico.md](acido-acetilsalicilico.md) |
| Aciclovir | antimicrobiano | Análogo de nucleosídeo antiviral | — | [aciclovir.md](aciclovir.md) |
| Ácido tranexâmico | hemostasia | Antifibrinolítico (análogo da lisina) | — | [acido-tranexamico.md](acido-tranexamico.md) |
| Adenosina | antiarritmico | Antiarrítmico de ação ultracurta no nó AV | — | [adenosina.md](adenosina.md) |
| Adrenalina (epinefrina) | hemodinamico | Catecolamina (agonista α e β) | — | [adrenalina.md](adrenalina.md) |
| Agomelatina | psicofarmaco | Melatoninérgico | sim | [agomelatina.md](agomelatina.md) |
| Alprazolam | psicofarmaco | BZD | sim | [alprazolam.md](alprazolam.md) |
| Alteplase | trombolitico | Trombolítico (ativador do plasminogênio tecidual recombinante, rt-PA) | — | [alteplase.md](alteplase.md) |
| Amiodarona | antiarritmico | Antiarrítmico (classe III) | — | [amiodarona.md](amiodarona.md) |
| Amitriptilina | psicofarmaco | Tricíclico | sim | [amitriptilina.md](amitriptilina.md) |
| Amoxicilina | antimicrobiano | Aminopenicilina | — | [amoxicilina.md](amoxicilina.md) |
| Ampicilina | antimicrobiano | Aminopenicilina | — | [ampicilina.md](ampicilina.md) |
| Apixabana | anticoagulante | Inibidor direto do fator Xa | — | [apixabana.md](apixabana.md) |
| Aripiprazol | psicofarmaco | Atípico (agonista parcial) | sim | [aripiprazol.md](aripiprazol.md) |
| Asenapina | psicofarmaco | Antagonista D2/5-HT | sim | [asenapina.md](asenapina.md) |
| Atomoxetina | psicofarmaco | Não estimulante (inibidor seletivo da recaptação de noradrenalina) | — | [atomoxetina.md](atomoxetina.md) |
| Atropina | antiarritmico | Anticolinérgico (antimuscarínico) | — | [atropina.md](atropina.md) |
| Bicarbonato de sódio 8,4% | reposicao-metabolica | Alcalinizante (solução hipertônica de sódio) | — | [bicarbonato-sodio.md](bicarbonato-sodio.md) |
| Biperideno | antidoto | Anticolinérgico central (antimuscarínico) | — | [biperideno.md](biperideno.md) |
| Bromazepam | psicofarmaco | BZD | sim | [bromazepam.md](bromazepam.md) |
| Bromocriptina | antidoto | Agonista dopaminérgico D2 | — | [bromocriptina.md](bromocriptina.md) |
| Buprenorfina | dependencia | Agonista parcial µ | — | [buprenorfina.md](buprenorfina.md) |
| Bupropiona | psicofarmaco | IRDN | sim | [bupropiona.md](bupropiona.md) |
| Buspirona | psicofarmaco | Azapirona | — | [buspirona.md](buspirona.md) |
| Carbamazepina | psicofarmaco | Estabilizador | — | [carbamazepina.md](carbamazepina.md) |
| Cariprazina | psicofarmaco | Agonista parcial D2/D3 | sim | [cariprazina.md](cariprazina.md) |
| Ceftriaxona | antimicrobiano | Cefalosporina de 3ª geração | — | [ceftriaxona.md](ceftriaxona.md) |
| Cetamina | anestesia-inducao | Anestésico dissociativo (antagonista NMDA) | — | [cetamina.md](cetamina.md) |
| Cipro-heptadina | antidoto | Anti-histamínico H1 e antisserotoninérgico | — | [ciproeptadina.md](ciproeptadina.md) |
| Ciprofloxacino | antimicrobiano | Fluoroquinolona | — | [ciprofloxacino.md](ciprofloxacino.md) |
| Cisatracúrio | bloqueador-neuromuscular | Bloqueador neuromuscular não despolarizante (benzilisoquinolina) | — | [cisatracurio.md](cisatracurio.md) |
| Citalopram | psicofarmaco | ISRS | sim | [citalopram.md](citalopram.md) |
| Clomipramina | psicofarmaco | Tricíclico | sim | [clomipramina.md](clomipramina.md) |
| Clonazepam | psicofarmaco | BZD | sim | [clonazepam.md](clonazepam.md) |
| Clonidina | dependencia | Agonista α2 | — | [clonidina.md](clonidina.md) |
| Clopidogrel | antiagregante | Tienopiridina, pró-fármaco | — | [clopidogrel.md](clopidogrel.md) |
| Cloranfenicol | antimicrobiano | Anfenicol | — | [cloranfenicol.md](cloranfenicol.md) |
| Cloreto de potássio (KCl) | reposicao-metabolica | Repositor de potássio | — | [cloreto-potassio.md](cloreto-potassio.md) |
| Cloreto de sódio hipertônico | reposicao-metabolica | Solução salina hipertônica | — | [cloreto-sodio-hipertonico.md](cloreto-sodio-hipertonico.md) |
| Clorpromazina | psicofarmaco | Típico | sim | [clorpromazina.md](clorpromazina.md) |
| Clozapina | psicofarmaco | Atípico | sim | [clozapina.md](clozapina.md) |
| Complexo protrombínico | hemostasia | Concentrado de complexo protrombínico de 4 fatores (II, VII, IX e X, com proteínas C e S), não ativado | — | [complexo-protrombinico.md](complexo-protrombinico.md) |
| Dabigatrana | anticoagulante | Inibidor direto da trombina | — | [dabigatrana.md](dabigatrana.md) |
| Deslanosídeo | antiarritmico | Digitálico injetável (Digitalis lanata) | — | [deslanosideo.md](deslanosideo.md) |
| Desvenlafaxina | psicofarmaco | IRSN | sim | [desvenlafaxina.md](desvenlafaxina.md) |
| Dexametasona | corticoide | Corticoide de ação longa, sem efeito mineralocorticoide | — | [dexametasona.md](dexametasona.md) |
| Dexmedetomidina | psicofarmaco | Agonista alfa-2 adrenérgico | — | [dexmedetomidina.md](dexmedetomidina.md) |
| Diazepam | psicofarmaco | BZD | sim | [diazepam.md](diazepam.md) |
| Dipirona (metamizol) | analgesico-antipiretico | Analgésico e antitérmico não opioide (pirazolona) | — | [dipirona.md](dipirona.md) |
| Dissulfiram | dependencia | Aversivo | — | [dissulfiram.md](dissulfiram.md) |
| Dobutamina | hemodinamico | Inotrópico (agonista β1) | — | [dobutamina.md](dobutamina.md) |
| Dopamina | hemodinamico | Catecolamina (efeito dose-dependente: D1, β1 e α1) | — | [dopamina.md](dopamina.md) |
| Doxiciclina | antimicrobiano | Tetraciclina | — | [doxiciclina.md](doxiciclina.md) |
| Duloxetina | psicofarmaco | IRSN | sim | [duloxetina.md](duloxetina.md) |
| Enoxaparina | anticoagulante | Heparina de baixo peso molecular | — | [enoxaparina.md](enoxaparina.md) |
| Escetamina (spray nasal) | psicofarmaco | Antagonista NMDA | sim | [escetamina.md](escetamina.md) |
| Escitalopram | psicofarmaco | ISRS | sim | [escitalopram.md](escitalopram.md) |
| Eszopiclona | psicofarmaco | Hipnótico Z | sim | [eszopiclona.md](eszopiclona.md) |
| Etomidato | anestesia-inducao | Hipnótico de indução (sem analgesia) | — | [etomidato.md](etomidato.md) |
| Fenitoína | anticonvulsivante-agudo | Hidantoína (bloqueador de canal de sódio) | — | [fenitoina.md](fenitoina.md) |
| Fenobarbital | anticonvulsivante-agudo | Barbitúrico de ação longa | — | [fenobarbital.md](fenobarbital.md) |
| Fentanil | psicofarmaco | Opioide agonista µ (curta ação) | — | [fentanil.md](fentanil.md) |
| Fibrinogênio (concentrado) | hemostasia | Concentrado de fibrinogênio humano (fator I) | — | [fibrinogenio.md](fibrinogenio.md) |
| Flumazenil | antidoto | Antagonista competitivo do receptor benzodiazepínico (GABA-A) | — | [flumazenil.md](flumazenil.md) |
| Fluoxetina | psicofarmaco | ISRS | sim | [fluoxetina.md](fluoxetina.md) |
| Fluvoxamina | psicofarmaco | ISRS | sim | [fluvoxamina.md](fluvoxamina.md) |
| Furosemida EV | diuretico | Diurético de alça | — | [furosemida.md](furosemida.md) |
| Gabapentina | dependencia | Gabapentinoide | — | [gabapentina.md](gabapentina.md) |
| Glicose 50% | glicemia | Glicose hipertônica | — | [glicose-50.md](glicose-50.md) |
| Gluconato de cálcio 10% | reposicao-metabolica | Sal de cálcio (repositor; estabilizador de membrana) | — | [gluconato-calcio.md](gluconato-calcio.md) |
| Haloperidol | psicofarmaco | Típico | sim | [haloperidol.md](haloperidol.md) |
| Heparina não fracionada | anticoagulante | Heparina não fracionada | — | [heparina.md](heparina.md) |
| Hidralazina EV | hemodinamico | Vasodilatador arteriolar direto | — | [hidralazina.md](hidralazina.md) |
| Hidrocortisona | corticoide | Corticoide de ação curta, com efeito mineralocorticoide | — | [hidrocortisona.md](hidrocortisona.md) |
| Hidroxizina | psicofarmaco | Anti-histamínico ansiolítico | — | [hidroxizina.md](hidroxizina.md) |
| Imipramina | psicofarmaco | Tricíclico | sim | [imipramina.md](imipramina.md) |
| Insulina regular | glicemia | Insulina humana regular (U-100) | — | [insulina-regular.md](insulina-regular.md) |
| Lamotrigina | psicofarmaco | Estabilizador | — | [lamotrigina.md](lamotrigina.md) |
| Lemborexante | psicofarmaco | Antagonista duplo da orexina (OX1R e OX2R) | — | [lemborexante.md](lemborexante.md) |
| Levomepromazina | psicofarmaco | Típico | sim | [levomepromazina.md](levomepromazina.md) |
| Lidocaína (antiarrítmico) | antiarritmico | Antiarrítmico (classe IB) | — | [lidocaina.md](lidocaina.md) |
| Lisdexanfetamina | psicofarmaco | Estimulante (pró-fármaco da dextroanfetamina) | sim | [lisdexanfetamina.md](lisdexanfetamina.md) |
| Lítio | psicofarmaco | Estabilizador | — | [litio.md](litio.md) |
| Lorazepam | psicofarmaco | BZD | sim | [lorazepam.md](lorazepam.md) |
| Lurasidona | psicofarmaco | Atípico | sim | [lurasidona.md](lurasidona.md) |
| Melatonina | psicofarmaco | Agonista de receptor de melatonina | — | [melatonina.md](melatonina.md) |
| Metadona | dependencia | Agonista µ total | — | [metadona.md](metadona.md) |
| Metilfenidato | psicofarmaco | Estimulante | sim | [metilfenidato.md](metilfenidato.md) |
| Metilprednisolona | corticoide | Corticoide de ação intermediária, efeito mineralocorticoide mínimo | — | [metilprednisolona.md](metilprednisolona.md) |
| Metoclopramida | antiemetico | Antiemético antagonista dopaminérgico D2, procinético | — | [metoclopramida.md](metoclopramida.md) |
| Metoprolol EV | antiarritmico | Betabloqueador β1-seletivo | — | [metoprolol.md](metoprolol.md) |
| Midazolam | psicofarmaco | Benzodiazepínico de ação curta | — | [midazolam.md](midazolam.md) |
| Mirtazapina | psicofarmaco | NaSSA | sim | [mirtazapina.md](mirtazapina.md) |
| Moclobemida | psicofarmaco | IMAO-A reversível (RIMA) | sim | [moclobemida.md](moclobemida.md) |
| Modafinil | psicofarmaco | Promotor de vigília (não anfetamínico) | — | [modafinil.md](modafinil.md) |
| Morfina | psicofarmaco | Opioide agonista µ pleno | — | [morfina.md](morfina.md) |
| Naloxona | antidoto | Antagonista puro dos receptores opioides | — | [naloxona.md](naloxona.md) |
| Naltrexona | dependencia | Antagonista opioide | — | [naltrexona.md](naltrexona.md) |
| Nimodipina | hemodinamico | Di-hidropiridina com ação cerebral | — | [nimodipina.md](nimodipina.md) |
| Nitroglicerina EV | hemodinamico | Nitrato (venodilatador) | — | [nitroglicerina.md](nitroglicerina.md) |
| Nitroprussiato de sódio | hemodinamico | Vasodilatador arterial e venoso | — | [nitroprussiato.md](nitroprussiato.md) |
| Noradrenalina (norepinefrina) | hemodinamico | Vasopressor (agonista α1 > β1) | — | [noradrenalina.md](noradrenalina.md) |
| Nortriptilina | psicofarmaco | Tricíclico | sim | [nortriptilina.md](nortriptilina.md) |
| Olanzapina | psicofarmaco | Atípico | sim | [olanzapina.md](olanzapina.md) |
| Ondansetrona | antiemetico | Antiemético antagonista 5-HT3 | — | [ondansetrona.md](ondansetrona.md) |
| Paliperidona | psicofarmaco | Atípico | sim | [paliperidona.md](paliperidona.md) |
| Paroxetina | psicofarmaco | ISRS | sim | [paroxetina.md](paroxetina.md) |
| Prednisona | corticoide | Corticoide de ação intermediária | — | [prednisona.md](prednisona.md) |
| Pregabalina | psicofarmaco | Gabapentinoide | sim | [pregabalina.md](pregabalina.md) |
| Prometazina | antiemetico | Anti-histamínico H1 fenotiazínico (sedativo, antiemético, anticolinérgico) | — | [prometazina.md](prometazina.md) |
| Propofol | anestesia-inducao | Hipnótico (emulsão lipídica) | — | [propofol.md](propofol.md) |
| Propranolol | hemodinamico | Betabloqueador não seletivo | — | [propranolol.md](propranolol.md) |
| Quetiapina | psicofarmaco | Atípico | — | [quetiapina.md](quetiapina.md) |
| Risperidona | psicofarmaco | Atípico | sim | [risperidona.md](risperidona.md) |
| Rivaroxabana | anticoagulante | Inibidor direto do fator Xa | — | [rivaroxabana.md](rivaroxabana.md) |
| Rocurônio | bloqueador-neuromuscular | Bloqueador neuromuscular não despolarizante (aminoesteroide) | — | [rocuronio.md](rocuronio.md) |
| Sertralina | psicofarmaco | ISRS | sim | [sertralina.md](sertralina.md) |
| Succinilcolina (suxametônio) | bloqueador-neuromuscular | Bloqueador neuromuscular despolarizante | — | [succinilcolina.md](succinilcolina.md) |
| Sulfato de magnésio | reposicao-metabolica | Repositor de magnésio; anticonvulsivante na eclâmpsia | — | [sulfato-magnesio.md](sulfato-magnesio.md) |
| Tenecteplase | trombolitico | Trombolítico (ativador do plasminogênio tecidual modificado, TNK) | — | [tenecteplase.md](tenecteplase.md) |
| Tiamina (vitamina B1) | reposicao-metabolica | Vitamina B1 | — | [tiamina.md](tiamina.md) |
| Topiramato | psicofarmaco | Anticonvulsivante | — | [topiramato.md](topiramato.md) |
| Tranilcipromina | psicofarmaco | IMAO irreversível | sim | [tranilcipromina.md](tranilcipromina.md) |
| Trazodona | psicofarmaco | SARI | sim | [trazodona.md](trazodona.md) |
| Trifluoperazina | psicofarmaco | Típico | — | [trifluoperazina.md](trifluoperazina.md) |
| Valproato / divalproato | psicofarmaco | Estabilizador | — | [valproato-divalproato.md](valproato-divalproato.md) |
| Vancomicina | antimicrobiano | Glicopeptídeo | — | [vancomicina.md](vancomicina.md) |
| Varfarina | anticoagulante | Antagonista da vitamina K | — | [varfarina.md](varfarina.md) |
| Venlafaxina | psicofarmaco | IRSN | sim | [venlafaxina.md](venlafaxina.md) |
| Vitamina K (fitomenadiona) | hemostasia | Vitamina K1 — antídoto da varfarina | — | [vitamina-k.md](vitamina-k.md) |
| Vortioxetina | psicofarmaco | Multimodal | sim | [vortioxetina.md](vortioxetina.md) |
| Ziprasidona | psicofarmaco | Antagonista D2/5-HT2 | sim | [ziprasidona.md](ziprasidona.md) |
| Zolpidem | psicofarmaco | Hipnótico Z | sim | [zolpidem.md](zolpidem.md) |
| Zopiclona | psicofarmaco | Hipnótico Z | sim | [zopiclona.md](zopiclona.md) |
| Zuclopentixol | psicofarmaco | Típico (tioxanteno) | — | [zuclopentixol.md](zuclopentixol.md) |

## Estrutura

```
.
├── README.md                  # este arquivo — índice e convenções
├── TEMPLATE-psicofarmaco.md
├── TEMPLATE-dependencia.md
├── TEMPLATE-antimicrobiano.md
├── TEMPLATE-anticoagulante.md
├── TEMPLATE-antiagregante.md
├── TEMPLATE-trombolitico.md
├── TEMPLATE-hemostasia.md
├── TEMPLATE-antiarritmico.md
├── TEMPLATE-hemodinamico.md
├── TEMPLATE-diuretico.md
├── TEMPLATE-anestesia-inducao.md
├── TEMPLATE-sedoanalgesia.md
├── TEMPLATE-bloqueador-neuromuscular.md
├── TEMPLATE-antidoto.md
├── TEMPLATE-anticonvulsivante-agudo.md
├── TEMPLATE-reposicao-metabolica.md
├── TEMPLATE-glicemia.md
├── TEMPLATE-corticoide.md
├── TEMPLATE-antiemetico.md
├── TEMPLATE-analgesico-antipiretico.md
└── <nome-generico>.md     # uma por fármaco
```

## Como adicionar um fármaco

1. Escolher o molde certo conforme o perfil dominante e copiá-lo para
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
