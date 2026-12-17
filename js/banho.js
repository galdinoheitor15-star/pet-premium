// Ensaboar a foto e enxaguar: o "antes" some sob a espuma e o "depois" aparece com a água.
const novaTela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function banho({ calmo }) {
  const cuba = document.querySelector('#cuba'), tela = cuba.querySelector('canvas'), bt = document.querySelector('#lavar'), txt = document.querySelector('#ban-p');
  const x = tela.getContext('2d'), W = tela.width, H = tela.height, COL = 12, LIN = 18, rnd = Math.random;
  const esp = novaTela(W, H), e = esp.getContext('2d'), depois = new Image(), grade = new Uint8Array(COL * LIN);
  let sprites = null, estado = 'seco', agua = 0, ult = null, sujo = false, rodando = false, aperta = false, tAgua = 0;

  function prepara() {
    if (sprites) return;
    depois.src = 'img/depois.webp';
    sprites = Array.from({ length: 5 }, () => {
      const c = novaTela(150, 150), g = c.getContext('2d');
      for (let i = 0; i < 26; i++) {
        const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 48, r = 10 + rnd() * 17, X = 75 + Math.cos(a) * d, Y = 75 + Math.sin(a) * d;
        const q = g.createRadialGradient(X - r * .3, Y - r * .35, r * .1, X, Y, r);
        q.addColorStop(0, '#fff'); q.addColorStop(.72, 'rgba(244,250,255,.96)'); q.addColorStop(1, 'rgba(188,214,232,.9)');
        g.fillStyle = q; g.beginPath(); g.arc(X, Y, r, 0, 6.3); g.fill();
      }
      return c;
    });
  }
  function bolha(X, Y) {
    const t = 110 + rnd() * 70;
    e.save(); e.translate(X, Y); e.rotate(rnd() * 6.3); e.drawImage(sprites[rnd() * 5 | 0], -t / 2, -t / 2, t, t); e.restore();
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const c = Math.floor(X / W * COL) + a, l = Math.floor(Y / H * LIN) + b;
      if (c >= 0 && c < COL && l >= 0 && l < LIN) grade[l * COL + c] = 1;
    }
    sujo = true;
  }
  const cheio = () => grade.reduce((a, b) => a + b, 0) / grade.length;
  function passa(X, Y) {
    const u = ult || { X, Y }, n = Math.max(1, Math.hypot(X - u.X, Y - u.Y) / 34 | 0);
    for (let i = 1; i <= n; i++) bolha(u.X + (X - u.X) * i / n + (rnd() - .5) * 26, u.Y + (Y - u.Y) * i / n + (rnd() - .5) * 26);
    ult = { X, Y }; if (estado === 'seco' && cheio() > .72) enxagua(); liga();
  }
  function pinta(agora) {
    x.clearRect(0, 0, W, H);
    if (estado !== 'agua' && estado !== 'limpo') { x.drawImage(esp, 0, 0); return; }
    if (agua >= 1) { x.drawImage(depois, 0, 0, W, H); return; }
    const y = agua * (H + 160) - 80, t = agora / 260, onda = i => y + Math.sin(i * .9 + t) * 22 + Math.sin(i * 2.3 - t * 1.4) * 12;
    const area = new Path2D(), fio = new Path2D(); area.moveTo(0, -60);
    for (let i = 0; i <= 24; i++) { area.lineTo(i / 24 * W, onda(i)); if (i) fio.lineTo(i / 24 * W, onda(i)); else fio.moveTo(0, onda(0)); }
    area.lineTo(W, -60); area.closePath();
    x.drawImage(esp, 0, 0); x.save(); x.clip(area); x.drawImage(depois, 0, 0, W, H); x.restore();
    x.lineWidth = 16; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke(fio);
  }
  function quadro(agora) {
    if (estado === 'agua') { tAgua ||= agora; agua = Math.min(1, (agora - tAgua) / 1400); sujo = true; if (agua === 1) fim(); }
    if (sujo) { sujo = false; pinta(agora); }
    if (estado === 'agua' || estado === 'auto' || aperta) requestAnimationFrame(quadro); else rodando = false;
  }
  function liga() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
  function enxagua() {
    if (estado === 'agua' || estado === 'limpo') return;
    estado = 'auto'; bt.disabled = true; aperta = false; liga();
    depois.decode().then(() => { agua = 0; tAgua = 0; estado = 'agua'; liga(); }, () => { estado = 'seco'; bt.disabled = false; });
  }
  function fim() { estado = 'limpo'; txt.textContent = 'Saiu tosado, limpo e de gravatinha.'; bt.textContent = 'Lavar de novo'; bt.disabled = false; cuba.classList.add('limpa'); }
  function zera() { e.clearRect(0, 0, W, H); grade.fill(0); agua = 0; estado = 'seco'; ult = null; cuba.classList.remove('limpa'); x.clearRect(0, 0, W, H); }

  bt.onclick = async () => {
    prepara(); if (estado === 'agua' || estado === 'auto') return;
    if (estado === 'limpo') { zera(); if (calmo) { bt.textContent = 'Dar o banho'; return; } }
    if (calmo) { try { await depois.decode(); } catch { return; } agua = 1; estado = 'limpo'; pinta(0); fim(); return; }
    bt.disabled = true; estado = 'auto'; ult = null; const t0 = performance.now();
    const anda = t => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1900)); passa(W / 2 + Math.sin(k * Math.PI * 11) * W * .47, 30 + k * (H - 60));
      if (k < 1) requestAnimationFrame(anda); else { estado = 'seco'; enxagua(); }
    };
    requestAnimationFrame(anda);
  };
  const onde = v => { const r = tela.getBoundingClientRect(); return [(v.clientX - r.left) / r.width * W, (v.clientY - r.top) / r.height * H]; };
  tela.addEventListener('pointerdown', v => { if (estado !== 'seco') return; prepara(); aperta = true; tela.setPointerCapture(v.pointerId); ult = null; passa(...onde(v)); });
  tela.addEventListener('pointermove', v => { if (estado === 'seco' && aperta) passa(...onde(v)); });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { aperta = false; if (estado === 'seco') ult = null; });
  new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { prepara(); o.disconnect(); } }, { rootMargin: '400px' }).observe(cuba);
}
