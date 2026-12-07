"""Serveur de preveivation local du build Vite.

Reproduit le comportement de `vercel.json` :
  - `/api/*`, `/uploads/*`, `/qircodes/*` sont proxies vers l'API Render ;
  - toute autre route sans extension est servie par `index.html` (SPA).

Usage : python spa-server.py [porte]   (defaut 5016)
"""

import os
import sys
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

RACINE = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(RACINE, "dist")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5016

API_RENDER = "https://imhdpffinal.onrender.com"

PREFIXES_PROXY = ("/api/", "/uploads/", "/qrcodes/")


class SpaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST, **kwargs)

    # --- Proxy vers l'API -------------------------------------------------
    def _proxy(self):
        url = API_RENDER + self.path
        longueur = int(self.headers.get("Content-Length") or 0)
        corps = self.rfile.read(longueur) if longueur else None

        requete = urllib.request.Request(url, data=corps, method=self.command)
        for entete in ("Accept", "Content-Type", "Authorization"):
            valeur = self.headers.get(entete)
            if valeur:
                requete.add_header(entete, valeur)

        try:
            with urllib.request.urlopen(requete, timeout=30) as reponse:
                corps_reponse = reponse.read()
                self.send_response(reponse.status)
                for cle, valeur in reponse.headers.items():
                    if cle.lower() in ("content-encoding", "transfer-encoding", "connection"):
                        continue
                    self.send_header(cle, valeur)
                self.end_headers()
                self.wfile.write(corps_reponse)
        except urllib.error.HTTPError as erreur:
            self.send_response(erreur.code)
            self.send_header("Content-Type", erreur.headers.get("Content-Type", "application/json"))
            self.end_headers()
            self.wfile.write(erreur.read())
        except Exception as erreur:  # pragma: no cover - reseau indisponible
            message = ('{"success":false,"message":"API injoignable : %s"}' % erreur).encode()
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(message)))
            self.end_headers()
            self.wfile.write(message)

    def do_GET(self):
        if self.path.startswith(PREFIXES_PROXY):
            return self._proxy()
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith(PREFIXES_PROXY):
            return self._proxy()
        return super().do_POST()

    def do_PUT(self):
        if self.path.startswith(PREFIXES_PROXY):
            return self._proxy()
        return super().do_PUT()

    def do_DELETE(self):
        if self.path.startswith(PREFIXES_PROXY):
            return self._proxy()
        return super().do_DELETE()

    # --- Repli SPA -------------------------------------------------------
    def translate_path(self, path):
        cible = super().translate_path(path)
        if os.path.isdir(cible):
            index = os.path.join(cible, "index.html")
            if os.path.exists(index):
                return index
        if not os.path.exists(cible) and not os.path.splitext(path)[1]:
            return os.path.join(DIST, "index.html")
        return cible


if __name__ == "__main__":
    serveur = ThreadingHTTPServer(("127.0.0.1", PORT), SpaHandler)
    print("Preveivation MHDP sur http://127.0.0.1:%d" % PORT)
    serveur.serve_forever()
