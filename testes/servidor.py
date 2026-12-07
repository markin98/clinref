"""Servidor de teste que imita o GitHub Pages (Cache-Control max-age=600) e pode ficar lento ou fora do ar.
Uso: python3 testes/servidor.py <pasta> <porta>. HTML/JS/JSON (menos o sw.js):
- se existir <pasta>/.lento, demoram 6 s;
- se existir <pasta>/.erro, respondem 503."""
import functools, http.server, os, sys, time

raiz, porta = sys.argv[1], int(sys.argv[2])


class Pages(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'max-age=600')
        super().end_headers()

    def do_GET(self):
        caminho = self.path.split('?')[0]
        pagina = caminho.endswith(('.html', '.js', '.json', '/')) and not caminho.endswith('sw.js')
        if pagina and os.path.exists(os.path.join(raiz, '.lento')):
            time.sleep(6)
        if pagina and os.path.exists(os.path.join(raiz, '.erro')):
            self.send_error(503)
            return
        super().do_GET()

    def log_message(self, *a):
        pass


class Servidor(http.server.ThreadingHTTPServer):
    def handle_error(self, request, client_address):
        # o navegador desiste da rede lenta e fecha a conexão: esperado no teste
        if not isinstance(sys.exc_info()[1], (ConnectionError, BrokenPipeError)):
            super().handle_error(request, client_address)


Servidor(('127.0.0.1', porta), functools.partial(Pages, directory=raiz)).serve_forever()
