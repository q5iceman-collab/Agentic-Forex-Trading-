#!/usr/bin/env python3
"""Local launcher for the FX Command Center v2 (paper / simulation dashboard).

Serves this folder on 127.0.0.1 only, with Python's built-in http.server, so the
page can read desk-packet.json from the same folder by itself (auto-load).
No installs, no internet, no third-party packages. Nothing is sent anywhere.

Usage:
    python run_local.py                 # port 8765 (falls back to the next free port)
    python run_local.py --port 9000
    python run_local.py --no-browser
"""
import argparse
import functools
import http.server
import os
import signal
import socketserver
import sys
import threading
import webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_PORT = 8765
MAX_TRIES = 25


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):  # keep the console clean
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # always read today's packet
        super().end_headers()


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    # On Windows SO_REUSEADDR would let two servers share a port, so only enable it elsewhere.
    allow_reuse_address = os.name != "nt"


def make_server(start_port):
    handler = functools.partial(QuietHandler, directory=HERE)
    last_err = None
    for port in range(start_port, start_port + MAX_TRIES):
        try:
            return Server(("127.0.0.1", port), handler), port
        except OSError as err:
            last_err = err
    raise SystemExit("Could not find a free port starting at %d: %s" % (start_port, last_err))


def main():
    ap = argparse.ArgumentParser(description="Run the FX Command Center v2 locally.")
    ap.add_argument("--port", type=int, default=DEFAULT_PORT)
    ap.add_argument("--no-browser", action="store_true", help="do not open a browser window")
    args = ap.parse_args()

    server, port = make_server(args.port)
    url = "http://127.0.0.1:%d/" % port
    print("FX Command Center v2  (PAPER / SIMULATION - educational only)")
    if not os.path.exists(os.path.join(HERE, "desk-packet.json")):
        print("Note: no desk-packet.json in this folder yet. Use Load Packet or Paste JSON.")
    if port != args.port:
        print("Port %d was busy, using %d instead." % (args.port, port))
    print("Serving this folder on %s (this computer only)" % url)
    print("Press Ctrl+C to stop.", flush=True)
    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:  # let a plain "kill" (SIGTERM) shut down as cleanly as Ctrl+C
        signal.signal(signal.SIGTERM, lambda *_: (_ for _ in ()).throw(KeyboardInterrupt()))
    except (ValueError, OSError):
        pass
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping...", flush=True)
    finally:
        server.shutdown()
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
