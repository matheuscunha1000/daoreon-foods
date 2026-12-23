# Site da D’aoreon Foods (Astro)

## Ver no computador
Precisa do Node 22.23.4 ou mais novo. Na pasta do projeto:

    npm install
    npm run dev       # só o site, atualiza enquanto você edita
    npm run testar    # monta e abre o site completo, com painel, em http://localhost:8080

No `npm run testar`, o painel fica em http://localhost:8080/#painel, com o login `dono` e a senha `teste-local`. No `npm run dev` o painel não entra, porque o servidor não está rodando.

## Publicar (Cloudflare)
1. Crie uma conta na Cloudflare e rode `npx wrangler login`.
2. Rode `npm run publicar`. O armazenamento do painel é criado sozinho.
3. Defina a senha do painel, com 8 caracteres ou mais: `npx wrangler secret put SENHA_PAINEL`. Enquanto isso não for feito, ninguém entra.
4. Pra usar domínio próprio, adicione em "Domains & Routes", no painel da Cloudflare.

A pasta `dist` também abre em Netlify, Vercel ou qualquer hospedagem de arquivos, mas aí o painel não funciona. Nesse caso, troque o `ENDERECO` em `src/lib/modelo.js` pelo domínio real.

## Área do dono
Fica em `/dono` (ou `/#painel`) e pede login e senha.

O login `dono` usa a senha `SENHA_PAINEL`, da Cloudflare, e sempre funciona. Em Contas você cadastra o resto da equipe: administrador mexe em tudo, atendente só vê e atualiza pedidos e revendedores. As senhas ficam embaralhadas (PBKDF2), então ninguém consegue ler; se alguém esquecer, coloque uma nova. Trocar a senha ou desativar a conta derruba quem estiver logado nela. Se mudar a `SENHA_PAINEL`, todo mundo precisa entrar de novo.

Tipos, pacotes e preços ficam em Editar o site, Pacotes e preços. Salgado sem pacote continua sendo pedido por unidade, e pacote sem preço aparece como "consultar". O total do site é uma estimativa pro cliente: confira antes de fechar.
- **Gestão**: resumo, pedidos e revendedores. Todo formulário enviado no site é guardado, com um código que também vai na mensagem do WhatsApp.
- **Editar o site**: produtos, salgados, preços, textos e o resto.

Os pedidos ficam em um banco SQLite da Cloudflare (Durable Object `Gestao`, em `worker/gestao.js`), criado sozinho na publicação. Não mude o nome da classe nem a `migrations` do `wrangler.jsonc`, porque é isso que liga o site aos dados já guardados.
São dados de clientes: só passe a senha pra quem precisa e exclua o que não for mais usar.

## 1. O que falta preencher
| O quê | Onde |
|---|---|
| Preços (hoje aparece "Preço no WhatsApp") | Painel, Produtos e preços |
| Tamanho do pacote de salgados (o + e o − andam de 10 em 10) | Painel, Salgados |
| Condições de revenda (o site diz que são combinadas no WhatsApp) | Painel, Textos e Dúvidas |
| Depoimentos reais | Painel, Depoimentos |
| Se entrega ou só retira, e em quais bairros | Painel, Dúvidas e Contato |
| Modo de preparo e conservação | Painel, Dúvidas |
| Oferta (está desligada) | Painel, Oferta |
| Foto da loja, da fábrica ou da equipe | Arquivos `public/img/materia-prima.webp` e `materia-prima-640.webp` |
| Vídeo filmado na fábrica | Arquivo `public/video/hero.mp4` (sem som, até uns 3 MB) e `public/img/hero.webp` |
| `https://SEU-DOMINIO.com.br` em `src/lib/modelo.js` | Nada a fazer na Cloudflare: o servidor troca pelo endereço real |
| Três textos fixos de diferenciais e os três passos | `src/components/Sobre.astro` e `Pedido.astro` |

## 2. Como testar
- Celular: abra o link publicado no 4G, toque em "Pedir", envie o formulário e confira a mensagem no WhatsApp. Vire o aparelho de lado.
- Tablet: abra em pé e deitado. Os produtos ficam em duas colunas.
- Desktop: confira o vídeo da abertura e o botão de pausa, e navegue só com a tecla Tab.
- Painel: mude um preço pelo celular, salve, espere um minuto e abra o site em outro aparelho.

## 3. Antes de divulgar
- [ ] O WhatsApp abre no 11 99590-6765, no botão do topo, em cada produto e no formulário
- [ ] Ao separar dois salgados, a lista com as quantidades chega certa na mensagem
- [ ] O formulário "Seja revendedor" abre a conversa com os dados do negócio
- [ ] Um pedido de teste aparece em Gestão, Pedidos, com o mesmo código da mensagem
- [ ] Horário certo em todos os dias, feriado incluído
- [ ] Preços conferidos, ou deixados como consulta
- [ ] Rota do mapa chega na Rua Lótus, 106
- [ ] Nome, foto e descrição de cada produto batem com o que é vendido
- [ ] Link colado no WhatsApp mostra a imagem e o título
- [ ] Senha do painel trocada e guardada com quem vai usar

## Pastas
- `src/pages/index.astro`: a ordem das seções
- `src/components/`: um arquivo por seção (Topo, Hero, Produtos, Salgados, Pedido, Revenda...)
- `src/components/Parte.astro`: marca os trechos que o painel pode mudar
- `src/lib/modelo.js`: conteúdo padrão (produtos, salgados, textos, horários) e o HTML dos cards
- `src/scripts/`: comportamento do site, do painel e da gestão
- `src/styles/global.css`: visual, com as cores no topo
- `worker/index.js`: servidor do painel
- `worker/gestao.js`: banco de pedidos, revendedores e visitas
- `public/`: fotos, vídeo e fontes
