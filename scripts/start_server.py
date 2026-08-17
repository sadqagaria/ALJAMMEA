from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
import socket
import sys
import webbrowser

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)

requested = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 8080
port = requested
while port < requested + 50:
    with socket.socket() as probe:
        try:
            probe.bind(("127.0.0.1", port))
            break
        except OSError:
            port += 1
else:
    raise SystemExit("No free local port found.")

url = f"http://localhost:{port}/"
print(f"Aljame running at {url}")
print("Press Ctrl+C to stop.")
try:
    webbrowser.open(url)
except Exception:
    pass
ThreadingHTTPServer(("127.0.0.1", port), SimpleHTTPRequestHandler).serve_forever()
