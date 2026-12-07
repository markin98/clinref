"""Testes do scripts/build.py. Uso: python3 -m unittest discover -s testes -v"""
import os, pathlib, shutil, subprocess, sys, tempfile, unittest

RAIZ = pathlib.Path(__file__).resolve().parent.parent
EXEMPLO = (pathlib.Path(__file__).parent / 'exemplos/peso-teste.md').read_text(encoding='utf-8')


class Build(unittest.TestCase):
    def setUp(self):
        self.tmp = pathlib.Path(tempfile.mkdtemp())
        for d in ('scripts', 'conteudo', 'farmacos'):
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

    def test_dose_por_peso_em_ficha_para_o_build(self):
        ficha = next(f for f in (self.tmp / 'farmacos').glob('*.md') if f.name != 'README.md' and not f.name.startswith('TEMPLATE'))
        ficha.write_text(ficha.read_text(encoding='utf-8') + '\nDose: {peso:1:mg}\n', encoding='utf-8')
        codigo, saida = self.build()
        self.assertEqual(codigo, 1, saida)
        self.assertIn('só funciona em condutas', saida)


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
