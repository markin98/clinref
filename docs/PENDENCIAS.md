# Pendências e planos

Levantado em 2026-12-31. Quem resolver um item apaga a linha no mesmo PR.

## 1. Antes da revisão final (muda dose ou conduta)

- [ ] **Doses de maior risco sem teto:** heparina (ICP, TEV), enoxaparina, gentamicina, fenobarbital, diltiazem, polimixina B. Lista completa (cerca de 200) em [`PENDENCIAS-doses-sem-teto.txt`](PENDENCIAS-doses-sem-teto.txt).
- [ ] **Tetos de fonte fraca ou inferidos:**
  - prednisona 80 mg/dia (emprestado da febre reumática);
  - dexametasona 10 mg no crupe (MSD);
  - vancomicina 2.250 mg/dose (em 8/8 h o correto seria 1.500);
  - amiodarona 1.200 mg no ataque; bicarbonato 190 mEq (convertido de 16 g/dia);
  - dose de adulto como teto: tranexâmico, lidocaína na PCR infantil, oxacilina, oseltamivir, fluconazol;
  - sulfato de magnésio IM 30 g; levotiroxina EV 100 mcg; lidocaína antiarrítmica 100 e 50 mg (dose fixa, não máximo).
- [ ] **Tetos pediátricos a conferir:** amoxicilina 1.750 e 1.500 mg, amoxicilina-clavulanato 1.000 mg, carbamazepina 1.200 mg, ácido fólico, minoxidil, topiramato, cefazolina e cefuroxima.
- [ ] **Fichas × condutas que se contradizem:** vitamina K (bula brasileira: EV, IM proibida; a ficha prefere SC), bupropiona, dissulfiram, fenobarbital no delirium tremens, levotiroxina, propranolol, tiamina, insulina regular no estado hiperosmolar.
- [ ] **8 divergências de psicofármacos** (conduta × ficha): midazolam IM, olanzapina na mania, clorpromazina, desvenlafaxina, trazodona, amitriptilina, imipramina, clonazepam. Lista de 07/12, **não reconferida**.
- [ ] **Calculadoras × condutas:** cortes da CIWA-Ar, cálcio corrigido, limite de correção do sódio (12 × 10), sepse (SSC 2021), pH na gasometria.
- [ ] **Psiquiatria, teto que diverge entre PCDT e ficha:** clozapina (800 × 900 mg/dia) e risperidona no TEA acima de 45 kg (3,5 × 2,5 mg/dia). Haloperidol, lítio e lamotrigina **não comparados**.
- [ ] **Esquizoafetivo, PCDT 2021 × ficha/bula:** haloperidol decanoato (até 200 mg/mês, 400 no início × 150, 300 nos graves), clorpromazina (1 × 2 g/dia), clozapina, quetiapina (800 × 750).
- [ ] **Demência:** risperidona na psicose (ABN até 3 mg × bula 2 mg); doses da ABN são para Alzheimer grave.
- [ ] **Fichas novas sem bula brasileira lida:** rifapentina, Vosevi, clofazimina, bismuto; rivastigmina e outras por cópia em site de terceiros.
- [ ] **Parto de urgência × ficha:** ocitocina (SAMU × bula), ácido tranexâmico (10 min × bula 20 min), misoprostol 800 mcg.
- [ ] **Esquema antirrábico** pela nota técnica atual.
- [ ] **PCR pediátrica:** sem adrenalina traqueal e bicarbonato; a fonte britânica diverge de si mesma em atropina (0,5 × 0,6 mg) e na 2ª amiodarona (150 × 300 mg).

## 2. Pode ficar para a revisão final

Já avisado no próprio texto, é forma ou é conteúdo novo.

### Fontes e divergências já sinalizadas

- [ ] **Amamentação:** dipirona, metoclopramida, nifedipino e loratadina (bula mais restritiva que o MS); a posição da SBP sobre dipirona foi lida pela disposição das colunas do PDF.
- [ ] **Nifedipino retard na gestação:** MS até 120 mg/dia, bula 60.
- [ ] **Fontes fracas:** TCE de adulto, fraturas, síndrome compartimental e Ottawa de tornozelo só no MSD; crise febril (artigo de 2002); feridas (protocolo municipal); queimaduras (cartilha de 2012); hemorroidas (revisão de 2014); CERSAM AD quase só MSD.
- [ ] **Diretriz preliminar ou antiga:** DRC (PCDT em consulta pública), tireoide (consensos de 2013), disfunção erétil (SBU 2019), lúpus (2022) e espondilite (2018).
- [ ] **Segurança pela bula dos EUA:** reumatologia e várias fichas orais. Perindopril (sal erbumina); trimebutina e citicolina por bula estrangeira.
- [ ] **Ficha incompleta frente à conduta:** ondansetrona oral pediátrica; metimazol (× SBEM); semaglutida 2,4 mg e tirzepatida para obesidade; hidroxicloroquina na chikungunya (MS 6 mg/kg × ficha 5).
- [ ] **Outros:** zinco 1–3 mg/kg/dia alto para adulto; lidocaína sem vasoconstritor (4,5 mg/kg); mama (INCA 50–69 × SUS 40–74); intervalo do teste de sangue oculto; calendário vacinal lido em parte.
- [ ] **Trechos sem fonte mais antigos:** [`REVISAO-FINAL.md`](REVISAO-FINAL.md), seção 6 (não reconferidos).

### Forma (detalhe em `REVISAO-FINAL.md`)

- [ ] Estrutura comum das condutas (títulos, ordem, frase de abertura, aviso no build).
- [ ] Separar condutas que juntam quadros diferentes (`toxindromes-antidotos` primeiro) e resolver sobreposições (lítio, síndrome serotoninérgica, cocaína, nefrolitíase).
- [ ] Trocar a dengue de `sindromes-febris` por link a `arboviroses`.
- [ ] Fichas de emergência: todas as apresentações e dose por apresentação.

### Conteúdo novo

- [ ] **Divergências achadas ao linkar fichas:** praziquantel na himenolepíase (25 × 15–25 mg/kg); descongestionante nasal (rinite 5 dias × bula da oximetazolina 3); aciclovir na varicela (guia do MS com máximo de 800 mg/dia, provável erro).
- [ ] **Fontes fracas da leva de 31/12:** dose na pericoronarite (página arquivada do NHS); hiperêmese só com protocolos de hospital universitário; pentoxifilina na DAP só pela bula; várias bulas por cópia de terceiros.
- [ ] **Conferir na fonte:** Lei 15.516/2026 (comunicação à polícia na violência sexual), RDC 1.046/2026 (receita eletrônica) e os artigos de lei lidos só em resumo.
- [ ] **Condutas que ainda não existem:** epilepsia ambulatorial, doença inflamatória intestinal, alopecia, catarata, aftas, trabalho de parto prematuro.
- [ ] C-SSRS: só com autorização escrita da Columbia; PANSS fora (comercial).
- [ ] Hepatite C: retratamento e sachê infantil; hanseníase: clofazimina no eritema nodoso da criança.
- [ ] Choque elétrico, torção testicular e priapismo apoiados só no MSD; diretrizes de abdome (WSES) lidas em trechos.

### App e arrumação

- [ ] Checklists DSM do CERSAM (não copiar os critérios).
- [ ] Índice de `farmacos/README.md`.
- [ ] Opcional: tirar os links "guia anterior".
- [ ] Apagar a cópia `clinref-scratch-backup` (só com o "sim" do dono).

## 3. Só o dono faz

- [ ] Testar no celular o que foi publicado em 31/12 (peso, cards fechados, áreas novas).
