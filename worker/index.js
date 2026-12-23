// Servidor do site: entrega a página já com o conteúdo salvo e cuida do painel.
// A senha fica só no segredo SENHA_PAINEL, nunca no código.
import { montar, limpar, PADRAO } from '../src/lib/modelo.js';
export { Gestao } from './gestao.js';

const HORAS = 12, enc = new TextEncoder();
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function assinar(texto, senha) {
  const k = await crypto.subtle.importKey('raw', enc.encode('daoreon:' + senha), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(texto)));
}
const iguais = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0); return d === 0; };
async function logado(req, env) {
  const [v, s] = (req.headers.get('cookie')?.match(/(?:^|;\s*)painel=([^;]+)/)?.[1] || '').split('.');
  return !!(env.SENHA_PAINEL && s && +v > Date.now() && iguais(s, await assinar('sessao' + v, env.SENHA_PAINEL)));
}
const cookie = (url, v, idade) => `painel=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${idade}${url.protocol === 'https:' ? '; Secure' : ''}`;

// Repassa para o banco de pedidos (worker/gestao.js)
async function gestao(req, env, url) {
  if (!env.GESTAO) return json({ erro: 'O banco de pedidos não está configurado.' }, 503);
  const corpo = req.method === 'GET' || req.method === 'DELETE' ? undefined : await req.text();
  if (corpo?.length > 20000) return json({ erro: 'Grande demais.' }, 413);
  return env.GESTAO.get(env.GESTAO.idFromName('loja')).fetch(url.href, { method: req.method, body: corpo, headers: { 'x-ip': req.headers.get('cf-connecting-ip') || '' } });
}

async function api(req, env, url) {
  const rota = `${req.method} ${url.pathname}`;
  if (req.method !== 'GET' && req.headers.get('origin') !== url.origin) return json({ erro: 'Origem não permitida.' }, 403);

  if (rota === 'POST /api/registro' || rota === 'POST /api/evento') return gestao(req, env, url);

  if (rota === 'POST /api/entrar') {
    if (!env.SENHA_PAINEL || env.SENHA_PAINEL.length < 8) return json({ erro: 'Falta configurar a senha do painel (veja o LEIA-ME).' }, 503);
    const chave = 'tentativa:' + (req.headers.get('cf-connecting-ip') || 'local'), n = +(await env.CONTEUDO.get(chave)) || 0;
    if (n >= 8) return json({ erro: 'Muitas tentativas. Espere 15 minutos.' }, 429);
    const { senha } = await req.json().catch(() => ({}));
    if (typeof senha !== 'string' || !iguais(await assinar('x', senha), await assinar('x', env.SENHA_PAINEL))) {
      await env.CONTEUDO.put(chave, String(n + 1), { expirationTtl: 900 }).catch(() => {});
      return json({ erro: 'Senha errada. Confira e tente de novo.' }, 401);
    }
    const v = Date.now() + HORAS * 3600e3;
    return json({ ok: true }, 200, { 'set-cookie': cookie(url, `${v}.${await assinar('sessao' + v, env.SENHA_PAINEL)}`, HORAS * 3600) });
  }
  if (rota === 'POST /api/sair') return json({ ok: true }, 200, { 'set-cookie': cookie(url, 'x', 0) });
  if (!(await logado(req, env))) return json({ erro: 'Entre no painel.' }, 401);

  if (/^\/api\/gestao(\/\d+)?$/.test(url.pathname)) return gestao(req, env, url);
  if (rota === 'GET /api/sessao') return json({ ok: true });
  if (rota === 'PUT /api/conteudo') {
    const t = await req.text(); if (t.length > 200000) return json({ erro: 'Conteúdo grande demais.' }, 413);
    let x; try { x = JSON.parse(t); } catch { return json({ erro: 'Conteúdo inválido.' }, 400); }
    await env.CONTEUDO.put('conteudo', JSON.stringify(limpar(x)));
    return json({ ok: true });
  }
  if (rota === 'POST /api/foto') {
    const b = await req.arrayBuffer(), u = new Uint8Array(b);
    if (b.byteLength > 2e6 || !(u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff)) return json({ erro: 'Foto inválida.' }, 400);
    const id = crypto.randomUUID() + '.jpg';
    await env.CONTEUDO.put('foto:' + id, b);
    return json({ foto: 'fotos/' + id });
  }
  return json({ erro: 'Não encontrado.' }, 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) return api(req, env, url);
    if (url.pathname.startsWith('/fotos/')) {
      const f = await env.CONTEUDO.get('foto:' + url.pathname.slice(7), 'arrayBuffer');
      return f ? new Response(f, { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=31536000, immutable' } }) : new Response('Foto não encontrada', { status: 404 });
    }
    if (/^\/(dono|painel)\/?$/.test(url.pathname)) return Response.redirect(url.origin + '/#painel', 302);
    if (url.pathname !== '/') return env.ASSETS.fetch(req);
    const r = await env.ASSETS.fetch(new Request(url.origin + '/'));
    let c = PADRAO; try { c = await env.CONTEUDO.get('conteudo', 'json') || PADRAO; } catch {}
    return new Response(montar(await r.text(), limpar(c), url.origin), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'content-security-policy': "frame-ancestors 'self'" } });
  }
};
