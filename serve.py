# Local test server. Nothing is cached, so a test always runs the files as they are on disk.
import http.server, sys

class Handler(http.server.SimpleHTTPRequestHandler):
    def guess_type(self, path):
        t = super().guess_type(path)
        return t + '; charset=utf-8' if t.startswith('text/') else t

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 256   # six test frames ask for every module at once; the default queue of 5 resets connections

Server(('', int(sys.argv[1])), Handler).serve_forever()
