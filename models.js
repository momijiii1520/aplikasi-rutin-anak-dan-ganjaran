// Model 3D gaya mainan. Digunakan oleh dunia (world.js) dan pembuat gambar (tools/render-art.html).
import * as T from './vendor/three.module.min.js';
const mats = {};
export const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: .48, ...o });
const V = a => a == null ? [1, 1, 1] : typeof a == 'number' ? [a, a, a] : a;
export const mesh = (g, c, p = [0, 0, 0], s, r = [0, 0, 0], o) => {
  const m = new T.Mesh(g, c.isMaterial ? c : mat(c, o));
  m.position.set(...p); m.scale.set(...V(s)); m.rotation.set(...r);
  m.castShadow = m.receiveShadow = true; return m;
};
export const group = (...k) => { const g = new T.Group(); g.add(...k.flat()); return g; };
const at = (o, p, s = 1, r = [0, 0, 0]) => { o.position.set(...p); o.scale.set(...V(s)); o.rotation.set(...r); return o; };
const SP = new T.SphereGeometry(1, 32, 24);
export const ball = (c, p, s, r, o) => mesh(SP, c, p, s, r, o);
export const cyl = (a, b, h, c, p, r, o) => mesh(new T.CylinderGeometry(a, b, h, 36), c, p, 1, r, o);
const pill = (r, l, c, p, rot, o) => mesh(new T.CapsuleGeometry(r, l, 8, 20), c, p, 1, rot, o);
const ring = (R, r, c, p, rot, arc = 7, o) => mesh(new T.TorusGeometry(R, r, 14, 40, Math.min(arc, Math.PI * 2)), c, p, 1, rot, o);
export const slab = (shape, d, b, c, p, s, r, o) => {
  const g = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 28 });
  g.translate(0, 0, -d / 2); return mesh(g, c, p, s, r, o);
};
const rr = (w, h, r) => {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
};
export const box = (w, h, d, c, p, r, rad = .12, o) => { const b = Math.min(rad, w / 2.2, h / 2.2, d / 2.2); return slab(rr(w - 2 * b, h - 2 * b, b * .6), d - 2 * b, b, c, p, 1, r, o); };
const starShape = (R = 1, r = .56) => {
  const P = [...Array(10)].map((_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return new T.Vector2(Math.cos(a) * q, Math.sin(a) * q); });
  const s = new T.Shape(), mid = (a, b, t) => a.clone().lerp(b, t);
  P.forEach((p, i) => { const a = P[(i + 9) % 10], b = P[(i + 1) % 10], k = i % 2 ? .08 : .3, u = mid(p, a, k), v = mid(p, b, k); i ? s.lineTo(u.x, u.y) : s.moveTo(u.x, u.y); s.quadraticCurveTo(p.x, p.y, v.x, v.y); });
  s.closePath(); return s;
};
export const star = (c = '#ffc21f', p, s, r, o) => slab(starShape(), .16, .14, c, p, s, r, o);
const moonShape = () => { const s = new T.Shape(), a = 1.0, x = .5, r = Math.hypot(Math.cos(a) - x, Math.sin(a)), q = Math.atan2(Math.sin(a), Math.cos(a) - x); s.absarc(0, 0, 1, a, Math.PI * 2 - a, false); s.absarc(x, 0, r, Math.PI * 2 - q, q, true); return s; };
const eyes = (x, y, z, s = 1) => [-1, 1].flatMap(i => [ball('#25163c', [i * x, y, z], [.1 * s, .13 * s, .07 * s], undefined, { roughness: .15 }), ball('#ffffff', [i * x + .035 * s, y + .05 * s, z + .055 * s], .034 * s)]);
const smile = (y, z, s = .11) => ring(s, .022, '#25163c', [0, y, z], [0, 0, Math.PI], Math.PI);

/* ---- watak ---- */
export const KINDS = { kucing: ['#ff9030', '#ffe6c7'], arnab: ['#f7a3c4', '#fff4f8'], beruang: ['#a8683d', '#f0cfa5'], penguin: ['#3558b8', '#ffffff'], katak: ['#57bd3f', '#e4f7b0'] };
export const hats = {
  parti: () => group(mesh(new T.ConeGeometry(.3, .68, 32), '#ff4f8b', [0, .34, 0]), ring(.23, .035, '#ffe14d', [0, .16, 0], [Math.PI / 2, 0, 0]), ring(.13, .03, '#5fd3ff', [0, .4, 0], [Math.PI / 2, 0, 0]), ball('#ffe14d', [0, .72, 0], .11)),
  reben: () => group(ball('#e83a5f', [-.26, .12, 0], [.26, .2, .13], [0, 0, -.35]), ball('#e83a5f', [.26, .12, 0], [.26, .2, .13], [0, 0, .35]), ball('#ff7d97', [0, .12, .05], .12)),
  koboi: () => group(cyl(.62, .62, .07, '#c98238', [0, .06, 0]), ball('#d8924a', [0, .14, 0], [.36, .38, .36]), ring(.35, .05, '#7a3d1a', [0, .15, 0], [Math.PI / 2, 0, 0]), star('#ffc21f', [0, .2, .36], .1)),
  antena: () => group(ring(.5, .05, '#7a4bf0', [0, -.18, 0], undefined, Math.PI), ...[-1, 1].flatMap(i => [pill(.035, .4, '#7a4bf0', [i * .3, .42, 0], [0, 0, -i * .3]), star('#ffc21f', [i * .4, .78, 0], .2, [0, 0, -i * .3], { emissive: '#ff9d00', emissiveIntensity: .25 })])),
  mahkota: () => group(cyl(.38, .34, .26, '#ffc21f', [0, .13, 0], undefined, { metalness: .35, roughness: .28 }), [...Array(6)].flatMap((_, i) => { const a = i * Math.PI / 3, x = Math.sin(a) * .36, z = Math.cos(a) * .36; return [mesh(new T.ConeGeometry(.12, .28, 20), '#ffc21f', [x, .36, z], 1, undefined, { metalness: .35, roughness: .28 }), ball(i % 2 ? '#4fc3ff' : '#ff4f6d', [x * 1.02, .52, z * 1.02], .07)]; })),
};
export const head = (k, hat) => {
  const [c, l] = KINDS[k] || KINDS.kucing, g = group(ball(c, [0, 0, 0], [.66, .58, .58]));
  const two = f => g.add(...[-1, 1].flatMap(f));
  if (k == 'kucing') { two(i => [mesh(new T.ConeGeometry(.22, .42, 28), c, [i * .4, .5, 0], 1, [0, 0, -i * .3]), mesh(new T.ConeGeometry(.12, .28, 24), '#ffb3b8', [i * .395, .48, .12], 1, [0, 0, -i * .3])]); g.add(...[-1, 0, 1].map(i => pill(.035, .15, '#d96a12', [i * .14, .47 - Math.abs(i) * .02, .36], [-.8, 0, 0]))); }
  if (k == 'arnab') two(i => [pill(.15, .5, c, [i * .24, .82, 0], [0, 0, -i * .16]), pill(.075, .4, '#ffe3ee', [i * .24, .82, .1], [0, 0, -i * .16])]);
  if (k == 'beruang') two(i => [ball(c, [i * .46, .44, 0], .22), ball(l, [i * .46, .44, .12], [.12, .12, .12])]);
  if (k == 'katak') two(i => [ball(c, [i * .3, .46, .12], .24), ball('#ffffff', [i * .3, .5, .24], .17)]);
  if (k == 'penguin') { two(i => ball(l, [i * .2, .03, .26], [.29, .33, .33])); g.add(ball(l, [0, -.17, .26], [.4, .28, .33]), mesh(new T.ConeGeometry(.12, .26, 24), '#ff9d1e', [0, -.08, .66], [1.25, 1, .75], [Math.PI / 2, 0, 0])); }
  else g.add(ball(l, [0, -.17, .4], k == 'katak' ? [.42, .22, .22] : [.3, .21, .24]));
  if (k == 'katak') g.add(...eyes(.3, .5, .38, 1), smile(-.12, .62, .15)); else g.add(...eyes(.25, .06, k == 'penguin' ? .57 : .51, 1.05));
  if (k != 'katak' && k != 'penguin') g.add(ball(k == 'arnab' ? '#ef5f8d' : '#3a2140', [0, -.07, .63], [.075, .055, .05]), smile(-.16, .63, .085));
  two(i => ball('#ff7f8e', [i * .43, -.13, .37], [.1, .07, .06]));
  if (hats[hat]) { const tall = { katak: .5, arnab: .5 }[k] || .5; g.add(at(hats[hat](), [0, tall, hat == 'koboi' ? 0 : .05], .95, [-.08, 0, 0])); }
  return g;
};
export const critter = (k, hat) => {
  const [c, l] = KINDS[k] || KINDS.kucing, foot = k == 'penguin' ? '#ff9d1e' : c;
  const g = group(ball(c, [0, .46, 0], [.42, .44, .38]), ball(l, [0, .43, .13], [.3, .33, .29]), ...[-1, 1].flatMap(i => [ball(foot, [i * .2, .1, .12], [.17, .11, .23]), pill(.1, .2, c, [i * .42, .52, .06], [.2, 0, i * .7])]), ring(.3, .085, '#e8344f', [0, .78, 0], [Math.PI / 2, 0, 0]), box(.17, .32, .09, '#e8344f', [.17, .62, .34], [-.15, 0, .2], .04));
  if (k == 'kucing') g.add(ring(.3, .075, c, [.32, .42, -.36], [0, .5, 0], 3.4));
  if (k == 'arnab' || k == 'beruang') g.add(ball(k == 'arnab' ? '#fff' : c, [0, .32, -.38], .15));
  const h = head(k, hat); h.position.y = 1.28; h.name = 'head'; g.add(h); return g;
};

/* ---- peti ---- */
export const chest = () => {
  const W = '#a85a22', G = ['#ffc21f', { metalness: .35, roughness: .28 }], lid = new T.Group(), g = group(box(1.5, .72, 1, W, [0, .36, 0], undefined, .07));
  const half = new T.CylinderGeometry(.5, .5, 1.5, 36, 1, false, 0, Math.PI);
  lid.add(mesh(half, '#c06d2c', [0, 0, .5], 1, [0, 0, Math.PI / 2], { side: T.DoubleSide }));
  for (const x of [-.55, .55]) { g.add(box(.17, .76, 1.05, G[0], [x, .37, 0], undefined, .04, G[1])); lid.add(mesh(new T.CylinderGeometry(.53, .53, .17, 36, 1, false, 0, Math.PI), G[0], [x, 0, .5], 1, [0, 0, Math.PI / 2], { ...G[1], side: T.DoubleSide })); }
  lid.add(box(.3, .34, .14, G[0], [0, -.04, 1.03], undefined, .05, G[1]), ball('#5b2c10', [0, -.04, 1.1], [.055, .07, .03]));
  lid.position.set(0, .72, -.5); lid.name = 'lid';
  const gold = group([...Array(11)].map((_, i) => ball(i % 3 ? '#ffc21f' : '#ffe06b', [-.52 + (i % 6) * .21, .7 + (i % 2) * .08, i < 6 ? -.18 : .16], .17, undefined, { metalness: .3, roughness: .25 })), ball('#ff4f6d', [.12, .86, .2], .12, undefined, { roughness: .1 }), ball('#3fc1ff', [-.3, .86, .05], .11, undefined, { roughness: .1 }));
  gold.name = 'gold'; gold.visible = false; g.add(lid, gold); return g;
};
export const mosque = night => {
  const w = night ? '#cfc4ff' : '#fff6e6', win = night ? ['#ffd768', { emissive: '#ffb52e', emissiveIntensity: 1.1 }] : ['#127f78', {}], t = '#19a79b', y = '#ffc21f';
  return group(box(1.5, .85, 1.1, w, [0, .42, 0]), ball(t, [0, .88, 0], [.58, .62, .52]), mesh(new T.ConeGeometry(.09, .3, 20), y, [0, 1.6, 0]), slab(archShape(), .06, .02, win[0], [0, .02, .57], 1, undefined, win[1]),
    ...[-1, 1].flatMap(i => [cyl(.13, .15, 1.45, w, [i * .92, .72, .2]), cyl(.2, .2, .09, t, [i * .92, 1.2, .2]), mesh(new T.ConeGeometry(.19, .42, 24), t, [i * .92, 1.66, .2]), slab(archShape(), .04, .015, win[0], [i * .47, .28, .56], .5, undefined, win[1])]));
};
const archShape = () => { const s = new T.Shape(); s.moveTo(-.2, 0); s.lineTo(-.2, .32); s.quadraticCurveTo(-.18, .52, 0, .64); s.quadraticCurveTo(.18, .52, .2, .32); s.lineTo(.2, 0); return s; };
export const tree = (c = '#3faa4a', l = '#68cc55') => group(cyl(.11, .16, .7, '#8d5630', [0, .35, 0]), ball(c, [0, 1, 0], [.52, .5, .5]), ball(l, [-.26, 1.2, .16], .34), ball(l, [.28, 1.28, .02], .32), ball(l, [.02, 1.55, 0], .3), ...[[-.3, 1, .42], [.32, .98, .36], [.05, 1.32, .43]].map(p => ball('#ff4b4b', p, .075)));
export const mushroom = () => group(cyl(.09, .12, .26, '#fff1dc', [0, .13, 0]), ball('#f0433f', [0, .26, 0], [.25, .18, .25]), ball('#fff', [.08, .4, .11], .045), ball('#fff', [-.12, .36, .12], .05));
export const flower = c => group(cyl(.022, .022, .26, '#3a9a3f', [0, .13, 0]), [0, 1, 2, 3, 4].map(i => ball(c, [Math.sin(i * 1.256) * .1, .29, Math.cos(i * 1.256) * .1], [.075, .045, .075])), ball('#ffd93b', [0, .31, 0], .06));
export const cloud = (c = '#ffffff') => group([[-.6, 0, 0, .4], [0, .16, 0, .58], [.6, .02, 0, .42], [.25, -.05, .25, .42], [-.28, -.06, .22, .4]].map(([x, y, z, r]) => ball(c, [x, y, z], [r, r * .82, r * .8], undefined, { roughness: .9 })));
export const sun = () => group(ball('#ffc928', [0, 0, 0], .8, undefined, { emissive: '#ff9d00', emissiveIntensity: .25 }), [...Array(10)].map((_, i) => { const a = i * Math.PI / 5; return pill(.1, .16, '#ff9f1c', [Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0], [0, 0, a - Math.PI / 2]); }), eyes(.27, .1, .74, 1.2), smile(-.1, .79, .17), [-1, 1].map(i => ball('#ff7d5c', [i * .45, -.12, .64], [.12, .08, .05])));
export const moon = () => group(slab(moonShape(), .3, .16, '#ffd45c', [0, 0, 0], .85, [0, 0, .5], { emissive: '#ffae1a', emissiveIntensity: .3 }));

export const palm = () => group(...[0, 1, 2, 3, 4].map(i => cyl(.1, .13, .34, i % 2 ? '#a86b3a' : '#bd7d48', [i * i * .022, .15 + i * .29, 0], [0, 0, -i * .07])), ...[0, 1, 2, 3, 4, 5].map(i => { const g = group(ball('#35a852', [.42, -.02, 0], [.46, .07, .17], [0, 0, -.35]), ball('#4cc463', [.76, -.2, 0], [.24, .055, .12], [0, 0, -.85])); g.position.set(.38, 1.5, 0); g.rotation.y = i * 1.047; return g; }), ball('#7a4322', [.3, 1.36, .14], .11), ball('#7a4322', [.5, 1.36, .1], .11));
export const cactus = () => group(pill(.2, .85, '#3fa55a', [0, .6, 0]), pill(.12, .22, '#3fa55a', [.32, .62, 0], [0, 0, Math.PI / 2]), pill(.12, .3, '#3fa55a', [.44, .82, 0]), pill(.11, .2, '#3fa55a', [-.29, .45, 0], [0, 0, Math.PI / 2]), pill(.11, .22, '#3fa55a', [-.39, .6, 0]), ball('#ff6fa5', [0, 1.24, 0], .12), ball('#ff6fa5', [.44, 1.1, 0], .08));
export const pine = () => group(cyl(.1, .13, .4, '#7a4a2a', [0, .2, 0]), ...[[.62, .75, .65], [.5, .65, 1.1], [.36, .55, 1.5]].flatMap(([r, h, y]) => [mesh(new T.ConeGeometry(r, h, 28), '#2e8f86', [0, y, 0]), mesh(new T.ConeGeometry(r * .6, h * .6, 28), '#ffffff', [0, y + h * .24, 0])]));
export const lolly = c => group(cyl(.06, .06, 1.1, '#ffffff', [0, .55, 0]), group(cyl(.48, .48, .16, c, [0, 0, 0], [Math.PI / 2, 0, 0]), ring(.33, .05, '#fff', [0, 0, .08]), ring(.15, .05, '#fff', [0, 0, .08])).translateY(1.35));
export const snowman = () => group(ball('#fff', [0, .28, 0], .32), ball('#fff', [0, .72, 0], .23), ball('#25163c', [-.07, .78, .2], .03), ball('#25163c', [.07, .78, .2], .03), mesh(new T.ConeGeometry(.05, .2, 16), '#ff8a1e', [0, .72, .3], 1, [Math.PI / 2, 0, 0]), ring(.2, .05, '#e8344f', [0, .55, 0], [Math.PI / 2, 0, 0]));
export const rock = c => group(ball(c, [0, .13, 0], [.27, .19, .22], undefined, { roughness: .9 }), ball(c, [.22, .08, .08], [.15, .11, .13], undefined, { roughness: .9 }));
export const sweet = c => group(ball(c, [0, .2, 0], .2), ...[-1, 1].map(i => mesh(new T.ConeGeometry(.15, .2, 20), '#fff', [i * .27, .2, 0], 1, [0, 0, i * Math.PI / 2])));

/* ---- lencana level ---- */
const hex = R => { const s = new T.Shape(), P = [...Array(6)].map((_, i) => new T.Vector2(Math.sin(i * Math.PI / 3) * R, Math.cos(i * Math.PI / 3) * R)); P.forEach((p, i) => { const u = p.clone().lerp(P[(i + 5) % 6], .16), v = p.clone().lerp(P[(i + 1) % 6], .16); i ? s.lineTo(u.x, u.y) : s.moveTo(u.x, u.y); s.quadraticCurveTo(p.x, p.y, v.x, v.y); }); s.closePath(); return s; };
export const badge = (c, l, rim = '#ffc21f', shiny = 1) => group(slab(hex(1), .16, .1, rim, [0, 0, 0], 1, undefined, shiny ? { metalness: .35, roughness: .28 } : {}), slab(hex(.78), .1, .06, l, [0, 0, .13]), slab(hex(.66), .06, .05, c, [0, 0, .2]), ...(shiny ? [-1, 0, 1].map(i => star('#fff3b0', [i * .36, -.98 + Math.abs(i) * .17, .22], i ? .15 : .21)) : []));

/* ---- gambar ---- */
const B = '#8d5630';
const flame = (w, h) => { const s = new T.Shape(); s.moveTo(0, -h * .5); s.bezierCurveTo(w, -h * .5, w * 1.15, h * .02, w * .5, h * .3); s.quadraticCurveTo(w * .42, h * .12, w * .22, h * .1); s.quadraticCurveTo(w * .3, h * .42, -w * .12, h * .62); s.quadraticCurveTo(-w * .1, h * .3, -w * .55, h * .1); s.bezierCurveTo(-w * 1.15, -h * .15, -w, -h * .5, 0, -h * .5); return s; };
const leaf = (p, r) => ball('#45b649', p, [.26, .05, .13], r);
export const ART = {
  solat: () => mosque(),
  buku: () => group(box(1.9, .12, 1.35, '#137d53', [0, -.1, 0], undefined, .05), ...[-1, 1].flatMap(i => [box(.88, .2, 1.2, '#fff9ea', [i * .45, .04, 0], [0, 0, i * .1], .07), ...[-.3, -.08, .14, .34].map(z => box(.58, .03, .06, '#c9b48a', [i * .45, .16 + .0, z], [0, 0, i * .1], .01))]), box(.12, .04, 1.5, '#ff4b6b', [.02, .13, .12], undefined, .015)),
  katil: () => group(box(1.5, .3, 2.1, B, [0, .3, 0]), box(1.55, 1.05, .16, '#a9683a', [0, .62, -1.05]), box(1.55, .62, .16, '#a9683a', [0, .42, 1.05]), box(1.36, .26, 1.9, '#fff', [0, .54, 0]), box(1.42, .3, 1.25, '#5b7cff', [0, .6, .32]), box(1.44, .32, .22, '#ffd34d', [0, .6, -.28]), box(.95, .24, .42, '#fff3d9', [0, .77, -.72], [-.2, 0, 0], .11), star('#ffd34d', [0, .78, .45], .24, [-Math.PI / 2, 0, 0])),
  mandi: () => group(ball('#49bdf0', [0, .5, 0], [1.05, .62, .66]), cyl(1, 1, .1, '#fff', [0, .72, 0]), ...[[-.6, .85, .1, .3], [-.2, .98, .1, .36], [.28, .9, .15, .32], [.62, .82, 0, .24], [.05, .82, .38, .26], [-.42, 1.22, 0, .16]].map(([x, y, z, r]) => ball('#ffffff', [x, y, z], r, undefined, { roughness: .2 })), group(ball('#ffd12e', [0, 0, 0], [.24, .19, .2]), ball('#ffd12e', [.1, .24, 0], .17), ball('#ff8a1e', [.29, .22, 0], [.09, .04, .07]), ball('#25163c', [.18, .29, .13], .03)).translateX(.42).translateY(1.22), ...[-1, 1].map(i => ball('#ffc21f', [i * .55, .02, .25], .15))).rotateY(.1),
  makan: () => group(mesh(new T.SphereGeometry(.95, 40, 20, 0, 7, Math.PI / 2, Math.PI / 2), '#ff5a4d', [0, .8, 0], [1, .85, 1], undefined, { side: T.DoubleSide }), ring(.95, .06, '#ff8a6e', [0, .8, 0], [Math.PI / 2, 0, 0]), ball('#fffaf0', [0, .82, 0], [.86, .42, .86]), ball('#fff', [-.2, 1.2, .2], [.42, .09, .36], [.15, 0, .15]), ball('#ffb01f', [-.2, 1.27, .23], [.18, .12, .17]), ...[0, 1, 2].map(i => ball('#4fb848', [.34 + i * .14, 1.2 - i * .06, .3 - i * .3], [.17, .15, .16])), cyl(.4, .5, .14, '#e0453b', [0, .03, 0])),
  gigi: () => group(group(pill(.13, 1.5, '#2fb3ee', [0, 0, 0], [0, 0, Math.PI / 2]), pill(.14, .4, '#ffffff', [-.35, 0, .01], [0, 0, Math.PI / 2]), box(.6, .28, .24, '#ffffff', [.68, .22, 0], undefined, .05), ball('#ff6f9c', [.52, .45, 0], [.17, .13, .13]), ball('#ffffff', [.7, .48, 0], [.17, .14, .13]), ball('#ff6f9c', [.87, .45, 0], [.16, .12, .12])).rotateZ(.6), ball('#fff', [-.65, .55, 0], .13, undefined, { roughness: .1 }), ball('#bfeaff', [-.4, .8, 0], .09, undefined, { roughness: .1 })),
  beg: () => group(box(1.3, 1.5, .7, '#ee3f79', [0, .75, 0], undefined, .3), box(1, .68, .3, '#ff79a3', [0, .45, .42], undefined, .13), box(1.32, .5, .76, '#c9245c', [0, 1.28, .02], undefined, .22), box(.22, .32, .1, '#ffc21f', [0, 1.03, .42], undefined, .04), ring(.22, .06, '#c9245c', [0, 1.55, 0], undefined, Math.PI), star('#ffe06b', [0, .45, .6], .17), ...[-1, 1].map(i => pill(.12, .5, '#c9245c', [i * .7, .5, 0]))),
  mainan: () => { const b = (c, d, p, r) => group(box(.82, .82, .82, c, [0, 0, 0], undefined, .1), box(.56, .56, .06, d, [0, 0, .41], undefined, .02)).translateX(p[0]).translateY(p[1]).translateZ(p[2] || 0).rotateY(r); return group(b('#ff4f6d', '#ffd0d8', [-.47, .41], .12), b('#29a9f2', '#cdeeff', [.47, .41, .06], -.12), b('#ffc21f', '#fff3c0', [0, 1.22, .02], .3)); },
  pensil: () => group(cyl(.27, .27, 1.35, '#ffbe1f', [0, .1, 0]), cyl(.275, .275, .14, '#d5dbe6', [0, .83, 0], undefined, { metalness: .5, roughness: .3 }), pill(.255, .12, '#ff6f8f', [0, 1, 0]), mesh(new T.CylinderGeometry(.27, .07, .42, 36), '#ffe3bb', [0, -.78, 0]), mesh(new T.ConeGeometry(.085, .16, 24), '#33244d', [0, -1.03, 0], 1, [Math.PI, 0, 0])).rotateZ(-.65),
  baju: () => { const s = new T.Shape(); s.moveTo(-.55, -.8); s.lineTo(.55, -.8); s.lineTo(.55, .2); s.lineTo(.85, .02); s.lineTo(1.1, .42); s.lineTo(.5, .85); s.lineTo(.26, .85); s.quadraticCurveTo(0, .55, -.26, .85); s.lineTo(-.5, .85); s.lineTo(-1.1, .42); s.lineTo(-.85, .02); s.lineTo(-.55, .2); return group(slab(s, .22, .1, '#7e57f2', [0, 0, 0]), star('#ffc21f', [0, -.12, .26], .32)); },
  tidur: () => group(moon(), star('#fff0a8', [.62, .5, .1], .26, [0, 0, .3]), star('#fff0a8', [.35, -.02, .2], .16, [0, 0, -.2])),
  bintang: () => group(star('#ffc21f'), eyes(.25, .05, .24, 1.15), smile(-.12, .27, .13), [-1, 1].map(i => ball('#ff8d5c', [i * .42, -.12, .2], [.09, .06, .04]))),
  tv: () => group(box(1.9, 1.4, .75, '#ff7a2f', [0, .8, 0], undefined, .2), box(1.35, 1.02, .1, '#2a1b45', [-.17, .8, .36], undefined, .1), box(1.22, .9, .08, '#5bd0f5', [-.17, .8, .4], undefined, .08, { emissive: '#1a90c0', emissiveIntensity: .35 }), star('#fff', [-.17, .8, .46], .27), cyl(.1, .1, .1, '#fff3d9', [.72, 1.1, .4], [Math.PI / 2, 0, 0]), cyl(.1, .1, .1, '#fff3d9', [.72, .8, .4], [Math.PI / 2, 0, 0]), ...[-1, 1].flatMap(i => [pill(.035, .62, '#5d4a7a', [i * .28, 1.78, 0], [0, 0, -i * .6]), ball('#ffc21f', [i * .47, 2.06, 0], .09), pill(.08, .14, '#5d4a7a', [i * .6, .06, 0])])),
  game: () => group(box(1.9, .95, .46, '#7e57f2', [0, 0, 0], undefined, .22), ...[-1, 1].map(i => ball('#7e57f2', [i * .74, -.32, .02], [.38, .52, .27], [0, 0, i * .35])), box(.52, .17, .12, '#fff', [-.52, .12, .26], undefined, .05), box(.17, .52, .12, '#fff', [-.52, .12, .26], undefined, .05), ball('#ff4f6d', [.7, .12, .25], [.12, .12, .09]), ball('#ffc21f', [.5, .3, .25], [.12, .12, .09]), ball('#4fe08a', [.5, -.06, .25], [.12, .12, .09]), ball('#3fc1ff', [.3, .12, .25], [.12, .12, .09])),
  coklat: () => group(box(1.3, 1.1, .24, '#6b3416', [0, .75, 0], undefined, .06), ...[0, 1, 2].flatMap(x => [0, 1].map(y => box(.36, .42, .16, '#87451f', [-.4 + x * .4, .53 + y * .47, .1], undefined, .06))), box(1.42, 1.05, .34, '#e8344f', [0, -.12, 0], undefined, .06), box(1.44, .3, .36, '#ffc21f', [0, -.12, 0], undefined, .04), ...[...Array(6)].map((_, i) => mesh(new T.ConeGeometry(.13, .22, 4), '#dfe5ef', [-.58 + i * .232, .48, .06], [1, 1, .8], [0, Math.PI / 4, 0], { metalness: .5, roughness: .3 }))).rotateZ(-.18),
  taman: () => group(box(1.9, .16, 1.2, '#5dbf4a', [0, 0, 0], undefined, .07), box(.55, .12, 1.65, '#ff4f6d', [.3, .62, 0], undefined, .05).rotateY(Math.PI / 2).rotateX(.62), ...[-1, 1].flatMap(i => [box(.1, .2, 1.7, '#ffc21f', [.3, .7, i * .3], undefined, .04).rotateY(Math.PI / 2).rotateX(.62), cyl(.06, .06, 1.25, '#29a9f2', [-.5, .65, i * .3]), cyl(.06, .06, 1.25, '#29a9f2', [-.9, .65, i * .3])]), ...[.35, .65, .95].map(y => cyl(.045, .045, .6, '#fff', [-.9, y, 0], [Math.PI / 2, 0, 0])), box(.55, .1, .7, '#7e57f2', [-.7, 1.16, 0], undefined, .04), mesh(new T.ConeGeometry(.55, .45, 4), '#ffc21f', [-.7, 1.78, 0], 1, [0, Math.PI / 4, 0]), ...[-1, 1].flatMap(i => [-.5, -.9].map(x => cyl(.04, .04, .45, '#29a9f2', [x, 1.4, i * .28])))),
  aiskrim: () => group(mesh(new T.ConeGeometry(.5, 1.3, 36), '#e5a04a', [0, -.35, 0], 1, [Math.PI, 0, 0]), ring(.48, .09, '#f3bd6c', [0, .28, 0], [Math.PI / 2, 0, 0]), ball('#ff7fae', [0, .55, 0], .58), ball('#fff3dc', [0, 1.18, 0], .46), ball('#e8243f', [.05, 1.7, 0], .15, undefined, { roughness: .15 }), ...[['#3fc1ff', -.2, 1.36, .36], ['#ffc21f', .2, 1.2, .43], ['#7e57f2', -.02, 1.08, .46], ['#4fe08a', -.34, .72, .46], ['#ffe14d', .3, .62, .49]].map(([c, x, y, z], i) => pill(.03, .1, c, [x, y, z], [0, 0, i]))),
  hadiah: () => group(box(1.4, 1.05, 1.4, '#29a9f2', [0, .5, 0]), box(1.55, .34, 1.55, '#4fc3ff', [0, 1.1, 0]), box(.3, 1.08, 1.45, '#ffc21f', [0, .5, 0], undefined, .03), box(1.45, 1.08, .3, '#ffc21f', [0, .5, 0], undefined, .03), box(.32, .38, 1.6, '#ffd54f', [0, 1.1, 0], undefined, .03), box(1.6, .38, .32, '#ffd54f', [0, 1.1, 0], undefined, .03), ...[-1, 1].map(i => ring(.26, .1, '#ffc21f', [i * .27, 1.5, 0], [0, 0, i * .5])), ball('#ffd54f', [0, 1.4, 0], .15)),
  api: () => group(slab(flame(.95, 2), .24, .16, '#ff5a1f', [0, 0, 0], 1, undefined, { emissive: '#e02800', emissiveIntensity: .25 }), slab(flame(.6, 1.2), .1, .1, '#ffc21f', [0, -.3, .24], 1, undefined, { emissive: '#ff9d00', emissiveIntensity: .35 }), eyes(.22, -.4, .42, 1.1), smile(-.56, .43, .12)),
  roda: () => group(ring(1, .07, '#ff4f6d', [0, 0, 0]), ring(.55, .045, '#ffc21f', [0, 0, 0]), ...[0, 1, 2, 3].map(i => cyl(.035, .035, 2, '#fff', [0, 0, 0], [0, 0, i * Math.PI / 4])), ball('#ffc21f', [0, 0, .08], .16), ...[...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return group(box(.32, .24, .3, ['#29a9f2', '#ffc21f', '#7e57f2', '#4fc95a'][i % 4], [0, -.16, 0], undefined, .07), mesh(new T.ConeGeometry(.23, .16, 20), '#fff', [0, .05, 0])).translateX(Math.cos(a)).translateY(Math.sin(a)).translateZ(.12); }), ...[-1, 1].map(i => cyl(.06, .08, 1.5, '#5d4a7a', [i * .38, -.72, -.14], [0, 0, i * .52])), box(1.7, .16, .6, '#5dbf4a', [0, -1.42, 0], undefined, .06)),
  basikal: () => { const bar = (a, b, r, c) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return cyl(r, r, d, c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2]); }, c = '#ff4f6d', A = [-.85, 0], C = [-.1, 0], S = [-.35, .75], H = [.62, .72], F = [.88, 0]; return group(...[A, F].flatMap(p => [ring(.52, .09, '#33244d', [p[0], 0, 0]), ring(.42, .03, '#dfe5ef', [p[0], 0, 0]), ball('#ffc21f', [p[0], 0, 0], .1), ...[0, 1, 2].map(i => cyl(.013, .013, .84, '#dfe5ef', [p[0], 0, 0], [0, 0, i * 1.047]))]), bar(A, C, .055, c), bar(A, S, .055, c), bar(C, S, .06, c), bar(S, H, .06, c), bar(C, H, .06, c), bar(F, [.55, 1], .06, c), box(.5, .12, .26, '#33244d', [-.4, .86, 0], undefined, .05), cyl(.05, .05, .7, '#33244d', [.54, 1.02, 0], [Math.PI / 2, 0, 0]), box(.4, .3, .42, '#ffc21f', [.86, .82, 0], undefined, .05), ball('#7e57f2', [-.1, 0, .08], .12)); },
  kek: () => group(cyl(1.15, 1.15, .1, '#fff', [0, 0, 0]), cyl(.95, .95, .55, '#ff8fb8', [0, .32, 0]), cyl(.62, .62, .5, '#fff3dc', [0, .84, 0]), ...[...Array(12)].map((_, i) => ball('#fff', [Math.sin(i * .5236) * .92, .6, Math.cos(i * .5236) * .92], .13)), ...[...Array(8)].map((_, i) => ball('#ff5a7e', [Math.sin(i * .785) * .58, 1.1, Math.cos(i * .785) * .58], .11)), ...[[-.25, 0, '#29a9f2'], [.25, 0, '#7e57f2'], [0, .2, '#ffc21f']].flatMap(([x, z, c]) => [cyl(.05, .05, .42, c, [x, 1.28, z]), ball('#ff9d1e', [x, 1.6, z], [.07, .12, .07], undefined, { emissive: '#ff7a00', emissiveIntensity: .8 })])),
  epal: () => group(ball('#ea2f3b', [-.22, 0, 0], [.62, .74, .7]), ball('#ea2f3b', [.22, 0, 0], [.62, .74, .7]), cyl(.045, .06, .4, B, [0, .82, 0], [0, 0, -.15]), leaf([.27, .9, 0], [0, .3, .4])),
  oren: () => group(ball('#ff931f', [0, 0, 0], .78, undefined, { roughness: .7 }), ball('#3a8c3c', [0, .76, 0], [.09, .05, .09]), leaf([.24, .84, 0], [0, .3, .3])),
  strawberi: () => group(mesh(new T.LatheGeometry([[0, -.95], [.2, -.86], [.45, -.5], [.64, -.05], [.66, .25], [.5, .5], [0, .58]].map(p => new T.Vector2(...p)), 40), '#ee2d4a', [0, 0, 0]), ...[[-.3, .2, .57], [.1, .28, .63], [.42, .1, .47], [-.1, -.1, .6], [.25, -.25, .5], [-.35, -.22, .43], [.02, -.5, .42], [0, -.75, .25]].map(p => ball('#ffe07a', p, [.035, .055, .025])), star('#3faf46', [0, .56, 0], [.55, .55, .5], [-Math.PI / 2, 0, .3]), cyl(.05, .05, .26, '#3faf46', [0, .74, 0])),
  pisang: () => group(...[0, .28].map((z, i) => group(ring(.85, .2, i ? '#ffc21f' : '#ffd83d', [0, 0, 0], undefined, 2.2), ball('#6b4a1f', [.85, 0, 0], [.12, .12, .12]), ball('#6b4a1f', [Math.cos(2.2) * .85, Math.sin(2.2) * .85, 0], [.15, .15, .15])).translateZ(-z).rotateZ(3.55 + i * .2))),
  kad: () => group(box(1.05, 1.4, .14, '#29a9f2', [-.38, 0, -.12], [0, 0, .22], .06), star('#fff', [-.4, 0, .0], .3, [0, 0, .22]), box(1.05, 1.4, .14, '#fffaf0', [.35, -.05, .12], [0, 0, -.18], .06), star('#ffc21f', [.35, -.05, .24], .34, [0, 0, -.18])),
  periksa: () => group(box(1.5, 1.95, .14, '#29a9f2', [0, 0, -.1], undefined, .06), box(1.28, 1.66, .06, '#fffdf6', [0, -.05, .02], undefined, .025), box(.6, .2, .16, '#ffc21f', [0, .9, .04], undefined, .06), ...[.42, .08, -.26].flatMap((y, i) => [pill(.035, .5, '#c9bfd8', [.16, y, .07], [0, 0, Math.PI / 2]), ball(['#2fb65a', '#2fb65a', '#ffc21f'][i], [-.38, y, .07], [.1, .1, .04])]), star('#ff4f6d', [.3, -.6, .14], .24), group(cyl(.1, .1, .95, '#ffbe1f', [0, .1, 0]), cyl(.102, .102, .12, '#ff6f8f', [0, .62, 0]), mesh(new T.CylinderGeometry(.1, .02, .22, 24), '#33244d', [0, -.48, 0])).rotateZ(-.55).translateX(.62).translateY(.1).translateZ(.26)),
  piala: () => group(mesh(new T.LatheGeometry([[0, .1], [.2, .14], [.5, .4], [.66, .85], [.7, 1.3], [.62, 1.3], [.56, .9], [0, .6]].map(p => new T.Vector2(...p)), 48), '#ffc21f', [0, .25, 0], 1, undefined, { metalness: .35, roughness: .26, side: T.DoubleSide }), ...[-1, 1].map(i => ring(.3, .07, '#ffc21f', [i * .74, 1.1, 0], undefined, 7, { metalness: .35, roughness: .26 })), cyl(.12, .16, .4, '#ffc21f', [0, .2, 0]), cyl(.46, .52, .28, '#7a4bf0', [0, -.08, 0]), star('#fff6cf', [0, 1.02, .66], .24)),
  simpan: () => group(box(1.9, 1.3, .3, '#ff9a1f', [0, .1, -.16], undefined, .1), box(.8, .3, .3, '#ff9a1f', [-.5, .82, -.16], undefined, .1), box(1.4, 1, .08, '#fffdf6', [.05, .28, .06], undefined, .03), box(1.96, 1.05, .22, '#ffc21f', [0, -.06, .22], undefined, .1), star('#fffdf6', [0, -.06, .38], .32)),
  kunci: () => group(ring(.36, .11, '#c3cbdc', [0, .52, 0], undefined, Math.PI, { metalness: .5, roughness: .3 }), ...[-1, 1].map(i => cyl(.11, .11, .3, '#c3cbdc', [i * .36, .38, 0], undefined, { metalness: .5, roughness: .3 })), box(1.15, .95, .45, '#ffb71c', [0, -.15, 0], undefined, .16), ball('#5b2c10', [0, -.08, .22], [.12, .12, .05]), box(.1, .3, .08, '#5b2c10', [0, -.24, .21], undefined, .03)),
  peti: () => chest(), 'peti-buka': () => { const c = chest(); c.getObjectByName('lid').rotation.x = -1.3; c.getObjectByName('gold').visible = true; return c; }, pagi: () => sun(), petang: () => group(at(sun(), [.35, .35, -.4], .75), at(cloud(), [-.15, -.35, .4], 1)), malam: () => moon(),
  ...Object.fromEntries([['#4fb83c', '#8be06a'], ['#1f9be8', '#7fd2ff'], ['#f47a1c', '#ffb566'], ['#7650ee', '#b9a2ff'], ['#f0407f', '#ff9cc2']].map((c, i) => ['lencana-' + i, () => badge(...c)])), 'lencana-tutup': () => group(badge('#a9b0c4', '#c9cfde', '#8f97ad', 0), at(ART.kunci(), [0, .02, .36], .52)),
  'topi-antena': () => hats.antena(), 'topi-parti': () => hats.parti(), 'topi-reben': () => hats.reben(), 'topi-koboi': () => hats.koboi(), 'topi-mahkota': () => hats.mahkota(),
  ...Object.fromEntries(Object.keys(KINDS).map(k => [k, () => head(k)])),
};
