"""Dev server for the portfolio: serves app/ at /app/ on port 8081.

Sends no-cache headers so the browser always loads the latest files
after an edit (plain `python3 -m http.server` lets browsers reuse old copies).
Run from the project root:  python3 serve.py
"""
import functools
import http.server
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = 8081


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def translate_path(self, path):
        # map /app/... to the app/ folder; anything else also resolves inside app/
        if path.startswith("/app/"):
            path = path[len("/app"):]
        elif path == "/app":
            path = "/"
        return super().translate_path(path)


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=os.path.join(ROOT, "app"))
    with http.server.ThreadingHTTPServer(("0.0.0.0", PORT), handler) as httpd:
        print(f"Serving app/ at http://localhost:{PORT}/app/")
        httpd.serve_forever()
