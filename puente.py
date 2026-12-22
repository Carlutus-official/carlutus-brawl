import os
import json
import http.server
import urllib.request
import urllib.error
import urllib.parse

PORT = int(os.environ.get("PORT", 8000))
TOKEN = os.environ.get("BRAWL_TOKEN", "").strip()
DEV_PASS = os.environ.get("DEV_PASS", "").strip()
YT_KEY = os.environ.get("YT_API_KEY", "").strip()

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
            subs_txt = "---"
            detalle = "ok"
            try:
                if not YT_KEY:
                    detalle = "Falta YT_API_KEY en Render"
                else:
                    g_host = ".".join(["www", "googleapis", "com"])
                    url = f"https://{g_host}/youtube/v3/channels?part=statistics&forHandle=%40Carlutus&key={YT_KEY}"
                    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(req, timeout=8) as resp:
                        data = json.loads(resp.read().decode("utf-8"))
                        items = data.get("items", [])
                        if items:
                            count = items[0]["statistics"].get("subscriberCount")
                            if count is not None:
                                subs_txt = f"{int(count):,}".replace(",", ".") + " SUBS"
                        else:
                            detalle = "Canal no encontrado con forHandle"
            except urllib.error.HTTPError as e:
                detalle = f"HTTP {e.code}: {e.read().decode('utf-8', errors='ignore')[:120]}"
            except Exception as e:
                detalle = str(e)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"subs": subs_txt, "info": detalle}).encode("utf-8"))
                
        elif parsed.path == "/api/brawlers":
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/brawlers"
            self.hacer_peticion_api(url_proxy)
            
        elif parsed.path.startswith("/api/jugador/"):
            tag = parsed.path.replace("/api/jugador/", "").strip().upper()
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/players/%23{tag}"
            self.hacer_peticion_api(url_proxy)
        elif parsed.path.startswith("/api/battlelog/"):
            tag = parsed.path.replace("/api/battlelog/", "").strip().upper()
            proxy_host = ".".join(["bsproxy", "royaleapi", "dev"])
            url_proxy = f"https://{proxy_host}/v1/players/%23{tag}/battlelog"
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
