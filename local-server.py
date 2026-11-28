"""Local-only bridge to llama-server on port 8081. No remote model calls."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
import json, os
os.chdir(Path(__file__).resolve().parent)
class Handler(SimpleHTTPRequestHandler):
    def parse_request(self):
        if not super().parse_request(): return False
        if self.headers.get("Host") != "127.0.0.1:8080":
            self.send_error(403); return False
        return True
    def do_POST(self):
        if self.path != '/__lumen_neural' or self.headers.get('Origin') != 'http://127.0.0.1:8080':
            self.send_error(403); return
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=100000: self.send_error(413); return
            body=json.loads(self.rfile.read(n)); messages=body['messages']
            if not isinstance(messages,list) or len(messages)>8 or any(not isinstance(m,dict) or m.get('role') not in ('system','user','assistant') or not isinstance(m.get('content'),str) for m in messages): raise ValueError()
            payload=json.dumps({'messages':messages,'max_tokens':768,'temperature':0.3,'stream':False}).encode()
            req=Request('http://127.0.0.1:8081/v1/chat/completions',data=payload,headers={'Content-Type':'application/json'})
            with urlopen(req,timeout=85) as r: result=json.loads(r.read(256000))
            out=json.dumps({'answer':result['choices'][0]['message']['content']}).encode()
            self.send_response(200); self.send_header('Content-Type','application/json'); self.send_header('Cache-Control','no-store'); self.end_headers(); self.wfile.write(out)
        except Exception: self.send_error(502,'Local model unavailable or invalid response')
    def list_directory(self,path): self.send_error(403); return None
if __name__=='__main__': ThreadingHTTPServer(('127.0.0.1',8080),Handler).serve_forever()
