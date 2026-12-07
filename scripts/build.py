#!/usr/bin/env python3
"""Gera app/dados.js a partir de conteudo/ e farmacos/.

Uso: python3 scripts/build.py   (sem dependências além da biblioteca padrão)
Falha com mensagem clara se uma ficha ou conduta estiver incompleta ou com link quebrado.
"""
import json, re, sys, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ERROS = []

def frente(texto, arq):
    if not texto.startswith('---\n'):
        ERROS.append(f'{arq}: falta o cabeçalho entre ---'); return {}, texto
    _, fm, corpo = texto.split('---\n', 2)
    meta = {}
    for linha in fm.splitlines():
        if not linha.strip() or linha.lstrip().startswith('#'): continue
        if ': ' not in linha and not linha.endswith(':'):
            ERROS.append(f'{arq}: linha de cabeçalho sem "chave: valor": {linha!r}'); continue
        k, _, v = linha.partition(':')
        meta[k.strip()] = v.strip()
    return meta, corpo

# Ferramentas de TOOLS em app/index.html que condutas podem linkar (#ferramenta-<id>).
# testes/test_build.py confere que esta lista é a mesma do app.
FERRAMENTAS = ('ciwa', 'phq9', 'tus', 'conversor', 'glasgow', 'qsofa', 'wells-tvp', 'wells-tep', 'has-bled', 'bps',
               'killip', 'atls')

TIPOS = {'aviso': 'warn', 'info': 'info', 'nota': 'cl', 'ok': 'ok'}

def blocos(md, arq):
    out, linhas, i = [], md.strip('\n').split('\n'), 0
    while i < len(linhas):
        l = linhas[i]
        if not l.strip(): i += 1; continue
        if l.startswith('# '): i += 1; continue
        if l.startswith('### '): out.append({'t': 'h3', 'x': l[4:].strip()}); i += 1; continue
        if l.startswith('## '): out.append({'t': 'h', 'x': l[3:].strip()}); i += 1; continue
        # agrupa linhas contíguas
        j = i
        while j < len(linhas) and linhas[j].strip() and not linhas[j].startswith('#'): j += 1
        g = linhas[i:j]; i = j
        if g[0].startswith('> '):
            txt = ' '.join(x[2:] if x.startswith('> ') else x for x in g)
            m = re.match(r'\[!(\w+)\]\s*(.*)', txt)
            tipo = TIPOS.get(m.group(1), 'cl') if m else 'cl'
            out.append({'t': tipo, 'x': m.group(2) if m else txt}); continue
        if g[0].startswith('|'):
            linhas_t = [r for r in g if not re.match(r'^\|\s*-', r)]
            cel = lambda r: [c.strip() for c in r.strip().strip('|').split('|')]
            h = cel(linhas_t[0]); rs = [cel(r) for r in linhas_t[1:]]
            for r in rs:
                if len(r) != len(h): ERROS.append(f'{arq}: linha de tabela com {len(r)} colunas, cabeçalho tem {len(h)}: {r[0][:40]}')
            out.append({'t': 'tbl', 'h': h, 'r': rs}); continue
        if all(re.match(r'^(- |\s+\S)', x) for x in g) and g[0].startswith('- '):
            itens = []
            for x in g:
                if x.startswith('- '): itens.append(x[2:])
                else: itens[-1] += ' ' + x.strip()
            out.append({'t': 'ul', 'x': itens}); continue
        if re.match(r'^\d+\. ', g[0]):
            itens = []
            for x in g:
                if re.match(r'^\d+\. ', x): itens.append(re.sub(r'^\d+\. ', '', x))
                else: itens[-1] += ' ' + x.strip()
            out.append({'t': 'steps', 'x': itens}); continue
        m = re.match(r'^\[→\s*(.+?)\]\(#([\w-]+)\)$', ' '.join(g).strip())
        if m: out.append({'t': 'go', 'x': m.group(1), 'to': m.group(2)}); continue
        out.append({'t': 'p', 'x': '\n'.join(g)})
    return out

# Dose por peso: {peso:K1[-K2]:UNIDADE[:CASAS][:MAX]} — K em unidade/kg, MAX na unidade final.
NUM = r'\d+(?:\.\d+)?'
PESO = re.compile(rf'\{{peso:({NUM})(?:-({NUM}))?:([^:{{}}\s]+)(?::(\d))?(?::({NUM}))?\}}')

def pesos(corpo, arq):
    for m in re.finditer(r'\{peso\b[^}\n]*\}?', corpo):
        p = PESO.fullmatch(m.group(0))
        if not p:
            ERROS.append(f'{arq}: dose por peso mal escrita: {m.group(0)} — formato '
                         '{peso:K1[-K2]:UNIDADE[:CASAS][:MAX]}, número com ponto (ex.: {peso:1-1.5:mg})')
        elif p.group(2) and float(p.group(2)) <= float(p.group(1)):
            ERROS.append(f'{arq}: dose por peso com faixa invertida: {m.group(0)}')
        elif p.group(5) and float(p.group(5)) <= 0:
            ERROS.append(f'{arq}: dose por peso com máximo zero: {m.group(0)}')

def condutas():
    T = {}
    for f in sorted((RAIZ / 'conteudo/condutas').glob('*.md')):
        meta, corpo = frente(f.read_text(encoding='utf-8'), f.name)
        pesos(corpo, f'condutas/{f.name}')
        for k in ('titulo', 'area', 'ordem'):
            if k not in meta: ERROS.append(f'condutas/{f.name}: falta "{k}"')
        T[f.stem] = {'t': meta.get('titulo', f.stem), 'a': meta.get('area', ''), 'o': int(meta.get('ordem', 99) or 99),
                     'tags': meta.get('tags', ''), 'src': meta.get('fontes', ''), 'st': meta.get('status', ''),
                     'up': meta.get('atualizado', ''), 'b': blocos(corpo, f.name)}
    return T

USO = [('uso', 'u'), ('dose', 'd'), ('apresentacoes', 'a'), ('farmacocinetica', 'p'), ('alertas', 'al'),
       ('interacoes', 'ix'), ('gestacao', 'g'), ('desmame', 'w')]

def farmacos():
    D = []
    for f in sorted((RAIZ / 'farmacos').glob('*.md')):
        if f.name == 'README.md' or f.name.startswith('TEMPLATE'): continue
        texto = f.read_text(encoding='utf-8')
        if '{peso' in texto:
            ERROS.append(f'farmacos/{f.name}: {{peso…}} só funciona em condutas — na ficha, escreva a dose por kg')
        meta, corpo = frente(texto, f.name)
        for k in ('farmaco', 'classe_app', 'subclasse', 'uso', 'dose', 'alertas'):
            if not meta.get(k): ERROS.append(f'farmacos/{f.name}: falta "{k}" (camada de uso)')
        d = {'id': f.stem, 'n': meta.get('farmaco', f.stem), 'k': meta.get('classe_app', ''), 's': meta.get('subclasse', ''),
             'b': meta.get('marcas', ''), 'st': meta.get('status', ''), 'up': meta.get('atualizado', '')}
        for k, v in USO: d[v] = meta.get(k, '')
        est = blocos(corpo, f.name) if corpo.strip() else []
        if est: d['est'] = est
        D.append(d)
    return D

def main():
    # O console do Windows (cp1252) não tem "→" nem tudo o que as mensagens usam: sem isto o
    # print quebra depois de gravar o arquivo e o build sai com erro.
    sys.stdout.reconfigure(errors='replace')
    areas =json.loads((RAIZ / 'conteudo/areas.json').read_text(encoding='utf-8'))
    T, D = condutas(), farmacos()
    ids_area = {a['id'] for a in areas}
    for k, t in T.items():
        if t['a'] not in ids_area: ERROS.append(f'condutas/{k}.md: área "{t["a"]}" não existe em areas.json')
    alvos = {'tema-' + k for k in T} | {'farmaco-' + d['id'] for d in D} | \
            {'ferramenta-' + x for x in FERRAMENTAS}
    def links(bs, onde):
        for b in bs:
            txts = [b.get('x')] if isinstance(b.get('x'), str) else (b.get('x') or [])
            if b['t'] == 'tbl': txts = [c for r in b['r'] for c in r]
            for t in txts:
                for h in re.findall(r'\]\(#([\w-]+)\)', t):
                    if h not in alvos: ERROS.append(f'{onde}: link para #{h} não existe')
            if b['t'] == 'go' and b['to'] not in alvos: ERROS.append(f'{onde}: link para #{b["to"]} não existe')
    for k, t in T.items(): links(t['b'], f'condutas/{k}.md')
    for d in D: links(d.get('est', []), f'farmacos/{d["id"]}.md')
    if ERROS:
        print('Build falhou:\n- ' + '\n- '.join(ERROS)); sys.exit(1)
    js = '/* Gerado por scripts/build.py — não editar à mão. Edite conteudo/ e farmacos/. */\nwindow.CR=' + \
         json.dumps({'areas': areas, 'T': T, 'D': D}, ensure_ascii=False, separators=(',', ':')) + ';\n'
    (RAIZ / 'app').mkdir(exist_ok=True)
    (RAIZ / 'app/dados.js').write_text(js, encoding='utf-8')
    print(f'ok: {len(T)} condutas, {len(D)} fármacos ({sum(1 for d in D if "est" in d)} com Aprofundar) → app/dados.js ({len(js)//1024} KB)')

if __name__ == '__main__':
    main()
