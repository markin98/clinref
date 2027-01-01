#!/usr/bin/env python3
"""Gera farmacos/_marcas-cmed.json: nomes comerciais no Brasil de cada ficha.

Marcas da ficha que existem na Anvisa (lista de preços ou cadastro de registros), seguidas das demais da CMED.
A lista de preços é incompleta (não traz Atenol nem Zofran), por isso o cadastro também entra.

Uso: python3 scripts/marcas_cmed.py [precos.csv registro.csv]   (sem argumentos, baixa da Anvisa)
Rodar quando quiser atualizar as marcas; o build só lê o JSON, sem rede.
"""
import csv, datetime, io, json, pathlib, re, sys, unicodedata, urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
URL = 'https://dados.anvisa.gov.br/dados/TA_PRECO_MEDICAMENTO.csv'
REGISTRO = 'https://dados.anvisa.gov.br/dados/DADOS_ABERTOS_MEDICAMENTOS.csv'
SAL = re.compile(r'\b(di|hemi|mono|bi|bis)?-?(cloridrato|bromidrato|fumarato|maleato|mesilato|besilato|succinato|tartarato|'
                 r'sulfato|oxalato|citrato|fosfato|acetato|nitrato|propionato|valerato|furoato|embonato|pamoato|decanoato|enantato)'
                 r' d[eo]\b|\b(butilbrometo|dimaleato|dicloridrato) d[eo]\b|\b(monoidratad[oa]|di-?hidratad[oa]|tri-?hidratad[oa]|hemi-?hidratad[oa]|hidratad[oa]|anidr[oa]|'
                 r'micronizad[oa]|monoidrato|trometamol|(mono|di)?(sodic[oa]|potassic[oa]|calcic[oa]|magnesic[oa])|'
                 r'(hemi)?fumarato|hemitartarato|bissulfato)\b')
SUFIXOS = {'XR', 'XL', 'CR', 'SR', 'LP', 'SL', 'BD', 'ODT', 'AP', 'HCT', 'AD', 'MR', 'OD', 'FR', 'IV', 'EV'}

def norm(s):
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if not unicodedata.combining(c)).lower()

def substancia(s):
    s = ' '.join(norm(s).split())
    # "clavulanato de potássio" é o clavulanato; "cloreto de potássio" continua inteiro
    s = re.sub(r'^(?!cloreto|bicarbonato|fosfato|citrato|gluconato|sulfato|carbonato|iodeto|acetato)(.+?) de (sodio|potassio)$', r'\1', s)
    s = re.sub(r'\([^)]*\)', '', s)
    limpo = SAL.sub('', s)
    return re.sub(r'[^a-z0-9]', '', limpo if re.sub(r'[^a-z]', '', limpo) else s)

def chave(nome):
    partes = {substancia(p) for p in re.split(r';| \+ ', nome)}
    if 'clavulanato' in partes: partes.discard('acidoclavulanico')
    return '+'.join(sorted(p for p in partes if p))

def chaves_ficha(nome):
    """"AAS (ácido acetilsalicílico)" e "Valproato / divalproato" casam por qualquer um dos nomes."""
    fora = re.sub(r'\([^)]*\)', '', nome)
    nomes = [nome, fora, *re.findall(r'\(([^)]*)\)', nome), *fora.split(' / ')]
    return {k for k in map(chave, nomes) if k}

def bonito(p):
    return ' '.join(t if t in SUFIXOS or any(c.isdigit() for c in t) else t.capitalize() for t in p.split())

def ler(texto):
    r = csv.reader(io.StringIO(texto), delimiter=';')
    h = [c.strip() for c in next(r)]
    col = {n: next(i for i, c in enumerate(h) if c.startswith(n)) for n in ('SUBST', 'PRODUTO', 'TIPO DE', 'COMERCIALIZA')}
    M = {}
    for linha in r:
        if len(linha) <= col['COMERCIALIZA']: continue
        sub, prod, tipo, vende = (linha[col[n]].strip() for n in col)
        k = chave(sub)
        n = norm(prod)
        # genérico leva o nome da substância: não é marca
        if not k or 'generico' in norm(tipo) or any(p in re.sub(r'[^a-z0-9]', '', n) for p in k.split('+')): continue
        m = M.setdefault(k, {}).setdefault(prod, [False, 0, 0])
        m[0] |= tipo == 'Novo'
        m[1] += norm(vende) == 'sim'
        m[2] += 1
    # A CMED tem linhas com um componente só para marcas de associação (Clavulin como amoxicilina):
    # se o nome aparece mais vezes na associação, sai do fármaco isolado.
    for k, produtos in M.items():
        if '+' in k: continue
        for p in list(produtos):
            # valproato + ácido valproico é o mesmo fármaco: essa associação não conta
            if any(k in o.split('+') and '+' in o and p in M[o] and M[o][p][2] > produtos[p][2]
                   and not any(x != k and k[:6] in x for x in o.split('+')) for o in M): del produtos[p]
    return M

def marcas_ficha(texto):
    """Nomes da linha "marcas:", sem parênteses nem "genéricos"."""
    nomes = (m.strip() for m in re.split(r'[,;]', re.sub(r'\([^)]*\)', '', texto)))
    return [m for m in nomes if m and not norm(m).startswith('generic')]

def primeira(p):
    return (norm(p).split() or [''])[0]

def registrados(texto):
    """Primeira palavra de cada produto já registrado no Brasil. Os inativos entram: Atenol e Zofran
    saíram de linha, mas é por esses nomes que se reconhece o fármaco."""
    r = csv.DictReader(io.StringIO(texto), delimiter=';')
    return {primeira(l['NOME_PRODUTO']) for l in r}

def ordenar(produtos, da_ficha, no_brasil):
    """Primeiro as marcas que a ficha já cita e a Anvisa conhece; depois a referência e as mais vendidas."""
    ficha = [m for m in da_ficha if primeira(m) in no_brasil]
    def nota(item):
        p, (novo, vendidas, total) = item
        return (not novo, -vendidas, -total, p)
    nomes = [p for p, _ in sorted(produtos.items(), key=nota)]
    # "Quet XR" não acrescenta nada quando "Quet" já está
    nomes = [p for p in nomes if not any(p != o and p.startswith(o + ' ') for o in nomes)]
    ja = {primeira(m) for m in ficha}
    return ficha + [bonito(p) for p in nomes if primeira(p) not in ja]

def main():
    if len(sys.argv) > 2: precos, registro = (pathlib.Path(a).read_bytes() for a in sys.argv[1:3])
    else: precos, registro = (urllib.request.urlopen(u, timeout=600).read() for u in (URL, REGISTRO))
    precos = precos.decode('utf-8-sig')
    M = ler(precos)
    na_cmed = {primeira(l[8]) for l in csv.reader(io.StringIO(precos), delimiter=';') if len(l) > 8}
    no_brasil = na_cmed | registrados(registro.decode('latin-1'))
    saida = {}
    for f in sorted((RAIZ / 'farmacos').glob('*.md')):
        if f.name == 'README.md' or f.name.startswith('TEMPLATE'): continue
        texto = f.read_text(encoding='utf-8')
        campo = lambda c: (re.search(rf'^{c}:[ \t]*(.*)$', texto, re.M) or [None, ''])[1].strip()
        produtos = {}
        for k in chaves_ficha(campo('farmaco')): produtos.update(M.get(k, {}))
        nomes = ordenar(produtos, marcas_ficha(campo('marcas')), no_brasil)
        if nomes: saida[f.stem] = nomes
    dados = {'baixado': datetime.date.today().isoformat(), 'marcas': saida}
    (RAIZ / 'farmacos/_marcas-cmed.json').write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    print(f'ok: {len(saida)} fichas, {sum(map(len, saida.values()))} nomes → farmacos/_marcas-cmed.json')

if __name__ == '__main__':
    main()
