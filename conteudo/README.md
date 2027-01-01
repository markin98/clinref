# Conteúdo do app

Tudo o que o app mostra sai daqui e de `farmacos/`. Depois de editar, rode
`python3 scripts/build.py` — ou só faça o push: o GitHub Actions gera `app/dados.js` sozinho.
Nunca edite `app/dados.js` à mão.

## `areas.json`

Lista as áreas da aba Condutas, na ordem em que aparecem. `pendentes` são os itens que ainda
estão só no arquivo de guias antigos: aparecem com a etiqueta "guia anterior" e abrem a cópia em `arquivo/`.
Ao migrar um tema, apague a linha correspondente de `pendentes`.

## `condutas/<id>.md` — uma conduta por arquivo

O nome do arquivo é o endereço no app (`agitacao.md` → `#tema-agitacao`).

```
---
titulo: Agitação aguda
area: psiq            # id de uma área de areas.json
grupo: Urgência       # só nas áreas com "grupos" em areas.json (sem ele, a conduta vai para "Outras")
ordem: 6              # posição dentro da área
tags: contenção química HF midazolam   # palavras extras para a busca
fontes: abp-emergencias, maudsley   # chaves de referencias/fontes.md (ver referencias/README.md)
status: revisado      # rascunho · migrado · revisado · desatualizado
atualizado: 2026-12-07
---
```

### Organização da conduta

Primeiro o que se faz no plantão, depois a abordagem completa. Títulos `##` viram blocos recolhíveis (o
primeiro abre sozinho):

1. Uma linha de abertura: "Use diante de…".
2. `## Conduta` — passos numerados como `###` (ex.: `### 1. Suspeita — escolher o exame`,
   `### 2. Tratamento, seguimento e alta`). Poucos passos: tratamento, duração/seguimento e alta ficam num passo só, com a tabela e itens curtos abaixo. **Tratamento numa tabela por fármaco** (pedido do Markim):
   cada fármaco em destaque, um cartão por linha — fármaco (link para a ficha) | dose (com `{peso:…}`) |
   quando usar (situações) | duração e cuidados. Seguimento e alta logo abaixo, em blocos curtos com
   título em negrito. Nunca citar o fármaco num lugar e a dose noutro.
3. Abordagem completa, cada uma como `##` e nesta ordem, só as que tiverem fonte: `## Definição`,
   `## Fisiopatologia`, `## Quadro clínico`, `## Diagnóstico`, `## Diagnóstico diferencial`,
   `## Complicações e prognóstico`. O app põe o separador "Abordagem completa" antes da primeira.
4. `## Em outras condutas` — links relacionados.

Exemplo: `condutas/tromboembolismo-venoso.md`.

### O que dá para usar no texto

| Escreva | Vira no app |
|---|---|
| `## Título` | título de seção |
| `### Subtítulo` | subtítulo |
| parágrafo comum | parágrafo |
| `- item` | lista |
| `1. item` | passos numerados |
| `> [!aviso] texto` | caixa vermelha (alerta) |
| `> [!nota] texto` | caixa cinza (destaque) |
| `> [!info] texto` | caixa índigo (contexto) |
| tabela Markdown | tabela compacta (até 3 colunas curtas) ou cartões, um por linha |
| `[→ Texto](#tema-opioides)` sozinho na linha | botão para outra tela |
| `[texto](#farmaco-haloperidol)` no meio da frase | link |
| `**negrito**` | negrito — reservar ao que muda conduta |
| `{peso:1-1.5:mg}` | dose por peso — ver abaixo |

Na `## Conduta` em passos, cada `###` vira um card próprio (o primeiro aberto).
Cada outro `## Título` vira um card recolhível na conduta: o primeiro começa aberto e os demais fechados;
a pessoa pode abrir vários. Todo conteúdo até o próximo `##` fica dentro do card. Use `### Subtítulo`
para dividir uma seção sem criar outro card. Condutas novas seguem esse comportamento automaticamente.

### Modelo para replicar

Exemplo: `condutas/avaliacao-inicial-xabcde.md`. O app cuida do resto (selo, "Abrir tudo", voltar de
uma ficha no mesmo ponto, Fontes recolhidas).

- Um `###` por decisão ou etapa, com título curto. `### 1. Título` ou `### X — Título` vira selo.
- Logo abaixo de cada `###`, `> [!resumo] …` (até 70 caracteres, separado por `·`): aparece com o card
  fechado. Só o que o passo já diz, sem doses.
- Passo longo se divide com `####` (ex.: `#### Acesso e pressão`).
- "Situação → o que fazer" em tabela de **duas** colunas (vira lista compacta). Fármaco com dose,
  indicação e cuidados em tabela de três ou quatro colunas (vira um cartão por fármaco).
- Frases curtas em lista; negrito só no que muda conduta.

Endereços possíveis: `#tema-<arquivo>`, `#farmaco-<arquivo da ficha>` e `#ferramenta-<id>`, com
`<id>` da lista `FERRAMENTAS` de `scripts/build.py` (`ciwa`, `phq9`, `glasgow`, `qsofa`, `wells-tep`,
`killip`, `atls`…). O build falha se um link apontar para algo que não existe.

### Dose por peso — `{peso:K1[-K2]:UNIDADE[:CASAS][:MAX]}`

`K` é a dose **por kg**, com ponto decimal; `UNIDADE` é a da dose final; `CASAS` (padrão 1) são as
casas decimais do resultado; `MAX` é o teto, na unidade final. Para usar `MAX`, informe `CASAS`.

| Escreva | Sem peso | Com 70 kg |
|---|---|---|
| `{peso:1-1.5:mg}` | 1–1,5 mg/kg | 70–105 mg (1–1,5 mg/kg) |
| `{peso:0.05-1:mcg/min:0}` | 0,05–1 mcg/kg/min | 4–70 mcg/min (0,05–1 mcg/kg/min) |
| `{peso:0.75:mg:1:50}` | 0,75 mg/kg, máx 50 mg | 50 mg (0,75 mg/kg, máx 50 mg) |

A conduta que tiver `{peso…}` ganha no topo o campo "Peso do paciente" (2–250 kg). O peso vale
entre telas, mas expira em 12 h, e aparece no cabeçalho enquanto estiver valendo. Funciona em
condutas, não nas fichas de fármaco. O build recusa sintaxe errada (vírgula no número, faixa
invertida, chave sem fechar). O conversor dos guias antigos já gera esta sintaxe.

**Uma informação, um lugar.** Se a dose de um fármaco já está na ficha dele, a conduta aponta
para a ficha em vez de repetir o número.
