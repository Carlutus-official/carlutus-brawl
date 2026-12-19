import os
import http.server
import urllib.request
import urllib.error
import urllib.parse

PORT = int(os.environ.get("PORT", 8000))
TOKEN = os.environ.get("BRAWL_TOKEN", "")
DEV_PASS = os.environ.get("DEV_PASS", "")

class BrawlHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/dev":
            params = urllib.parse.parse_qs(parsed.query)
            clave = params.get("pass", [""])[0]
            if DEV_PASS and clave == DEV_PASS:
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"OK")
            else:
                self.send_response(403)
                self.end_headers()
        elif parsed.path == "/api/brawlers":
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/brawlers"
            try:
                req = urllib.request.Request(url_proxy, headers={
                    "Authorization": "Bearer " + TOKEN.strip(),
                    "User-Agent": "Mozilla/5.0"
                })
                with urllib.request.urlopen(req, timeout=8) as resp:
                    data = resp.read()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(data)
            except Exception:
                self.send_response(502)
                self.end_headers()
        elif parsed.path.startswith("/api/jugador/"):
            tag = parsed.path.replace("/api/jugador/", "").strip().upper()
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/players/%23{tag}"
            try:
                req = urllib.request.Request(url_proxy, headers={
                    "Authorization": "Bearer " + TOKEN.strip(),
                    "User-Agent": "Mozilla/5.0"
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
