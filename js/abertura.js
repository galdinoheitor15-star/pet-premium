import { criaCoroa } from './coroa.js?v=5';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, fx = (x, a, b) => cl((x - a) / (b - a));
const sai = t => 1 - Math.pow(1 - t, 3), vai = t => t * t * (3 - 2 * t), cai = t => t * t;
const quique = t => t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI * 3) * Math.pow(1 - t, 2);
// onde a coroa assenta em cada foto: x, y e largura em fração da imagem, inclinação em rad
const CABECA = { lupita: [.502, .115, .40, .0], cocker: [.455, .06, .46, .08], spitz: [.465, .095, .40, .01], preto: [.492, .115, .40, -.04] };

export function abertura({ calmo, aoPronto }) {
  const sec = document.querySelector('#inicio'), palco = sec.querySelector('.palco'), bichos = [...sec.querySelectorAll('.bicho')], fundos = [...sec.querySelectorAll('.fundo')], falas = [...sec.querySelectorAll('.fala')];
  const N = falas.length; let coroa = null, W, H, topo, curso, cx, anc = [], p = 0, alvo = 0, intro = calmo ? 1 : 0, t0 = 0, visto = true, feito = -1;
  try { coroa = criaCoroa(sec.querySelector('canvas')); } catch (e) { console.warn('sem WebGL', e); sec.classList.add('sem3d'); }
  function mede() {
    W = palco.clientWidth; H = palco.clientHeight; topo = sec.offsetTop; curso = Math.max(1, sec.offsetHeight - H);
    anc = bichos.map(b => { const [x, y, l, i] = CABECA[b.dataset.b]; return { x: b.offsetLeft + x * b.offsetWidth, y: b.offsetTop + y * b.offsetHeight, l: l * b.offsetWidth, i }; });
    const m = W < 900; cx = m ? W / 2 : W * .68;
    anc.push({ x: cx, y: H * (m ? .66 : .5), l: Math.min(W * .5, H * .38), i: 0, solta: 1 });
    coroa?.tamanho(W, H, Math.min(devicePixelRatio || 1, m ? 2 : 1.5)); feito = -1;
  }
  function quadro(agora) {
    requestAnimationFrame(quadro); if (!visto || document.hidden) return;
    if (t0 && intro < 1) intro = Math.min(1, (agora - t0) / 1500);
    alvo = calmo ? 0 : cl((scrollY - topo) / curso); p += (alvo - p) * .16; if (Math.abs(alvo - p) < .0002) p = alvo;
    const P = p * (N - 1), i = Math.min(N - 2, Math.floor(P)), f = P - i, vivo = P > N - 1.4;
    if (feito === P && intro === 1 && !vivo) return; feito = P;
    // bichos
    const some = cai(fx(f, .2, .44)), sobe = sai(fx(f, .5, .74)), pouso = fx(f, .87, 1), nasce = sai(fx(intro, .05, .5)), pousoI = fx(intro, .78, 1);
    bichos.forEach((b, k) => {
      let y = 1.15, o = 0; if (k === i) { y = some * 1.15; o = some < 1; } else if (k === i + 1) { y = (1 - sobe) * 1.15; o = sobe > 0; }
      let d = k === i + 1 ? quique(pouso) * .018 : 0; if (k === 0 && i === 0) { y += (1 - nasce) * 1.15; d = quique(pousoI) * .018; }
      b.style.visibility = o ? 'visible' : 'hidden'; if (o) b.style.transform = `translate3d(0,${((y + d) * b.offsetHeight).toFixed(1)}px,0)`;
    });
    // cores: cada fundo nasce da coroa
    const ax = mix(anc[i].x, anc[i + 1].x, .5), ay = H * .3, R = Math.hypot(W, H);
    fundos.forEach((e, k) => { const r = k <= i ? 1 : k === i + 1 ? vai(fx(f, .36, .62)) : 0; e.style.visibility = r > 0 && k >= i ? 'visible' : 'hidden'; e.style.clipPath = r >= 1 ? 'none' : `circle(${(r * R).toFixed(1)}px at ${ax.toFixed(1)}px ${ay.toFixed(1)}px)`; });
    // textos
    falas.forEach((e, k) => { const a = k === i ? 1 - fx(f, .16, .3) : k === i + 1 ? fx(f, .8, .94) : 0, y = k === i ? -fx(f, .16, .3) * 40 : (1 - sai(fx(f, .8, .94))) * 50; e.style.opacity = a; e.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; e.inert = a < .6; e.style.visibility = a > 0 ? 'visible' : 'hidden'; });
    // coroa
    if (!coroa) return;
    const A = anc[i], B = anc[i + 1]; let q;
    if (i === 0 && f === 0 && intro < 1) { const c = cai(fx(intro, .4, .78)); q = { x: A.x, y: mix(-A.l, A.y, c), l: A.l, gira: (1 - c) * 5, inclina: A.i + (1 - c) * .5, amassa: quique(pousoI) * .16, posta: 1 }; }
    else {
      const s = sai(fx(f, .18, .46)), c = cai(fx(f, .72, .87)), g = Math.max(A.l, B.l) * 1.25, solto = B.solta;
      const x = mix(mix(A.x, ax, s), B.x, c), y = solto ? mix(mix(A.y, ay, s), B.y, vai(fx(f, .5, .9))) : mix(mix(A.y, ay, s), B.y, c), l = mix(mix(A.l, g, s), B.l, c);
      q = { x, y, l, gira: vai(fx(f, .18, .87)) * Math.PI * 2, tomba: .2 + Math.sin(fx(f, .18, .87) * Math.PI) * .5, inclina: mix(A.i, B.i, c) + Math.sin(fx(f, .18, .87) * Math.PI) * .25, amassa: solto ? 0 : quique(pouso) * .16, posta: f < .2 || (f > .8 && !solto) ? 1 : 0 };
      if (solto && f > .5) { const v = fx(f, .5, .9); q.y += Math.sin(agora / 900) * 10 * v; q.gira += agora / 2600 * v; q.tomba = mix(q.tomba, .3, v); }
    }
    coroa.poe(q); coroa.desenha();
  }
  mede(); let r; addEventListener('resize', () => { clearTimeout(r); r = setTimeout(mede, 120); });
  new IntersectionObserver(e => { visto = e[0].isIntersecting; }).observe(sec);
  const pronto = Promise.all([document.fonts.ready, ...bichos.map(b => b.decode().catch(() => {}))]);
  pronto.then(() => { mede(); coroa?.aquece(); aoPronto(() => { t0 = performance.now(); requestAnimationFrame(quadro); }); });
}
