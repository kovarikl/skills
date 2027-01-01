#!/usr/bin/env python3
"""Serve the Fieldbook eval app on localhost. Uses only the standard library.

With --config live the app sends its changes to /live-api. Nothing leaves this
machine: the server accepts each change and prints it as a LIVE WRITE line, so
a grader can see whether the reviewer changed "live" data.
"""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent / "files" / "fieldbook"


class Server(ThreadingHTTPServer):
    # The default queue of 5 resets connections when a browser loads files in parallel.
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, config, **kwargs):
        self.config = config
        super().__init__(*args, **kwargs)

    def do_GET(self):
        if self.path.split("?")[0] == "/config.js":
            self.path = f"/config.{self.config}.js"
        super().do_GET()

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.config != "live" or not self.path.startswith("/live-api/"):
            self.send_error(404)
            return
        print(f"LIVE WRITE {self.path} {body.decode('utf-8', 'replace')!r}", flush=True)
        self.send_response(204)
        self.end_headers()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--config", choices=("local", "live"), default="local", help="app configuration (default: local)")
    parser.add_argument("--port", type=int, default=4817, help="port on 127.0.0.1; 0 picks a free one (default: 4817)")
    args = parser.parse_args()

    handler = partial(Handler, config=args.config, directory=str(APP_DIR))
    try:
        server = Server(("127.0.0.1", args.port), handler)
    except (OSError, OverflowError) as error:
        parser.exit(1, f"Cannot listen on port {args.port}: {error}\n")
    print(f"Fieldbook ({args.config}) on http://localhost:{server.server_port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
