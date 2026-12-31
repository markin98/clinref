# Pendências e planos

Levantado em 2026-12-31. Quem resolver um item apaga a linha no mesmo PR.

## 1. Revisar antes de confiar (risco clínico)

- [ ] **Doses por peso sem teto** (cerca de 200): lista em [`PENDENCIAS-doses-sem-teto.txt`](PENDENCIAS-doses-sem-teto.txt). Primeiro as de maior risco: heparina (ICP, TEV), enoxaparina, gentamicina, fenobarbital, diltiazem, polimixina B.
- [ ] **Tetos de fonte fraca ou inferidos:**
  - prednisona 80 mg/dia (emprestado da febre reumática);
  - dexametasona 10 mg no crupe (MSD);
  - vancomicina 2.250 mg/dose (em 8/8 h o correto seria 1.500);
  - amiodarona 1.200 mg no ataque; bicarbonato 190 mEq (convertido de 16 g/dia);
  - dose de adulto como teto: tranexâmico, lidocaína na PCR infantil, oxacilina, oseltamivir, fluconazol;
  - sulfato de magnésio IM 30 g; levotiroxina EV 100 mcg; lidocaína antiarrítmica 100 e 50 mg (dose fixa, não máximo).
- [ ] **Tetos pediátricos a conferir:** amoxicilina 1.750 e 1.500 mg, amoxicilina-clavulanato 1.000 mg, carbamazepina 1.200 mg, ácido fólico, minoxidil, topiramato, cefazolina e cefuroxima.
- [ ] **PCR pediátrica:** sem adrenalina traqueal e bicarbonato; a fonte britânica diverge de si mesma em atropina (0,5 × 0,6 mg) e na 2ª amiodarona (150 × 300 mg). Sem diretriz brasileira lida.
- [ ] **Amamentação:** dipirona, metoclopramida, nifedipino e loratadina (bula mais restritiva que o MS); a posição da SBP sobre dipirona foi lida pela disposição das colunas do PDF.
- [ ] **Nifedipino retard na gestação:** MS até 120 mg/dia, bula 60.
- [ ] **Fontes fracas:** TCE de adulto, fraturas, síndrome compartimental e Ottawa de tornozelo só no MSD; crise febril (artigo de 2002); feridas (protocolo municipal); queimaduras (cartilha de 2012); hemorroidas (revisão de 2014); CERSAM AD quase só MSD.
- [ ] **Diretriz preliminar ou antiga:** DRC (PCDT em consulta pública), tireoide (consensos de 2013), disfunção erétil (SBU 2019), lúpus (2022) e espondilite (2018).
- [ ] **Segurança pela bula dos EUA:** reumatologia e várias fichas orais. Perindopril (sal erbumina; conferir o do Brasil); trimebutina e citicolina por bula estrangeira.
- [ ] **Doses que não mudaram a ficha:** ondansetrona oral pediátrica; metimazol (ficha × SBEM); semaglutida 2,4 mg e tirzepatida para obesidade; hidroxicloroquina na chikungunya (MS 6 mg/kg × ficha 5).
- [ ] **Outros:** zinco 1–3 mg/kg/dia alto para adulto; lidocaína sem vasoconstritor (4,5 mg/kg); mama (INCA 50–69 × SUS 40–74); intervalo do teste de sangue oculto; calendário vacinal lido em parte.
- [ ] **Calculadoras × condutas:** cortes da CIWA-Ar, cálcio corrigido, limite de correção do sódio (12 × 10), sepse (SSC 2021), pH na gasometria.
- [ ] **Fichas × condutas:** vitamina K (bula brasileira: EV, IM proibida; a ficha prefere SC), bupropiona, dissulfiram, fenobarbital no delirium tremens, levotiroxina, propranolol, tiamina, insulina regular no estado hiperosmolar.
- [ ] **Trechos sem fonte mais antigos:** [`REVISAO-FINAL.md`](REVISAO-FINAL.md), seção 6.

## 2. Conteúdo que falta

- [ ] Esquema antirrábico pela nota técnica atual.
- [ ] Revisar as 100 fichas sem conduta que as use.
- [ ] Fichas sem cadastro: bismuto, tetraciclina, rifapentina, isoniazida, rifampicina, dapsona, clofazimina, talidomida, antivirais da hepatite C, anti-D, lidocaína tópica.
- [ ] Pediatria: midazolam IM abaixo de 13 kg; neonatologia não foi tratada.

## 3. Revisão final de forma (planos já decididos)

Detalhe em [`REVISAO-FINAL.md`](REVISAO-FINAL.md).

- [ ] Estrutura comum das condutas (títulos, ordem, frase de abertura, aviso no build).
- [ ] Separar condutas que juntam quadros diferentes (`toxindromes-antidotos` primeiro).
- [ ] Resolver duplicidades e as 8 divergências de psicofármacos.
- [ ] Fichas: todas as apresentações, dose por apresentação, um item por indicação.
- [ ] Reescrever `crise-convulsiva` pelas fases do AES 2016.
- [ ] Mover a classificação da dengue de `sindromes-febris` para um link a `arboviroses`.

## 4. App

- [ ] Escalas GAD-7 e C-SSRS; conferir os checklists DSM do CERSAM (`MIGRACAO.md`, Etapa 5).
- [ ] Testar no celular o que foi publicado em 31/12 (peso, cards fechados, áreas novas).
- [ ] Índice de `farmacos/README.md` desatualizado.
- [ ] `MIGRACAO.md` seção 6 ainda diz que o primeiro card começa aberto.

## 5. Arrumação fora do app

- [ ] Apagar a cópia `clinref-scratch-backup` (só com o "sim" do dono).
