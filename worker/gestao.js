// Guarda pedidos, interessados em revenda e contagem de visitas em um banco SQLite da Cloudflare.
// Só o worker/index.js fala com esta classe; as rotas do dono já chegam aqui depois do login.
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
      : { salgados: (Array.isArray(d.salgados) ? d.salgados : []).slice(0, 60).map(s => ({ nome: txt(s?.nome, 60), q: Math.min(Math.max(parseInt(s?.q, 10) || 0, 0), 99999) })).filter(s => s.nome),
          outros: (Array.isArray(d.outros) ? d.outros : []).slice(0, 24).map(o => txt(o, 60)).filter(Boolean), bairro: txt(d.bairro, 60), detalhe: txt(d.detalhe, 600) };
    this.sql.exec('INSERT OR IGNORE INTO registros (codigo, criado, dia, tipo, nome, telefone, dados, status, valor, origem) VALUES (?,?,?,?,?,?,?,?,?,?)',
      codigo, Date.now(), hoje(), tipo, nome, txt(x.telefone, 25).replace(/[^\d+() -]/g, ''), JSON.stringify(dados), origem === 'dono' ? 'andamento' : 'novo', origem === 'dono' ? centavos(x.valor) : 0, origem);
    return true;
  }

  async fetch(req) {
    const url = new URL(req.url), rota = `${req.method} ${url.pathname}`, x = req.method === 'GET' || req.method === 'DELETE' ? {} : (await req.json().catch(() => null)) || {};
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
      this.sql.exec('UPDATE registros SET status = ?, valor = ?, nota = ? WHERE id = ?', x.status, centavos(x.valor), txt(x.nota, 600), id);
      return json({ ok: true });
    }
    if (id && req.method === 'DELETE') { this.sql.exec('DELETE FROM registros WHERE id = ?', id); return json({ ok: true }); }
    return json({ erro: 'Não encontrado.' }, 404);
  }
}
