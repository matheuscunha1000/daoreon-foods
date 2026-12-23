// Conteúdo padrão do site e as funções que transformam esse conteúdo em HTML.
// Usado pelo Astro na montagem, pelo navegador e pelo servidor (worker/index.js).

// Troque pelo domínio real. Na Cloudflare o servidor também acerta isso sozinho.
export const ENDERECO = 'https://SEU-DOMINIO.com.br';

export const PADRAO = {
  empresa: {
    whatsapp: '5511995906765',
    instagram: 'daoreonfoods',
    rua: 'Rua Lótus, 106',
    cidade: 'Mauá, São Paulo',
    area: 'Atendemos Mauá/SP. É de uma cidade vizinha? Manda seu bairro no WhatsApp que a gente confirma.'
  },
  textos: {
    titulo: 'Na D’aoreon Foods, só entra ingrediente de extrema qualidade.',
    subtitulo: 'Salgados, massas, tortas, pães e sobremesas congeladas, feitos em Mauá/SP. Você escolhe, chama no WhatsApp e deixa o freezer pronto pra qualquer visita.',
    selo: 'Matérias-primas de extrema qualidade',
    produtosTitulo: 'O que sai da nossa fábrica',
    produtosTexto: 'Escolha o que deu vontade e toque no botão. A mensagem já vai pronta com o produto que você quer.',
    sobreTitulo: 'Receita artesanal, produção de fábrica',
    sobreTexto: 'A D’aoreon Foods é loja e fábrica em Mauá/SP. A gente produz em escala industrial sem largar o jeito artesanal de fazer, então o pacote pra casa e o pedido grande pra festa saem com o mesmo cuidado.',
    revendaTitulo: 'Seja revendedor D’aoreon Foods',
    revendaTexto: 'Tem padaria, lanchonete, mercado, cantina ou vende por conta própria? Coloque nossos congelados no seu balcão. Conte sobre o seu negócio e a equipe passa as condições de revenda pelo WhatsApp.'
  },
  horarios: Array.from({ length: 7 }, () => ({ aberto: true, abre: '08:00', fecha: '18:00' })), // 0 = domingo
  oferta: { ativa: false, titulo: '', texto: '', ate: '' },
  produtos: [
    { id: 'salgados', nome: 'Salgados', descricao: 'Pra festa, pro lanche da tarde ou pra visita que chega sem avisar. É só tirar do freezer, preparar e servir quentinho.', preco: '', foto: 'img/salgados.webp', alt: 'Cesta de pães de queijo dourados ao lado de uma xícara de café', visivel: true },
    { id: 'massas', nome: 'Massas', descricao: 'Massa com camadas e recheio generoso, pronta pra virar o prato principal sem você sujar a cozinha.', preco: '', foto: 'img/massas.webp', alt: 'Massa folhada assada com recheio de queijo e mel, servida em prato branco', visivel: true },
    { id: 'tortas', nome: 'Tortas', descricao: 'Recheio de ponta a ponta e massa dourada. Resolve o almoço de domingo e ainda sobra pro jantar.', preco: '', foto: 'img/tortas.webp', alt: 'Torta com massa trançada e recheio cremoso, com uma fatia cortada na frente', visivel: true },
    { id: 'paes', nome: 'Pães', descricao: 'Pão macio na hora que você quiser, sem depender do horário da padaria.', preco: '', foto: 'img/paes.webp', alt: 'Três pães redondos e dourados em uma cesta com tecido xadrez', visivel: true },
    { id: 'sobremesas', nome: 'Sobremesas congeladas', descricao: 'O doce do fim da refeição já fica garantido no freezer, esperando a hora do café.', preco: '', foto: 'img/sobremesas.webp', alt: 'Strudel de maçã coberto com açúcar de confeiteiro', visivel: true }
  ],
  passo: 10, // de quantas em quantas unidades o + e o - andam
  tipos: [{ id: 'fritos', nome: 'Fritos' }, { id: 'esfihas', nome: 'Esfihas' }, { id: 'assados', nome: 'Pastéis e enroladinhos' }, { id: 'paes', nome: 'Pães' }],
  // pacotes: [{ un: 50, preco: 4500 }], com o preço em centavos. Sem pacote, o cliente escolhe por unidade.
  salgados: [
    { id: 'coxinha', tipo: 'fritos', nome: 'Coxinha', recheio: 'frango', descricao: 'Frango desfiado por dentro, casquinha dourada por fora', foto: 'img/salgado-coxinha.webp', alt: 'Três coxinhas empanadas em bandeja de vime', pacotes: [], visivel: true },
    { id: 'kibe', tipo: 'fritos', nome: 'Kibe', recheio: 'carne', descricao: 'Recheado com carne moída temperada', foto: 'img/salgado-kibe.webp', alt: 'Kibes inteiros e um cortado mostrando o recheio de carne', pacotes: [], visivel: true },
    { id: 'bolinho', tipo: 'fritos', nome: 'Bolinho de carne', recheio: 'carne', descricao: 'Massa macia, empanada, com bastante recheio', foto: 'img/salgado-bolinho.webp', alt: 'Bolinhos empanados, um deles cortado com recheio de carne moída', pacotes: [], visivel: true },
    { id: 'esfiha-carne', tipo: 'esfihas', nome: 'Esfiha de carne', recheio: 'carne', descricao: 'Fechada e assada, recheada até a ponta', foto: 'img/salgado-esfiha-carne.webp', alt: 'Esfihas fechadas, uma delas cortada com recheio de carne', pacotes: [], visivel: true },
    { id: 'esfiha-frango', tipo: 'esfihas', nome: 'Esfiha de frango', recheio: 'frango', descricao: 'Fechada e assada, com frango desfiado', foto: 'img/salgado-esfiha-frango.webp', alt: 'Esfihas fechadas, uma delas cortada com recheio de frango', pacotes: [], visivel: true },
    { id: 'esfiha-integral', tipo: 'esfihas', nome: 'Esfiha integral de frango', recheio: 'frango', descricao: 'Massa integral com recheio de frango', foto: 'img/salgado-esfiha-integral.webp', alt: 'Esfihas integrais em prato branco com sementes em volta', pacotes: [], visivel: true },
    { id: 'pastel-frango', tipo: 'assados', nome: 'Pastel assado de frango', recheio: 'frango', descricao: 'Assado, com a borda trançada', foto: 'img/salgado-pastel-frango.webp', alt: 'Pastéis assados dourados com borda trançada', pacotes: [], visivel: true },
    { id: 'pastel-queijo', tipo: 'assados', nome: 'Pastel de queijo mineiro', recheio: 'queijo', descricao: 'Massa dourada e recheio de queijo mineiro', foto: 'img/salgado-pastel-queijo.webp', alt: 'Pastéis assados ao lado de um pedaço de queijo', pacotes: [], visivel: true },
    { id: 'pao-de-queijo', tipo: 'paes', nome: 'Pão de queijo', recheio: 'queijo', descricao: 'Casquinha dourada e miolo macio', foto: 'img/salgado-pao-de-queijo.webp', alt: 'Pães de queijo em uma cesta', pacotes: [], visivel: true },
    { id: 'pao-de-batata', tipo: 'paes', nome: 'Pão de batata com calabresa', recheio: 'embutidos', descricao: 'Pão fofinho recheado com calabresa', foto: 'img/salgado-pao-de-batata.webp', alt: 'Pães de batata em cesta, um cortado com recheio de calabresa', pacotes: [], visivel: true },
    { id: 'enroladinho-salsicha', tipo: 'assados', nome: 'Enroladinho de salsicha', recheio: 'embutidos', descricao: 'O clássico que some primeiro da mesa', foto: 'img/salgado-enroladinho-salsicha.webp', alt: 'Enroladinhos de salsicha empilhados em tecido xadrez', pacotes: [], visivel: true },
    { id: 'enroladinho-presunto', tipo: 'assados', nome: 'Enroladinho de presunto e queijo', recheio: 'embutidos', descricao: 'Massa macia enrolada com presunto e queijo', foto: 'img/salgado-enroladinho-presunto.webp', alt: 'Enroladinhos dourados com rolinhos de presunto e queijo', pacotes: [], visivel: true }
  ],
  depoimentos: [],
  faq: [
    { p: 'Como faço um pedido?', r: 'Pelo WhatsApp. Toque no botão do produto que você quer ou monte sua mensagem aqui no site, e a conversa já abre com o texto pronto.' },
    { p: 'Como fico sabendo o preço?', r: 'Quando o produto não mostra preço aqui no site, é só perguntar no WhatsApp. Diga o que você quer e a quantidade, e a equipe responde com o valor.' },
    { p: 'Vocês entregam ou eu preciso retirar?', r: 'Isso é combinado pelo WhatsApp. Informe seu bairro e a equipe confirma se dá pra entregar ou se é melhor passar na loja, na Rua Lótus, 106.' },
    { p: 'Dá pra pedir quantidade grande, pra festa ou comércio?', r: 'Dá. A produção é artesanal, mas em escala industrial. Conte a quantidade e a data no WhatsApp pra equipe confirmar o prazo.' },
    { p: 'Posso comprar pra revender?', r: 'Pode. Preencha os dados em "Seja revendedor", aqui no site, e a conversa abre no WhatsApp com as informações do seu negócio. Preço de revenda, pedido mínimo e entrega são combinados direto com a equipe.' },
    { p: 'Como guardo e preparo os congelados?', r: 'Mantenha no freezer até a hora de preparar e não congele de novo depois de descongelar. O tempo e o modo de preparo mudam conforme o produto, então confira a embalagem ou pergunte no atendimento.' }
  ]
};

export const RECHEIOS = { frango: 'Frango', carne: 'Carne', queijo: 'Queijo', embutidos: 'Calabresa, salsicha e presunto' };
// Recorte que aparece ao lado do nome de cada tipo
const RECORTES = { fritos: 'coxinha2', esfihas: 'esfiha', assados: 'enroladinho', paes: 'pao-de-batata' };
export const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ');
export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const wa = (c, msg) => `https://wa.me/${c.empresa.whatsapp}?text=${encodeURIComponent(msg)}`;
export const telefone = n => { const d = n.replace(/^55/, ''); return `${d.slice(0, 2)} ${d.slice(2, -4)}-${d.slice(-4)}`; };
export const hora = h => { const [a, b] = h.split(':'); return `${+a}h${b === '00' ? '' : b}`; };

// Garante que o conteúdo salvo tem sempre o formato esperado.
export function limpar(x, fotoLocal = false) {
  const P = PADRAO, s = (v, n, d = '') => (typeof v === 'string' ? v.trim().slice(0, n) : d);
  const lista = (v, n, d) => (Array.isArray(v) ? v.slice(0, n) : d), o = v => (v && typeof v === 'object' ? v : {});
  const h = (v, d) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : d);
  x = o(x); const e = o(x.empresa), t = o(x.textos), f = o(x.oferta);
  const lt = lista(x.tipos, 12, P.tipos).map(o).map((t, i) => ({ id: s(t.id, 40).replace(/[^\w-]/g, '') || 't' + i, nome: s(t.nome, 40) || 'Tipo' })), tipos = lt.length ? lt : P.tipos;
  const tipoDe = p => tipos.some(t => t.id === p.tipo) ? p.tipo : tipos.find(t => t.id === P.salgados.find(d => d.id === p.id)?.tipo)?.id || tipos[0].id;
  const pacotes = v => lista(v, 8, []).map(o).map(k => ({ un: Math.min(Math.max(parseInt(k.un, 10) || 0, 0), 99999), preco: Math.min(Math.max(Math.round(+k.preco) || 0, 0), 1e8) })).filter((k, i, l) => k.un && l.findIndex(z => z.un === k.un) === i).sort((a, b) => a.un - b.un);
  const num = s(e.whatsapp, 30).replace(/\D/g, ''), n55 = /^\d{10,11}$/.test(num) ? '55' + num : num;
  const foto = v => (/^(img|fotos)\/[\w.-]+$/.test(v) || (fotoLocal && /^data:image\/(webp|jpeg);base64,[\w+/=]+$/.test(v)) ? v : 'img/salgados.webp');
  return {
    empresa: {
      whatsapp: /^55\d{10,11}$/.test(n55) ? n55 : P.empresa.whatsapp,
      instagram: s(e.instagram, 40).replace(/[^\w.]/g, '') || P.empresa.instagram,
      rua: s(e.rua, 120) || P.empresa.rua, cidade: s(e.cidade, 80) || P.empresa.cidade, area: s(e.area, 300, P.empresa.area)
    },
    textos: Object.fromEntries(Object.entries(P.textos).map(([k, d]) => [k, s(t[k], 600) || d])),
    horarios: P.horarios.map((d, i) => { const y = o(lista(x.horarios, 7, P.horarios)[i] ?? d); return { aberto: y.aberto !== false, abre: h(y.abre, d.abre), fecha: h(y.fecha, d.fecha) }; }),
    oferta: { ativa: f.ativa === true, titulo: s(f.titulo, 90), texto: s(f.texto, 300), ate: /^\d{4}-\d\d-\d\d$/.test(f.ate) ? f.ate : '' },
    produtos: lista(x.produtos, 24, P.produtos).map(o).map((p, i) => ({ id: s(p.id, 40).replace(/[^\w-]/g, '') || 'p' + i, nome: s(p.nome, 60) || 'Produto', descricao: s(p.descricao, 300), preco: s(p.preco, 40), foto: foto(p.foto), alt: s(p.alt, 160) || s(p.nome, 60), visivel: p.visivel !== false })),
    passo: Math.min(Math.max(parseInt(x.passo, 10) || P.passo, 1), 500),
    tipos,
    salgados: lista(x.salgados, 60, P.salgados).map(o).map((p, i) => ({ tipo: tipoDe(p), pacotes: pacotes(p.pacotes), id: s(p.id, 40).replace(/[^\w-]/g, '') || 's' + i, nome: s(p.nome, 60) || 'Salgado', recheio: Object.hasOwn(RECHEIOS, p.recheio) ? p.recheio : 'frango', descricao: s(p.descricao, 120), foto: foto(p.foto), alt: s(p.alt, 160) || s(p.nome, 60), visivel: p.visivel !== false })),
    depoimentos: lista(x.depoimentos, 12, []).map(o).map(d => ({ nome: s(d.nome, 60), texto: s(d.texto, 400) })).filter(d => d.nome && d.texto),
    faq: lista(x.faq, 15, P.faq).map(o).map(q => ({ p: s(q.p, 160), r: s(q.r, 700) })).filter(q => q.p && q.r)
  };
}

const agoraSP = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: +p.hour * 60 + +p.minute, data: `${p.year}-${p.month}-${p.day}` };
};
const min = h => +h.slice(0, 2) * 60 + +h.slice(3);

export function status(horarios, agora = agoraSP()) {
  const h = horarios[agora.dia];
  if (h.aberto && agora.min >= min(h.abre) && agora.min < min(h.fecha)) return { aberto: true, curto: `Aberto até ${hora(h.fecha)}`, longo: `Aberto agora, fecha às ${hora(h.fecha)}` };
  for (let i = 0; i < 8; i++) {
    const d = (agora.dia + i) % 7, x = horarios[d];
    if (!x.aberto || (i === 0 && agora.min >= min(x.abre))) continue;
    const q = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : DIAS[d].toLowerCase();
    return { aberto: false, curto: `Abre ${q} às ${hora(x.abre)}`, longo: `Fechado agora, abre ${q} às ${hora(x.abre)}` };
  }
  return { aberto: false, curto: 'Fechado', longo: 'Fechado no momento' };
}

export function horarioTexto(hs) {
  const g = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const h = hs[d], k = h.aberto ? `das ${hora(h.abre)} às ${hora(h.fecha)}` : 'fechado', u = g.at(-1);
    u && u.k === k ? (u.b = d) : g.push({ a: d, b: d, k });
  }
  return g.map(x => `${DIAS[x.a]}${x.a === x.b ? '' : (((x.b - x.a + 7) % 7) === 1 ? ' e ' : ' a ') + DIAS[x.b].toLowerCase()}, ${x.k}`);
}

const zap = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 10.5h7M8.5 14h4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const imagem = (p, sizes) => {
  const peq = p.foto.startsWith('img/') ? ` srcset="${esc(p.foto.replace('.webp', '-640.webp'))} 640w, ${esc(p.foto)} 1170w" sizes="${sizes}"` : '';
  return `<img src="${esc(p.foto)}"${peq} width="1170" height="878" alt="${esc(p.alt)}" loading="lazy" decoding="async">`;
};

// Cada chave é um pedaço da página marcado com <!--chave--> ... <!--/chave--> na página montada
export function partes(c) {
  const sal = c.salgados.filter(p => p.visivel), e = c.empresa, vis = c.produtos.filter(p => p.visivel), n = Math.max(vis.length - 1, 0);
  const cols = n < 4 ? Math.max(n, 1) : [4, 3].find(k => n % k === 0) || (n % 2 ? 3 : 2), sobra = n % cols;
  const cartao = (p, i) => {
    const ultimo = i === n && i > 0;
    return `<article class="produto${i ? '' : ' destaque'} surge"${ultimo && sobra ? ` style="--fim:${cols - sobra + 1}"` : ''}>
<div class="foto">${imagem(p, i ? '(max-width:640px) 92vw, (max-width:1000px) 46vw, 300px' : '(max-width:900px) 92vw, 720px')}</div>
<div class="info"><h3>${esc(p.nome)}</h3><p>${esc(p.descricao)}</p>
<p class="preco">${p.preco ? esc(p.preco) : 'Preço no WhatsApp'}</p>
${p.id === 'salgados' && sal.length ? '<a class="botao" href="#salgados">Escolher os salgados</a>' : ''}
<a class="botao${p.id === 'salgados' && sal.length ? ' claro' : ''}" target="_blank" rel="noopener" href="${esc(wa(c, `Olá, D’aoreon Foods! Vim pelo site e quero saber mais sobre ${p.nome}.`))}">${zap}<span>${p.nome.length > 15 ? 'Pedir no WhatsApp' : 'Pedir ' + esc(p.nome.toLowerCase())}</span></a></div></article>`;
  };
  const venc = c.oferta.ate && c.oferta.ate < agoraSP().data, of = c.oferta.ativa && c.oferta.titulo && !venc;
  const ht = horarioTexto(c.horarios), insta = `<a href="https://instagram.com/${esc(e.instagram)}" target="_blank" rel="noopener">@${esc(e.instagram)}</a>`;
  const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const DE = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return {
    ...Object.fromEntries(Object.entries(c.textos).map(([k, v]) => [k, esc(v)])),
    oferta: of ? `<aside class="oferta" aria-label="Oferta"><div><strong>${esc(c.oferta.titulo)}</strong><p>${esc(c.oferta.texto)}${c.oferta.ate ? ` Vale até ${c.oferta.ate.split('-').reverse().slice(0, 2).join('/')}.` : ''}</p></div><a class="botao" target="_blank" rel="noopener" href="${esc(wa(c, `Olá, D’aoreon Foods! Vi no site a oferta "${c.oferta.titulo}" e quero aproveitar.`))}">${zap}<span>Quero a oferta</span></a></aside>` : '',
    produtos: vis.length ? cartao(vis[0], 0) + `<div class="grade" style="--cols:${cols}"${n % 2 ? ' data-impar' : ''}>${vis.slice(1).map((p, i) => cartao(p, i + 1)).join('')}</div>` : '',
    filtros: `<button type="button" data-f="" aria-pressed="true">Todos</button>` + Object.entries(RECHEIOS).filter(([k]) => sal.some(p => p.recheio === k)).map(([k, r]) => `<button type="button" data-f="${k}" aria-pressed="false">${r}</button>`).join(''),
    salgados: c.tipos.map((t, n) => {
      const it = sal.filter(p => p.tipo === t.id), pr = it.flatMap(p => p.pacotes).filter(k => k.preco).map(k => k.preco); if (!it.length) return '';
      return `<section class="tipo" aria-labelledby="tipo-${esc(t.id)}"><header><div><h3 id="tipo-${esc(t.id)}">${esc(t.nome)}</h3><p>${it.length} ${it.length === 1 ? 'opção' : 'opções'}${pr.length ? `, pacotes a partir de ${reais(Math.min(...pr))}` : ''}</p></div><img class="gira" src="img/recorte/${RECORTES[t.id] || ['pao-de-queijo2', 'kibe', 'coxinha'][n % 3]}.webp" width="300" height="300" alt="" loading="lazy"></header>${it.map(p => `<article data-id="${esc(p.id)}" data-r="${p.recheio}"><img src="${esc(p.foto)}" width="640" height="640" alt="${esc(p.alt)}" loading="lazy" decoding="async"><div><h4>${esc(p.nome)}</h4><p>${esc(p.descricao)}</p>${p.pacotes.length
        ? `<ul>${p.pacotes.map(k => `<li><span>Pacote com ${k.un}</span><b>${k.preco ? reais(k.preco) : 'consultar'}</b><div class="conta" data-k="${esc(p.id)}|${k.un}"><button type="button" class="botao" data-a="mais" aria-label="Adicionar pacote com ${k.un} de ${esc(p.nome)}">Adicionar</button></div></li>`).join('')}</ul>`
        : `<div class="conta" data-k="${esc(p.id)}"><button type="button" class="botao" data-a="mais" aria-label="Adicionar ${esc(p.nome)}">Adicionar</button></div>`}</div></article>`).join('')}</section>`;
    }).join(''),
    opcoes: vis.filter(p => p.id !== 'salgados' || !sal.length).map(p => `<label class="opcao"><input type="checkbox" name="produto" value="${esc(p.nome)}" id="op-${esc(p.id)}"><span>${esc(p.nome)}</span></label>`).join(''),
    depoimentos: c.depoimentos.length ? `<div class="falas">${c.depoimentos.map(d => `<figure class="surge"><blockquote>${esc(d.texto)}</blockquote><figcaption>${esc(d.nome)}</figcaption></figure>`).join('')}</div>` : '',
    faq: c.faq.map(q => `<details><summary>${esc(q.p)}</summary><p>${esc(q.r)}</p></details>`).join(''),
    horarios: ht.map(esc).join('<br>'),
    endereco: `${esc(e.rua)}<br>${esc(e.cidade)}`,
    area: esc(e.area),
    telefone: `<a href="${esc(wa(c, 'Olá, D’aoreon Foods! Vim pelo site e quero mais informações.'))}" target="_blank" rel="noopener">${esc(telefone(e.whatsapp))}</a>`,
    insta,
    rota: `<a class="botao claro" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${e.rua}, ${e.cidade}`)}">Traçar rota no mapa</a>`,
    dados: `<script type="application/json" id="conteudo">${json(c)}</script><script type="application/ld+json">${json({
      '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'D’aoreon Foods', description: 'Loja e fábrica de salgados, massas, tortas, pães e sobremesas congeladas em Mauá/SP, com matérias-primas de extrema qualidade.',
      url: `${ENDERECO}/`, image: `${ENDERECO}/img/compartilhar.jpg`, logo: `${ENDERECO}/img/logo.webp`, telephone: '+' + e.whatsapp,
      address: { '@type': 'PostalAddress', streetAddress: e.rua, addressLocality: 'Mauá', addressRegion: 'SP', addressCountry: 'BR' }, areaServed: 'Mauá, SP', sameAs: [`https://instagram.com/${e.instagram}`],
      openingHoursSpecification: c.horarios.map((h, i) => h.aberto && ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DE[i], opens: h.abre, closes: h.fecha })).filter(Boolean)
    })}</script>`
  };
}

// Preenche a página montada com o conteúdo salvo no painel.
export function montar(html, c, origem) {
  const ps = partes(c);
  for (const [k, v] of Object.entries(ps)) html = html.replace(new RegExp(`(<!--${k}-->)[\\s\\S]*?(<!--/${k}-->)`, 'g'), (_, a, b) => a + v + b);
  html = html.replace(/wa\.me\/\d+/g, 'wa.me/' + c.empresa.whatsapp);
  return origem ? html.replaceAll(ENDERECO, origem) : html;
}
