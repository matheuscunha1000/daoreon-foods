// Área do dono. A gestão (resumo, pedidos, revendedores) fica no gestao.js. As telas abaixo editam uma cópia do conteúdo; nada muda no site até tocar em "Salvar no site".
import { limpar, esc, DIAS, RECHEIOS, reais, telefone } from '../lib/modelo.js';
import { criarGestao, emCentavos } from './gestao.js';
import { criarContas } from './contas.js';

let DEMO, atual, aplicar, guardarPrevia; // vêm do site.js quando o painel abre
let raiz, c, gestao, contas, eu = null, grupo = 'gestao', aba = 'resumo', mudou = false, dentro = false;
const GESTAO = { resumo: 'Resumo', pedidos: 'Pedidos', revendas: 'Revendedores' };
const ABAS = { produtos: 'Produtos', pacotes: 'Pacotes e preços', salgados: 'Salgados', oferta: 'Oferta', horarios: 'Horários', textos: 'Textos', depoimentos: 'Depoimentos', faq: 'Dúvidas', empresa: 'Contato' };
const TEXTOS = { titulo: 'Título grande da abertura', subtitulo: 'Texto da abertura', selo: 'Selo de qualidade', produtosTitulo: 'Título dos produtos', produtosTexto: 'Texto dos produtos', sobreTitulo: 'Título sobre a empresa', sobreTexto: 'Texto sobre a empresa', revendaTitulo: 'Título do seja revendedor', revendaTexto: 'Texto do seja revendedor' };
const $ = s => raiz.querySelector(s);

export async function abrir(el, site) {
  raiz = el; ({ DEMO, atual, aplicar, guardarPrevia } = site);
  if (!raiz.dataset.pronto) { raiz.dataset.pronto = 1; gestao = criarGestao(raiz, () => { dentro = false; entrada('Sua sessão venceu. Entre de novo.'); }); contas = criarContas(raiz, m => { dentro = false; entrada(m || 'Sua sessão venceu. Entre de novo.'); }); raiz.addEventListener('input', editar); raiz.addEventListener('change', trocarFoto); raiz.addEventListener('click', clicar); raiz.addEventListener('submit', enviar); addEventListener('beforeunload', e => { if (mudou) e.preventDefault(); }); }
  if (!dentro && !DEMO) { const j = await fetch('/api/sessao').then(r => r.ok ? r.json() : null).catch(() => null); if (j) { dentro = true; eu = j.conta; } }
  if (!dentro) return entrada();
  if (!mudou) c = structuredClone(atual());
  desenhar();
}

function entrada(msg = '', quem = '') {
  raiz.innerHTML = `<div class="entrar"><img src="/img/logo-160.webp" width="96" height="96" alt=""><h1>Área do dono</h1>
<form id="login"><label for="login-painel">Login<input id="login-painel" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="60" value="${esc(quem)}" required></label><label for="senha-painel">Senha<input id="senha-painel" type="password" autocomplete="current-password" required></label><p class="erro" role="alert">${esc(msg)}</p><button class="botao grande">Entrar</button>${DEMO ? '<p>Nesta prévia, o login é <b>dono</b> e a senha é <b>demo</b>.</p>' : ''}</form><a href="#inicio">Voltar para o site</a></div>`;
  $(quem ? '#senha-painel' : '#login-painel').focus();
}

async function enviar(ev) {
  ev.preventDefault();
  if (ev.target.id !== 'login') return;
  const senha = $('#senha-painel').value, login = $('#login-painel').value.trim(), b = ev.target.querySelector('button');
  b.disabled = true;
  let erro = '';
  if (DEMO) { erro = login.toLowerCase() === 'dono' && senha === 'demo' ? '' : 'Nesta prévia, use o login dono e a senha demo.'; eu = { id: 0, nome: 'Dono', login: 'dono', papel: 'admin' }; }
  else try {
    const r = await fetch('/api/entrar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ login, senha }) }), j = await r.json().catch(() => ({}));
    if (r.ok) eu = j.conta; else erro = j.erro || 'O servidor do painel não respondeu. Confira a publicação no LEIA-ME.';
  } catch { erro = 'Sem conexão. Confira a internet e tente de novo.'; }
  if (erro) return entrada(erro, login);
  if (eu.papel !== 'admin' && grupo === 'site') { grupo = 'gestao'; aba = 'resumo'; }
  dentro = true; try { localStorage.setItem('daoreon-dono', '1'); } catch {}
  if (!mudou) c = structuredClone(atual()); desenhar();
}

const campo = (cam, rot, v, o = {}) => {
  const id = 'c-' + cam.replaceAll('.', '-'), ex = `id="${id}" data-c="${cam}" ${o.max ? `maxlength="${o.max}"` : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}`;
  return `<label for="${id}">${rot}${o.dica ? `<small>${o.dica}</small>` : ''}${o.area ? `<textarea ${ex} rows="${o.area}">${esc(v)}</textarea>` : `<input ${ex} type="${o.tipo || 'text'}" value="${esc(v)}">`}</label>`;
};
const liga = (cam, rot, v) => `<label class="liga"><input type="checkbox" id="c-${cam.replaceAll('.', '-')}" data-c="${cam}" ${v ? 'checked' : ''}><span>${rot}</span></label>`;
const setas = (l, i, n) => `<span class="setas"><button type="button" class="mini" data-a="sobe" data-l="${l}" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Mover para cima">↑</button><button type="button" class="mini" data-a="desce" data-l="${l}" data-i="${i}" ${i < n - 1 ? '' : 'disabled'} aria-label="Mover para baixo">↓</button></span>`;
const tira = (l, i) => `<button type="button" class="mini tira" data-a="tira" data-l="${l}" data-i="${i}">Excluir</button>`;

const telas = {
  produtos: () => `<p>O primeiro da lista aparece em destaque. Sem preço, o site mostra "Preço no WhatsApp".</p>` + c.produtos.map((p, i) => `<section class="item"><div class="cab"><img src="${esc(p.foto)}" alt=""><b>${esc(p.nome)}</b>${setas('produtos', i, c.produtos.length)}</div>
${campo(`produtos.${i}.nome`, 'Nome', p.nome, { max: 60 })}${campo(`produtos.${i}.descricao`, 'Descrição', p.descricao, { area: 3, max: 300 })}
${campo(`produtos.${i}.preco`, 'Preço', p.preco, { max: 40, ph: 'Ex.: R$ 00,00 o pacote' })}
<div class="cab"><label class="mini">Trocar foto<input type="file" accept="image/*" data-foto="${i}" data-l="produtos"></label>${liga(`produtos.${i}.visivel`, 'Mostrar no site', p.visivel)}${tira('produtos', i)}</div></section>`).join('') + `<p style="margin-top:16px"><button type="button" class="mini" data-a="novo" data-l="produtos">Adicionar produto</button></p>`,
  salgados: () => `<p>São os itens que o cliente separa na encomenda.</p><section class="item">${campo('passo', 'Quando não tem pacote, o + e o − mudam de quantas em quantas unidades', c.passo, { tipo: 'number', dica: 'Os pacotes e os preços ficam na aba Pacotes e preços.' })}</section>` + c.salgados.map((p, i) => `<section class="item"><div class="cab"><img src="${esc(p.foto)}" alt=""><b>${esc(p.nome)}</b>${setas('salgados', i, c.salgados.length)}</div>
${campo(`salgados.${i}.nome`, 'Nome', p.nome, { max: 60 })}${campo(`salgados.${i}.descricao`, 'Descrição curta', p.descricao, { max: 120 })}
<label for="c-salgados-${i}-tipo">Tipo<select id="c-salgados-${i}-tipo" data-c="salgados.${i}.tipo">${c.tipos.map(t => `<option value="${esc(t.id)}" ${t.id === p.tipo ? 'selected' : ''}>${esc(t.nome)}</option>`).join('')}</select></label>
<label for="c-salgados-${i}-recheio">Recheio<select id="c-salgados-${i}-recheio" data-c="salgados.${i}.recheio">${Object.entries(RECHEIOS).map(([k, r]) => `<option value="${k}" ${k === p.recheio ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
<div class="cab"><label class="mini">Trocar foto<input type="file" accept="image/*" data-foto="${i}" data-l="salgados"></label>${liga(`salgados.${i}.visivel`, 'Mostrar no site', p.visivel)}${tira('salgados', i)}</div></section>`).join('') + `<p style="margin-top:16px"><button type="button" class="mini" data-a="novo" data-l="salgados">Adicionar salgado</button></p>`,
  pacotes: () => `<p>Crie os tipos, os pacotes e os preços. O site mostra os salgados separados nesta mesma ordem.</p>
<section class="item"><h2>Tipos de salgado</h2>${c.tipos.map((t, i) => `<div class="linha-tipo">${campo(`tipos.${i}.nome`, 'Nome do tipo', t.nome, { max: 40 })}${setas('tipos', i, c.tipos.length)}<button type="button" class="mini tira" data-a="tira" data-l="tipos" data-i="${i}" ${c.tipos.length > 1 ? '' : 'disabled'}>Excluir</button></div>`).join('')}<div><button type="button" class="mini" data-a="novo" data-l="tipos">Adicionar tipo</button></div></section>
${c.tipos.map((t, ti) => { const it = c.salgados.map((p, i) => [p, i]).filter(([p]) => p.tipo === t.id); return `<section class="item preco-tipo"><h2>${esc(t.nome)}</h2>${it.length ? `
<div class="todos"><p><b>Mesmo pacote pra todos de ${esc(t.nome)}</b></p><label for="t-un-${ti}">Unidades<input id="t-un-${ti}" inputmode="numeric" maxlength="5" placeholder="50"></label><label for="t-pr-${ti}">Preço<input id="t-pr-${ti}" inputmode="decimal" maxlength="14" placeholder="R$ 0,00"></label><button type="button" class="mini" data-todos="${ti}">Colocar em todos</button></div>
${it.map(([p, i]) => `<div class="preco"><b>${esc(p.nome)}</b>${p.pacotes.map((k, n) => `<div class="pacote"><label for="p-${i}-${n}-un">Unidades<input id="p-${i}-${n}-un" inputmode="numeric" maxlength="5" data-pac="${i}.${n}.un" value="${k.un || ''}"></label><label for="p-${i}-${n}-pr">Preço<input id="p-${i}-${n}-pr" inputmode="decimal" maxlength="14" data-pac="${i}.${n}.preco" placeholder="R$ 0,00" value="${k.preco ? reais(k.preco) : ''}"></label><button type="button" class="mini tira" data-sempac="${i}.${n}" aria-label="Tirar pacote de ${k.un || 0} de ${esc(p.nome)}">Tirar</button></div>`).join('') || '<small>Sem pacote: o cliente escolhe por unidade e o preço fica no WhatsApp.</small>'}<div><button type="button" class="mini" data-maispac="${i}">Adicionar pacote</button></div></div>`).join('')}` : '<p>Nenhum salgado neste tipo. Mude o tipo de um salgado na aba Salgados.</p>'}</section>`; }).join('')}`,
  oferta: () => `<section class="item">${liga('oferta.ativa', 'Mostrar a oferta no site', c.oferta.ativa)}${campo('oferta.titulo', 'Título da oferta', c.oferta.titulo, { max: 90, ph: 'Ex.: Semana da torta' })}${campo('oferta.texto', 'Explicação', c.oferta.texto, { area: 3, max: 300, ph: 'O que está em oferta e por quanto' })}${campo('oferta.ate', 'Vale até', c.oferta.ate, { tipo: 'date', dica: 'Depois dessa data ela some sozinha. Deixe vazio se não tem prazo.' })}</section>`,
  horarios: () => `<p>O aviso de aberto ou fechado segue estes horários.</p><section class="item" style="gap:0">${[1, 2, 3, 4, 5, 6, 0].map(d => { const h = c.horarios[d]; return `<div class="dia">${liga(`horarios.${d}.aberto`, DIAS[d], h.aberto)}${h.aberto ? campo(`horarios.${d}.abre`, 'Abre', h.abre, { tipo: 'time' }) + campo(`horarios.${d}.fecha`, 'Fecha', h.fecha, { tipo: 'time' }) : '<span>Fechado</span>'}</div>`; }).join('')}</section>`,
  textos: () => `<section class="item">${Object.entries(TEXTOS).map(([k, r]) => campo('textos.' + k, r, c.textos[k], { area: c.textos[k].length > 70 ? 4 : 2, max: 600 })).join('')}</section>`,
  depoimentos: () => `<p>Publique só depoimento real e com autorização de quem escreveu.</p>` + c.depoimentos.map((d, i) => `<section class="item">${campo(`depoimentos.${i}.nome`, 'Nome do cliente', d.nome, { max: 60 })}${campo(`depoimentos.${i}.texto`, 'O que ele disse', d.texto, { area: 3, max: 400 })}<div class="cab">${setas('depoimentos', i, c.depoimentos.length)}${tira('depoimentos', i)}</div></section>`).join('') + `<p style="margin-top:16px"><button type="button" class="mini" data-a="novo" data-l="depoimentos">Adicionar depoimento</button></p>`,
  faq: () => c.faq.map((q, i) => `<section class="item">${campo(`faq.${i}.p`, 'Pergunta', q.p, { max: 160 })}${campo(`faq.${i}.r`, 'Resposta', q.r, { area: 4, max: 700 })}<div class="cab">${setas('faq', i, c.faq.length)}${tira('faq', i)}</div></section>`).join('') + `<p style="margin-top:16px"><button type="button" class="mini" data-a="novo" data-l="faq">Adicionar pergunta</button></p>`,
  empresa: () => `<section class="item">${campo('empresa.whatsapp', 'WhatsApp com DDD', /^55\d{10,11}$/.test(c.empresa.whatsapp) ? telefone(c.empresa.whatsapp) : c.empresa.whatsapp, { tipo: 'tel', dica: 'Todos os botões do site usam este número.' })}${campo('empresa.instagram', 'Instagram, sem o @', c.empresa.instagram)}${campo('empresa.rua', 'Rua e número', c.empresa.rua)}${campo('empresa.cidade', 'Cidade e estado', c.empresa.cidade)}${campo('empresa.area', 'Área de atendimento', c.empresa.area, { area: 3, max: 300 })}</section>`
};

function desenhar() {
  raiz.innerHTML = `<div class="caixa"><div class="barra"><div><h1>Área do dono</h1><p class="eu">Olá, ${esc(eu.nome)}</p></div><div><a class="mini" href="#inicio" style="text-decoration:none">Ver o site</a><button type="button" class="mini" data-a="sair">Sair</button></div></div>
${DEMO ? '<p class="aviso">Esta é uma prévia: os pedidos são de exemplo e o que você salvar fica só neste navegador.</p>' : ''}
<div class="grupos" role="group" aria-label="Parte da área do dono"><button type="button" data-grupo="gestao" aria-pressed="${grupo === 'gestao'}">Gestão</button>${eu.papel === 'admin' ? `<button type="button" data-grupo="site" aria-pressed="${grupo === 'site'}">Editar o site</button>` : ''}<button type="button" data-grupo="contas" aria-pressed="${grupo === 'contas'}">${eu.papel === 'admin' ? 'Contas' : 'Minha conta'}</button></div>
<div class="abas" role="tablist" ${grupo === 'contas' ? 'hidden' : ''} aria-label="${grupo === 'gestao' ? 'Gestão' : 'O que editar'}">${Object.entries(grupo === 'gestao' ? GESTAO : grupo === 'site' ? ABAS : {}).map(([k, r]) => `<button type="button" role="tab" id="aba-${k}" aria-selected="${k === aba}" aria-controls="tela" data-aba="${k}">${r}${k === 'pedidos' || k === 'revendas' ? '<span class="selinho" hidden></span>' : ''}</button>`).join('')}</div>
<div id="tela" role="tabpanel" aria-labelledby="aba-${aba}"></div></div>
<div class="salvar" ${grupo === 'site' ? '' : 'hidden'}><div><p role="status"></p><button type="button" class="botao" data-a="salvar">Salvar no site</button></div></div>`;
  tela(); avisar();
}
const tela = () => { if (grupo === 'gestao') return gestao.mostrar(aba, eu.papel); gestao.parar(); if (grupo === 'contas') return contas.mostrar(eu); $('#tela').innerHTML = telas[aba](); };
function avisar(t, ruim) { const p = $('.salvar p'); p.textContent = t || (mudou ? 'Tem mudança que ainda não foi salva.' : 'Tudo salvo.'); p.className = ruim ? 'ruim' : ''; $('.salvar .botao').disabled = !mudou; }
const marcar = () => { mudou = true; avisar(); };

function editar(ev) {
  const pac = ev.target.dataset.pac; if (pac) { const [i, n, k] = pac.split('.'); c.salgados[i].pacotes[n][k] = k === 'un' ? parseInt(ev.target.value.replace(/\D/g, ''), 10) || 0 : emCentavos(ev.target.value); return marcar(); }
  const cam = ev.target.dataset.c; if (!cam) return;
  const ks = cam.split('.'), fim = ks.pop(), alvo = ks.reduce((o, k) => o[k], c);
  alvo[fim] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value;
  if (/^(produtos|salgados)$/.test(ks[0]) && fim === 'nome') { ev.target.closest('.item').querySelector('.cab b').textContent = ev.target.value; alvo.alt = ev.target.value; }
  if (ks[0] === 'tipos') { const h = raiz.querySelectorAll('.preco-tipo h2')[+ks[1]]; if (h) h.textContent = ev.target.value; }
  if (ks[0] === 'horarios' && fim === 'aberto') { tela(); $('#' + ev.target.id).focus(); }
  marcar();
}

let confirma = null;
function clicar(ev) {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.grupo) { if (b.dataset.grupo !== grupo) { grupo = b.dataset.grupo; aba = grupo === 'gestao' ? 'resumo' : grupo === 'site' ? 'produtos' : ''; desenhar(); $(`[data-grupo=${grupo}]`).focus(); } return; }
  if (b.dataset.aba) { aba = b.dataset.aba; raiz.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', x === b)); $('#tela').setAttribute('aria-labelledby', b.id); tela(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); return; }
  const x = b.dataset;
  if (x.maispac) { const p = c.salgados[x.maispac].pacotes; if (p.length < 8) p.push({ un: 0, preco: 0 }); tela(); marcar(); return $(`#p-${x.maispac}-${p.length - 1}-un`).focus(); }
  if (x.sempac) { const [i, n] = x.sempac.split('.'); c.salgados[i].pacotes.splice(n, 1); tela(); marcar(); return $(`[data-maispac="${i}"]`).focus(); }
  if (x.todos) {
    const un = parseInt($(`#t-un-${x.todos}`).value.replace(/\D/g, ''), 10) || 0, preco = emCentavos($(`#t-pr-${x.todos}`).value), t = c.tipos[x.todos];
    if (!un) { avisar('Diga quantas unidades vêm no pacote.', true); return $(`#t-un-${x.todos}`).focus(); }
    c.salgados.filter(p => p.tipo === t.id).forEach(p => { const k = p.pacotes.find(k => k.un === un); if (k) k.preco = preco; else if (p.pacotes.length < 8) p.pacotes.push({ un, preco }); p.pacotes.sort((a, b) => a.un - b.un); });
    tela(); mudou = true; avisar(`Pacote com ${un} colocado em todos de ${t.nome}. Falta salvar.`); return;
  }
  const { a, l } = b.dataset, i = +b.dataset.i;
  if (a === 'salvar') return salvar(b);
  if (a === 'sair') { if (mudou && confirma !== b) { confirma = b; b.textContent = 'Sair sem salvar?'; return; } mudou = dentro = false; eu = null; gestao.parar(); grupo = 'gestao'; aba = 'resumo'; if (!DEMO) fetch('/api/sair', { method: 'POST' }).catch(() => {}); return entrada(); }
  if (a === 'tira' && confirma !== b) { confirma = b; b.textContent = 'Toque de novo pra excluir'; setTimeout(() => { if (confirma === b) { confirma = null; if (b.isConnected) b.textContent = 'Excluir'; } }, 4000); return; }
  if (!l) return;
  if (a === 'tira') { const [fora] = c[l].splice(i, 1); confirma = null; if (l === 'tipos') c.salgados.forEach(p => { if (p.tipo === fora.id) p.tipo = c.tipos[0].id; }); }
  if (a === 'sobe' || a === 'desce') { const j = i + (a === 'sobe' ? -1 : 1);[c[l][i], c[l][j]] = [c[l][j], c[l][i]]; }
  if (a === 'novo') c[l].push({ produtos: { id: 'p' + Date.now().toString(36), nome: 'Produto novo', descricao: '', preco: '', foto: 'img/salgados.webp', alt: '', visivel: true }, salgados: { id: 's' + Date.now().toString(36), nome: 'Salgado novo', tipo: c.tipos[0].id, pacotes: [], recheio: 'frango', descricao: '', foto: 'img/salgados.webp', alt: '', visivel: true }, depoimentos: { nome: '', texto: '' }, faq: { p: '', r: '' }, tipos: { id: 't' + Date.now().toString(36), nome: 'Tipo novo' } }[l]);
  tela(); marcar();
  if (l === 'tipos') { if (a === 'novo') $(`#c-tipos-${c.tipos.length - 1}-nome`).select(); return; }
  if (a === 'novo') { const it = [...raiz.querySelectorAll('.item')].at(-1); it.scrollIntoView({ block: 'center' }); it.querySelector('input:not([type=file])').focus(); }
}

/* A foto é reduzida no próprio aparelho antes de subir */
async function trocarFoto(ev) {
  const i = ev.target.dataset.foto, f = ev.target.files?.[0]; if (i === undefined || !f) return;
  const alvo = c[ev.target.dataset.l][i];
  try {
    avisar('Preparando a foto...');
    const bmp = await createImageBitmap(f), k = Math.max(1200 / bmp.width, 900 / bmp.height), cv = document.createElement('canvas');
    cv.width = 1200; cv.height = 900; cv.getContext('2d').drawImage(bmp, (1200 - bmp.width * k) / 2, (900 - bmp.height * k) / 2, bmp.width * k, bmp.height * k);
    if (DEMO) alvo.foto = cv.toDataURL('image/jpeg', .7);
    else {
      const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .84)), r = await fetch('/api/foto', { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: blob });
      if (r.status === 401) { dentro = false; return entrada('Sua sessão venceu. Entre de novo e escolha a foto outra vez.'); }
      if (!r.ok) throw 0;
      alvo.foto = (await r.json()).foto;
    }
    tela(); marcar();
  } catch { avisar('Não deu pra usar essa foto. Tente outra, em JPG ou PNG.', true); }
}

async function salvar(b) {
  const vaga = (l, ks) => c[l].findIndex(x => ks.some(k => !x[k].trim())), n = c.empresa.whatsapp.replace(/\D/g, '');
  const erro = !/^(55)?\d{10,11}$/.test(n) ? ['empresa', 'Confira o WhatsApp: precisa ter DDD e número.']
    : c.horarios.some(h => h.aberto && !(h.abre && h.fecha && h.abre < h.fecha)) ? ['horarios', 'Tem dia com horário vazio ou fechando antes de abrir.']
    : !c.produtos.some(p => p.visivel) ? ['produtos', 'Deixe pelo menos um produto aparecendo.']
    : vaga('produtos', ['nome']) >= 0 ? ['produtos', 'Tem produto sem nome.']
    : c.tipos.some(t => !t.nome.trim()) ? ['pacotes', 'Tem tipo sem nome.']
    : c.salgados.some(p => p.pacotes.some(k => !k.un)) ? ['pacotes', 'Tem pacote sem a quantidade de unidades.']
    : c.salgados.some(p => new Set(p.pacotes.map(k => k.un)).size < p.pacotes.length) ? ['pacotes', 'Tem salgado com dois pacotes do mesmo tamanho.']
    : vaga('salgados', ['nome']) >= 0 ? ['salgados', 'Tem salgado sem nome.']
    : vaga('depoimentos', ['nome', 'texto']) >= 0 ? ['depoimentos', 'Complete ou exclua o depoimento que ficou em branco.']
    : vaga('faq', ['p', 'r']) >= 0 ? ['faq', 'Complete ou exclua a pergunta que ficou em branco.']
    : c.oferta.ativa && !c.oferta.titulo.trim() ? ['oferta', 'Dê um título para a oferta ou desligue ela.'] : null;
  if (erro) { grupo = 'site'; aba = erro[0]; desenhar(); return avisar(erro[1], true); }
  const novo = limpar(c, DEMO); b.disabled = true; $('.salvar p').textContent = 'Salvando...';
  try {
    if (DEMO) guardarPrevia(novo);
    else {
      const r = await fetch('/api/conteudo', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(novo) });
      if (r.status === 401) { dentro = false; return entrada('Sua sessão venceu. Entre de novo: suas mudanças continuam aqui.'); }
      if (r.status === 403) return avisar('Sua conta não pode mudar o site. Peça pra um administrador.', true);
      if (!r.ok) throw 0;
    }
    mudou = false; aplicar(novo); c = structuredClone(novo); tela();
    avisar(DEMO ? 'Salvo. Toque em "Ver o site" pra conferir.' : 'Salvo. Em até um minuto aparece pra todo mundo.');
  } catch { avisar(DEMO ? 'Não coube na memória deste navegador. Use uma foto a menos.' : 'Não salvou. Confira a internet e tente de novo.', true); b.disabled = false; }
}
