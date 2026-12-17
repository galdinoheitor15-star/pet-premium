import * as T from '../vendor/three.module.min.js';
// Coroa da logo em 3D. Raio da base = 0,5; a origem fica no centro da base.
const PONTAS = 7;
function aro() {
  const N = 224, R = .5, e = .022, pos = [], idx = [];
  const alt = a => { const u = ((a / (2 * Math.PI) * PONTAS) % 1 + 1) % 1, k = Math.abs(u - .5) * 2; return .2 + .25 * Math.pow(1 - k, 1.25); };
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2, h = alt(a), abre = 1 + h * .34, c = Math.sin(a), s = Math.cos(a);
    for (const [r, y] of [[R, 0], [R * abre, h], [(R - e) * abre, h], [R - e, 0]]) pos.push(c * r, y, s * r);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c = a + 4, d = b + 4; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}
function ambiente(renderer) {
  const s = new T.Scene(), caixa = new T.BoxGeometry(), p = (cor, f, x, y, z, w, h, d) => { const m = new T.Mesh(caixa, new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f) })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
  s.background = new T.Color('#d9a877');
  p('#fff4e0', 9, 0, 6, 1, 6, .2, 4); p('#ffffff', 7, -6, 2, 3, .2, 5, 3); p('#ffd9a8', 5, 6, 1, 2, .2, 4, 4); p('#ffffff', 4, 1, 1, 7, 2, 3, .2); p('#b8602a', 1, 0, -5, 0, 12, .2, 12);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .03).texture; g.dispose(); return t;
}
export function criaCoroa(canvas) {
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 10, 9000); cena.environment = ambiente(R);
  const sol = new T.DirectionalLight('#fff', 1.6); sol.position.set(-.5, 1, .8); cena.add(sol);
  const ouro = new T.MeshStandardMaterial({ color: '#ffa62e', metalness: 1, roughness: .24, side: T.DoubleSide }), laranja = new T.MeshStandardMaterial({ color: '#ee5a24', metalness: .35, roughness: .3 }), azul = new T.MeshPhysicalMaterial({ color: '#16306f', metalness: .1, roughness: .08, clearcoat: 1 });
  const g = new T.Group(), corpo = new T.Group(); g.add(corpo);
  corpo.add(new T.Mesh(aro(), ouro));
  for (const [y, r, t] of [[.012, .503, .022], [.125, .524, .012]]) { const m = new T.Mesh(new T.TorusGeometry(r, t, 14, 96), ouro); m.rotation.x = Math.PI / 2; m.position.y = y; corpo.add(m); }
  const bola = new T.SphereGeometry(.036, 24, 16), gema = new T.SphereGeometry(.034, 24, 16);
  for (let i = 0; i < PONTAS; i++) {
    const a = (i + .5) / PONTAS * Math.PI * 2, r = .5 * (1 + .45 * .34), b = new T.Mesh(bola, laranja); b.position.set(Math.sin(a) * r, .472, Math.cos(a) * r); corpo.add(b);
    for (const k of [0, .5]) { const q = a + k / PONTAS * Math.PI * 2, m = new T.Mesh(gema, k ? laranja : azul); m.position.set(Math.sin(q) * .512, .068, Math.cos(q) * .512); m.scale.set(1, .95, .6); m.lookAt(Math.sin(q) * 3, .068, Math.cos(q) * 3); corpo.add(m); }
  }
  corpo.rotation.y = Math.PI / PONTAS; // uma ponta de frente
  // cabeça invisível: só esconde a parte de trás da coroa
  const cabeca = new T.Mesh(new T.SphereGeometry(.485, 32, 24), new T.MeshBasicMaterial({ colorWrite: false })); cabeca.scale.set(1, .62, .9); cabeca.position.y = -.2; cabeca.renderOrder = -1; g.add(cabeca);
  cena.add(g);
  let W = 1, H = 1;
  return {
    tamanho(w, h, dpr) { W = w; H = h; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.position.z = h / 2 / Math.tan(13 * Math.PI / 180); cam.updateProjectionMatrix(); },
    // x, y em px da tela (centro da base), l = largura em px
    poe({ x, y, l, gira = 0, tomba = .2, inclina = 0, amassa = 0, posta = 1 }) {
      g.position.set(x - W / 2, H / 2 - y, 0); g.scale.set(l * (1 + amassa * .5), l * (1 - amassa), l * (1 + amassa * .5)); g.rotation.set(tomba, 0, inclina); corpo.rotation.y = Math.PI / PONTAS + gira; cabeca.visible = posta > .5;
    },
    desenha() { R.render(cena, cam); },
    aquece() { R.compile(cena, cam); R.render(cena, cam); },
  };
}
