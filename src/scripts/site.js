import { limpar, partes, status, wa, reais } from '../lib/modelo.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DEMO = $('meta[name=modo]')?.content === 'demo';
const CHAVE = 'daoreon-previa-v1';
let conteudo = limpar(JSON.parse($('#conteudo').textContent));
const perto = new Set();
let tentou = false;
const calmo = matchMedia('(prefers-reduced-motion:reduce)');

/* Troca o conteúdo da página sem recarregar (usado depois de salvar no painel) */
function aplicar(novo) {
  conteudo = novo;
  const ps = partes(novo);
  $$('[data-parte]').forEach(el => { el.innerHTML = ps[el.dataset.parte]; });
  $$('a[href*="wa.me/"]').forEach(a => { a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + novo.empresa.whatsapp); });
  $$('#pagina .surge').forEach(e => e.classList.add('veio'));
  mostrarStatus(); mapa(); pintar();
}
const guardarPrevia = c => localStorage.setItem(CHAVE, JSON.stringify(c));

/* Aberto ou fechado, pelo relógio de São Paulo */
function mostrarStatus() {
  const s = status(conteudo.horarios);
  $$('[data-status]').forEach(e => { if (e.textContent !== s[e.dataset.status]) e.textContent = s[e.dataset.status]; });
  document.body.classList.toggle('aberto', s.aberto);
}

/* Mapa */
let mapaDe = '';
function mapa() {
  const { rua, cidade } = conteudo.empresa, q = `${rua}, ${cidade}`;
  if (q === mapaDe) return; mapaDe = q;
  const m = $('#mapa'); m.textContent = '';
  if (DEMO) {
    m.innerHTML = '<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7 7-12.500A7 7 0 0 0 5 9.500C5 15 12 22 12 22Z" fill="currentColor"/><circle cx="12" cy="9.500" r="2.600" fill="#cfda58"/></svg><b></b><p>O mapa do Google aparece aqui no site publicado. Nesta prévia, use o botão de rota.</p></div>';
    $('b', m).textContent = q;
  } else {
    const f = document.createElement('iframe');
    f.loading = 'lazy'; f.title = 'Mapa com o endereço da D’aoreon Foods'; f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`;
    m.append(f);
  }
}

/* Seleção de salgados. A chave é "coxinha" (unidades, 0 = a combinar) ou "coxinha|50" (pacotes com 50). Fica guardada neste navegador. */
const GUARDA = 'daoreon-salgados-v1', MAX = 99999;
let escolha = {}; try { escolha = JSON.parse(localStorage.getItem(GUARDA)) || {}; } catch {}
let filtro = '';
const ehPacote = k => k.includes('|'), caixaS = $('#salgados');
const separados = () => conteudo.salgados.filter(p => p.visivel).flatMap(p => (p.pacotes.length ? p.pacotes.map(k => ({ k: `${p.id}|${k.un}`, un: k.un, preco: k.preco })) : [{ k: p.id, un: 0, preco: 0 }])
  .filter(x => Object.hasOwn(escolha, x.k)).map(x => ({ ...x, nome: p.nome, q: Math.min(Math.max(parseInt(escolha[x.k], 10) || 0, 0), MAX) }))).filter(x => !x.un || x.q);
const un = q => q ? `${q.toLocaleString('pt-BR')} ${q === 1 ? 'unidade' : 'unidades'}` : 'quantidade a combinar';
const quanto = x => x.un ? `${x.q} ${x.q === 1 ? 'pacote' : 'pacotes'} com ${x.un}${x.preco ? `, ${reais(x.q * x.preco)}` : ''}` : un(x.q);
const totais = ls => ({ v: ls.reduce((t, x) => t + x.q * x.preco, 0), tudo: ls.every(x => x.preco) });
const bt = (a, t, rot, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.dataset.a = a; b.textContent = t; b.className = cls; b.setAttribute('aria-label', rot); return b; };

function pintar() {
  const ls = separados(), mapaQ = new Map(ls.map(x => [x.k, x.q]));
  $$('.conta', caixaS).forEach(cx => {
    const k = cx.dataset.k, tem = mapaQ.has(k), inp = $('input', cx), [id, u] = k.split('|'), nome = (u ? `pacote com ${u} de ` : '') + conteudo.salgados.find(x => x.id === id).nome;
    if (tem && inp) { if (document.activeElement !== inp) inp.value = mapaQ.get(k) || ''; }
    else if (tem) {
      const i = document.createElement('input'); i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = 5; i.placeholder = 'Qtd.'; i.id = 'q-' + k.replace('|', '-'); i.value = mapaQ.get(k) || ''; i.setAttribute('aria-label', `Quantidade de ${nome}`);
      cx.replaceChildren(bt('menos', '−', `Diminuir ${nome}`), i, bt('mais', '+', `Aumentar ${nome}`));
    } else if (inp && document.activeElement !== inp) cx.replaceChildren(bt('mais', 'Adicionar', `Adicionar ${nome}`, 'botao'));
  });
  $$('.tipo', caixaS).forEach(t => {
    const arts = $$('article', t); let n = 0;
    arts.forEach(a => { a.hidden = !!filtro && a.dataset.r !== filtro; n += !a.hidden; a.classList.toggle('sim', $$('.conta', a).some(c => mapaQ.has(c.dataset.k))); });
    const vis = arts.filter(a => !a.hidden); arts.forEach(a => a.classList.toggle('sobra', n % 2 === 1 && a === vis.at(-1)));
    t.hidden = !n; [4, 3, 2].forEach(c => t.style.setProperty('--n' + c, n % c ? c - n % c : c)); t.classList.toggle('larga', n % 4 === 0);
  });
  $$('.filtros button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filtro));
  const cx = $('#lista'), h = document.createElement('p'), { v, tudo } = totais(ls);
  h.className = 'cab-lista'; cx.replaceChildren(h); cx.hidden = !conteudo.salgados.some(p => p.visivel);
  if (ls.length) {
    h.textContent = 'Seus salgados';
    const ul = document.createElement('ul');
    ls.forEach(p => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); b.textContent = p.nome; s.append(b, quanto(p)); const x = bt('tira', 'Tirar', `Tirar ${p.nome} da lista`); x.dataset.id = p.k; li.append(s, x); ul.append(li); });
    cx.append(ul);
    if (v) { const t = document.createElement('p'); t.className = 'soma'; const b = document.createElement('b'); b.textContent = reais(v); t.append(tudo ? 'Total dos salgados' : 'Total do que tem preço', b); cx.append(t); }
  } else h.textContent = 'Você ainda não separou nenhum salgado.';
  const a = document.createElement('a'); a.href = '#salgados'; a.textContent = ls.length ? 'Mudar ou adicionar' : 'Escolher salgados'; cx.append(a);
  const tp = new Set(ls.map(x => x.nome)).size;
  $('#sacola p').textContent = ls.length ? `${tp} ${tp === 1 ? 'tipo' : 'tipos'} de salgado${v ? `, ${tudo ? '' : 'a partir de '}${reais(v)}` : ''}` : '';
  previa(); if (tentou) valProduto(); boiar();
}
const mudar = (k, q) => { q === null ? delete escolha[k] : escolha[k] = Math.min(q, MAX); try { localStorage.setItem(GUARDA, JSON.stringify(escolha)); } catch {} pintar(); };
caixaS.addEventListener('click', ev => {
  const b = ev.target.closest('button'), cx = ev.target.closest('.conta');
  if (b?.dataset.f !== undefined) { filtro = b.dataset.f; return pintar(); }
  if (!b || !cx) return;
  const k = cx.dataset.k, q = +escolha[k] || 0, passo = ehPacote(k) ? 1 : conteudo.passo, tinha = Object.hasOwn(escolha, k);
  mudar(k, b.dataset.a === 'mais' ? q + passo : q > passo ? q - passo : null);
  if (!tinha || !Object.hasOwn(escolha, k)) $('[data-a=mais]', cx)?.focus({ preventScroll: true });
});
caixaS.addEventListener('input', ev => { const i = ev.target, cx = i.closest('.conta'); if (cx) { i.value = i.value.replace(/\D/g, ''); mudar(cx.dataset.k, +i.value || 0); } });
caixaS.addEventListener('focusout', ev => { if (ev.target.matches('.conta input')) { const k = ev.target.closest('.conta').dataset.k; if (ehPacote(k) && !+escolha[k]) { delete escolha[k]; setTimeout(pintar); } } });
$('#lista').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { mudar(b.dataset.id, null); ($('#lista button') || $('#lista a')).focus({ preventScroll: true }); } });

/* Registro pra área do dono. Se falhar, o cliente nem percebe: o WhatsApp abre do mesmo jeito. */
const mandar = (rota, corpo) => fetch('/api/' + rota, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }).catch(() => {});
const sorteia = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
const codigos = { pedido: sorteia(), revenda: sorteia() }, enviados = {};
function registrar(tipo, dados) {
  const j = JSON.stringify(dados); if (enviados[tipo] === j) return; // tocou duas vezes no mesmo pedido
  if (enviados[tipo]) { codigos[tipo] = sorteia(); previa(); previaR(); }
  enviados[tipo] = j; mandar('registro', { tipo, codigo: codigos[tipo], ...dados });
}

/* Formulário que vira mensagem */
const form = $('#form'), val = i => $('#' + i).value.trim();
const marcados = () => $$('[name=produto]:checked', form).map(i => i.value);
const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
function mensagem() {
  const n = val('nome'), b = val('bairro'), d = val('detalhe'), p = marcados(), s = separados(), t = totais(s);
  return `Olá, D’aoreon Foods! Vim pelo site${n ? ` e meu nome é ${n}` : ''}.${s.length ? `\nQuero encomendar estes salgados:\n${s.map(x => `• ${x.nome}: ${quanto(x)}`).join('\n')}${t.v ? `\n${t.tudo ? 'Total dos salgados' : 'Total do que tem preço no site'}: ${reais(t.v)}` : ''}` : ''}${p.length || !s.length ? `\n${s.length ? 'Também quero' : 'Quero pedir'}: ${p.length ? juntar(p) : '(escolha os produtos)'}.` : ''}${d ? `\nDetalhes: ${d}` : ''}${b ? `\nMeu bairro: ${b}` : ''}\nCódigo: ${codigos.pedido}`;
}
function previa() { $('#previa').textContent = mensagem(); }
const erro = (id, campo, t) => { $('#' + id).textContent = t; campo && (t ? campo.setAttribute('aria-invalid', 'true') : campo.removeAttribute('aria-invalid')); return !t; };
const valProduto = () => erro('erro-produto', null, marcados().length || separados().length ? '' : 'Separe um salgado ou marque um produto pra gente saber o que você quer.');
const valNome = () => erro('erro-nome', $('#nome'), val('nome').length > 1 ? '' : 'Escreva seu nome pra gente saber com quem está falando.');
form.addEventListener('input', () => { previa(); if (tentou) { valProduto(); valNome(); } });
form.addEventListener('submit', ev => {
  ev.preventDefault(); tentou = true;
  const a = valProduto(), b = valNome();
  if (!a) return ($('[name=produto]', form) || $('#lista a')).focus();
  if (!b) return $('#nome').focus();
  registrar('pedido', { nome: val('nome'), telefone: val('telefone'), dados: { salgados: separados().map(p => ({ nome: p.nome, q: p.un ? p.q * p.un : p.q, pct: p.un ? p.q : 0, un: p.un })), estimado: totais(separados()).v, outros: marcados(), bairro: val('bairro'), detalhe: val('detalhe') } });
  abrirZap(mensagem(), $('#ok'));
});
function abrirZap(texto, ok) {
  const l = document.createElement('a'); l.href = wa(conteudo, texto); l.target = '_blank'; l.rel = 'noopener';
  ok.textContent = 'Mensagem pronta. Se o WhatsApp não abriu, ';
  const de = l.cloneNode(); de.textContent = 'toque aqui'; ok.append(de, '.');
  l.click();
}

/* Seja revendedor */
const fr = $('#form-revenda');
const msgRevenda = () => {
  const n = val('r-nome'), g = val('r-negocio'), t = val('r-tipo'), c = val('r-cidade'), d = val('r-detalhe');
  return `Olá, D’aoreon Foods! Vim pelo site e quero ser revendedor.\nNome: ${n || '(seu nome)'}${g ? `\nNegócio: ${g}` : ''}\nTipo: ${t || '(tipo de negócio)'}\nCidade e bairro: ${c || '(onde fica)'}${d ? `\nInteresse: ${d}` : ''}\nPode me passar as condições de revenda?\nCódigo: ${codigos.revenda}`;
};
const previaR = () => { $('#r-previa').textContent = msgRevenda(); };
const obrigatorios = [['r-nome', 'Escreva seu nome.'], ['r-tipo', 'Escolha o tipo de negócio.'], ['r-cidade', 'Diga a cidade e o bairro pra equipe ver a entrega.']];
const validarR = () => obrigatorios.filter(([id, t]) => !erro('erro-' + id, $('#' + id), val(id).length > 1 ? '' : t));
let tentouR = false;
fr.addEventListener('input', () => { previaR(); if (tentouR) validarR(); });
fr.addEventListener('submit', ev => {
  ev.preventDefault(); tentouR = true;
  const f = validarR(); if (f.length) return $('#' + f[0][0]).focus();
  registrar('revenda', { nome: val('r-nome'), telefone: val('r-telefone'), dados: { negocio: val('r-negocio'), ramo: val('r-tipo'), cidade: val('r-cidade'), detalhe: val('r-detalhe') } });
  abrirZap(msgRevenda(), $('#r-ok'));
});
previaR();

/* Vídeo da hero: só em tela grande, conexão boa e sem pedido de menos movimento */
const v = $('#video'), pausa = $('#pausa'), rede = navigator.connection;
let querPausa = false;
if (innerWidth > 760 && !calmo.matches && !rede?.saveData && !/(^|-)2g|3g/.test(rede?.effectiveType || '')) {
  v.muted = true; v.src = '/video/hero.mp4';
  v.addEventListener('playing', () => { v.classList.add('no-ar'); pausa.hidden = false; }, { once: true });
  new IntersectionObserver(([e]) => { e.isIntersecting && !querPausa ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  pausa.addEventListener('click', () => {
    querPausa = !querPausa; querPausa ? v.pause() : v.play();
    pausa.classList.toggle('parado', querPausa); pausa.setAttribute('aria-label', querPausa ? 'Tocar vídeo de fundo' : 'Pausar vídeo de fundo');
  });
  calmo.addEventListener('change', () => { if (calmo.matches) { querPausa = true; v.pause(); pausa.classList.add('parado'); } });
}

/* Entrada suave */
function animar() {
  if (calmo.matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('veio'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.surge').forEach(e => {
    if (e.getBoundingClientRect().top < innerHeight) e.classList.add('veio');
    const irmaos = [...e.parentElement.children].filter(x => x.classList.contains('surge'));
    e.style.setProperty('--atraso', Math.min(irmaos.indexOf(e), 3) * 0.08 + 's');
    io.observe(e);
  });
  document.documentElement.classList.add('anima');
}

/* Botão flutuante: some onde já existe um botão grande por perto */
function boiar() {
  const tem = separados().length > 0, noPedido = perto.has($('#pedido')) || perto.has($('#revenda'));
  $('#sacola').hidden = !tem || noPedido; document.body.classList.toggle('com-sacola', tem);
  $('#flutua').classList.toggle('some', tem || perto.size > 0);
}
{ const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? perto.add(e.target) : perto.delete(e.target)); boiar(); }); ['.hero', '#produtos', '#salgados', '#pedido', '#revenda', 'footer'].forEach(s => io.observe($(s))); }

/* Painel: só carrega quando alguém abre #painel */
let posicao = 0;
async function rota() {
  const abrir = location.hash === '#painel', p = $('#painel');
  if (abrir === !p.hidden) return;
  if (abrir) { posicao = scrollY; $('#pagina').hidden = true; p.hidden = false; (await import('./painel.js')).abrir(p, { DEMO, atual: () => conteudo, aplicar, guardarPrevia }); scrollTo(0, 0); }
  else { p.hidden = true; $('#pagina').hidden = false; if (!location.hash) scrollTo(0, posicao); else $(location.hash)?.scrollIntoView(); }
}
addEventListener('hashchange', rota);
$$('a[href="#painel"]').forEach(a => a.addEventListener('click', () => setTimeout(rota)));

/* Contagem de visitas e de toques no WhatsApp, sem cookie e sem identificar ninguém. O dono não é contado. */
const ehDono = () => { try { return !!localStorage.getItem('daoreon-dono'); } catch { return false; } };
try { if (!ehDono() && location.hash !== '#painel' && !sessionStorage.getItem('daoreon-visita')) { sessionStorage.setItem('daoreon-visita', '1'); mandar('evento', { tipo: 'visita' }); } } catch {}
$('#pagina').addEventListener('click', ev => { if (ev.target.closest('a[href*="wa.me/"]') && !ev.target.closest('.ok') && !ehDono()) mandar('evento', { tipo: 'zap' }); });

$('#ano').textContent = new Date().getFullYear();
let salvo = null; if (DEMO) try { salvo = JSON.parse(localStorage.getItem(CHAVE)); } catch {}
if (salvo) aplicar(limpar(salvo, true)); else { mostrarStatus(); mapa(); pintar(); }
/* Onda de pão de queijo: só baixa quando a pessoa está chegando perto dela */
function ligarOnda() {
  const cena = $('.onda'), tela = $('canvas', cena); if (calmo.matches || !('IntersectionObserver' in window) || !window.WebGLRenderingContext) return;
  cena.classList.add('viva'); // já reserva a altura da cena, pra página não pular depois
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; io.disconnect();
    const avanco = () => { const r = cena.getBoundingClientRect(); return Math.min(Math.max(-r.top / (r.height - innerHeight), 0), 1); };
    try { const { onda } = await import('./onda.js'); const o = await onda(cena, tela, avanco, p => cena.classList.toggle('virou', p > .5)); if (!o) throw 0; cena.onda = o; } catch { cena.classList.remove('viva', 'virou'); }
  }, { rootMargin: '1200px 0px' });
  io.observe(cena);
}

animar(); ligarOnda(); setInterval(mostrarStatus, 20000); addEventListener('load', () => { previa(); previaR(); }); rota();
