// Contas da equipe: cadastrar, mudar permissão, trocar senha, desativar e excluir.
import { esc } from '../lib/modelo.js';

const PAPEL = { admin: 'Administrador', equipe: 'Atendente' };
const quando = t => t ? new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às') : 'nunca entrou';
const papeis = p => Object.entries(PAPEL).map(([k, r]) => `<option value="${k}" ${k === p ? 'selected' : ''}>${r}</option>`).join('');

export function criarContas(raiz, perdeuSessao) {
  let eu, lista = [], aberta = 0, aviso = '', confirma = null;
  const tela = () => raiz.querySelector('#tela'), $ = s => tela().querySelector(s);
  async function chamar(metodo, caminho, corpo) {
    const r = await fetch('/api/' + caminho, { method: metodo, headers: corpo ? { 'content-type': 'application/json' } : {}, body: corpo && JSON.stringify(corpo) }), j = await r.json().catch(() => ({}));
    if (r.status === 401) { perdeuSessao(); throw new Error('sessao'); }
    if (!r.ok) throw new Error(j.erro || 'Não deu certo. Tente de novo.'); return j;
  }
  const minha = () => eu.id ? `<form class="item" id="minha-senha" novalidate><h2>Trocar minha senha</h2><input type="text" autocomplete="username" value="${esc(eu.login)}" hidden><label for="ms-atual">Senha atual<input id="ms-atual" type="password" autocomplete="current-password"></label><label for="ms-nova">Senha nova<small>8 caracteres ou mais</small><input id="ms-nova" type="password" autocomplete="new-password"></label><p class="erro" role="alert"></p><div><button class="botao">Trocar senha</button></div></form>` : '<p class="nota">Você entrou com a conta principal, <b>dono</b>. A senha dela fica na Cloudflare e serve de reserva se alguém perder o acesso. No dia a dia, crie uma conta pra cada pessoa e entre por ela.</p>';
  function desenhar() {
    if (eu.papel !== 'admin') { tela().innerHTML = minha(); return; }
    tela().innerHTML = `<form class="item" id="nova-conta" novalidate autocomplete="off"><h2>Cadastrar conta</h2><div class="lado"><label for="nc-nome">Nome da pessoa<input id="nc-nome" maxlength="60" autocomplete="off"></label><label for="nc-login">Login<input id="nc-login" maxlength="60" autocapitalize="none" spellcheck="false" autocomplete="off" placeholder="ana ou ana@email.com"></label><label for="nc-senha">Senha<input id="nc-senha" type="password" autocomplete="new-password" maxlength="100"></label><label for="nc-papel">O que pode fazer<select id="nc-papel">${papeis('equipe')}</select></label></div><p class="nota">Administrador mexe em tudo, inclusive nas contas. Atendente vê e atualiza pedidos e revendedores, mas não edita o site.</p><p class="erro" role="alert"></p><p class="retorno" role="status">${esc(aviso)}</p><div><button class="botao">Cadastrar</button></div></form>
<h2 class="sub">Contas cadastradas</h2>${lista.length ? lista.map(c => `<details class="item ficha" data-id="${c.id}" ${c.id === aberta ? 'open' : ''}><summary><span><b>${esc(c.nome)}</b><small>${esc(c.login)}</small><span>Último acesso: ${quando(c.ultimo)}</span></span><em class="${c.ativo ? 's-andamento' : 's-cancelado'}">${c.ativo ? PAPEL[c.papel] : 'Desativada'}</em></summary><div class="dentro">${c.id === eu.id ? '<p>Esta é a conta que você está usando.</p>' : `<form class="editar" data-conta="${c.id}" novalidate autocomplete="off"><div class="lado"><label for="e-nome-${c.id}">Nome<input id="e-nome-${c.id}" name="nome" maxlength="60" value="${esc(c.nome)}"></label><label for="e-papel-${c.id}">O que pode fazer<select id="e-papel-${c.id}" name="papel">${papeis(c.papel)}</select></label></div><label for="e-senha-${c.id}">Senha nova<small>Deixe vazio pra manter a atual</small><input id="e-senha-${c.id}" name="senha" type="password" autocomplete="new-password" maxlength="100"></label><label class="liga"><input type="checkbox" name="ativo" ${c.ativo ? 'checked' : ''}><span>Pode entrar na área do dono</span></label><p class="erro" role="alert"></p><div class="cab"><button class="botao">Salvar</button><button type="button" class="mini tira" data-fora="${c.id}">Excluir</button></div></form>`}</div></details>`).join('') : '<p class="item">Nenhuma conta ainda. Cadastre a primeira aqui em cima.</p>'}${minha()}`;
    aviso = '';
  }
  async function carregar() { if (eu.papel === 'admin') lista = (await chamar('GET', 'contas')).contas; desenhar(); }

  raiz.addEventListener('submit', async ev => {
    const f = ev.target, nova = f.id === 'nova-conta', id = +f.dataset.conta, propria = f.id === 'minha-senha'; if (!nova && !id && !propria) return;
    const b = f.querySelector('.botao'), e = f.querySelector('.erro'); b.disabled = true; e.textContent = '';
    try {
      if (nova) { const nome = $('#nc-nome').value.trim(); await chamar('POST', 'contas', { nome, login: $('#nc-login').value, senha: $('#nc-senha').value, papel: $('#nc-papel').value }); aviso = `Conta de ${nome} cadastrada.`; }
      else if (id) { const x = f.elements; await chamar('PUT', 'contas/' + id, { nome: x.nome.value, papel: x.papel.value, senha: x.senha.value, ativo: x.ativo.checked }); aberta = 0; aviso = 'Conta atualizada.'; }
      else { await chamar('POST', 'minha-senha', { atual: $('#ms-atual').value, nova: $('#ms-nova').value }); return perdeuSessao('Senha trocada. Entre com a nova.'); }
      await carregar();
    } catch (x) { if (x.message !== 'sessao') { e.textContent = x.message; b.disabled = false; } }
  });
  raiz.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-fora]'); if (!b) return;
    if (confirma !== b) { confirma = b; b.textContent = 'Toque de novo pra excluir'; setTimeout(() => { if (confirma === b) { confirma = null; b.textContent = 'Excluir'; } }, 4000); return; }
    confirma = null; b.disabled = true; try { await chamar('DELETE', 'contas/' + b.dataset.fora); aberta = 0; aviso = 'Conta excluída.'; await carregar(); } catch (x) { if (b.isConnected) { b.disabled = false; b.closest('form').querySelector('.erro').textContent = x.message; } }
  });
  return { async mostrar(quem) { eu = quem; aberta = 0; tela().innerHTML = '<p class="item">Carregando...</p>'; try { await carregar(); } catch (e) { if (e.message !== 'sessao') tela().innerHTML = `<p class="item">${esc(e.message)}</p>`; } } };
}
