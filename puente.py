import os
import json
import time
import http.server
import urllib.request
import urllib.error
import urllib.parse

PORT = int(os.environ.get("PORT", 8000))
TOKEN = os.environ.get("BRAWL_TOKEN", "").strip()
DEV_PASS = os.environ.get("DEV_PASS", "").strip()
YT_KEY = os.environ.get("YT_API_KEY", "").strip()
DEV_PIN = os.environ.get("DEV_PIN", "").strip()


ARCHIVO_VISITANTES = "visitantes_db.json"

def cargar_visitantes():
    if os.path.exists(ARCHIVO_VISITANTES):
        try:
            with open(ARCHIVO_VISITANTES, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def guardar_visitantes(db):
    try:
        with open(ARCHIVO_VISITANTES, "w", encoding="utf-8") as f:
            json.dump(db, f, ensure_ascii=False)
    except Exception:
        pass

class BrawlHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/registrar_visita":
            try:
                length = int(self.headers.get("Content-Length", 0))
                body = self.rfile.read(length).decode("utf-8")
                datos = json.loads(body)
                vid = str(datos.get("vid", "")).strip()[:40]
                if vid:
                    db = cargar_visitantes()
                    db[vid] = {
                        "vid": vid,
                        "tag": str(datos.get("tag", "Sin #Tag"))[:20],
                        "nombre": str(datos.get("nombre", "Visitante"))[:30],
                        "xp": int(datos.get("xp", 0)),
                        "rango": str(datos.get("rango", "BRONCE I"))[:25],
                        "brawlers": int(datos.get("brawlers", 0)),
                        "drops": int(datos.get("drops", 0)),
                        "monedas": int(datos.get("monedas", 0)),
                        "ultima_vez": time.strftime("%d/%m/%Y %H:%M")
                    }
                    guardar_visitantes(db)
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"OK")
            except Exception:
                self.send_response(400)
                self.end_headers()
        else:
            self.send_response(404)
            self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        
        if parsed.path == "/ping":
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"OK")
            
                elif parsed.path == "/api/dev":
            params = urllib.parse.parse_qs(parsed.query)
            clave = params.get("pass", [""])[0].strip()
            pin = params.get("pin", [""])[0].strip()
            pin_valido = (len(DEV_PIN) == 0) or (pin == DEV_PIN)
            if len(DEV_PASS) > 0 and clave == DEV_PASS and pin_valido:
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"OK")
            else:
                self.send_response(403)
                self.end_headers()


        elif parsed.path == "/api/visitantes":
            params = urllib.parse.parse_qs(parsed.query)
            clave = params.get("pass", [""])[0].strip()
            if len(DEV_PASS) > 0 and clave == DEV_PASS:
                db = cargar_visitantes()
                lista = sorted(db.values(), key=lambda x: x.get("xp", 0), reverse=True)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps(lista, ensure_ascii=False).encode("utf-8"))
            else:
                self.send_response(403)
                self.end_headers()

        elif parsed.path == "/api/subs":
            subs_txt = "---"
            try:
                if YT_KEY:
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
            except Exception:
                pass
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"subs": subs_txt}).encode("utf-8"))
                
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
