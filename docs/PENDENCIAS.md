# Pendências e planos

Levantado em 2026-12-31. Quem resolver um item apaga a linha no mesmo PR.

## 1. Antes da revisão final (muda dose ou conduta)

Grupo conferido em 2026-12-31 contra as fontes. Sobrou:

- [ ] **Decisão do dono:** risperidona na psicose da demência grave (ABN 1–3 mg/dia, bula 2); fomepizol, a NT 127/2025 diz "metanol < 20 mg/L" (parece erro de unidade, é o lado conservador); cálcio corrigido com fator 1,0 no app e 0,8 na conduta.
- [ ] **Doses sem teto:** nas de maior risco a fonte não dá máximo; as demais em bolus de [`PENDENCIAS-doses-sem-teto.txt`](PENDENCIAS-doses-sem-teto.txt) não tiveram a fonte reaberta.
- [ ] **Amoxicilina em criança:** sinusite com 25 mg/kg/dia e otite com 45 parecem baixas; falta ler diretriz que fixe o valor.
- [ ] **Raiva:** o quadro por tipo de exposição da NT 8/2022 é imagem e não foi lido; faltam as regras de falta de soro.
- [ ] **Andexanete:** registro na Anvisa não verificado (retirado dos EUA em 12/2025).
- [ ] **Vitamina K oral:** as condutas mandam VO; disponibilidade no Brasil não conferida.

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
- [ ] **Condutas novas de 31/12 (rascunho), conferir:** dexametasona antenatal (MS 12 mg x OMS 24 mg); progesterona vaginal (MS até 36+6 x ficha até 34); bulas Etoxin, Sabril e Entocort de segunda mão; PCDT de Crohn lido no relatório da Conitec; Febrasgo não abriu.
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

## "Aprofundar" escrito em 2027-01-01, sem segunda conferência

- Novos: donepezila, rivastigmina, galantamina, memantina, oxcarbazepina, fenobarbital, fenitoína, levetiracetam, clobazam, propranolol, prometazina, liotironina, tiamina, midazolam.
- Completados: haloperidol, risperidona, valbenazina, zolpidem.
- Nove destas fichas seguem `revisado` (fenobarbital, fenitoína, propranolol, prometazina, tiamina, midazolam, haloperidol, risperidona, zolpidem): o selo de rascunho não aparece, mas o "Aprofundar" novo não passou por conferência.
- Liotironina: Hsu 2026 (metanálise) não achou resposta maior que placebo com T3; a dose segue CANMAT e STAR*D. Decidir na revisão.
