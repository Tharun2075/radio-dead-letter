# serve404.py: serve public/ locally the way Pages does (unknown path -> 404.html with status 404). Usage: python3 tests/serve404.py PORT
import http.server, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    # Local stand-in for functions/api/notes.js, so a local run logs no failed request.
    def _notes(self, code, body):
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_POST(self):
        if self.path.split("?")[0] == "/api/notes":
            n = int(self.headers.get("Content-Length") or 0); self.rfile.read(n)
            return self._notes(201, b'{"ok":true}')
        self.send_error(405)
    def do_GET(self):
        if self.path.split("?")[0] == "/api/notes": return self._notes(200, b'{"notes":[]}')
        return super().do_GET()
    def send_head(self):
        p = self.translate_path(self.path)
        if os.path.exists(p) and (os.path.isfile(p) or os.path.exists(os.path.join(p, "index.html"))):
            return super().send_head()
        body = open(os.path.join(ROOT, "404.html"), "rb").read()
        self.send_response(404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(body))); self.end_headers()
        import io; return io.BytesIO(body)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
