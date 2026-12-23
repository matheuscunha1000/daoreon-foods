// A onda de pão de queijo. Cada pão é um modelo 3D (relevo e casquinha nas imagens de img/pao),
// desenhado com WebGL e movido pela rolagem da página. Sem WebGL, ou se a pessoa pediu menos
// movimento, fica a imagem parada que já está no HTML.
const COL = 72, LIN = 44; // divisões da bolinha; ALT guarda a altura de cada ponto
const ALT = 'bW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbW1tbWtra2tra2trbGtra2trbGtra2xsbGxsbGxsbG1tbW5ub3Bxc3R2eHp7fX5/gH9/fn18e3l4dnVzcnFwcG9vb25ubW1sbGxsa2ttbGxra2xsbGxsbGxrampqamlpaWlpaWlqamtra2xsbG1tbW5wcnV3enx+f4B/f318enl4dnRzcnJycnFxcG9vbm5tbWxtbW1tbW5vb3FydHR1dHRycXBubGtqaWhoaGdoaGhoaWlpampqaWlpaWlpaWprbG5wcXJzdHRzc3JycnJxcXBwcHBvbGxra2tsbG1tbW5wc3V2eXt9fn58endzcG1qZ2dmZmdoampqampqampqaGdlZWVlZmZmZ2hqbG5wcXN0dXV1dXV1c3JycXBvbmxra2xucG9ubW5sbXB1enx+gIGCgoB9eXVxbmtqaWlqa21tbW1tbWxraWdlY2FgYGFiYmFiZGdqbXBzdXd3dnh6enh2dXZ2dHFubGpra2tqamtsZmlrcHV4fH5/gYKCgX15dXNycG5ubm9wcHBwcG9ubGpnY2BdW1paWlxdXmFkZ2ptcXV4enp7e3t8e3p6eXdzb29taWhnZWRlZmRlaGpvdHl7f4KDg4KAfXp4d3d2dnV1dHJxcnVybmxqZ2RgW1hVVldaXV5iY2NnbHBzd3p8fXx9f4GBgH56dnJycmtpZ2VkZWRjZGRhZWxzd3t/gYODhISCgYB/fn56eHVzc3l9dG5samhjXlpXVVVaXWJhYWRlaGptcXh9gH9+f4GChIaIhHx2dHFua2lmZmVjZWNeXF9mbHF1eX2Ag4SEg4qNhIJ+end3end3d3VybmxpZGVgV1RVXl1eX2JmaG1tbnV7fn5+foCBg4ePmpeDeXZybmxqZmNlZWZjX1tdYWdsb3N4fIGCgoKCg4aEeXp5eHd6fHt6eHVybGdiX1pXU1VXWlxiZWdrbHF3f4mAe3x/fn5/goWFf3l1cnBtaWZlZmZnY2FdYGJlaW1xdXp+gH5+fn57eHV4enx8f318fH15dnBpZm5iXVpaWlpcYGRoa2xze4CCe3d6enl6enp7fXp5c29va2ZkZGVnYGJhYWVmam5ycXR3eXp6eXt7eXVzdXl9gIKDg4OBfIF4bWlmYmFhX11dX2Jma2xudn6BhIJ6e3x8fH58fX16eHVvbGllYmBeYFtiaWtsbXJzdXV2dHV0cnN4fX96dnN5ioaFi42PioJ+dm9rbmppaGZmY2NmaW1wcnqDgoOFf4GEhIWHg396eXh2cW5uaWFeWVtcY21yc3Z5enp6eXVzcm9veoKFgnp2d4GCio+Sk5CKgXlxb29ubm5saWZna21vc3h9hIOCh4WFhYqMjIiBenl5d3Fvb25kXVtcYWhydnp8fH1+fXp1cHBucHmEiId/enh9hIqQlZSRi4V8dnNxcW9vbGppbXBzdXp/g4aGh4eHh4eKjo6JgXl3d3d1cXJvaGRgYWtweH2Cgnx9f4B9dnBvbnF4g4iGgH18gISJlJSbkY6IgHl2cW1ub29vb3N3fYWChYeKioiGhoiJjI2LiIB5dXd4dXN0dG9taWt1eH+DiIeBgIOEg3x3cnBxc4CHg4B7e4GDip6Xm5KRi4J6dG1maG5wdXZ5fYKIjIqMjY2Li4aKioqFiIeAenZ4eXZ2d3h2e3p1hIiDhIqGhIWHiIeCfXdybnB4gIB8eXqBhI6XmZiUkIuBenNqYmhocnd6eoKKjIyLkY2MipSKhoWCfoGEfnh2dnZ3d3h8fYmPhIqJjYqJho2Tjo2MiIB5cmxvdnx+eXd7f4OOlZmZk5GMgHpyZ2NhY211e36FjI2KiYuJiYaEgoOFgoB+f3t1dHNzeHh3fISEkIqHiIiJh4mSqJ6RkIqDd315cnV6eXZ3e4CFjpWYl5CQi4R8cGhiYGFodX2MiIuNi4iIiIeEgYqDhIOBf3p3dHJzc3d4eXuEiomHhoOFioqKjqOfk5OLf3SHhnZ1dnh5eX6Ch46VlpaQjYl+eW9pYV5faXZ8h4yMjIqHiYaHhoOShX2AgYB6dXBucXR3d3qAhoyIhoOChIaIioyPkZWSiX11eHiFeHV4eH6Fh4yQlJSTjouJgHluaGFfY2hxeoSLkpGMjY2LiYaEhn+AgoODfXhxcHV5eXuAhIiLhIOAhIeJjIuKj4+SjoR6dHN6joFzc3mCiY6PkZKQjYqHhH96a2pmY2VwdHiIj5GRk5OUkpGOi4mHiIaEhYF/e3l9gIGCh4iHiH+AfYOKiYmFhoiMjIeAhHVyc351cXF4hI6SlJKNioiFgoB5b2ppbWprdHd6gY2NjpOYnJycmZWRjY6KiISEhYWFh4qKi42Nh358fXmAiYyKgoOIiYuGgX54c3Fwb3Fwd4WOkZaTiomLiIWBdndvbYV9cXh4enx+hYqPl6Cgn5yZlJKQjIqIioqLjZGSkpGOin93eXl2foaMh4KEio2MioWBe3VyeG5ycXSCjI6UkImKiYeJfnd5c3ePknl7eXh3eH+ElJWcnZ6al5ORkIyMioqQkJOVmJWUjpCHdXZ2dn6DiIeCiIyMjIyJhH16dHBvbW51f4qOk4+Ik4qJjIV7dnl8hot8fnt5eHd8gYiLlJORkpSPjo+OjYqMlJWVlpmYlI2Jh3V5dnd8goaIhoeIioqJh4WBg3pzcXJxdX+HjJCOiYqLioiGgYKBgYSKhIB9fHx8fYCEh4qIioqNi4qMjIuLjpSVlZOTl5GKgH12dXd4e4CHjIuIhoeGhYeJiIuAdnRzcnV7g46Slo+LiouLi4qKiImJkImAf4CAf35+f4OChIOFhoWGiIiKi46TmpORjYmGhIF+e3Z4eX2AhYuNjYiEhImPkJGNhnpybnB0e4OQmJmWkYyNkJWhlY+PjY6IhoODgn9+fXt6fX+Cg4SChIWHioyPlJaQjImEgX+AgHx4eXh7foOGjo2JhYeOkZOQjIeGdW1tcnqDj5SYmZaRkZOVopeRkZCOi4mHhYSAfnx7fH1+gIKEgIGEhoiMjpSUkIuHgn5/gH9+e3h2dnp+g4mKh4WJjpGSj4mAgHRsbHB4goyPk5aVkpKUkpKSk5ORkIyNjIiGgn57hH19f39+gH9/f4OHio2TlZGKhIF+g4F/fXh2c3N2fIGGiIaEhouRk4qFfHVybGxvdYCIjZKRk5SSlZaTkZOTkY2Nk4yJh4N9e357e3x8e319fn1/hYqMkJOQiYWBf318e3Zyc25wdHl8f4KCgIKGh4aEgHhxbm1tcHV8gomNjo+RkpOUko+RkY2Mjo+Ni4eFfnl1dXZ2d3p7d3h5foKFi46NioWDfn17eXdzb25tbnF0dXh7fHx+f39+fHdyb25sbnByd32Dh4mLjo+RkpCOjYyLioyOjI6Rh354dHJxcnZ4fnx2dnl9gYSGiIeFhIKBfn54c29tbm5ub3J1e4WAenl3dnZ2bmxsbW1ub3N3fICDh4qKjY6NjIuKio+Uk5GLhX55dnJvcHB0dnl6dHR4e31/goKAgICBf3t6eHNwbnBub3N1d3p/fXt5dnNwbmtqaGlpampscHV4en6ChYiKiYmJiYmLi4iHhH56dnFubnBxc3V1dXN0dnl6e3x8fH59fX58eXVxcXB0cnN2dnd4eXl5d3VybmlmZGRjZWloZmptcHF0eHt9goOChYaEhYOFg356dXBsa21vcnR1dHR0dHV1dXZ3d3h5e3t7e3h1dHR0dnZ3eHh3d3h4dXJua2hlYmFgX19hYV9hZGdpa21wcXN1en6Afn59fHp4dHJsaWlqamttcHR0cnJxcXBxcXJ0dnh5eHh4dnZ2dnl5eXl3dnVzcm5qZ2NgXlxcW1paWVlZWlxeYWJkZ2lrbG9xcnNzc3Jxb21qZmRhYmNjZWVmZ2doZ2doaWprbW9xc3R2d3l5eHl1dHRycXBubGhmYl9cWVZVVFRTVFRVVldZWlxdXl9gYWNkZWZmZ2dmZmNhYF9eXF1dW1tcWltcXV1fYGFjZGZoaWttb3FzdHV1Z2dnZWRjYl9eXVpZV1ZVVVVVVVVVVVZXWltdXl9gYGBgXl5eXVxbW1pZWVhZV1dWVlVWVlVVVVVWV1lZW1xfYGFjZGVmZ2doZ1pbWllaWllZWVlZWVhXV1dXV1dXVlZWV1ZXVlZXWFhZWVlYV1ZXV1dWVVZWVFNVVVVVVVRUU1RUVVVVV1hYWVlZWVlaWllZWlpUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRU';

const VS = `attribute vec3 p,d;uniform mat3 R,G;uniform vec3 C;uniform vec2 T;uniform float r;varying vec3 u,q;varying mat3 M;
void main(){u=d;M=R*G;q=C+M*(p*r);gl_Position=vec4(q.x/T.x*2.-1.,q.y/T.y*2.-1.,-q.z/6000.,1.);}`;
const FS = `precision highp float;varying vec3 u,q;varying mat3 M;uniform samplerCube cor,rel;uniform vec4 V[6];uniform vec3 C;uniform float r,longe;
void main(){vec3 n=normalize(M*(textureCube(rel,u).rgb*2.-1.)),g=normalize(q-C);vec3 b=pow(textureCube(cor,u).rgb,vec3(2.2));
vec3 L=normalize(vec3(-.5,.72,.56)),H=normalize(L+vec3(0,0,1));float oc=1.,so=1.;
for(int i=0;i<6;i++){float s=V[i].w;if(s<=0.)continue;vec3 d=V[i].xyz-q;float l=length(d);oc*=1.-.85*clamp(dot(g,d/l)*.6+.4,0.,1.)*min(s*s/(l*l),1.);
 float t=dot(d,L);if(t>0.){float k=sqrt(max(l*l-t*t,0.))/s;so*=mix(1.,smoothstep(.62,1.25,k),smoothstep(0.,s*.7,t));}}
float d=dot(mix(n,g,.25),L),luz=clamp(d,0.,1.),env=clamp((dot(g,L)+.75)/1.75,0.,1.);
float sm=mix(.1,1.,so);vec3 c=b*(vec3(1.,.95,.85)*luz*1.3*sm+mix(vec3(.50,.36,.20),vec3(.66,.64,.60),n.y*.5+.5)*mix(.16,.9,oc));
c+=b*b*vec3(1.1,.72,.32)*env*.42*mix(.35,1.,so*oc);c+=vec3(1.,.95,.86)*pow(max(dot(n,H),0.),18.)*.09*sm;c+=b*vec3(1.,.72,.36)*pow(1.-max(g.z,0.),2.5)*.3*oc;
c*=mix(vec3(1.),vec3(.62,.5,.38),longe);c=c*(1.+c*.1)/(1.+c*.42)*1.13;gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`;

const lim = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b), liso = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const acaso = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const imagem = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function malha() {
  const h = Uint8Array.from(atob(ALT), c => c.charCodeAt(0)), v = [], ix = [];
  for (let j = 0; j <= LIN; j++) for (let i = 0; i <= COL; i++) {
    const t = Math.PI * j / LIN, f = 2 * Math.PI * i / COL, a = 1 + h[j * (COL + 1) + i] / 255 * .3 - .15;
    v.push(Math.sin(t) * Math.cos(f) * a, Math.cos(t) * a * .9, Math.sin(t) * Math.sin(f) * a, Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f));
    if (i < COL && j < LIN) { const k = j * (COL + 1) + i; ix.push(k, k + 1, k + COL + 1, k + 1, k + COL + 2, k + COL + 1); }
  }
  return [new Float32Array(v), new Uint16Array(ix)];
}

// Onde está cada pão, pra um avanço p (0 = a onda nem apareceu, 1 = já passou inteira) e um tempo t em segundos.
function montar(L, A) {
  const D = Math.sqrt(L * A / 23), topo = A + D * 1.3, frente = A * .8, cauda = A * 1.15, corpo = frente + L + D + cauda, dx = D * .84, dy = D * .75, lista = [];
  for (let z = 0; z < 2; z++) for (let i = 0, u = z * dx * .5; u < corpo; i++, u += dx) {
    const alt = topo * (.66 + .34 * liso(0, frente, u)) * (1 - liso(corpo - cauda, corpo, u)) , n = Math.ceil(alt / dy);
    for (let k = 0; k < n; k++) { const s = i * 57 + k * 13 + z * 991; lista.push({ u: u + (acaso(s) - .5) * D * .16, y: ((k + (i % 2) * .5 + z * .25) / n) * alt, v: (k + .5) / n, n, z, s, r: D * (.5 + .07 * acaso(s + 1)) }); }
  }
  const gotas = Array.from({ length: 7 }, (_, i) => ({ s: 5000 + i * 7, i, r: D * (.2 + .2 * acaso(i + 90)) }));
  return function onde(p, t) {
    const x0 = L + D * 1.5 + A * .5 - p * (L + D * 3 + A * .5 + corpo), cresce = .62 + .38 * liso(.05, .34, p), fora = [];
    for (const b of lista) {
      const e = Math.exp(-b.u / (A * .42)), lab = A * .74 * Math.pow(b.v, 2.2) * e, x = x0 + b.u - lab;
      if (x < -D || x > L + D) continue;
      const on = Math.sin(x / L * 5 + t * 1.1 + p * 9), gi = t * .9 + b.s, y = b.y * cresce - A * .17 * Math.pow(b.v, 6) * e + on * A * .022 * b.v + Math.sin(gi) * D * .035 - D * .12;
      if (y > A + D || y < -D) continue;
      fora.push({ x: x + Math.cos(gi) * D * .035, y, z: b.z * -D * .9 + (acaso(b.s + 2) - .5) * D * .8, r: b.r, a: b.s + (x0 / D) * 1.5 + t * .16, s: b.s, longe: b.z * .75 });
    }
    // respingos: pães que pulam na frente da crista
    for (const g of gotas) {
      const k = (p * 7 + t * .05 + acaso(g.s + 6)) % 1, x = x0 - A * .42 - k * A * (.15 + .8 * acaso(g.s)), y = topo * cresce * .62 + A * (.35 + .95 * acaso(g.s + 1)) * k - A * 1.35 * k * k;
      if (x < -D || x > L + D || y < -D || y > A + D) continue;
      fora.push({ x, y, z: D * .6, r: g.r * liso(0, .12, k), a: g.s + k * 7, s: g.s, longe: 0 });
    }
    return fora;
  };
}

export async function onda(cena, tela, avanco, pronto) {
  const gl = tela.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const base = tela.dataset.imgs, [cor, rel] = await Promise.all([imagem(base + 'pao-cor.webp'), imagem(base + 'pao-relevo.webp')]);
  const pg = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pg, o); }
  gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return null; gl.useProgram(pg);
  const [v, ix] = malha(); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  [['p', 3, 0], ['d', 3, 12]].forEach(([n, c, o]) => { const l = gl.getAttribLocation(pg, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 24, o); });
  const U = Object.fromEntries(['R', 'G', 'C', 'T', 'r', 'cor', 'rel', 'V', 'longe'].map(n => [n, gl.getUniformLocation(pg, n)]));
  // cada imagem traz as 6 faces de um cubo em volta do pão, em 3 colunas e 2 linhas
  const c = document.createElement('canvas'), x = c.getContext('2d'), CB = gl.TEXTURE_CUBE_MAP; c.width = c.height = 512;
  [cor, rel].forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(CB, gl.createTexture());
    for (let f = 0; f < 6; f++) { x.drawImage(im, f % 3 * 512, (f / 3 | 0) * 512, 512, 512, 0, 0, 512, 512); gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); }
    gl.generateMipmap(CB); gl.texParameteri(CB, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(CB, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(CB, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(U.cor, 0); gl.uniform1i(U.rel, 1); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);

  let L = 0, A = 0, onde, escala = Math.min(devicePixelRatio || 1, 2), p = avanco(), visivel = false, pedido = 0, antes = 0, lentos = 0, quadros = 0, morto = false;
  const medir = () => { const r = tela.getBoundingClientRect(); if (!r.width) return; if (r.width !== L || Math.abs(r.height - A) > 1) { L = r.width; A = r.height; onde = montar(L, A); } tela.width = Math.round(L * escala); tela.height = Math.round(A * escala); };
  const R = new Float32Array(9), G = new Float32Array(9), viz = new Float32Array(24);
  function desenhar(t, prontos) {
    if (!onde) return; const bs = prontos || onde(p, t); gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(U.T, L, A);
    bs.sort((a, b) => a.z - b.z);
    for (const b of bs) {
      if (b.r < 1) continue;
      // vizinhos mais perto: fazem a sombra de um pão no outro
      const pt = []; for (const o of bs) { if (o === b) continue; const dx = o.x - b.x, dy = o.y - b.y, dz = o.z - b.z, d = dx * dx + dy * dy + dz * dz; if (d < b.r * b.r * 9 && o.z > b.z) pt.push([d - (dy - dx + dz) * b.r * .6, o]); }
      pt.sort((x, y) => x[0] - y[0]); viz.fill(0); pt.slice(0, 6).forEach(([, o], i) => viz.set([o.x, o.y, o.z, o.r * .97], i * 4));
      // gira em volta de um eixo inclinado, diferente em cada pão
      const i1 = (acaso(b.s + 3) - .5) * 1.7, i2 = (acaso(b.s + 4) - .5) * 1.7, m = Math.hypot(i1, i2, 1), x = i1 / m, y = i2 / m, z = 1 / m, c = Math.cos(b.a), s = Math.sin(b.a), k = 1 - c;
      R.set([c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k]);
      // e começa virado pra um lado diferente, pra não repetir a mesma cara
      const f = acaso(b.s + 5) * 6.283, h = Math.acos(2 * acaso(b.s + 6) - 1), cf = Math.cos(f), sf = Math.sin(f), ch = Math.cos(h), sh = Math.sin(h);
      G.set([cf, sf * sh, -sf * ch, 0, ch, sh, sf, -cf * sh, cf * ch]); gl.uniformMatrix3fv(U.G, false, G);
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix3fv(U.R, false, R); gl.uniform3f(U.C, b.x, b.y, b.z); gl.uniform1f(U.r, b.r); gl.uniform1f(U.longe, b.longe); gl.uniform4fv(U.V, viz); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
    }
  }
  function quadro(ms) {
    pedido = 0; if (!visivel || morto) { antes = 0; return; }
    const dt = antes ? ms - antes : 16; antes = ms; p += (avanco() - p) * (1 - Math.exp(-dt / 90));
    // aparelho que não acompanha recebe uma imagem um pouco menor
    if (dt > 26) lentos++; if (++quadros === 40) { if (lentos > 20 && escala > 1) { escala = Math.max(1, escala * .75); medir(); } quadros = lentos = 0; }
    desenhar(ms / 1000); pronto(p); pedido = requestAnimationFrame(quadro);
  }
  medir(); new ResizeObserver(medir).observe(tela);
  tela.addEventListener('webglcontextlost', () => { morto = true; cena.classList.remove('viva', 'virou'); });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !pedido) { p = avanco(); medir(); pedido = requestAnimationFrame(quadro); } }).observe(cena);
  return { foto(bolas) { medir(); desenhar(0, bolas); } }; // usado pra gerar a imagem parada (img/pao/onda.webp)
}
