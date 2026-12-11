"""Start the Mahjong Triple Sort PWA on a stable, desktop-only localhost URL."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import webbrowser

PORT = 8091
URL = f"http://localhost:{PORT}/"

class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json",
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true", help="Do not open a browser.")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), partial(Handler, directory=str(root)))
    except OSError as exc:
        print(f"Could not start {URL}: {exc}")
        print("Close any other server using this port, then run the launcher again.")
        return 1
    print(f"Mahjong Triple Sort is running at {URL}", flush=True)
    print("Keep this window open while playing. Press Ctrl+C to stop.", flush=True)
    with server:
        if not args.no_browser:
            threading.Thread(target=webbrowser.open, args=(URL,), daemon=True).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
