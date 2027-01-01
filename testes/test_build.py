"""Testes do scripts/build.py. Uso: python3 -m unittest discover -s testes -v"""
import os, pathlib, shutil, subprocess, sys, tempfile, unittest

RAIZ = pathlib.Path(__file__).resolve().parent.parent
EXEMPLO = (pathlib.Path(__file__).parent / 'exemplos/peso-teste.md').read_text(encoding='utf-8')


class Build(unittest.TestCase):
    def setUp(self):
        self.tmp = pathlib.Path(tempfile.mkdtemp())
        for d in ('scripts', 'conteudo', 'farmacos', 'referencias'):
            shutil.copytree(RAIZ / d, self.tmp / d, ignore=shutil.ignore_patterns('__pycache__'))

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def build(self, encoding='utf-8'):
        r = subprocess.run([sys.executable, str(self.tmp / 'scripts/build.py')], capture_output=True,
                           env={**os.environ, 'PYTHONIOENCODING': encoding}, encoding=encoding, errors='replace')
        return r.returncode, r.stdout + r.stderr

    def conduta(self, texto, nome='peso-teste.md'):
        (self.tmp / 'conteudo/condutas' / nome).write_text(texto, encoding='utf-8')

    def test_conteudo_atual_passa(self):
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)

    def test_console_do_windows(self):
        codigo, saida = self.build('cp1252')
        self.assertEqual(codigo, 0, saida)

    def test_dose_por_peso_valida_passa(self):
        self.conduta(EXEMPLO)
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)
        self.assertIn('{peso:0.75:mg:1:50}', (self.tmp / 'app/dados.js').read_text(encoding='utf-8'))

    def test_dose_por_peso_errada_para_o_build(self):
        casos = {'{peso:1,5:mg}': 'mal escrita', '{peso:1 :mg}': 'mal escrita', '{peso:1:mg sem fechar': 'mal escrita',
                 '{peso:2-1:mg}': 'faixa invertida', '{peso:1:mg:1:0}': 'máximo zero'}
        for errado, msg in casos.items():
            with self.subTest(errado=errado):
                self.conduta(EXEMPLO.replace('{peso:1-1.5:mg}', errado))
                codigo, saida = self.build()
                self.assertEqual(codigo, 1, saida)
                self.assertIn(msg, saida)

    def test_dose_por_peso_em_ficha_antiga_para_o_build(self):
        ficha = self.tmp / 'farmacos/deslanosideo.md'
        texto = ficha.read_text(encoding='utf-8')
        cabecalho = texto[:texto.index('\n---', 3) + 4]
        # formato antigo: só cabeçalho e fontes, sem abas
        ficha.write_text(cabecalho + '\n\n**Fontes:** incor-deslanosideo-2021\n\nDose: {peso:1:mg}\n', encoding='utf-8')
        codigo, saida = self.build()
        self.assertEqual(codigo, 1, saida)
        self.assertIn('só funciona nas abas da ficha completa', saida)

    def test_dose_por_peso_na_ficha_completa(self):
        ficha = self.tmp / 'farmacos/heparina.md'
        texto = ficha.read_text(encoding='utf-8')
        ficha.write_text(texto.replace('### Profilaxia de TEV\n', '### Profilaxia de TEV\n\n- Teste: {peso:1:mg:0}.\n', 1), encoding='utf-8')
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)
        self.assertIn('{peso:1:mg:0}', (self.tmp / 'app/dados.js').read_text(encoding='utf-8'))
        ficha.write_text(texto.replace('### Profilaxia de TEV\n', '### Profilaxia de TEV\n\n- Teste: {peso:1,5:mg}.\n', 1), encoding='utf-8')
        codigo, saida = self.build()
        self.assertEqual(codigo, 1, saida)
        self.assertIn('mal escrita', saida)
        ficha.write_text(texto.replace('uso: ', 'uso: {peso:1:mg} ', 1), encoding='utf-8')
        codigo, saida = self.build()
        self.assertEqual(codigo, 1, saida)
        self.assertIn('só funciona nas abas da ficha completa', saida)


    def dados(self):
        import json
        js = (self.tmp / 'app/dados.js').read_text(encoding='utf-8')
        return json.loads(js[js.index('=') + 1:js.rstrip().rindex(';')])

    def registro(self, linha):
        f = self.tmp / 'referencias/fontes.md'
        f.write_text(f.read_text(encoding='utf-8') + '\n## Teste\n\n| Chave | Fonte | Versão/Ano | Situação | Link |\n'
                     '|---|---|---|---|---|\n' + linha + '\n', encoding='utf-8')

    def test_fontes_por_chave_viram_links_e_citacoes(self):
        self.registro('| ref-teste | Diretriz de teste | 2026 | vigente | https://doi.org/10.0/teste |')
        self.conduta(EXEMPLO.replace('fontes: testes/peso.js', 'fontes: ref-teste, atls'))
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)
        d = self.dados()
        self.assertEqual(d['T']['peso-teste']['f'], ['ref-teste', 'atls'])
        self.assertEqual(d['R']['ref-teste']['u'], 'https://doi.org/10.0/teste')
        self.assertEqual(d['R']['ref-teste']['c'], ['tema-peso-teste'])
        self.assertIn('tema-peso-teste', d['R']['atls']['c'])

    def test_fonte_fora_do_registro_para_o_build(self):
        self.conduta(EXEMPLO.replace('fontes: testes/peso.js', 'fontes: atls, diretriz-inventada'))
        codigo, saida = self.build()
        self.assertEqual(codigo, 1, saida)
        self.assertIn('"diretriz-inventada" não está em referencias/fontes.md', saida)

    def test_link_invalido_no_registro_para_o_build(self):
        self.registro('| ref-teste | Diretriz de teste | 2026 | vigente | doi.org/sem-protocolo |')
        codigo, saida = self.build()
        self.assertEqual(codigo, 1, saida)
        self.assertIn('link inválido em ref-teste', saida)

    def test_chave_repetida_no_registro_para_o_build(self):
        self.registro('| atls | ATLS de novo | 2026 | vigente | — |')
        codigo, saida = self.build()
        self.assertEqual(codigo, 1, saida)
        self.assertIn('chave repetida: atls', saida)

    def test_fontes_da_ficha_saem_do_corpo(self):
        d = self.dados() if self.build()[0] == 0 else self.fail('build falhou')
        fl = next(x for x in d['D'] if x['id'] == 'fluoxetina')
        self.assertEqual(fl['f'], ['fda-fluoxetina', 'rename-2024', 'anvisa-rdc-985-2025', 'chembl', 'ni-miledi-1997', 'yohn-2017', 'liu-2017', 'carhart-harris-2017', 'ravinder-2011', 'mccabe-2010', 'jalal-2023', 'del-casale-2019', 'browning-2015', 'atmaca-2020', 'br-daforin', 'cmed-pmc-2026'])
        self.assertNotIn('Fontes:', str(fl.get('abas', '')))
        self.assertIn('farmaco-fluoxetina', d['R']['chembl']['c'])

    def test_fontes_em_texto_livre_continuam_aceitas(self):
        self.conduta(EXEMPLO.replace('fontes: testes/peso.js', 'fontes: Rossaint R et al., 2023 · atls'))
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)
        t = self.dados()['T']['peso-teste']
        self.assertEqual((t['f'], t['src']), (['atls'], 'Rossaint R et al., 2023'))

    def test_ficha_copiada_do_molde_le_o_cabecalho_inteiro(self):
        # Linha de comentário terminada em "---" no molde cortava o cabeçalho ao meio.
        for molde in sorted((self.tmp / 'farmacos').glob('TEMPLATE-*.md')):
            with self.subTest(molde=molde.name):
                t = molde.read_text(encoding='utf-8')
                for k in ('farmaco', 'classe_app', 'subclasse', 'uso', 'dose', 'alertas'):
                    t = t.replace(f'\n{k}: \n', f'\n{k}: teste\n')
                ficha = self.tmp / 'farmacos/molde-teste.md'
                ficha.write_text(t, encoding='utf-8')
                codigo, saida = self.build()
                ficha.unlink()
                self.assertEqual(codigo, 0, saida)
                f = next(x for x in self.dados()['D'] if x['id'] == 'molde-teste')
                self.assertEqual((f['k'], f['st']), ('teste', 'rascunho'))


if __name__ == '__main__':
    unittest.main()


class Ferramentas(unittest.TestCase):
    def test_lista_do_build_e_a_do_app(self):
        """Ferramenta nova no app tem que entrar em FERRAMENTAS do build, senão conduta não consegue linkar."""
        import re
        sys.path.insert(0, str(RAIZ / 'scripts'))
        try:
            import build
        finally:
            sys.path.pop(0)
        app = (RAIZ / 'app/index.html').read_text(encoding='utf-8')
        tools = app[app.index('const TOOLS=['):]
        tools = tools[:tools.index(']]];')]
        no_app = set(re.findall(r"\['([a-z0-9-]+)','", tools))
        self.assertEqual(set(build.FERRAMENTAS), no_app)
        for x in no_app:
            self.assertRegex(app, rf"\n'?{x}'?:", f'TOOLS lista {x}, mas TOOL não tem a ferramenta')


FICHA = """---
farmaco: Teste
classe_app: AT
subclasse: Teste
uso: Para teste.
alertas: Nenhum.
sus: RENAME
alta_vigilancia: sim
---

## Dose

### Indicação

- 1 mg (bula).

## Segurança

### Contraindicações

- Alergia (bula).
"""


class FichaCompleta(Build):
    def ficha(self, texto):
        (self.tmp / 'farmacos/teste-abas.md').write_text(texto, encoding='utf-8')

    def dados(self):
        import json
        js = (self.tmp / 'app/dados.js').read_text(encoding='utf-8')
        return json.loads(js[js.index('window.CR=') + 10:js.rindex(';')])

    def test_abas_selos_e_usado_nas_condutas(self):
        self.ficha(FICHA)
        self.conduta(EXEMPLO + '\nVer [Teste](#farmaco-teste-abas).\n')
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)
        d = next(x for x in self.dados()['D'] if x['id'] == 'teste-abas')
        self.assertEqual([a['t'] for a in d['abas']], ['Dose', 'Segurança'])
        self.assertEqual(d['sel'], [['SUS', 'RENAME'], ['Alta vigilância', '']])
        self.assertEqual(d['em'], ['peso-teste'])
        self.assertNotIn('est', d)

    def test_ficha_completa_dispensa_dose_no_cabecalho(self):
        self.ficha(FICHA)
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)

    def test_aba_que_nao_existe_para_o_build(self):
        self.ficha(FICHA.replace('## Segurança', '## Cuidados'))
        codigo, saida = self.build()
        self.assertNotEqual(codigo, 0)
        self.assertIn('aba "Cuidados" não existe', saida)

    def test_aprofundar_e_a_ultima_aba(self):
        self.ficha(FICHA + '\n## Aprofundar\n\n### Alvos\n\n- Teste (bula).\n')
        codigo, saida = self.build()
        self.assertEqual(codigo, 0, saida)
        d = next(x for x in self.dados()['D'] if x['id'] == 'teste-abas')
        self.assertEqual([a['t'] for a in d['abas']], ['Dose', 'Segurança', 'Aprofundar'])
        self.ficha(FICHA.replace('## Dose', '## Aprofundar\n\n### Alvos\n\n- Teste (bula).\n\n## Dose', 1))
        codigo, saida = self.build()
        self.assertNotEqual(codigo, 0)
        self.assertIn('abas fora de ordem', saida)

    def test_abas_fora_de_ordem_param_o_build(self):
        a, b = FICHA.split('## Segurança')
        self.ficha(a.replace('## Dose', '## Segurança' + b.rstrip('\n') + '\n\n## Dose', 1))
        codigo, saida = self.build()
        self.assertNotEqual(codigo, 0)
        self.assertIn('abas fora de ordem', saida)
