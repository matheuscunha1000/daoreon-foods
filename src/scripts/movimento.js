// Movimento ligado à rolagem. Só mexe em transform, só trabalha quando algo está na tela
// e não faz nada se a pessoa pediu menos movimento no aparelho.
const lim = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b), suave = t => 1 - (1 - t) ** 3;

export function movimento(calmo) {
  const cena = document.querySelector('.enche'), palco = cena.querySelector('.palco'), cai = [...cena.querySelectorAll('.cai')], falas = [...cena.querySelectorAll('.falas-caixa>*')], botao = cena.querySelector('.botao');
  const voos = [...document.querySelectorAll('.voo')]; let pedido = 0;
  if (calmo.matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('move');

  function caixa() {
    const r = cena.getBoundingClientRect(), H = innerHeight; if (r.bottom < -50 || r.top > H + 50) return;
    const p = lim(-r.top / (r.height - H)), L = innerWidth / 100, A = H / 100, n = cai.length;
    cai.forEach((el, i) => {
      const [x, y] = el.dataset.de.split(','), t = lim((p - .02 - i / n * .56) / .24), k = suave(t), f = 1 - k;
      el.style.transform = `translate(-50%,-50%) translate3d(${x * L * f}px,${y * A * f - Math.sin(Math.PI * t) * A * 5}px,0) rotate(calc(var(--g) + ${f * (i % 2 ? 260 : -260)}deg)) scale(${1 + f * .35})`;
      el.style.opacity = lim(t * 8);
    });
    // a caixa dá um pulinho a cada salgado que cai
    const q = lim((p - .26) / .56) * n; palco.style.transform = p > .24 && p < .84 ? `translateY(${Math.abs(Math.sin(q * Math.PI)) * 5}px)` : '';
    const passo = p < .38 ? 0 : p < .7 ? 1 : 2;
    falas.forEach((f, i) => f.classList.toggle('fala', i === passo)); botao.classList.toggle('fala', p > .78);
  }
  function voar() {
    const H = innerHeight;
    voos.forEach(v => { const r = v.parentElement.getBoundingClientRect(); if (r.top < -400 || r.top > H + 400) return; const p = (r.top - H / 2) / H, d = v.dataset, k = Math.min(innerWidth / 1280, 1);
      // rola: atravessa a tela de lado. Os outros entram pela beirada e vão subindo.
      const [x, y] = d.rola ? [(.5 - p * 1.25) * (innerWidth + v.offsetWidth) - v.offsetWidth, 0] : [(v.classList.contains('esq') ? -1 : 1) * Math.max(p, 0) * v.offsetWidth * 1.4, p * +d.sobe * k];
      v.style.transform = `translate3d(${x}px,${y}px,0) rotate(${d.rola ? x / v.offsetWidth * 114.6 : p * +d.gira}deg)`; });
    document.querySelectorAll('.gira').forEach(v => { const r = v.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return; v.style.transform = `rotate(${(r.top / H - .4) * 70}deg)`; });
  }
  const quadro = () => { pedido = 0; if (document.querySelector('#pagina').hidden) return; caixa(); voar(); };
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(quadro); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('hashchange', pedir); quadro();
  calmo.addEventListener('change', () => location.reload());
}
