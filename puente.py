import os
import http.server
import urllib.request
import urllib.error

PORT = int(os.environ.get("PORT", 8000))
TOKEN = os.environ.get("BRAWL_TOKEN", "")

class BrawlHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/api/jugador/"):
            tag = self.path.replace("/api/jugador/", "").strip().upper()
            
            # 1. Intentamos primero con el proxy comunitario (sin restricción de rango IP)
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/players/%23{tag}"
            
            # 2. Respaldo con la API oficial de Supercell
            sc_host = ".".join(["api", "brawlstars", "com"])
            url_sc = f"https://{sc_host}/v1/players/%23{tag}"

            intentos = [
                (url_proxy, {"Authorization": "Bearer " + TOKEN.strip(), "User-Agent": "Mozilla/5.0"}),
                (url_sc, {"Authorization": "Bearer " + TOKEN.strip(), "Accept": "application/json"})
            ]

            ultimo_error = 502
            for url, headers in intentos:
                if not TOKEN.strip():
                    continue
                try:
                    req = urllib.request.Request(url, headers=headers)
                    with urllib.request.urlopen(req, timeout=8) as resp:
                        data = resp.read()
                        self.send_response(200)
                        self.send_header("Content-Type", "application/json")
                        self.end_headers()
                        self.wfile.write(data)
                        return
                except urllib.error.HTTPError as e:
                    ultimo_error = e.code
                    if e.code == 404:
                        self.send_response(404)
                        self.end_headers()
                        return
                except Exception:
                    continue

            self.send_response(ultimo_error)
            self.end_headers()
        else:
            super().do_GET()

print(f"Servidor listo en puerto {PORT}")
http.server.HTTPServer(("", PORT), BrawlHandler).serve_forever()
