// Guarda pedidos, interessados em revenda e contagem de visitas em um banco SQLite da Cloudflare.
// Só o worker/index.js fala com esta classe; as rotas do dono já chegam aqui depois do login.
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
// A senha nunca é guardada: fica só o resultado de 100 mil voltas de PBKDF2, com um tempero diferente pra cada conta.
async function embaralhar(senha, sal) {
  const k = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(sal), iterations: 100000 }, k, 256));
}
const iguais = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0); return d === 0; };
const PAPEIS = ['admin', 'equipe'], limpaLogin = v => (typeof v === 'string' ? v.trim().toLowerCase() : '');
function senhaRuim(s, login) {
  if (typeof s !== 'string' || s.length < 8 || s.length > 100) return 'A senha precisa ter 8 caracteres ou mais.';
  const m = s.toLowerCase();
  if (new Set(m).size < 4 || '01234567890123456789 98765432109876543210 abcdefghijklmnopqrstuvwxyz qwertyuiopasdfghjklzxcvbnm'.includes(m) || /^(senha|password|daoreon)\W*\d*$/.test(m) || (login && m.includes(login))) return 'Essa senha é fácil de adivinhar. Use três palavras e um número, por exemplo.';
  return '';
}
const STATUS = ['novo', 'andamento', 'concluido', 'cancelado'];
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const txt = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const centavos = v => Math.min(Math.max(Math.round(+v) || 0, 0), 1e10);

export class Gestao {
  constructor(ctx) {
    this.sql = ctx.storage.sql; this.envios = new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS registros (id INTEGER PRIMARY KEY AUTOINCREMENT, codigo TEXT UNIQUE NOT NULL, criado INTEGER NOT NULL, dia TEXT NOT NULL, tipo TEXT NOT NULL,
      nome TEXT NOT NULL, telefone TEXT NOT NULL, dados TEXT NOT NULL, status TEXT NOT NULL, valor INTEGER NOT NULL DEFAULT 0, nota TEXT NOT NULL DEFAULT '', origem TEXT NOT NULL)`);
    this.sql.exec('CREATE TABLE IF NOT EXISTS dias (dia TEXT PRIMARY KEY, visitas INTEGER NOT NULL DEFAULT 0, zap INTEGER NOT NULL DEFAULT 0)');
    this.sql.exec("CREATE TABLE IF NOT EXISTS contas (id INTEGER PRIMARY KEY AUTOINCREMENT, login TEXT UNIQUE NOT NULL, nome TEXT NOT NULL, papel TEXT NOT NULL, sal TEXT NOT NULL, hash TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 1, ativo INTEGER NOT NULL DEFAULT 1, criado INTEGER NOT NULL, ultimo INTEGER NOT NULL DEFAULT 0)");
    try { this.sql.exec('SELECT por FROM registros LIMIT 1').toArray(); } catch { this.sql.exec("ALTER TABLE registros ADD COLUMN por TEXT NOT NULL DEFAULT ''"); }
  }

  // Segura robô: no máximo 15 envios por hora de cada endereço e 500 por dia no total.
  podeEnviar(ip) {
    const agora = Date.now(), l = (this.envios.get(ip) || []).filter(t => agora - t < 3600e3);
    if (this.envios.size > 5000) this.envios.clear();
    if (l.length >= 15 || this.sql.exec("SELECT COUNT(*) n FROM registros WHERE dia = ? AND origem = 'site'", hoje()).toArray()[0].n >= 500) return false;
    l.push(agora); this.envios.set(ip, l); return true;
  }

  inserir(x, origem) {
    const tipo = x.tipo === 'revenda' ? 'revenda' : 'pedido', nome = txt(x.nome, 60), d = x.dados && typeof x.dados === 'object' ? x.dados : {};
    const codigo = /^[A-Z2-9]{4,6}$/.test(x.codigo) ? x.codigo : '';
    if (nome.length < 2 || !codigo) return false;
    const dados = tipo === 'revenda'
      ? { negocio: txt(d.negocio, 80), ramo: txt(d.ramo, 40), cidade: txt(d.cidade, 80), detalhe: txt(d.detalhe, 300) }
      : { salgados: (Array.isArray(d.salgados) ? d.salgados : []).slice(0, 60).map(s => ({ nome: txt(s?.nome, 60), q: Math.min(Math.max(parseInt(s?.q, 10) || 0, 0), 9999999), pct: Math.min(Math.max(parseInt(s?.pct, 10) || 0, 0), 99999), un: Math.min(Math.max(parseInt(s?.un, 10) || 0, 0), 99999) })).filter(s => s.nome),
          outros: (Array.isArray(d.outros) ? d.outros : []).slice(0, 24).map(o => txt(o, 60)).filter(Boolean), estimado: centavos(d.estimado), bairro: txt(d.bairro, 60), detalhe: txt(d.detalhe, 600) };
    this.sql.exec('INSERT OR IGNORE INTO registros (codigo, criado, dia, tipo, nome, telefone, dados, status, valor, origem) VALUES (?,?,?,?,?,?,?,?,?,?)',
      codigo, Date.now(), hoje(), tipo, nome, txt(x.telefone, 25).replace(/[^\d+() -]/g, ''), JSON.stringify(dados), origem === 'dono' ? 'andamento' : 'novo', origem === 'dono' ? centavos(x.valor) : 0, origem);
    return true;
  }

  // Contas da equipe
  async contas(rota, x, url, quem) {
    const pega = (c, v) => this.sql.exec(`SELECT * FROM contas WHERE ${c} = ?`, v).toArray()[0];
    if (rota === 'POST /conta/entrar') {
      const c = pega('login', limpaLogin(x.login)), h = await embaralhar(String(x.senha || '').slice(0, 100), c ? c.sal : 'ninguem'); // gasta o mesmo tempo existindo ou não
      if (!c || !c.ativo || !iguais(h, c.hash)) return json({ erro: 'Login ou senha errados.' }, 401);
      this.sql.exec('UPDATE contas SET ultimo = ? WHERE id = ?', Date.now(), c.id);
      return json({ id: c.id, ver: c.ver, nome: c.nome, papel: c.papel, login: c.login });
    }
    if (rota === 'POST /conta/ver') { const c = pega('id', +x.id); return c && c.ativo && c.ver === +x.ver ? json({ id: c.id, nome: c.nome, papel: c.papel, login: c.login }) : json({}, 401); }
    if (rota === 'POST /api/minha-senha') {
      const c = pega('id', quem); if (!c) return json({ erro: 'A senha principal só muda na Cloudflare.' }, 400);
      if (!iguais(await embaralhar(String(x.atual || '').slice(0, 100), c.sal), c.hash)) return json({ erro: 'A senha atual não confere.' }, 400);
      const e = senhaRuim(x.nova, c.login); if (e) return json({ erro: e }, 400);
      const sal = crypto.randomUUID(); this.sql.exec('UPDATE contas SET sal = ?, hash = ?, ver = ver + 1 WHERE id = ?', sal, await embaralhar(x.nova, sal), c.id);
      return json({ ok: true });
    }
    if (rota === 'GET /api/contas') return json({ contas: this.sql.exec('SELECT id, login, nome, papel, ativo, criado, ultimo FROM contas ORDER BY nome').toArray() });
    if (rota === 'POST /api/contas') {
      const login = limpaLogin(x.login), nome = txt(x.nome, 60);
      if (nome.length < 2) return json({ erro: 'Escreva o nome da pessoa.' }, 400);
      if (!/^[a-z0-9._@-]{3,60}$/.test(login)) return json({ erro: 'O login precisa ter 3 letras ou mais, sem espaço nem acento. Pode ser um e-mail.' }, 400);
      if (login === 'dono' || pega('login', login)) return json({ erro: 'Já existe uma conta com esse login.' }, 409);
      const e = senhaRuim(x.senha, login); if (e) return json({ erro: e }, 400);
      if (this.sql.exec('SELECT COUNT(*) n FROM contas').toArray()[0].n >= 50) return json({ erro: 'Já são 50 contas. Exclua alguma antes.' }, 400);
      const sal = crypto.randomUUID(), h = await embaralhar(x.senha, sal);
      this.sql.exec('INSERT OR IGNORE INTO contas (login, nome, papel, sal, hash, criado) VALUES (?,?,?,?,?,?)', login, nome, PAPEIS.includes(x.papel) ? x.papel : 'equipe', sal, h, Date.now());
      return json({ ok: true });
    }
    const id = +url.pathname.match(/^\/api\/contas\/(\d+)$/)?.[1], c = id && pega('id', id); if (!c) return json({ erro: 'Conta não encontrada.' }, 404);
    if (id === quem) return json({ erro: 'Você não pode mudar a própria conta por aqui. Peça pra outro administrador.' }, 400);
    if (rota.startsWith('DELETE ')) { this.sql.exec('DELETE FROM contas WHERE id = ?', id); return json({ ok: true }); }
    if (rota.startsWith('PUT ')) {
      let { sal, hash } = c;
      if (x.senha) { const e = senhaRuim(x.senha, c.login); if (e) return json({ erro: e }, 400); sal = crypto.randomUUID(); hash = await embaralhar(x.senha, sal); }
      this.sql.exec('UPDATE contas SET nome = ?, papel = ?, ativo = ?, sal = ?, hash = ?, ver = ver + ? WHERE id = ?', txt(x.nome, 60) || c.nome, PAPEIS.includes(x.papel) ? x.papel : c.papel, x.ativo === false ? 0 : 1, sal, hash, x.senha || x.ativo === false ? 1 : 0, id);
      return json({ ok: true });
    }
    return json({ erro: 'Não encontrado.' }, 404);
  }

  async fetch(req) {
    const url = new URL(req.url), rota = `${req.method} ${url.pathname}`, x = req.method === 'GET' || req.method === 'DELETE' ? {} : (await req.json().catch(() => null)) || {};
    if (/^\/(conta\/|api\/contas|api\/minha-senha)/.test(url.pathname)) return this.contas(rota, x, url, +req.headers.get('x-conta') || 0);
    const por = txt(decodeURIComponent(req.headers.get('x-quem') || ''), 60);
    if (rota === 'POST /api/registro') {
      if (!this.podeEnviar(req.headers.get('x-ip') || '')) return json({ erro: 'Muitos envios.' }, 429);
      return this.inserir(x, 'site') ? json({ ok: true }) : json({ erro: 'Faltam dados.' }, 400);
    }
    if (rota === 'POST /api/evento') {
      const col = { visita: 'visitas', zap: 'zap' }[x.tipo]; if (!col) return json({ erro: 'Inválido.' }, 400);
      this.sql.exec(`INSERT INTO dias (dia, ${col}) VALUES (?, 1) ON CONFLICT(dia) DO UPDATE SET ${col} = ${col} + 1`, hoje());
      return json({ ok: true });
    }
    // Daqui pra baixo, só o dono logado
    if (rota === 'GET /api/gestao') return json({
      hoje: hoje(),
      registros: this.sql.exec('SELECT * FROM registros ORDER BY id DESC LIMIT 1000').toArray().map(r => ({ ...r, dados: JSON.parse(r.dados) })),
      dias: this.sql.exec('SELECT * FROM dias ORDER BY dia DESC LIMIT 120').toArray()
    });
    if (rota === 'POST /api/gestao') return this.inserir({ ...x, tipo: 'pedido' }, 'dono') ? json({ ok: true }) : json({ erro: 'Escreva o nome do cliente.' }, 400);
    const id = +url.pathname.match(/^\/api\/gestao\/(\d+)$/)?.[1];
    if (id && req.method === 'PUT') {
      if (!STATUS.includes(x.status)) return json({ erro: 'Situação inválida.' }, 400);
      this.sql.exec('UPDATE registros SET status = ?, valor = ?, nota = ?, por = ? WHERE id = ?', x.status, centavos(x.valor), txt(x.nota, 600), por, id);
      return json({ ok: true });
    }
    if (id && req.method === 'DELETE') { this.sql.exec('DELETE FROM registros WHERE id = ?', id); return json({ ok: true }); }
    return json({ erro: 'Não encontrado.' }, 404);
  }
}
