import os
import re
import json
import http.server
import urllib.request
import urllib.error
import urllib.parse

PORT = int(os.environ.get("PORT", 8000))
TOKEN = os.environ.get("BRAWL_TOKEN", "").strip()
DEV_PASS = os.environ.get("DEV_PASS", "").strip()

class BrawlHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        
        if parsed.path == "/ping":
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"OK")
            
        elif parsed.path == "/api/dev":
            params = urllib.parse.parse_qs(parsed.query)
            clave = params.get("pass", [""])[0].strip()
            if len(DEV_PASS) > 0 and clave == DEV_PASS:
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"OK")
            else:
                self.send_response(403)
                self.end_headers()

                elif parsed.path == "/api/subs":
            try:
                yt_host = ".".join(["www", "youtube", "com"])
                req = urllib.request.Request(f"https://{yt_host}/@Carlutus", headers={
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                    "Accept-Language": "es-ES,es;q=0.9",
                    "Cookie": "CONSENT=YES+cb.20210328-17-p0.es+FX+667"
                })
                with urllib.request.urlopen(req, timeout=8) as resp:
                    html = resp.read().decode("utf-8", errors="ignore")
                    match = re.search(r'"subscriberCountText":\{"simpleText":"([^"]+)"\}', html)
                    if not match:
                        match = re.search(r'(\d[\d.,\s]*[KkMm]?\s*suscriptores)', html, re.IGNORECASE)
                    subs = match.group(1) if match else "---"
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(json.dumps({"subs": subs}).encode("utf-8"))
            except Exception:
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(b'{"subs": "---"}')

                
        elif parsed.path == "/api/brawlers":
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/brawlers"
            self.hacer_peticion_api(url_proxy)
            
        elif parsed.path.startswith("/api/jugador/"):
            tag = parsed.path.replace("/api/jugador/", "").strip().upper()
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/players/%23{tag}"
            self.hacer_peticion_api(url_proxy)
            
        else:
            super().do_GET()

    def hacer_peticion_api(self, url):
        try:
            req = urllib.request.Request(url, headers={
                "Authorization": f"Bearer {TOKEN}",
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

print(f"Servidor listo en puerto {PORT}")
http.server.HTTPServer(("", PORT), BrawlHandler).serve_forever()
