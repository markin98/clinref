#!/usr/bin/env python3
"""Converte uma seção de um guia antigo (HTML) em conduta Markdown para o app.

Uso:
  python3 scripts/converter_guia.py <guia> <id-da-secao>[:<trecho do título do item>] <slug> "<Título>" <area> <ordem>
  ex.: python3 scripts/converter_guia.py critico pcr parada-cardiorrespiratoria "Parada cardiorrespiratória" emerg 1
       python3 scripts/converter_guia.py plantao "neu:Hipertensão intracraniana" hipertensao-intracraniana "Hipertensão intracraniana" neuro 3

No Plantão cada seção é um pacote de itens dobráveis (<details>): converta um item por vez com
"<seção>:<trecho do título>" — cada item vira uma conduta. Liste os itens com:
  python3 scripts/converter_guia.py plantao neu --listar

<guia>: critico | plantao | psiquiatria
Gera conteudo/condutas/<slug>.md com status "migrado". Depois do arquivo gerado, REVISAR à mão:
o conversor é mecânico (títulos, tabelas, listas, alertas, passos, <details> viram seções).
Avisa no terminal o que não soube converter e onde há doses por peso (span.wv), que exigem a
sintaxe {peso ...} — ver docs/MIGRACAO.md.
Requer: pip install beautifulsoup4
"""
import re, sys, pathlib
from bs4 import BeautifulSoup, NavigableString, Tag

RAIZ = pathlib.Path(__file__).resolve().parent.parent
GUIAS = {'critico': 'arquivo/paciente_critico/guia_bolso_paciente_critico.html',
         'plantao': 'arquivo/plantao/guia_bolso_plantao.html',
         'psiquiatria': 'arquivo/psiquiatria/guia_bolso_psiquiatria.html'}
AVISOS = []

def inl(el):
    out = ''
    for c in el.children:
        if isinstance(c, NavigableString): out += str(c)
        elif c.name in ('b', 'strong'):
            t = inl(c).strip(); out += f'**{t}**' if t else ''
        elif c.name in ('i', 'em'):
            t = inl(c).strip(); out += f'*{t}*' if t else ''
        elif c.name == 'br': out += ' '
        elif c.name == 'span' and 'wv' in (c.get('class') or []):
            # span.wv do guia antigo → {peso:K1[-K2]:UNIDADE:CASAS[:MAX]} (ver conteudo/README.md)
            k1, k2, u = c.get('data-k1'), c.get('data-k2'), c.get('data-u')
            if k1 and u:
                d, mx = c.get('data-d') or '1', c.get('data-max')
                sint = f'{{peso:{k1}{"-" + k2 if k2 else ""}:{u}:{d}{":" + mx if mx else ""}}}'
                AVISOS.append(f'dose por peso: {c.get_text(strip=True)} (70 kg) → {sint} — conferir a unidade e o texto em volta')
                out += sint
            else:
                AVISOS.append(f'dose por peso sem data-k1/data-u: "{c.get_text(strip=True)}" — escrever o {{peso…}} à mão')
                out += f'{c.get_text()} ⚖'
        else: out += inl(c)
    return re.sub(r'\s+', ' ', out).replace('****', '')

def clean(t): return re.sub(r'\s+', ' ', t).strip()

def tabela(t):
    hd = [clean(inl(th)).replace('|', '/') for th in t.find('thead').find_all('th')] if t.find('thead') else []
    corpo = t.find('tbody') or t
    rows = [[clean(inl(td)).replace('|', '/') for td in tr.find_all(['td', 'th'])] for tr in corpo.find_all('tr') if tr.find('td')]
    if not hd: hd = [f'Coluna {i+1}' for i in range(len(rows[0]))]; AVISOS.append('tabela sem cabeçalho: nomear as colunas')
    return '| ' + ' | '.join(hd) + ' |\n|' + '---|' * len(hd) + '\n' + '\n'.join('| ' + ' | '.join(r) + ' |' for r in rows)

def bloco(el, nivel, L):
    if not isinstance(el, Tag): return
    cls = el.get('class') or []
    if el.name in ('h2', 'h3', 'h4'): L.append('#' * nivel + ' ' + clean(inl(el)))
    elif el.name == 'details':
        s = el.find('summary')
        if s: L.append('#' * nivel + ' ' + clean(inl(s)))
        for c in el.children:
            if c is not s: bloco(c, min(nivel + 1, 3), L)
    elif el.name == 'p': L.append(clean(inl(el)))
    elif el.name == 'ul': L.append('\n'.join('- ' + clean(inl(li)) for li in el.find_all('li', recursive=False)))
    elif el.name == 'ol': L.append('\n'.join(f'{i+1}. ' + clean(inl(li)) for i, li in enumerate(el.find_all('li', recursive=False))))
    elif el.name == 'table': L.append(tabela(el))
    elif 'head' in cls or 'idx' in cls: return
    elif 'subhead' in cls: L.append('### ' + clean(inl(el)))
    elif 'callout' in cls: L.append(f"> [!{'aviso' if 'warn' in cls else 'nota'}] " + clean(inl(el)))
    elif 'seq' in cls:
        st = []
        for i, stp in enumerate(el.find_all(class_='step')):
            t, d = stp.find(class_='t'), stp.find(class_='d')
            st.append(f'{i+1}. **{clean(inl(t))}:** {clean(inl(d))}' if t and d else f'{i+1}. {clean(inl(stp))}')
        L.append('\n'.join(st))
    elif el.name in ('div', 'section') and el.find(['p', 'ul', 'table', 'details', 'h3']):
        for c in el.children: bloco(c, nivel, L)
    else:
        txt = clean(inl(el))
        if txt:
            L.append(txt); AVISOS.append(f'elemento não reconhecido ({el.name}.{".".join(cls)}): "{txt[:60]}" — virou parágrafo')

def main():
    if len(sys.argv) == 4 and sys.argv[3] == '--listar':
        soup = BeautifulSoup((RAIZ / GUIAS[sys.argv[1]]).read_text(encoding='utf-8'), 'html.parser')
        for d in soup.find(id=sys.argv[2]).find_all('details', recursive=False): print('-', clean(d.find('summary').get_text()))
        return
    if len(sys.argv) != 7: print(__doc__); sys.exit(1)
    guia, sid, slug, titulo, area, ordem = sys.argv[1:]
    sid, _, item = sid.partition(':')
    soup = BeautifulSoup((RAIZ / GUIAS[guia]).read_text(encoding='utf-8'), 'html.parser')
    sec = soup.find(id=sid)
    if not sec: print(f'Seção #{sid} não encontrada em {GUIAS[guia]}'); sys.exit(1)
    L = []
    if item:
        alvo = [d for d in sec.find_all('details') if item.lower() in d.find('summary').get_text().lower()]
        if len(alvo) != 1: print(f'"{item}" achou {len(alvo)} itens em #{sid}; use --listar'); sys.exit(1)
        for c in alvo[0].children:
            if getattr(c, 'name', None) != 'summary': bloco(c, 2, L)
    else:
        corpo = sec.find(class_='sec-body') or sec
        for c in corpo.children: bloco(c, 2, L)
    tag = sec.find(class_='tag')
    fm = (f'---\ntitulo: {titulo}\narea: {area}\nordem: {ordem}\ntags: {clean(tag.get_text()) if tag else ""}\n'
          f'fontes: Guia {guia} ClinRef (migrado) — completar\nstatus: migrado\natualizado: AAAA-MM-DD\n---\n\n')
    destino = RAIZ / 'conteudo/condutas' / f'{slug}.md'
    if destino.exists(): print(f'{destino} já existe — não sobrescrevi.'); sys.exit(1)
    destino.write_text(fm + '\n\n'.join(L) + '\n', encoding='utf-8')
    print(f'ok: {destino.relative_to(RAIZ)} ({len(L)} blocos)')
    for a in AVISOS: print('  ⚠ ' + a)

if __name__ == '__main__':
    main()
