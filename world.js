// Pulau 3D: watak melompat dari batu ke batu sampai ke peti harta.
import * as T from './vendor/three.module.min.js';
import { mesh, ball, mat, group, critter, chest, mosque, tree, palm, cactus, pine, lolly, snowman, rock, sweet, mushroom, flower, cloud, sun, moon, star, slab } from './models.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const LOOK = {
  pagi: { sky: '#ffd9c2', ground: '#8a6a52', hemi: 1.5, key: '#ffd9a0', k: 2.9, pos: [-7, 7, 5], cloud: '#fff1e8' },
  petang: { sky: '#e6f6ff', ground: '#7a8a62', hemi: 1.7, key: '#fff6e0', k: 2.8, pos: [5, 10, 6], cloud: '#ffffff' },
  malam: { sky: '#8f86ff', ground: '#2b2358', hemi: 1.5, key: '#b9c4ff', k: 1.9, pos: [-5, 9, 6], cloud: '#8d80e0' },
};
// Setiap dua level buka pulau baharu.
const BIO = [
  { grass: ['#7ccb4c', '#94d957', '#aee564'], soil: ['#b9713f', '#a05c32', '#844726'], path: '#ffe9bd', stone: '#ffffff', tree: i => tree(), bit: i => mushroom() },
  { grass: ['#f7d68c', '#fce3a4', '#ffefc4'], soil: ['#e0ac63', '#c98f4c', '#2fa9dc'], path: '#fffaf0', stone: '#5fd0f0', tree: i => palm(), bit: i => i % 2 ? rock('#ff9f8a') : sweetStar() },
  { grass: ['#f2a24c', '#f8b863', '#fdcf86'], soil: ['#c9653a', '#ad4f2e', '#8c3b26'], path: '#ffe9c4', stone: '#ffffff', tree: i => cactus(), bit: i => rock('#c96f45') },
  { grass: ['#d3ebff', '#e8f5ff', '#ffffff'], soil: ['#86b4e0', '#6a98cc', '#4f7db5'], path: '#a9d2f5', stone: '#ff9fb5', tree: i => pine(), bit: i => i % 2 ? rock('#9dbbd8') : snowman() },
  { grass: ['#ff9ccb', '#ffb3d8', '#ffcce6'], soil: ['#8a4a28', '#70391d', '#592b14'], path: '#fff6d8', stone: '#8fe0ff', tree: i => lolly(['#7e57f2', '#ff4f6d', '#29a9f2', '#4fc95a'][i % 4]), bit: i => sweet(['#ffc21f', '#7e57f2', '#4fc95a', '#ff4f6d'][i % 4]) },
];
const sweetStar = () => group(star('#ff7a5c', [0, .1, 0], .24, [-Math.PI / 2 + .3, 0, .4]));
const LV = [[0, 0, 5.1, 3.5, 0], [.5, -1.15, 4.1, 2.15, .75], [1.9, -1.75, 2.4, 1.3, 1.5]];
const level = (x, z) => { let y = 0; for (const [a, b, rx, rz, h] of LV) if (((x - a) / rx) ** 2 + ((z - b) / rz) ** 2 < .97) y = h; return y; };
const blob = (rx, rz, h, c, seed = 0, b = .16) => {
  const P = [...Array(28)].map((_, i) => { const a = i / 28 * Math.PI * 2, w = 1 + .025 * Math.sin(a * 5 + seed) + .02 * Math.sin(a * 3 + seed * 2); return new T.Vector2(Math.cos(a) * (rx - b) * w, Math.sin(a) * (rz - b) * w); });
  const m = slab(new T.Shape(new T.SplineCurve([...P, P[0]]).getPoints(110)), h, b, c, undefined, undefined, undefined, { roughness: .8 });
  m.geometry.translate(0, 0, -h / 2 - b); m.geometry.rotateX(-Math.PI / 2); return m; // permukaan atas = y 0
};
const ROUTE = new T.CatmullRomCurve3([[-4.1, 1.35], [-2.7, 2.35], [-.6, 2.75], [1.7, 2.45], [3.5, 1.5], [3.35, .15], [1.7, .35], [-.4, .5], [-2.2, .0], [-2.3, -1.1], [-.9, -1.55], [.4, -1.5], [1.7, -1.2]].map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');

export function create(host, onTap, bare) {
  const R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping;
  const cv = R.domElement; cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  const cam = new T.PerspectiveCamera(28, 1, 1, 80), scene = new T.Scene(), hemi = new T.HemisphereLight(), key = new T.DirectionalLight(), fill = new T.DirectionalLight('#ff9ec4', .5);
  fill.position.set(6, 3, -6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); scene.add(hemi, key, fill);
  let land, sky, stones = new T.Group(), hero, box = chest(), S = {}, spots = [], cur = 0, hop = null, open = 0, jump = 0, floaters = [], raf = 0, last = 0, t = 0, seen = true;
  box.position.set(3.05, 1.5, -1.75); box.rotation.y = -.35; box.scale.setScalar(.92); scene.add(stones, box);
  const flag = star('#ffc21f', [3.05, 2.35, -1.75], .62); scene.add(flag); // ganti peti bila hadiah hari ini dah diambil
  const N = 90, conf = new T.InstancedMesh(new T.BoxGeometry(.13, .02, .2), new T.MeshStandardMaterial({ roughness: .5 }), N), cp = [], d = new T.Object3D(); conf.frustumCulled = false; conf.visible = false; scene.add(conf);
  ['#ff4f6d', '#ffc21f', '#3fc1ff', '#7e57f2', '#4fe08a'].forEach((c, j) => { for (let i = j; i < N; i += 5) conf.setColorAt(i, new T.Color(c)); });
  const free = o => o?.traverse(m => m.geometry && !m.geometry.userData.keep && m.geometry.type != 'SphereGeometry' && m.geometry.dispose());

  const build = (s, b) => {
    const L = LOOK[s], Q = BIO[b] || BIO[0], night = s == 'malam', dim = c => night ? '#' + new T.Color(c).lerp(new T.Color('#2b2a80'), .42).getHexString() : c; if (land) { scene.remove(land, sky); free(land); }
    hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; key.color.set(L.key); key.intensity = L.k; key.position.set(...L.pos);
    land = new T.Group(); sky = new T.Group(); floaters = [];
    const put = (o, x, z, s = 1, r = 0, y = level(x, z)) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r; land.add(o); };
    LV.forEach(([x, z, rx, rz, y], i) => put(blob(rx, rz, i ? .5 : .25, dim(Q.grass[i]), i * 2), x, z, 1, 0, y));
    put(blob(4.85, 3.3, .55, dim(Q.soil[0]), 1), 0, 0, 1, 0, -.45); put(blob(3.9, 2.6, .55, dim(Q.soil[1]), 2), .1, 0, 1, 0, -1.2); put(blob(2.5, 1.7, .6, dim(Q.soil[2]), 4), .2, 0, 1, 0, -1.95);
    const peb = new T.InstancedMesh(new T.CylinderGeometry(.21, .23, .07, 20), mat(dim(Q.path), { roughness: .8 }), 58);
    for (let i = 0; i < 58; i++) { const p = ROUTE.getPointAt(i / 57); d.position.set(p.x + Math.sin(i * 7) * .05, level(p.x, p.z) + .02, p.z + Math.cos(i * 5) * .06); d.rotation.set(0, i, 0); d.scale.set(1, 1, .85); d.updateMatrix(); peb.setMatrixAt(i, d.matrix); }
    peb.receiveShadow = true; land.add(peb);
    put(mosque(night), -.55, -2.45, .95, .15); [[-3.9, -.75, 1.05, .3], [-3.1, -2.05, .85, -.3], [4.35, -.6, .8, 0], [.7, 1.6, .6, .4]].forEach(([x, z, k, r], i) => put(Q.tree(i), x, z, k, r));
    [[-1.6, 1.55, 1], [2.7, 1.05, .8], [-4.3, .5, .8], [4.4, .65, .7]].forEach(([x, z, k], i) => put(Q.bit(i), x, z, k, i));
    if (!b || b == 4) [['#ff6fa5', -3.4, .9], ['#fff', -1.1, 1.85], ['#ff9f3c', 1.9, 1.5], ['#ff6fa5', .1, 3.12], ['#fff', 2.9, 2.35], ['#c58bff', -2.9, 2.95 * .9], ['#ff6fa5', 2.2, -.5], ['#fff', -3.05, .3], ['#ff9f3c', .3, -.4]].forEach(([c, x, z]) => put(flower(c), x, z, 1.05));
    const fl = (o, x, y, z, s, a) => { o.position.set(x, y, z); o.scale.setScalar(s); o.userData = { x, y, a }; o.traverse(m => m.castShadow = false); floaters.push(o); sky.add(o); };
    if (!bare) fl(night ? moon() : sun(), -3.9, 3.05, -4.5, night ? 1.05 : .85, .08); if (!bare) fl(cloud(L.cloud), 4.5, 3.2, -5, .8, .25); if (!bare) fl(cloud(L.cloud), -.2, 3.5, -6, .6, .3); fl(cloud(L.cloud), -5.2, -1.1, 1.4, .72, .2); fl(cloud(L.cloud), 5, -1.3, 1.6, .8, .22);
    if (night) for (let i = 0; i < 9; i++) fl(star('#ffe98a', undefined, 1, undefined, { emissive: '#ffb52e', emissiveIntensity: .7 }), -5.5 + i * 1.4, 2.6 + (i * 37 % 17) / 7, -6.5, .09 + i % 3 * .03, .1);
    scene.add(land, sky);
  };
  const stone = done => { const g = group(mesh(new T.CylinderGeometry(.36, .42, .2, 32), done ? '#ffc21f' : (BIO[S.biome] || BIO[0]).stone, [0, .1, 0], [1, 1, .9])); if (done) g.add(star('#e8344f', [0, .22, 0], .2, [-Math.PI / 2, 0, 0])); return g; };
  const lay = () => {
    free(stones); stones.clear(); const n = Math.max(1, S.total); spots = [];
    for (let i = 0; i <= n; i++) { const p = ROUTE.getPointAt(i / n); p.y = level(p.x, p.z) + (i && i < n ? .2 : .03); spots.push(p); }
    paint();
  };
  const paint = () => { free(stones); stones.clear(); for (let i = 1; i < spots.length - 1; i++) { const s = stone(i <= S.n); s.position.copy(spots[i]); s.position.y -= .2; stones.add(s); } };
  const stand = () => { hero.position.copy(spots[cur]); };
  const party = () => { cp.length = 0; for (let i = 0; i < N; i++) cp.push({ p: [box.position.x, 2.4, box.position.z], v: [(Math.random() - .55) * 6, 4 + Math.random() * 5, (Math.random() - .1) * 5], r: Math.random() * 6 }); conf.visible = true; };
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h;
    const v = Math.tan(cam.fov * Math.PI / 360), D = Math.max(5.75 / (v * cam.aspect), 4.15 / v) + 1.5; cam.userData = { D }; look(0); cam.updateProjectionMatrix(); draw();
  };
  const look = a => { const D = cam.userData.D || 20; cam.position.set(Math.sin(a) * D * .86, D * .5 + .6, Math.cos(a) * D * .86); cam.lookAt(0, .75, 0); };
  const draw = () => hero && R.render(scene, cam);
  const lid = () => { box.getObjectByName('lid').rotation.x = -open * 1.75; box.getObjectByName('gold').visible = open > .05; };
  const tick = now => {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; t += dt;
    const goal = Math.min(S.n, spots.length - 1);
    if (!hop && cur != goal) { const to = cur + Math.sign(goal - cur); hop = { a: spots[cur].clone(), b: spots[to], to, t: 0 }; }
    let y = 0, sq = 1 + Math.sin(t * 4) * .025;
    if (hop) {
      hop.t = Math.min(1, hop.t + dt / .5); const k = hop.t, e = k * k * (3 - 2 * k); hero.position.lerpVectors(hop.a, hop.b, e); y = Math.sin(k * Math.PI) * 1.05; sq = 1 + Math.sin(k * Math.PI * 2 - .6) * .13;
      const dir = Math.atan2(hop.b.x - hop.a.x, hop.b.z - hop.a.z); hero.rotation.y += ((dir * .55) - hero.rotation.y) * .2;
      if (k == 1) { cur = hop.to; hop = null; if (cur == goal && S.full) party(); }
    } else { hero.rotation.y += ((S.full ? .35 : -.12 + Math.sin(t * .8) * .2) - hero.rotation.y) * .08; if (S.full) { const k = t * 1.7 % 1; y = Math.max(0, Math.sin(k * Math.PI)) * .42; } }
    if (jump > 0) { jump = Math.max(0, jump - dt / .6); y += Math.sin((1 - jump) * Math.PI) * 1; if (!S.full) hero.rotation.y += dt * 10.4; }
    hero.position.y += y; hero.scale.set(.82 / Math.sqrt(sq), .82 * sq, .82 / Math.sqrt(sq)); hero.getObjectByName('head').rotation.z = Math.sin(t * 2.1) * .06;
    const want = S.box == 2 ? 1 : 0; flag.rotation.y = Math.sin(t * 1.2) * .5; open += (want - open) * .1; lid(); if (!want) box.rotation.z = Math.sin(t * 9) * .035 * Math.max(0, Math.sin(t * 1.3) - .6) * 2.5; else box.rotation.z = 0;
    floaters.forEach((o, i) => { o.position.y = o.userData.y + Math.sin(t * .7 + i) * .1; o.position.x = o.userData.x + Math.sin(t * .25 + i * 2) * o.userData.a; });
    if (conf.visible) { let live = 0; cp.forEach((c, i) => { c.v[1] -= 7 * dt; if (c.v[1] < -2) c.v[1] = -2; c.p.forEach((_, j) => c.p[j] += c.v[j] * dt); c.v[0] *= .985; c.v[2] *= .985; d.position.set(...c.p); d.rotation.set(t * 5 + c.r, c.r, t * 4 + c.r); d.scale.setScalar(1); d.updateMatrix(); conf.setMatrixAt(i, d.matrix); if (c.p[1] > -5) live = 1; }); conf.instanceMatrix.needsUpdate = true; if (!live) conf.visible = false; }
    look(Math.sin(t * .22) * .09); draw(); hero.position.y -= y; go();
  };
  const go = () => { if (!raf && !bare && !calm && seen && !document.hidden && hero) raf = requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', () => { last = performance.now(); go(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; last = performance.now(); go(); }).observe(host);
  new ResizeObserver(size).observe(host);
  cv.addEventListener('click', () => { if (!jump) { jump = 1; onTap?.(); } });
  return {
    set(n) {
      const o = S; S = n; box.visible = n.box !== 0; flag.visible = !box.visible; if (o.ses != n.ses || o.biome != n.biome) build(n.ses, n.biome);
      if (o.av != n.av || o.hat != n.hat) { const p = hero?.position.clone(), r = hero?.rotation.y || 0; if (hero) { scene.remove(hero); free(hero); } hero = critter(n.av, n.hat); hero.scale.setScalar(.82); hero.rotation.y = r; if (p) hero.position.copy(p); scene.add(hero); }
      if (o.key != n.key || o.total != n.total || o.ses != n.ses || o.biome != n.biome) { hop = null; cur = Math.min(n.n, Math.max(1, n.total)); open = n.box == 2 ? 1 : 0; conf.visible = false; lay(); stand(); lid(); } else if (o.n != n.n) paint();
      if (calm) { hop = null; cur = Math.min(n.n, spots.length - 1); open = n.box == 2 ? 1 : 0; stand(); lid(); }
      if (bare) hero.visible = stones.visible = false;
      size(); if (!bare) go();
    },
    shot() { draw(); return cv.toDataURL('image/webp', .86); },
  };
}
