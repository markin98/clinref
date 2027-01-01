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
FERRAMENTAS = (
    'ciwa',
    'phq9',
    'tus',
    'conversor',
    'glasgow',
    'qsofa',
    'news2',
    'news2-escala2',
    'sirs',
    'sofa',
    'cows',
    'audit',
    'gad7',
    'cage',
    'assist',
    'nihss',
    'depressao',
    'mania',
    'tag',
    'panico',
    'wells-tvp',
    'wells-tep',
    'cha2ds2-va',
    'has-bled',
    'bps',
    'killip',
    'atls',
    'sodio',
    'potassio',
    'calcio-corrigido',
    'bicarbonato',
    'osmolaridade',
    'anion-gap',
    'dengue',
    'tfg',
    'infusao',
    'gotejamento',
    'qtc',
    'pam',
    'prevent',
    'vc',
)

TIPOS = {'aviso': 'warn', 'info': 'info', 'nota': 'cl', 'ok': 'ok', 'resumo': 'resumo', 'dose': 'dose'}

def blocos(md, arq):
    out, linhas, i = [], md.strip('\n').split('\n'), 0
    while i < len(linhas):
        l = linhas[i]
        if not l.strip(): i += 1; continue
        if l.startswith('# '): i += 1; continue
        if l.startswith('#### '): out.append({'t': 'h4', 'x': l[5:].strip()}); i += 1; continue
        if l.startswith('### '): out.append({'t': 'h3', 'x': l[4:].strip()}); i += 1; continue
        if l.startswith('## '): out.append({'t': 'h', 'x': l[3:].strip()}); i += 1; continue
        # agrupa linhas contíguas
        j = i
        while j < len(linhas) and linhas[j].strip() and not linhas[j].startswith('#'): j += 1
        # a pílula/caixa termina na primeira linha sem ">": o texto colado embaixo é outro bloco
        if linhas[i].startswith('> '):
            j = i
            while j < len(linhas) and linhas[j].startswith('>'): j += 1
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

# Referências: registro central em referencias/fontes.md (uma linha por fonte, com link). Condutas
# citam por chave em `fontes:`; fichas, na linha `**Fontes:**`. O app mostra as fontes de cada
# página, a página de cada referência (link externo + onde é citada) e a lista de todas.
CHAVE = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')

def registro():
    R, sec, cols = {}, '', None
    for linha in (RAIZ / 'referencias/fontes.md').read_text(encoding='utf-8').splitlines():
        if linha.startswith('## '): sec, cols = linha[3:].strip(), None; continue
        if not linha.startswith('|'): cols = None; continue
        cel = [c.strip() for c in linha.strip().strip('|').split('|')]
        if cols is None: cols = [c.lower() for c in cel]; continue
        if re.fullmatch(r'[-: ]+', cel[0]) or 'chave' not in cols: continue
        d = dict(zip(cols, cel)); k = d['chave']
        if not CHAVE.fullmatch(k): ERROS.append(f'referencias/fontes.md: chave inválida: {k!r} (minúsculas, números e hífen)'); continue
        if k in R: ERROS.append(f'referencias/fontes.md: chave repetida: {k}')
        link = d.get('link', '')
        if link in ('', '—', '-'): link = ''
        elif not re.fullmatch(r'https?://\S+', link): ERROS.append(f'referencias/fontes.md: link inválido em {k}: {link}')
        R[k] = {'n': d.get('fonte', k), 'v': d.get('versão/ano', ''), 's': d.get('situação', d.get('observação', '')),
                'u': link, 'g': sec, 'c': []}
    return R

def citar(txt, onde, R):
    """Fontes de uma página → (chaves do registro, texto livre). Só chaves: "a, b". Texto antigo
    (sem chave) continua aceito, separado por " · ", e pode misturar chaves."""
    partes = [p for p in re.split(r'\s*[,·]\s*', txt.strip()) if p]
    if partes and all(CHAVE.fullmatch(p) for p in partes):
        for p in partes:
            if p not in R: ERROS.append(f'{onde}: fonte "{p}" não está em referencias/fontes.md')
        return [p for p in partes if p in R], ''
    chaves, livre = [], []
    for p in (x.strip() for x in txt.split('·')):
        if p in R: chaves.append(p)
        elif p: livre.append(p)
    return chaves, ' · '.join(livre)

def condutas(R):
    T = {}
    for f in sorted((RAIZ / 'conteudo/condutas').glob('*.md')):
        meta, corpo = frente(f.read_text(encoding='utf-8'), f.name)
        pesos(corpo, f'condutas/{f.name}')
        for k in ('titulo', 'area', 'ordem'):
            if k not in meta: ERROS.append(f'condutas/{f.name}: falta "{k}"')
        chaves, livre = citar(meta.get('fontes', ''), f'condutas/{f.name}', R)
        bs = blocos(corpo, f.name)
        for i, b in enumerate(bs):
            if b['t'] != 'resumo': continue
            if i == 0 or bs[i-1]['t'] != 'h3': ERROS.append(f'condutas/{f.name}: [!resumo] só logo abaixo de um passo (###): {b["x"][:40]}')
            if len(b['x']) > 70: ERROS.append(f'condutas/{f.name}: [!resumo] com mais de 70 caracteres: {b["x"][:40]}')
        T[f.stem] = {'t': meta.get('titulo', f.stem), 'a': meta.get('area', ''), 'o': int(meta.get('ordem', 99) or 99),
                     'tags': meta.get('tags', ''), 'gr': meta.get('grupo', ''), 'f': chaves, 'src': livre, 'st': meta.get('status', ''),
                     'up': meta.get('atualizado', ''), 'b': bs}
    return T

USO = [('uso', 'u'), ('dose', 'd'), ('apresentacoes', 'a'), ('farmacocinetica', 'p'), ('alertas', 'al'),
       ('interacoes', 'ix'), ('gestacao', 'g'), ('desmame', 'w')]

# Ficha completa (farmacos/README.md, "Ficha completa"): o corpo tem as abas como títulos `##`, nesta
# ordem; cada seção é um `###`. Sem `## Dose` no corpo, a ficha segue no formato antigo (campos do
# front matter + Aprofundar). `## Aprofundar` (opcional, por último) é a camada de estudo: alvos e
# mecanismo além da bula.
ABAS = ('Dose', 'Ajustes', 'Segurança', 'Sobre', 'Aprofundar')
# Selos do cabeçalho: campo do front matter → rótulo. O valor diz o que mostrar ("sim" mostra só o rótulo).
SELOS = (('sus', 'SUS'), ('farmacia_popular', 'Farmácia Popular'), ('alta_vigilancia', 'Alta vigilância'),
         ('receituario', 'Receita'))

def abas(corpo, arq):
    bs, out = blocos(corpo, arq), []
    for b in bs:
        if b['t'] == 'h':
            if b['x'] not in ABAS: ERROS.append(f'{arq}: aba "{b["x"]}" não existe — use {", ".join(ABAS)}')
            out.append({'t': b['x'], 'b': []})
        elif not out: ERROS.append(f'{arq}: texto antes da primeira aba (## Dose)')
        else: out[-1]['b'].append(b)
    nomes = [x['t'] for x in out]
    if nomes != [a for a in ABAS if a in nomes]: ERROS.append(f'{arq}: abas fora de ordem — {", ".join(ABAS)}')
    for x in out:
        if not x['b']: ERROS.append(f'{arq}: aba "{x["t"]}" vazia — tire o título ou preencha')
    return out

def farmacos(R):
    D = []
    # Nomes comerciais no Brasil, gerados por scripts/marcas_cmed.py
    arq = RAIZ / 'farmacos/_marcas-cmed.json'
    cmed = json.loads(arq.read_text(encoding='utf-8'))['marcas'] if arq.exists() else {}
    for i in cmed:
        if not (RAIZ / f'farmacos/{i}.md').exists(): ERROS.append(f'farmacos/_marcas-cmed.json: "{i}" não é uma ficha — rode scripts/marcas_cmed.py')
    for f in sorted((RAIZ / 'farmacos').glob('*.md')):
        if f.name == 'README.md' or f.name.startswith('TEMPLATE'): continue
        texto = f.read_text(encoding='utf-8')
        meta, corpo = frente(texto, f.name)
        m = re.search(r'^\*\*Fontes:\*\*[ \t]*(.*)$', corpo, re.M)
        chaves, livre = citar(m.group(1), f'farmacos/{f.name}', R) if m else ([], '')
        if m: corpo = corpo[:m.start()] + corpo[m.end():]
        completa = re.search(r'^## Dose\s*$', corpo, re.M) is not None
        # {peso…} só nas abas da ficha completa (o app mostra o campo de peso nela); no cabeçalho e na ficha antiga, não.
        if '{peso' in corpo and completa: pesos(corpo, f'farmacos/{f.name}')
        if '{peso' in corpo and not completa or any('{peso' in v for v in meta.values() if isinstance(v, str)):
            ERROS.append(f'farmacos/{f.name}: {{peso…}} só funciona nas abas da ficha completa e em condutas — aqui, escreva a dose por kg')
        for k in ('farmaco', 'classe_app', 'subclasse', 'uso', 'alertas') + (() if completa else ('dose',)):
            if not meta.get(k): ERROS.append(f'farmacos/{f.name}: falta "{k}" (camada de uso)')
        def tabela(m):
            p = RAIZ / 'farmacos/_tabelas' / f'{m[1]}.md'
            if p.exists(): return p.read_text(encoding='utf-8').strip()
            ERROS.append(f'farmacos/{f.name}: tabela "{m[1]}" não existe em farmacos/_tabelas/')
            return ''
        corpo = re.sub(r'\{\{tabela:([a-z0-9-]+)\}\}', tabela, corpo)
        d = {'id': f.stem, 'n': meta.get('farmaco', f.stem), 'k': meta.get('classe_app', ''), 's': meta.get('subclasse', ''),
             'b': meta.get('marcas', ''), 'st': meta.get('status', ''), 'up': meta.get('atualizado', ''), 'f': chaves, 'src': livre}
        for k, v in USO: d[v] = meta.get(k, '')
        if f.stem in cmed: d['bc'] = cmed[f.stem]
        selos = [[r, '' if meta[k].strip().lower() == 'sim' else meta[k].strip()] for k, r in SELOS if meta.get(k, '').strip()]
        if selos: d['sel'] = selos
        if completa: d['abas'] = abas(corpo, f'farmacos/{f.name}')
        else:
            est = blocos(corpo, f.name) if corpo.strip() else []
            if est: d['est'] = est
        D.append(d)
    return D

def main():
    # O console do Windows (cp1252) não tem "→" nem tudo o que as mensagens usam: sem isto o
    # print quebra depois de gravar o arquivo e o build sai com erro.
    sys.stdout.reconfigure(errors='replace')
    areas =json.loads((RAIZ / 'conteudo/areas.json').read_text(encoding='utf-8'))
    R = registro()
    T, D = condutas(R), farmacos(R)
    for k, t in T.items():
        for c in t['f']: R[c]['c'].append('tema-' + k)
    for d in D:
        for c in d['f']: R[c]['c'].append('farmaco-' + d['id'])
    ids_area = {a['id'] for a in areas}
    for k, t in T.items():
        if t['a'] not in ids_area: ERROS.append(f'condutas/{k}.md: área "{t["a"]}" não existe em areas.json')
        grupos = next((a.get('grupos', []) for a in areas if a['id'] == t['a']), [])
        if t['gr'] and t['gr'] not in grupos: ERROS.append(f'condutas/{k}.md: grupo "{t["gr"]}" não existe em areas.json — use um de: {", ".join(grupos)}')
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
    alvos |= {'referencia-' + k for k in R} | {'referencias'}
    for k, t in T.items(): links(t['b'], f'condutas/{k}.md')
    for d in D: links(d.get('est', []) + [b for a in d.get('abas', []) for b in a['b']], f'farmacos/{d["id"]}.md')
    # "Usado nas condutas": quem liga para a ficha, na ordem do app (área, ordem)
    for d in D:
        alvo = f'](#farmaco-{d["id"]})'
        d['em'] = [k for k, t in sorted(T.items(), key=lambda kt: (kt[1]['a'], kt[1]['o'], kt[1]['t']))
                   if alvo in json.dumps(t['b'], ensure_ascii=False)]
    if ERROS:
        print('Build falhou:\n- ' + '\n- '.join(ERROS)); sys.exit(1)
    js = '/* Gerado por scripts/build.py — não editar à mão. Edite conteudo/ e farmacos/. */\nwindow.CR=' + \
         json.dumps({'areas': areas, 'T': T, 'D': D, 'R': R}, ensure_ascii=False, separators=(',', ':')) + ';\n'
    (RAIZ / 'app').mkdir(exist_ok=True)
    (RAIZ / 'app/dados.js').write_text(js, encoding='utf-8')
    print(f'ok: {len(T)} condutas, {len(D)} fármacos ({sum(1 for d in D if "est" in d or any(x["t"] == "Aprofundar" for x in d.get("abas", [])))} com Aprofundar) → app/dados.js ({len(js)//1024} KB)')
    citadas = [r for r in R.values() if r['c']]
    print(f'   referências: {len(R)} no registro, {len(citadas)} citadas ({sum(1 for r in citadas if not r["u"])} delas sem link); '
          f'sem fonte do registro: {sum(1 for t in T.values() if not t["f"])} condutas, {sum(1 for d in D if not d["f"])} fichas')

if __name__ == '__main__':
    main()
