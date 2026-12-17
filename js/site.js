import { ZAP, HORARIOS, SINAIS, AVALIACOES, SERVICOS } from './dados.js?v=5';
import { abertura } from './abertura.js?v=5';
import { banho } from './banho.js?v=5';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zap = t => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
$$('[data-zap]').forEach(a => { a.href = zap(a.dataset.zap); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- carregamento e abertura ---------- */
const carga = $('#carga'), nasceu = performance.now();
let abriu = false;
const abre = comeca => {
  if (abriu) return; abriu = true;
  setTimeout(() => { carga.classList.add('foi'); comeca?.(); setTimeout(() => carga.remove(), 900); }, calmo ? 0 : Math.max(0, 1500 - (performance.now() - nasceu)));
};
abertura({ calmo, aoPronto: abre }); setTimeout(() => abre(), 9000);

/* ---------- horários ---------- */
function relogio() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Recife', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { dia, h: +p.hour + p.minute / 60, tipo: dia === 0 ? null : dia === 6 ? 'sabado' : 'semana' };
}
function situacao() {
  const { dia, h, tipo } = relogio(), ab = (tipo ? HORARIOS[tipo] : []).filter(([, a, b]) => h >= a && h < b).map(x => x[0]);
  const vet = ab.includes('Plantão') ? 'Plantão veterinário aberto agora, até 22h.' : ab.includes('Clínica') ? `Clínica aberta agora, até ${tipo === 'sabado' ? '13h' : '22h'}.` : null;
  const prox = tipo && h < 9 ? 'hoje às 9h' : dia === 0 || (dia >= 1 && dia <= 5) ? 'amanhã às 9h' : 'segunda às 9h';
  return { h, tipo, aberta: !!vet, texto: vet || `${ab.length ? 'Pet shop aberto agora. ' : ''}A clínica abre ${prox}.` };
}
const regua = $('#regua'), INI = 8, FIM = 22; let dia = relogio().tipo || 'semana';
function desenhaRegua() {
  const s = situacao(), pc = h => (h - INI) / (FIM - INI) * 100;
  $$('.abas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === dia));
  regua.innerHTML = `<div class="horas" aria-hidden="true">${[8, 10, 12, 14, 16, 18, 20, 22].map(h => `<span style="left:${pc(h)}%">${h}h</span>`).join('')}</div>`
    + HORARIOS[dia].map(([n, a, b], k) => `<div class="faixa ${n === 'Plantão' ? 'noite' : ''}"><span class="barra" style="left:${pc(a)}%;width:${pc(b) - pc(a)}%;--k:${k}"><b>${n}</b><em>${a}h às ${b}h</em></span></div>`).join('')
    + (s.tipo === dia && s.h >= INI && s.h <= FIM ? `<i class="ponteiro" style="left:${pc(s.h)}%"><span>agora</span></i>` : '');
}
function dizAgora() { const s = situacao(); $('#agora').textContent = s.texto; $('#agora').classList.toggle('sim', s.aberta); const p = $('.ponteiro'); if (p) p.style.left = (s.h - INI) / (FIM - INI) * 100 + '%'; }
$$('.abas button').forEach(b => { b.onclick = () => { dia = b.dataset.d; desenhaRegua(); }; });
desenhaRegua(); dizAgora(); setInterval(dizAgora, 60000);

/* ---------- sinais ---------- */
const marcados = new Set(), lista = $('#lista');
lista.innerHTML = SINAIS.map(([t, d], i) => `<li><button type="button" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>${t}</span></button><div class="det"><p>${d}</p></div></li>`).join('');
function conselho() {
  const s = situacao(), n = marcados.size;
  $('#conselho').textContent = !n ? 'Notou algum? Marque na lista.' : s.aberta ? 'Traga agora e avise que está a caminho.' : `Mande mensagem já. ${s.texto}`;
  $('#avisa').href = zap(n ? `Olá, Pet Premium! Notei estes sinais no meu pet: ${[...marcados].sort().map(i => SINAIS[i][0].toLowerCase()).join(', ')}. Posso levar para avaliação?` : 'Olá, Pet Premium! Preciso de orientação sobre o meu pet.');
  $('#avisa').textContent = n ? 'Avisar a clínica' : 'Falar com a clínica';
}
lista.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = +b.dataset.i, t = !marcados.has(i); if (t) marcados.add(i); else marcados.delete(i);
  b.setAttribute('aria-pressed', t); b.parentElement.classList.toggle('on', t); conselho();
};
conselho();

banho({ calmo });

/* ---------- avaliações: a trilha ---------- */
const PATA = '<svg viewBox="0 0 40 40"><path d="M20 19c-6 0-11 6-11 11 0 4 3 6 6 6 2 0 3-1 5-1s3 1 5 1c3 0 6-2 6-6 0-5-5-11-11-11Z"/><ellipse cx="14.5" cy="9" rx="4" ry="6"/><ellipse cx="25.5" cy="9" rx="4" ry="6"/><ellipse cx="5.5" cy="18" rx="3.6" ry="5.2" transform="rotate(-18 5.5 18)"/><ellipse cx="34.5" cy="18" rx="3.6" ry="5.2" transform="rotate(18 34.5 18)"/></svg>';
const trilha = $('#trilha');
trilha.innerHTML = AVALIACOES.map(([n, t]) => `<blockquote><p>“${t}”</p><cite>${n}</cite></blockquote>`).join('') + '<div class="patas" aria-hidden="true"></div>';
const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('pisou'); ver.unobserve(e.target); } }), { rootMargin: '0px 0px -22% 0px' });
function pegadas() {
  const c = $('.patas'), W = trilha.clientWidth, H = trilha.clientHeight, m = W < 820, passo = m ? 62 : 74, amp = m ? 8 : W * .05, onda = m ? 150 : 260, x0 = m ? 22 : W / 2;
  let h = '';
  for (let y = 10, k = 0; y < H - 40; y += passo, k++) {
    const x = x0 + Math.sin(y / onda) * amp, d = Math.cos(y / onda) * amp / onda, l = (k % 2 ? 1 : -1) * (m ? 9 : 20);
    h += `<i style="transform:translate(${(x + l).toFixed(1)}px,${y}px) rotate(${(180 - Math.atan(d) * 57.3).toFixed(1)}deg)">${PATA}</i>`;
  }
  c.innerHTML = h; $$('i', c).forEach(i => ver.observe(i));
}
let larg = innerWidth; document.fonts.ready.then(pegadas);
addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; pegadas(); } });

/* ---------- plaquinha ---------- */
const OP = { especie: ['Cão', 'Gato', 'Outro'], servico: SERVICOS, quando: ['De manhã', 'À tarde', 'No plantão, à noite'] };
const pedido = { especie: '', servico: '', quando: '' };
$$('.fichas').forEach(d => {
  const n = d.dataset.n;
  d.innerHTML = OP[n].map(o => `<label><input type="radio" name="${n}" value="${o}"><span>${o}</span></label>`).join('');
  d.onchange = e => { pedido[n] = e.target.value; };
});
const nome = $('#nome'), grava = $('#grava'), medalha = $('#medalha');
function gravar() { const t = nome.value.trim().toUpperCase() || 'SEU PET'; grava.textContent = t; grava.style.fontSize = Math.min(54, 300 / t.length) + 'px'; }
const balanca = () => { if (!calmo) medalha.firstElementChild.animate([{ rotate: '0deg' }, { rotate: '7deg' }, { rotate: '-5deg' }, { rotate: '2.5deg' }, { rotate: '0deg' }], { duration: 900, easing: 'ease-in-out' }); };
nome.oninput = () => { gravar(); balanca(); }; gravar();
new IntersectionObserver(e => e[0].isIntersecting && balanca(), { threshold: .6 }).observe(medalha);
$$('[data-s]').forEach(a => a.addEventListener('click', () => {
  const r = $$('input[name=servico]').find(x => x.value === a.dataset.s); if (r) { r.checked = true; pedido.servico = r.value; }
}));
$('#coroar').onsubmit = e => { e.preventDefault(); nome.value = $('#nome0').value; gravar(); $('#plaquinha').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); };
$('#ficha').onsubmit = e => {
  e.preventDefault(); const n = nome.value.trim();
  const l = [['Pet', n && pedido.especie ? `${n} (${pedido.especie.toLowerCase()})` : n || pedido.especie], ['Serviço', pedido.servico], ['Melhor horário', pedido.quando]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`);
  window.open(zap('Olá, Pet Premium! Quero agendar pelo site.' + (l.length ? '\n' + l.join('\n') : '')), '_blank', 'noopener');
};
