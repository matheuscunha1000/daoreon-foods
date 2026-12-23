// Gestão do negócio: resumo, pedidos e interessados em revenda.
import { esc, reais as real } from '../lib/modelo.js';

const SIT = {
  pedido: { novo: 'Novo', andamento: 'Em andamento', concluido: 'Concluído', cancelado: 'Cancelado' },
  revenda: { novo: 'Novo', andamento: 'Em conversa', concluido: 'Virou revendedor', cancelado: 'Não fechou' }
};
const PERIODOS = { 1: 'Hoje', 7: '7 dias', 30: '30 dias', 90: '90 dias' };
const num = n => n.toLocaleString('pt-BR');
const quando = t => new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
export const emCentavos = t => { const s = t.replace(/[^\d,.]/g, ''); return Math.round(parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s) * 100) || 0; };
const somaDias = (dia, n) => { const d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const curto = d => d.slice(8) + '/' + d.slice(5, 7);
const fone = t => { const n = t.replace(/\D/g, ''); return /^\d{10,11}$/.test(n) ? '55' + n : /^55\d{10,11}$/.test(n) ? n : ''; };
export const codigoNovo = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');

export function criarGestao(raiz, perdeuSessao) {
  let admin = false;
  let d = null, aba = 'resumo', dias = 7, filtro = '', busca = '', aberto = 0, anotando = false, confirma = null, falhou = false, relogio;
  const $ = s => raiz.querySelector(s), tela = () => $('#tela');

  async function chamar(metodo, caminho = '', corpo) {
    const r = await fetch('/api/gestao' + caminho, { method: metodo, headers: corpo ? { 'content-type': 'application/json' } : {}, body: corpo && JSON.stringify(corpo) });
    if (r.status === 401) { parar(); perdeuSessao(); throw new Error('sessao'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Não deu certo. Tente de novo.');
    return j;
  }
  async function buscar() { try { d = await chamar('GET'); falhou = false; } catch (e) { if (e.message === 'sessao') return false; falhou = true; } selos(); return true; }
  const novos = t => d ? d.registros.filter(r => r.tipo === t && r.status === 'novo').length : 0;
  function selos() { for (const [a, t] of [['pedidos', 'pedido'], ['revendas', 'revenda']]) { const e = $(`#aba-${a} .selinho`); if (e) { e.textContent = novos(t) || ''; e.hidden = !novos(t); } } }

  /* Resumo */
  function resumo() {
    const de = somaDias(d.hoje, 1 - dias), rs = d.registros.filter(r => r.dia >= de), ped = rs.filter(r => r.tipo === 'pedido' && r.status !== 'cancelado'), rev = rs.filter(r => r.tipo === 'revenda');
    const ds = d.dias.filter(x => x.dia >= de), soma = k => ds.reduce((t, x) => t + x[k], 0), espera = d.registros.filter(r => r.status === 'novo');
    const passo = dias === 90 ? 7 : 1, cols = [];
    if (dias > 1) for (let i = 0; i < dias; i += passo) { const a = somaDias(de, i), b = somaDias(de, Math.min(i + passo, dias) - 1); cols.push({ a, b, n: ped.filter(r => r.dia >= a && r.dia <= b).length }); }
    const max = Math.max(...cols.map(c => c.n), 1), it = new Map();
    ped.forEach(r => (r.dados.salgados || []).forEach(s => { const o = it.get(s.nome) || { q: 0, n: 0 }; o.q += s.q; o.n++; it.set(s.nome, o); }));
    const top = [...it].sort((a, b) => b[1].q - a[1].q || b[1].n - a[1].n).slice(0, 8), mq = Math.max(...top.map(t => t[1].q), 1);
    const cada = Math.ceil(cols.length / 6);
    const bloco = (t, v, s) => `<div><dt>${t}</dt><dd>${v}</dd><small>${s}</small></div>`;
    return `<div class="filtros" role="group" aria-label="Período">${Object.entries(PERIODOS).map(([k, r]) => `<button type="button" data-periodo="${k}" aria-pressed="${+k === dias}">${r}</button>`).join('')}</div>
<dl class="numeros">${bloco('Pedidos', num(ped.length), 'sem contar cancelados')}${bloco('Vendas anotadas', real(ped.reduce((t, r) => t + r.valor, 0)), 'valores que você preencheu')}${bloco('Querem revender', num(rev.length), 'contatos pelo site')}${bloco('Visitas no site', num(soma('visitas')), 'uma por acesso')}${bloco('Toques no WhatsApp', num(soma('zap')), 'botões diretos, sem formulário')}</dl>
<section class="item"><h2>Esperando sua resposta</h2>${espera.length ? `<ul class="espera">${espera.slice(0, 6).map(r => `<li><div><b>${esc(r.nome)}</b><span>${r.tipo === 'pedido' ? esc(resumoItens(r)) : `Quer revender, ${esc(r.dados.ramo || r.dados.cidade)}`}</span><span>${quando(r.criado)}</span></div><button type="button" class="mini" data-ver="${r.id}">Abrir</button></li>`).join('')}</ul>${espera.length > 6 ? `<p>E mais ${espera.length - 6} na lista.</p>` : ''}` : '<p>Nada pendente. Quando chegar um pedido novo pelo site, ele aparece aqui.</p>'}</section>
${cols.length ? `<section class="item"><h2>Pedidos por ${passo === 7 ? 'semana' : 'dia'}</h2><div class="colunas" role="img" aria-label="${cols.map(c => `${curto(c.a)}: ${c.n}`).join(', ')}">${cols.map((c, i) => `<div tabindex="-1" data-dica="${passo === 7 ? `${curto(c.a)} a ${curto(c.b)}` : curto(c.a)}: ${c.n} ${c.n === 1 ? 'pedido' : 'pedidos'}"><b>${c.n && (dias < 30 || c.n === max) ? c.n : ''}</b><i style="height:${c.n / max * 100}%"></i><span>${i % cada === 0 ? curto(c.a) : ''}</span></div>`).join('')}</div></section>` : ''}
<section class="item"><h2>Salgados mais pedidos</h2>${top.length ? `<ol class="barras">${top.map(([n, o]) => `<li><span>${esc(n)}</span><i><u style="width:${o.q / mq * 100}%"></u></i><b>${o.q ? num(o.q) + ' un.' : 'a combinar'}</b><small>em ${o.n} ${o.n === 1 ? 'pedido' : 'pedidos'}</small></li>`).join('')}</ol>` : '<p>Ainda não há salgados pedidos neste período.</p>'}</section>
<p class="nota">Os números contam o que passa pelo site. Pedido que chega direto no WhatsApp ou na loja só entra se você anotar em Pedidos.</p>`;
  }
  const resumoItens = r => { const x = r.dados, l = [...(x.salgados || []).map(s => (s.q ? num(s.q) + ' ' : '') + s.nome), ...(x.outros || [])]; return l.length ? l.slice(0, 3).join(', ') + (l.length > 3 ? ` e mais ${l.length - 3}` : '') : x.detalhe || 'Sem itens'; };

  /* Listas */
  function lista(tipo) {
    const s = SIT[tipo], b = busca.toLowerCase(), todos = d.registros.filter(r => r.tipo === tipo);
    const rs = todos.filter(r => (!filtro || r.status === filtro) && (!b || (r.nome + ' ' + r.codigo + ' ' + r.telefone + ' ' + JSON.stringify(Object.values(r.dados))).toLowerCase().includes(b)));
    return `<div class="topo-lista"><label for="busca">Buscar por nome, código ou produto<input id="busca" type="search" value="${esc(busca)}"></label>${tipo === 'pedido' ? '<button type="button" class="mini" data-anotar>Anotar pedido</button>' : ''}<button type="button" class="mini" data-planilha ${rs.length ? '' : 'disabled'}>Baixar planilha</button></div>
${anotando && tipo === 'pedido' ? `<form class="item" id="anotar" novalidate><h2>Pedido que chegou por fora do site</h2><div class="lado"><label for="a-nome">Nome do cliente<input id="a-nome" maxlength="60" required></label><label for="a-fone">WhatsApp (opcional)<input id="a-fone" type="tel" maxlength="20"></label></div><label for="a-itens">O que pediu<textarea id="a-itens" rows="2" maxlength="600"></textarea></label><label for="a-valor">Valor (opcional)<input id="a-valor" inputmode="decimal" placeholder="R$ 0,00"></label><p class="erro" role="alert"></p><div class="cab"><button class="botao">Guardar pedido</button><button type="button" class="mini" data-desistir>Desistir</button></div></form>` : ''}
<div class="filtros" role="group" aria-label="Situação">${[['', 'Todos'], ...Object.entries(s)].map(([k, r]) => `<button type="button" data-sit="${k}" aria-pressed="${k === filtro}">${r} (${k ? todos.filter(x => x.status === k).length : todos.length})</button>`).join('')}</div>
${rs.length ? rs.map(r => ficha(r, s)).join('') : `<p class="item">${todos.length ? 'Nada encontrado com esse filtro.' : tipo === 'pedido' ? 'Nenhum pedido ainda. Eles aparecem aqui assim que alguém enviar o formulário do site.' : 'Ninguém pediu pra revender ainda. Quem preencher "Seja revendedor" aparece aqui.'}</p>`}`;
  }
  function ficha(r, s) {
    const x = r.dados, f = fone(r.telefone), li = (t, v) => v ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
    return `<details class="item ficha" data-id="${r.id}" ${r.id === aberto ? 'open' : ''}><summary><span><b>${esc(r.nome)}</b><small>${r.codigo}, ${quando(r.criado)}</small><span>${esc(r.tipo === 'pedido' ? resumoItens(r) : [x.ramo, x.negocio, x.cidade].filter(Boolean).join(', '))}</span></span><em class="s-${r.status}">${s[r.status]}</em></summary>
<div class="dentro">${x.salgados?.length ? `<ul>${x.salgados.map(i => `<li><span>${esc(i.nome)}</span><b>${i.pct ? `${num(i.pct)} ${i.pct === 1 ? 'pacote' : 'pacotes'} com ${num(i.un)}` : i.q ? num(i.q) + ' un.' : 'a combinar'}</b></li>`).join('')}</ul>` : ''}
<dl>${li('Também quer', (x.outros || []).join(', '))}${li('Negócio', x.negocio)}${li('Tipo', x.ramo)}${li('Cidade e bairro', x.cidade)}${li('Bairro', x.bairro)}${li(r.origem === 'dono' ? 'Pedido' : 'Detalhes', x.detalhe)}${li('WhatsApp', r.telefone)}${x.estimado ? li('Total que o site mostrou', real(x.estimado)) : ''}${r.por ? li('Última mudança por', r.por) : ''}</dl>
${f ? `<a class="mini" target="_blank" rel="noopener" href="https://wa.me/${f}?text=${encodeURIComponent(`Olá, ${r.nome}! Aqui é da D’aoreon Foods, sobre o seu contato ${r.codigo}.`)}">Chamar no WhatsApp</a>` : `<p class="nota">Procure por <b>${r.codigo}</b> no WhatsApp: esse código vai no fim da mensagem do cliente.</p>`}
<form class="editar" novalidate><div class="lado"><label for="s-${r.id}">Situação<select id="s-${r.id}" name="status">${Object.entries(s).map(([k, t]) => `<option value="${k}" ${k === r.status ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${r.tipo === 'pedido' ? `<label for="v-${r.id}">Valor do pedido<input id="v-${r.id}" name="valor" inputmode="decimal" placeholder="R$ 0,00" value="${r.valor || x.estimado ? real(r.valor || x.estimado) : ''}"></label>` : ''}</div>
<label for="n-${r.id}">Anotação da equipe<textarea id="n-${r.id}" name="nota" rows="2" maxlength="600">${esc(r.nota)}</textarea></label><p class="retorno" role="status"></p><div class="cab"><button class="botao">Salvar</button>${admin ? `<button type="button" class="mini tira" data-apagar="${r.id}">Excluir</button>` : ''}</div></form></div></details>`;
  }

  function desenhar() {
    if (!tela()) return;
    if (!d) { tela().innerHTML = `<p class="item">${falhou ? 'Não consegui carregar os dados. Confira a internet.' : 'Carregando...'}</p>${falhou ? '<p style="margin-top:12px"><button type="button" class="mini" data-recarregar>Tentar de novo</button></p>' : ''}`; return; }
    tela().innerHTML = aba === 'resumo' ? resumo() : lista(aba === 'pedidos' ? 'pedido' : 'revenda');
  }
  // Atualiza sozinho, sem mexer na tela enquanto a pessoa está com uma ficha aberta ou digitando
  const ocupado = () => anotando || busca || $('.ficha[open]') || tela()?.contains(document.activeElement);
  function comecar() { parar(); relogio = setInterval(async () => { if (document.hidden || raiz.hidden) return; if (await buscar() && !ocupado()) desenhar(); }, 30000); }
  function parar() { clearInterval(relogio); }

  function planilha() {
    const t = aba === 'pedidos' ? 'pedido' : 'revenda', cel = v => { let s = String(v ?? '').replace(/\s+/g, ' '); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const l = [['Código', 'Data', 'Nome', 'WhatsApp', t === 'pedido' ? 'Itens' : 'Negócio', 'Local', 'Detalhes', 'Situação', 'Valor', 'Anotação'], ...d.registros.filter(r => r.tipo === t && (!filtro || r.status === filtro)).map(r => { const x = r.dados; return [r.codigo, quando(r.criado), r.nome, r.telefone, t === 'pedido' ? [...x.salgados.map(s => `${s.nome}: ${s.q || 'a combinar'}`), ...x.outros].join('; ') : [x.ramo, x.negocio].filter(Boolean).join(', '), x.bairro || x.cidade, x.detalhe, SIT[t][r.status], (r.valor / 100).toFixed(2).replace('.', ','), r.nota]; })];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.map(x => x.map(cel).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = `${aba}-${d.hoje}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  raiz.addEventListener('click', async ev => {
    const b = ev.target.closest('#tela button'); if (!b) return; const x = b.dataset;
    if (x.periodo) { dias = +x.periodo; desenhar(); $(`[data-periodo="${dias}"]`).focus(); }
    else if ('sit' in x) { filtro = x.sit; aberto = 0; desenhar(); $(`[data-sit="${filtro}"]`).focus(); }
    else if (x.ver) { const r = d.registros.find(r => r.id === +x.ver); aberto = r.id; filtro = ''; busca = ''; raiz.querySelector(`#aba-${r.tipo === 'pedido' ? 'pedidos' : 'revendas'}`).click(); aberto = r.id; desenhar(); $('.ficha[open]').scrollIntoView({ block: 'start' }); }
    else if ('anotar' in x) { anotando = true; desenhar(); $('#a-nome').focus(); }
    else if ('desistir' in x) { anotando = false; desenhar(); }
    else if ('planilha' in x) planilha();
    else if ('recarregar' in x) { falhou = false; desenhar(); await buscar(); desenhar(); }
    else if (x.apagar) {
      if (confirma !== b) { confirma = b; b.textContent = 'Toque de novo pra excluir'; setTimeout(() => { if (confirma === b) { confirma = null; b.textContent = 'Excluir'; } }, 4000); return; }
      confirma = null; b.disabled = true;
      try { await chamar('DELETE', '/' + x.apagar); aberto = 0; await buscar(); desenhar(); } catch (e) { if (b.isConnected) { b.disabled = false; b.closest('form').querySelector('.retorno').textContent = e.message; } }
    }
  });
  raiz.addEventListener('input', ev => { if (ev.target.id === 'busca') { busca = ev.target.value; const p = ev.target.selectionStart; desenhar(); const i = $('#busca'); i.focus(); i.setSelectionRange(p, p); } });
  raiz.addEventListener('toggle', ev => { if (ev.target.matches?.('.ficha')) { if (ev.target.open) aberto = +ev.target.dataset.id; else if (aberto === +ev.target.dataset.id) aberto = 0; } }, true);
  raiz.addEventListener('submit', async ev => {
    const f = ev.target, b = f.querySelector('.botao');
    if (f.id === 'anotar') {
      const nome = $('#a-nome').value.trim(), e = f.querySelector('.erro'); if (nome.length < 2) { e.textContent = 'Escreva o nome do cliente.'; return $('#a-nome').focus(); }
      b.disabled = true;
      try { await chamar('POST', '', { codigo: codigoNovo(), nome, telefone: $('#a-fone').value, valor: emCentavos($('#a-valor').value), dados: { detalhe: $('#a-itens').value } }); anotando = false; filtro = ''; await buscar(); desenhar(); } catch (er) { e.textContent = er.message; b.disabled = false; }
    } else if (f.matches('.editar:not([data-conta])')) {
      const id = +f.closest('.ficha').dataset.id; b.disabled = true; aberto = id;
      try { await chamar('PUT', '/' + id, { status: f.elements.status.value, valor: f.elements.valor ? emCentavos(f.elements.valor.value) : 0, nota: f.elements.nota.value }); if (filtro && filtro !== f.elements.status.value) filtro = ''; await buscar(); desenhar(); const r = $(`.ficha[data-id="${id}"] .retorno`); if (r) r.textContent = 'Salvo.'; } catch (e) { b.disabled = false; f.querySelector('.retorno').textContent = e.message; }
    }
  });

  return { async mostrar(a, papel) { admin = papel === 'admin'; if (a !== aba) { filtro = ''; busca = ''; aberto = 0; anotando = false; } aba = a; desenhar(); comecar(); if (await buscar() && !ocupado()) desenhar(); }, parar };
}
