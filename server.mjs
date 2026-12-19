// Servidor web para Render: sirve public/ y refresca data.json solo (sin bot encendido).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
const PORT = process.env.PORT || 3000, EVERY = (+process.env.REFRESH_MINUTES || 30) * 60e3;
const ROOT = path.resolve('public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css' };
let busy = false;
const refresh = () => { if (busy) return; busy = true;
  execFile(process.execPath, ['scripts/sync.mjs'], (e, out, err) => { busy = false; console.log((out || '') + (err || '')); }); };
refresh(); setInterval(refresh, EVERY);
http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('No encontrado'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log('Web en puerto ' + PORT));
