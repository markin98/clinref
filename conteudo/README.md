# Conteúdo do app

Tudo o que o app mostra sai daqui e de `farmacos/`. Depois de editar, rode
`python3 scripts/build.py` — ou só faça o push: o GitHub Actions gera `app/dados.js` sozinho.
Nunca edite `app/dados.js` à mão.

## `areas.json`

Lista as áreas da aba Condutas, na ordem em que aparecem. `pendentes` são os itens que ainda
estão só nos guias antigos: aparecem com a etiqueta "guia anterior" e abrem o guia antigo.
Ao migrar um tema, apague a linha correspondente de `pendentes`.

## `condutas/<id>.md` — uma conduta por arquivo

O nome do arquivo é o endereço no app (`agitacao.md` → `#tema-agitacao`).

```
---
titulo: Agitação aguda
area: psiq            # id de uma área de areas.json
ordem: 6              # posição dentro da área
tags: contenção química HF midazolam   # palavras extras para a busca
fontes: Guia de psiquiatria ClinRef · ABP
status: revisado      # rascunho · migrado · revisado · desatualizado
atualizado: 2026-12-07
---
```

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

Endereços possíveis: `#tema-<arquivo>`, `#farmaco-<arquivo da ficha>`, `#ferramenta-ciwa`,
`#ferramenta-phq9`, `#ferramenta-tus`, `#ferramenta-conversor`. O build falha se um link apontar
para algo que não existe.

**Uma informação, um lugar.** Se a dose de um fármaco já está na ficha dele, a conduta aponta
para a ficha em vez de repetir o número.
