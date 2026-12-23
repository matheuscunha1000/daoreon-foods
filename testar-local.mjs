// Abre o site completo no seu computador, com painel: npm run testar
// A senha local é a da variável SENHA_PAINEL ou "teste-local". Os dados ficam só enquanto o programa roda.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import worker, { Gestao } from './worker/index.js';
const pasta = fileURLToPath(new URL('./dist', import.meta.url)), porta = +process.env.PORT || 8080, kv = new Map();
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.woff': 'font/woff', '.txt': 'text/plain' };
const banco = new DatabaseSync(':memory:'), gestao = new Gestao({ storage: { sql: { exec: (q, ...v) => { const l = banco.prepare(q).all(...v); return { toArray: () => l }; } } } });
const env = {
  GESTAO: { idFromName: n => n, get: () => ({ fetch: (u, o) => gestao.fetch(new Request(u, o)) }) },
  SENHA_PAINEL: process.env.SENHA_PAINEL || 'teste-local',
  CONTEUDO: { get: async (k, t) => { const v = kv.get(k); return v === undefined ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); } },
  ASSETS: { async fetch(r) {
    let p = decodeURIComponent(new URL(r.url).pathname); if (p === '/') p = '/index.html';
    const f = normalize(join(pasta, p)); if (!f.startsWith(pasta)) return new Response('', { status: 403 });
    try {
      const b = await readFile(f), h = { 'content-type': tipos[extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes' }, m = r.headers.get('range')?.match(/bytes=(\d+)-(\d*)/);
      if (m) { const a = +m[1], z = m[2] ? +m[2] : b.length - 1; return new Response(b.subarray(a, z + 1), { status: 206, headers: { ...h, 'content-range': `bytes ${a}-${z}/${b.length}` } }); }
      return new Response(b, { headers: h });
    } catch { return new Response('Não encontrado', { status: 404 }); }
  } }
};
http.createServer(async (q, s) => {
  const partes = []; for await (const x of q) partes.push(x);
  const r = await worker.fetch(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, body: partes.length ? Buffer.concat(partes) : undefined }), env);
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
}).listen(porta, () => console.log(`Site: http://localhost:${porta}  Painel: http://localhost:${porta}/#painel`));
