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
            dominio = ".".join(["api", "brawlstars", "com"])
            url = f"https://{dominio}/v1/players/%23{tag}"
            try:
                req = urllib.request.Request(url, headers={
                    "Authorization": "Bearer " + TOKEN.strip(),
                    "Accept": "application/json"
                })
                with urllib.request.urlopen(req, timeout=8) as resp:
                    data = resp.read()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(data)
            except urllib.error.HTTPError as e:
                self.send_response(e.code)
                self.end_headers()
            except Exception:
                self.send_response(502)
                self.end_headers()
        else:
            super().do_GET()

print(f"Servidor listo en puerto {PORT}")
http.server.HTTPServer(("", PORT), BrawlHandler).serve_forever()
