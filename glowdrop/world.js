// World: one shattered sky-island with four biomes and a ruined city in the middle.
import * as THREE from 'three';
export const R = 150, CORE = 34;
const N = 210, W = 330, CS = W / N;
let seed = 7;
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y) {
  const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v;
}
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const BIOMES = [
  { name: 'Mossreach', c: '#6fd36b', map: '#5b6046' }, { name: 'Sunscar', c: '#ffc45e', map: '#a58a62' },
  { name: 'Cinderpit', c: '#ff6a4a', map: '#4a3a38' }, { name: 'Frostfang', c: '#9be8ff', map: '#b4babd' }, { name: 'The Relay', c: '#c9d2ff', map: '#6d6c69' }];
const CEN = [.785, 2.356, -2.356, -.785];
const CRATERS = Array.from({ length: 46 }, (_, i) => { const a = hash(i, 91) * 6.283, d = 22 + Math.sqrt(hash(i, 17)) * 108; return [Math.cos(a) * d, Math.sin(a) * d, 3.6 + hash(i, 5) * 4.2]; });
const dent = (x, z) => { let h = 0; for (const c of CRATERS) { const dx = x - c[0], dz = z - c[1], q = Math.sqrt(dx * dx + dz * dz) / c[2]; if (q < 1.5) h += q < 1 ? c[2] * .3 * (q * q * 1.25 - 1) : c[2] * .075 * Math.pow(1 - (q - 1) / .5, 2); } return h; };
export const VOL = [-68, -72], LAVA = 3.4, LAKE = 6;
function weights(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x) + (noise(x / 24 + 9, z / 24) - .5) * .6, w = []; let s = 0;
  for (let i = 0; i < 4; i++) { let d = Math.abs(a - CEN[i]); if (d > Math.PI) d = 2 * Math.PI - d; w[i] = ss(.95, .62, d) + 1e-4; s += w[i]; }
  for (let i = 0; i < 4; i++) w[i] /= s;
  w[4] = ss(CORE + 12, CORE, r + (noise(x / 9, z / 9) - .5) * 5); return w;
}
export function biomeAt(x, z) { const w = weights(x, z); if (w[4] > .5) return 4; let m = 0; for (let i = 1; i < 4; i++) if (w[i] > w[m]) m = i; return m; }
function rawH(x, z) {
  const w = weights(x, z), r = Math.hypot(x, z), n1 = noise(x / 34, z / 34), n2 = noise(x / 11 + 40, z / 11);
  const vd = Math.hypot(x - VOL[0], z - VOL[1]);
  let vol = Math.max(0, 36 * Math.pow(Math.max(0, 1 - vd / 44), 1.35)); if (vd < 12) vol = Math.min(vol, 15 + vd * .75);
  const h0 = 3 + n1 * 11 + n2 * 2.5, h1 = 3 + Math.abs(Math.sin(x * .055 + n1 * 5 + z * .02)) * 7 + n2 * 1.5;
  const h2 = 1.2 + n1 * 7 + n2 * 3 + vol; const t = noise(x / 30 + 80, z / 30) * 5; const h3 = Math.max(LAKE, 2 + (Math.floor(t) + ss(.35, .65, t % 1)) * 4.2 + n2);
  let h = h0 * w[0] + h1 * w[1] + h2 * w[2] + h3 * w[3]; h = h * (1 - w[4]) + 7 * w[4]; if (r < R - 16 && vd > 46 && w[3] < .5 && (w[2] < .4 || h > LAVA + 3.5)) h += dent(x, z) * (1 - w[4] * .75);
  if (r > R - 14) h -= Math.pow((r - R + 14) / 14, 2) * 13; return h;
}
const H = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = rawH(i * CS - W / 2, j * CS - W / 2);
export function height(x, z) {
  if (x * x + z * z > (R + 1) * (R + 1)) return -999;
  const u = (x + W / 2) / CS, v = (z + W / 2) / CS, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * (N + 1) + i;
  const h00 = H[k], h10 = H[k + 1], h01 = H[k + N + 1], h11 = H[k + N + 2];
  return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
export const lavaAt = (x, y, z) => { if (y > 24) return false; const vd = Math.hypot(x - VOL[0], z - VOL[1]); if (vd < 9) return y < 19.2; return y < LAVA + .5 && x * x + z * z < (R - 18) * (R - 18) && height(x, z) < LAVA && weights(x, z)[2] > .6; };
const onLake = (x, z) => height(x, z) < LAKE + .12 && weights(x, z)[3] > .8;

// ---- collision shapes -------------------------------------------------------
const shapes = [], G = 12, GN = 80, grid = Array.from({ length: GN * GN }, () => []);
const gi = v => Math.min(GN - 1, Math.max(0, Math.floor(v / G + GN / 2)));
function reg(s, x, z, r) { shapes.push(s); for (let j = gi(z - r - 1); j <= gi(z + r + 1); j++) for (let i = gi(x - r - 1); i <= gi(x + r + 1); i++) grid[j * GN + i].push(s); }
const near = (x, z) => grid[gi(z) * GN + gi(x)];
function inside(s, x, y, z) {
  const dx = x - s.x, dy = y - s.y, dz = z - s.z;
  if (s.t === 0) { if (Math.abs(dy) > s.hy) return false; const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c; return Math.abs(lx) < s.hx && Math.abs(lz) < s.hz; }
  if (s.t === 1) { if (dy < 0 || dy > s.h) return false; const r = s.r + (s.r2 - s.r) * dy / s.h; return dx * dx + dz * dz < r * r; }
  return dx * dx + dy * dy + dz * dz < s.r * s.r;
}
export function solid(x, y, z) { if (y < height(x, z)) return true; const l = near(x, z); for (let i = 0; i < l.length; i++) if (inside(l[i], x, y, z)) return true; return false; }
const nrm = new THREE.Vector3();
// Pushes sphere p (radius r) out of the world. Returns the strongest contact normal, or null.
export function collide(p, r, out) {
  let hit = 0; out.set(0, 0, 0);
  for (let it = 0; it < 2; it++) {
    const h = height(p.x, p.z);
    if (p.y - r < h + 2 && h > -900) {
      const e = .6; nrm.set(height(p.x - e, p.z) - height(p.x + e, p.z), 2 * e, height(p.x, p.z - e) - height(p.x, p.z + e)); if (Math.abs(nrm.x) > 50 || Math.abs(nrm.z) > 50) nrm.set(0, 1, 0); nrm.normalize();
      const d = (p.y - h) * nrm.y; if (d < r) { p.addScaledVector(nrm, Math.min(r - d, 3)); if (p.y < h) p.y = h + .05; out.add(nrm); hit++; }
    }
    const l = near(p.x, p.z);
    for (let k = 0; k < l.length; k++) {
      const s = l[k], dx = p.x - s.x, dy = p.y - s.y, dz = p.z - s.z; let nx = 0, ny = 0, nz = 0, d;
      if (s.t === 0) {
        const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c, ax = Math.abs(lx) - s.hx, ay = Math.abs(dy) - s.hy, az = Math.abs(lz) - s.hz;
        if (ax > r || ay > r || az > r) continue; let mx = 0, mz = 0;
        if (ax < 0 && ay < 0 && az < 0) { if (ay > ax && ay > az) { ny = Math.sign(dy); d = ay; } else if (ax > az) { mx = Math.sign(lx); d = ax; } else { mz = Math.sign(lz); d = az; } }
        else { const qx = Math.max(ax, 0) * Math.sign(lx), qy = Math.max(ay, 0) * Math.sign(dy), qz = Math.max(az, 0) * Math.sign(lz); d = Math.hypot(qx, qy, qz); if (d >= r || d < 1e-6) continue; mx = qx / d; ny = qy / d; mz = qz / d; }
        nx = mx * s.c + mz * s.s; nz = -mx * s.s + mz * s.c;
      } else if (s.t === 1) {
        if (dy < -r || dy > s.h + r) continue; const rad = s.r + (s.r2 - s.r) * Math.min(1, Math.max(0, dy / s.h)), q = Math.hypot(dx, dz) || 1e-4, ar = q - rad; if (ar > r) continue;
        const ay = Math.abs(dy - s.h / 2) - s.h / 2;
        if (ay < 0) { if (ar < 0 && ay > ar) { ny = Math.sign(dy - s.h / 2); d = ay; } else { const sl = (s.r - s.r2) / s.h, m = Math.hypot(1, sl); nx = dx / q / m; nz = dz / q / m; ny = sl / m; d = ar / m; } }
        else if (ar < 0) { ny = Math.sign(dy - s.h / 2); d = ay; } else { d = Math.hypot(ar, ay); if (d >= r) continue; nx = dx / q * ar / d; nz = dz / q * ar / d; ny = ay / d * Math.sign(dy - s.h / 2); }
      } else { const q = Math.hypot(dx, dy, dz) || 1e-4; d = q - s.r; if (d > r) continue; nx = dx / q; ny = dy / q; nz = dz / q; }
      if (d < r) { const m = r - d; p.x += nx * m; p.y += ny * m; p.z += nz * m; out.x += nx; out.y += ny; out.z += nz; hit++; }
    }
  }
  if (!hit) return false; if (out.lengthSq() < 1e-4) out.set(0, 1, 0); out.normalize(); out.ice = onLake(p.x, p.z) && out.y > .8; return true;
}
export function ray(o, d, max, step = .4) {
  let t = 0; for (; t < max; t += step) { const y = o.y + d.y * t; if (y > 75 && d.y > 0 && o.z < 230) return max; if (solid(o.x + d.x * t, y, o.z + d.z * t)) { let a = Math.max(0, t - step), b = t; for (let i = 0; i < 5; i++) { const m = (a + b) / 2; if (solid(o.x + d.x * m, o.y + d.y * m, o.z + d.z * m)) b = m; else a = m; } return a; } } return max;
}

// ---- static geometry batching ----------------------------------------------
const hsl = {}, chunks = {}, col = new THREE.Color(), mtx = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), v3 = new THREE.Vector3(), nm = new THREE.Matrix3();
function put(geo, x, y, z, sx, sy, sz, rx, ry, rz, color, glow = 0, jit = .08, ao = 1) {
  const g = geo.index ? (geo.__f ||= geo.toNonIndexed()) : geo; if (!g.__n) { g.computeVertexNormals(); g.__n = 1; }
  const k = Math.floor((x + 165) / 66) + '_' + Math.floor((z + 165) / 66), c = chunks[k] ||= { p: [], n: [], c: [], g: [] };
  mtx.compose(v3.set(x, y, z), q4.setFromEuler(eu.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz)); nm.getNormalMatrix(mtx); col.set(color); if (!glow) { col.getHSL(hsl); col.setHSL(hsl.h, hsl.s * (z > 235 ? .5 : .42), hsl.l * (z > 235 && z < 300 ? .8 : .66)); } const j = 1 + (rnd() - .5) * jit * 2;
  const P = g.attributes.position, Q = g.attributes.normal;
  for (let i = 0; i < P.count; i++) { v3.fromBufferAttribute(P, i); const sh = glow ? 1 : j * (ao ? .74 + .26 * Math.min(1, Math.max(0, v3.y + .5)) : 1); v3.applyMatrix4(mtx); c.p.push(v3.x, v3.y, v3.z); v3.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize(); c.n.push(v3.x, v3.y, v3.z); c.c.push(col.r * sh, col.g * sh, col.b * sh); c.g.push(glow); }
}
const BOX = new THREE.BoxGeometry(1, 1, 1), ICO = new THREE.IcosahedronGeometry(1, 1), ICO0 = new THREE.IcosahedronGeometry(1, 0), CONE = new THREE.ConeGeometry(1, 1, 5), cyls = {};
const CYL = (n, t) => cyls[n + '_' + t.toFixed(2)] ||= new THREE.CylinderGeometry(t, 1, 1, n);
function box(x, y, z, hx, hy, hz, yaw, color, o = {}) { if (!o.ghost) reg({ t: 0, x, y, z, hx, hy, hz, c: Math.cos(yaw), s: Math.sin(yaw) }, x, z, Math.hypot(hx, hz)); put(BOX, x, y, z, hx * 2, hy * 2, hz * 2, 0, yaw, 0, color, o.glow || 0); }
function cyl(x, y, z, r, h, r2, color, n = 8, o = {}) { if (!o.ghost) reg({ t: 1, x, y, z, r, r2, h }, x, z, Math.max(r, r2)); put(CYL(n, r2 / r), x, y + h / 2, z, r, h, r, 0, rnd() * 6, 0, color, o.glow || 0); }
function ball(x, y, z, r, color, o = {}) { if (!o.ghost) reg({ t: 2, x, y, z, r: r * .92 }, x, z, r); put(ICO, x, y, z, r, r * (o.sq || 1), r, rnd() * 3, rnd() * 6, 0, color, o.glow || 0); }

export const fires = [], chests = [], floor = [], pads = [], spots = [];
const taken = []; const free = (x, z, r) => taken.every(t => Math.hypot(t[0] - x, t[1] - z) > t[2] + r);
function find(b, r, minR = CORE + 14, maxR = R - 18, ok) { for (let i = 0; i < 300; i++) { const a = CEN[b] + (rnd() - .5) * 1.35, d = Math.sqrt(minR * minR + rnd() * (maxR * maxR - minR * minR)), x = Math.cos(a) * d, z = Math.sin(a) * d; if (biomeAt(x, z) !== b || !free(x, z, r) || (ok && !ok(x, z))) continue; if (b === 2 && (height(x, z) < LAVA + .8 || Math.hypot(x - VOL[0], z - VOL[1]) < 40)) continue; taken.push([x, z, r]); return [x, height(x, z), z]; } return null; }
const low = (x, z, r) => Math.min(height(x, z), height(x + r, z), height(x - r, z), height(x, z + r), height(x, z - r));
const high = (x, z, r) => Math.max(height(x, z), height(x + r, z), height(x - r, z), height(x, z + r), height(x, z - r));
function chest(x, y, z, yaw = rnd() * 6) { chests.push({ x, y, z, yaw }); }

function hut(b, wall, roof, trim) {
  const p = find(b, 9); if (!p) return; const [x, , z] = p, y = high(x, z, 5), lo = low(x, z, 6), yaw = Math.floor(rnd() * 8) * Math.PI / 4, c = Math.cos(yaw), s = Math.sin(yaw), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const B = (lx, ly, lz, hx, hy, hz, cl, o) => { const [a, d] = at(lx, lz); box(a, y + ly, d, hx, hy, hz, yaw, cl, o); };
  box(x, (y + lo) / 2 - .4, z, 5.4, (y - lo) / 2 + .7, 4.9, yaw, trim);
  const col1 = (lx, lz, hx, hz, full) => { const h = full ? 4.6 : 1 + rnd() * rnd() * 3.8; B(lx, .2 + h / 2, lz, hx, h / 2, hz, wall); };
  for (let i = 0; i < 8; i++) { const lx = -4.35 + i * 1.243; col1(lx, -4.4, .63, .25, lx < .8); if (Math.abs(lx) > 1.9) col1(lx, 4.4, .63, .25, lx < .8 && rnd() < .8); } for (let i = 0; i < 7; i++) { const lz = -3.75 + i * 1.25; col1(-4.8, lz, .25, .64, true); if (Math.abs(lz) > 1.3) col1(4.8, lz, .25, .64, false); }
  B(-2.3, 4.95, -.1, 2.9, .2, 4.8, roof); B(.9, 4.95, -2.6, .7, .2, 2.1, roof); B(-4, 5.35, -3, .9, .3, .9, wall); for (let i = 0; i < 9; i++) { const [a, d] = at(rnd() * 9 - 2.5, rnd() * 11 - 5.5), q = .2 + rnd() * .55; put(ICO0, a, y + .3, d, q, q * .6, q * .8, rnd() * 3, rnd() * 6, 0, rnd() < .5 ? wall : roof); }
  for (let i = 0; i < 4; i++) { const [a, d] = at(1.5 + rnd() * 3, -4.3 + (i % 2) * 8.6); put(BOX, a, y + 2.6 + rnd(), d, .05, 1.6 + rnd(), .05, rnd() - .5, 0, rnd() - .5, '#7a4a30'); } B(-1.2, 1.1, 4.62, .5, .8, .04, '#1a1614', { ghost: 1 }); if (rnd() < .45) fires.push([...at(3, 0), y + .4, 1].slice(0, 2).concat(y + .4, 1));
  const [cx, cz] = at(-3, -2.8); chest(cx, y + .3, cz, yaw); const [fx, fz] = at(2.5, 1); floor.push([fx, y + .5, fz]); spots.push([x, y, z]);
}
function pad(x, z, y = height(x, z), pow = 24) { pads.push({ x, y, z, pow }); cyl(x, y - .5, z, 2.1, .7, 1.9, '#30345c', 10); cyl(x, y + .2, z, 1.5, .08, 1.5, '#4dffd2', 10, { ghost: 1, glow: 1 }); taken.push([x, z, 4]); }


// ---- the Lantern: the ship you wake up in -----------------------------------
const SY = 80; export const SHIP = { y: SY, spawn: [0, SY + 1, 268], stage: [0, 1, 2, 3, 4, 5, 6].map(i => [5.94 - i * 1.98, SY + .35, 284.5]), models: [0, 1, 2, 3, 4, 5, 6].map(i => [-19.6, SY + .33, 283.82 - i * 1.97]), armour: [0, 1, 2, 3, 4].map(i => [-9 - i * 2, SY + .5, 284.6]), till: [-9.6, SY + 1.2, 272.2], staff: [0, 1, 2, 3, 4].map(i => [20.83, SY + 2, 273.2 + i * 2.35]), rpg: [12, SY + 1.5, 284], pc: [4.7, SY, 271], mirror: [-17, SY + .5, 260], helm: [3.4, SY + 1, 252.6], ch: [], icons: [] };
for (let i = 0; i < 5; i++) SHIP.ch.push([20.6, SY, 254.2 + i * 2.9]);
for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) SHIP.icons.push([-23.62, SY + 3.35 - r * 1.62, 253.7 + i * 1.575, Math.PI / 2]);
for (let i = 0; i < 6; i++) SHIP.icons.push([-21.6 + i * 1.9, SY + 2.6, 252.38, 0]); for (let i = 0; i < 6; i++) SHIP.icons.push([-21.6 + i * 1.9, SY + 2.6, 267.62, Math.PI]);
function shipBuild(scene) {
  const y = SY, H = 5.6, hull = '#e4e6f5', tr = '#5a62a6', fl = '#4a5088', mint = '#4dffd2', B = (x, yy, z, a, b, c, col, o) => box(x, y + yy, z, a, b, c, 0, col, o), G = (x, yy, z, a, b, c, col) => B(x, yy, z, a, b, c, col, { ghost: 1, glow: .9 });
  B(0, -.3, 260, 10.4, .3, 12.4, fl); B(-17.2, -.3, 260, 7, .3, 8.4, fl); B(17.2, -.3, 260, 7, .3, 8.4, fl); B(0, -.3, 279, 7.4, .3, 7.4, fl);
  B(0, H + .3, 260, 10.4, .3, 12.4, hull); B(-17.2, H + .3, 260, 7, .3, 8.4, hull); B(17.2, H + .3, 260, 7, .3, 8.4, hull); B(0, H + .3, 279, 7.4, .3, 7.4, hull);
  for (const s of [-1, 1]) {
    B(s * 10.2, H / 2, 252.9, .2, H / 2, 5.1, hull); B(s * 10.2, H / 2, 267.1, .2, H / 2, 5.1, hull); B(s * 10.2, 4.75, 260, .2, .85, 2, hull); B(s * 24.1, H / 2, 260, .3, H / 2, 8.4, hull); B(s * 17.2, H / 2, 251.9, 7, H / 2, .3, hull); B(s * 17.2, H / 2, 268.1, 7, H / 2, .3, hull);
    B(s * 6.2, H / 2, 272.2, 4.1, H / 2, .2, hull); B(s * 7.2, H / 2, 273.9, .2, H / 2, 1.7, hull); B(s * 7.2, H / 2, 282.7, .2, H / 2, 3.3, hull); B(s * 7.2, 4.75, 277.5, .2, .85, 1.9, hull);
    B(s * 14.3, -.3, 278, 7.1, .3, 7.9, fl); B(s * 14.3, H + .3, 278, 7.1, .3, 7.9, hull); B(s * 21.3, H / 2, 278, .2, H / 2, 7.9, hull); B(s * 14.3, H / 2, 270.2, 7.1, H / 2, .2, hull); B(s * 14.3, H / 2, 285.8, 7.1, H / 2, .2, hull); G(s * 14, 5.5, 278, 3.4, .06, .3, '#fff1d6'); G(s * 6.96, 3.98, 277.5, .05, .07, 1.9, s < 0 ? '#ffcf4a' : '#ff5a5a'); G(s * 9.96, 4.9, 253, .04, .06, 4.8, mint); G(s * 9.96, 4.9, 267, .04, .06, 4.8, mint); G(s * 9.95, 3.98, 260, .05, .07, 2, s < 0 ? '#ff8fb8' : '#7dfcff'); G(s * 2.6, .02, 262, .06, .03, 9.6, mint); G(s * 9.7, .5, 253, .02, .04, 4.6, '#7dfcff');
    B(s * 6.6, H / 2, 247.8, 3.4, .3, .25, tr); B(s * 3.4, H / 2, 247.9, .16, H / 2, .2, tr); B(s * 8.6, H / 2, 247.9, 1.7, H / 2, .2, hull); B(s * 6.4, .45, 250.6, 1, .45, .8, tr); B(s * 25.5, 2, 260, .9, 1.4, 6, tr);
    cyl(s * 7, y, 263.2, .42, H, .42, tr, 8); for (let k = 0; k < 4; k++) B(s * 7, 1 + k * 1.15, 263.2, .75, .09, .75, hull); 
  }
  B(0, 4.75, 272.2, 2.2, .85, .2, hull); G(0, 3.98, 271.96, 2.2, .07, .05, '#ff7352'); B(0, H / 2, 286.2, 7.4, H / 2, .2, hull); B(0, .2, 247.9, 10, .2, .3, tr); B(0, 5.35, 247.9, 10, .25, .3, tr);
  reg({ t: 0, x: 0, y: y + H / 2, z: 247.9, hx: 10, hy: H / 2, hz: .15, c: 1, s: 0 }, 0, 247.9, 10); const gl = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 5), new THREE.MeshBasicMaterial({ color: '#8fd4ff', transparent: true, opacity: .07, depthWrite: false, side: 2 })); gl.position.set(0, y + 2.8, 247.9); scene.add(gl);
  // helm
  B(0, .5, 251, 2.5, .5, .7, tr); put(BOX, 0, y + 1.16, 251.1, 4.6, .1, 1.2, .35, 0, 0, '#23264f'); for (let i = 0; i < 6; i++) put(BOX, -1.9 + i * .76, y + 1.24, 251.12, .55, .08, .6, .35, 0, 0, [mint, '#ff7352', '#7dfcff', '#ffcf4a', '#ff8fb8', mint][i], .8); cyl(0, y, 253.4, .5, .7, .62, tr, 8);
  // drop bay, locker booth, mirror stand, story pods, crates
  B(0, .16, 284.4, 7, .16, 1.4, '#30345c'); G(0, .34, 283.05, 7, .03, .05, '#ff7352'); for (let i = 0; i < 7; i++) cyl(-5.94 + i * 1.98, y + .32, 284.5, .75, .06, .8, '#ffffff', 14, { ghost: 1, glow: .35 }); // team stage
  for (let i = 0; i < 7; i++) { cyl(-19.6, y, 272 + i * 1.97, .8, .3, .75, '#30345c', 12); cyl(-19.6, y + .3, 272 + i * 1.97, .62, .04, .62, '#ffcf4a', 12, { ghost: 1, glow: .7 }); } // shop mannequins
  for (let i = 0; i < 5; i++) { cyl(-17 + i * 2, y, 284.6, .6, .5, .5, tr, 10); } B(-9.6, .55, 272.2, 1.2, .55, .5, tr); B(-9.6, 1.12, 272.2, 1.3, .05, .6, hull);
  for (let i = 0; i < 5; i++) B(20.95, 2, 273.2 + i * 2.35, .1, .75, .85, tr); cyl(12, y, 284, .8, .9, .7, '#5a2020', 10); cyl(12, y + .9, 284, .55, .04, .55, '#ff5a5a', 10, { ghost: 1, glow: .9 });
  B(4.7, .5, 271.1, 1.7, .5, .55, tr); B(4.7, 2.1, 271.8, 1.35, .85, .12, '#23264f'); put(BOX, 4.7, y + 1.06, 270.75, 2.5, .08, .95, -.3, 0, 0, '#23264f'); // computer desk
  cyl(-17, y, 260, 1.6, .5, 1.4, '#30345c', 12); cyl(-17, y + .5, 260, 1.2, .05, 1.2, '#ff8fb8', 12, { ghost: 1, glow: .9 });
  SHIP.ch.forEach(([x, , z], i) => { cyl(x, y, z, .75, .85, .62, tr, 8); cyl(x, y + .85, z, .62, .06, .62, BIOMES[i].c, 8, { ghost: 1, glow: .9 }); });
  for (const [x, z, h, c] of [[-5.6, 271.1, .7, '#5d6aa5'], [-4.2, 271.3, .5, '#c77f4e']]) B(x, h, z, h, h, h, c);
  for (const z of [251, 257, 263, 269]) B(0, 5.4, z, 10, .16, .22, tr, { ghost: 1 }); for (const x of [-17, 17]) G(x, 5.5, 260, 4, .06, .3, '#fff1d6'); for (const z of [254, 266]) G(0, 5.5, z, 3, .06, .3, '#fff1d6'); G(0, 5.5, 279, 3, .06, .3, '#ffd9c4');
  put(CYL(6, .3), 0, y + 7.2, 268, 5, 2.6, 5, 0, 0, 0, tr); put(BOX, 0, y - 1.3, 262, 12, 1.4, 26, 0, 0, 0, tr);
}

// ---- the lab: dark corridors under the forest, on a 4 m grid ----------------
export const LAB = { map: `#######################
#1....#.....#...#....2#
#.....#.###.#.#.#.....#
#.T...D.#.....#.D...T.#
###D###.#.###.#.###D###
#.....#...#.#...#.....#
#.###.#####.#####.###.#
#.#.......#.#.......#.#
#.#.##.MMMMMMMMM.##.#.#
#...#..MMMMMMMMM..#...#
#.#.#..MMMMAMMMM..#.#.#
#.#....MMMMMMMMM....#.#
#.####.MMMMMMMMM.####.#
#....#.....#.....#....#
##D#.#####.#.#####.#D##
#......#...#...#......#
#.####.#.#####.#.####.#
#3...#.C.......C.#...4#
#.T..#.#.#####.#.#..T.#
#....D...#...#...D....#
########.#.E.#.########
########.......########
#######################`.split('\n'), ox: -44, oz: 330, cell: 4, buttons: [], floor: [] };
export const labPos = (c, r, y = .7) => [LAB.ox + c * 4, y, LAB.oz + r * 4], labCell = (x, z) => [Math.round((x - LAB.ox) / 4), Math.round((z - LAB.oz) / 4)], labOpen = (c, r) => { const k = LAB.map[r]?.[c]; return !!k && k !== '#' && k !== 'T' && k !== 'C'; };
export const bunker = {};
function labBuild() {
  const M = LAB.map, H = 4.2, B = (x, y, z, a, b, c, col, o) => box(x, y, z, a, b, c, 0, col, o), cx = LAB.ox + 44, cz = LAB.oz + 44; B(cx, -.3, cz, 46, .3, 46, '#5b6062'); B(cx, H + .3, cz, 46, .3, 46, '#4a4e50');
  for (let r = 0; r < M.length; r++) for (let c = 0; c < M[r].length; c++) { const k = M[r][c], [x, , z] = labPos(c, r); if (k === '#') { if (c && M[r][c - 1] === '#') continue; let e = c; while (M[r][e + 1] === '#') e++; B(x + (e - c) * 2, H / 2, z, (e - c) * 2 + 2, H / 2, 2, '#878d8c'); continue; }
    LAB.floor.push([c, r]); if ('1234'.includes(k)) LAB.buttons[+k - 1] = [x, 0, z]; if (k === 'E') LAB.entry = [x, .8, z]; if (k === 'A') LAB.arena = [x, .8, z];
    if (k === 'T') { cyl(x, 0, z, 1.1, .5, 1, '#3a4042', 12); cyl(x, .5, z, .85, 2.6, .85, '#3f9a5a', 12, { glow: .35 }); cyl(x, 3.1, z, 1.1, 1.1, 1.1, '#3a4042', 12); }
    if (k === 'C') { B(x, .5, z, 1.2, .5, .6, '#4c5254'); B(x - .4, 1.3, z, .45, .3, .06, '#15181a'); }
    if (k === 'D') { const v = M[r - 1]?.[c] === '#'; B(x, 3.7, z, v ? .5 : 2, .5, v ? 2 : .5, '#b08a2e'); for (const q of [-1, 1]) B(x + (v ? 0 : q * 1.75), 1.6, z + (v ? q * 1.75 : 0), .28, 1.6, .28, '#b08a2e'); }
    const h = hash(c, r); if (h < .16 && k === '.') put(BOX, x, H - .04, z, 1.6, .05, .25, 0, (c + r) % 2 * 1.57, 0, h < .05 ? '#ff5a4a' : '#d8ecff', h < .05 ? .9 : .55); if (h > .55 && h < .68) put(ICO0, x + (h - .6) * 20, .01, z + .6, .9 + h, .012, .7, 0, h * 60, 0, '#4a0c0a'); if (h > .8) for (let q = 0; q < 4; q++) put(ICO0, x + Math.sin(q * 7 + c) * 1.5, .08, z + Math.cos(q * 5 + r) * 1.5, .22, .12, .2, q, q, 0, '#6b7070'); if (h > .7 && h < .78 && M[r - 1]?.[c] === '#') { cyl(x - .9, 0, z - 1.35, .42, 1.1, .42, h > .74 ? '#7a5a1c' : '#34506a', 10); }
    if (M[r - 1]?.[c] === '#') { put(BOX, x, 3.55, z - 1.9, 4, .14, .14, 0, 0, 0, '#6f5038'); put(BOX, x, 3.2, z - 1.88, 4, .09, .09, 0, 0, 0, '#4c5254'); } if (M[r + 1]?.[c] === '#') put(BOX, x, .12, z + 1.95, 4, .24, .06, 0, 0, 0, '#3a4042'); }
}
function bunkerBuild() { // the way down, in the forest
  const p = find(0, 11, 58, R - 34) || find(0, 9) || [40, height(40, 60), 60]; const [x, , z] = p, y = high(x, z, 6), lo = low(x, z, 7), yaw = Math.atan2(-x, -z), L = (lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)], B = (lx, ly, lz, a, b, c, col, o) => { const [q, w] = L(lx, lz); box(q, y + ly, w, a, b, c, yaw, col, o); };
  B(0, (lo - y) / 2, 0, 6.4, (y - lo) / 2 + .3, 5.4, '#7d7b74'); B(-5, 2.2, -.5, .6, 2.2, 4.4, '#8a8780'); B(5, 2.2, -.5, .6, 2.2, 4.4, '#8a8780'); B(0, 2.2, -4.6, 5.6, 2.2, .5, '#8a8780'); B(-3.6, 2.2, 3.6, 2, 2.2, .5, '#8a8780'); B(3.6, 2.2, 3.6, 2, 2.2, .5, '#8a8780'); B(0, 3.9, 3.6, 1.7, .5, .5, '#8a8780'); B(0, 4.7, -.5, 6.2, .35, 5, '#6f6d67'); B(0, 1.7, 2.6, 1.6, 1.7, .1, '#08090a'); B(0, 3.62, 4.15, 1.1, .08, .05, '#ff4030', { ghost: 1, glow: 1 }); for (const s of [-1, 1]) B(s * 1.75, 1.7, 4.12, .12, 1.7, .08, '#c7a030', { ghost: 1 });
  const [dx, dz] = L(0, 5); bunker.door = [dx, y + .8, dz]; const [ox, oz] = L(0, 15); bunker.out = [ox, oz]; bunker.yaw = yaw;
}

export function build(scene) {
  shipBuild(scene); labBuild();
  // The Relay (city core)
  const y0 = 7; cyl(0, y0 - 1, 0, 9, 1.8, 8.4, '#4c5178', 12); cyl(0, y0 + .8, 0, 5, 1.6, 4.4, '#6a70a0', 12); cyl(0, y0 + 2.4, 0, 1.6, 9, .9, '#d8ddff', 8); cyl(0, y0 + 11, 0, 1.1, 1.6, 1.1, '#7dfcff', 8, { ghost: 1, glow: 1 });
  chest(3, y0 + 2.4, 0, 0); chest(-3, y0 + 2.4, 0, 3); taken.push([0, 0, 10]);
  const tw = ['#a39c90', '#8f8c88', '#a8937c', '#8b9298'];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283 + .2, d = 18 + (i % 3) * 6, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 5 + (i * 37 % 11) * 1.35, w = 2.6 + (i % 3) * .7, yaw = a + (i % 2) * .4, c = tw[i % 4]; taken.push([x, z, w + 2]);
    box(x, y0 + h / 2 - 1, z, w, h / 2 + 1, w, yaw, c); box(x, y0 + h + .15, z, w + .3, .25, w + .3, yaw, '#3b3f66'); box(x, y0 + h * .5, z, w + .25, .16, w + .25, yaw, '#3b3f66');
    for (let f = 0; f < Math.floor(h / 2.4); f++) for (let s = 0; s < 4; s++) for (const k of [-.55, .55]) { if (rnd() < .2) continue; const ya = yaw + s * Math.PI / 2, ox = Math.sin(ya) * (w + .03) + Math.cos(ya) * k * w, oz = Math.cos(ya) * (w + .03) - Math.sin(ya) * k * w, lit = rnd() < .07; put(BOX, x + ox, y0 + 1.4 + f * 2.4, z + oz, w * .62, 1.15, .06, 0, ya, 0, lit ? '#ffb464' : '#191b1e', lit ? .8 : 0); }
    for (let k = 0; k < 5; k++) { const ya = yaw + Math.floor(rnd() * 4) * Math.PI / 2, u = (rnd() - .5) * 1.5 * w; put(ICO0, x + Math.sin(ya) * (w + .02) + Math.cos(ya) * u, y0 + 1 + rnd() * (h - 1), z + Math.cos(ya) * (w + .02) - Math.sin(ya) * u, .4 + rnd() * .9, .4 + rnd() * .8, .12, 0, ya, 0, '#141210'); }
    for (let k = 0; k < 7; k++) { const e = Math.floor(rnd() * 4), u = (rnd() - .5) * 1.7 * w, q = .35 + rnd() * .5, hh = .3 + rnd() * rnd() * 2.6, lx = e < 2 ? (e ? 1 : -1) * (w - q * .5) : u, lz = e < 2 ? u : (e === 2 ? 1 : -1) * (w - q * .5); if (Math.hypot(lx, lz) < 1.6) continue; box(x + lx * Math.cos(yaw) + lz * Math.sin(yaw), y0 + h + hh, z - lx * Math.sin(yaw) + lz * Math.cos(yaw), q, hh, q, yaw, c); }
    for (let k = 0; k < 10; k++) { const a2 = rnd() * 6.28, d2 = w * 1.25 + rnd() * 1.8, q = .25 + rnd() * .65; put(ICO0, x + Math.cos(a2) * d2, y0 + .15, z + Math.sin(a2) * d2, q, q * .7, q, rnd() * 3, rnd() * 6, 0, c); } if (i % 3 === 1) fires.push([x + w * .4, z, y0 + h + .4, 1.5]);
    if (i % 2 === 0) chest(x, y0 + h + .4, z); else floor.push([x, y0 + h + .7, z]);
  }
  for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, d = 12 + rnd() * 26, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 1.6)) continue; taken.push([x, z, 1.6]); const s = .6 + rnd() * .8; box(x, height(x, z) + s, z, s, s, s, rnd() * 3, ['#c77f4e', '#5d6aa5', '#4f8f8a'][i % 3]); }
  pad(12, 9); pad(-13, -6);
  // Mossreach
  bunkerBuild();
  for (let i = 0; i < 4; i++) hut(0, '#b3a58e', '#6e6a62', '#8a8478'); pad(...((p) => [p[0], p[2]])(find(0, 4)));
  for (let i = 0; i < 62; i++) {
    const p = find(0, i < 30 ? 5 : 2.6); if (!p) break; const [x, y, z] = p, h = 10 + rnd() * 8, r = 1 + rnd() * .5; cyl(x, y - 1, z, r, h + 1, r * .3, i % 3 ? '#41342b' : '#2b2420', 9); if (i % 9 === 4) fires.push([x, z, y + .3, .7]);
    for (let b = 0; b < 3; b++) { const a = b * 2.1 + rnd(), l = 2 + rnd(); box(x + Math.cos(a) * l, y + h * (.35 + b * .18), z + Math.sin(a) * l, l, .22, .34, -a, '#86593c'); }
    for (let b = 0; b < 9; b++) { const a = rnd() * 6.28, l = 1.6 + rnd() * 2.6, yy = y + h * (.45 + rnd() * .52), t = .5 + rnd() * .5; put(CYL(5, .3), x + Math.sin(a) * Math.sin(t) * l * .5, yy + Math.cos(t) * l * .5, z + Math.cos(a) * Math.sin(t) * l * .5, .13, l, .13, t, a, 0, '#33291f'); }
  }
  for (let i = 0; i < 12; i++) { const p = find(0, 2.5); if (!p) break; const [x, y, z] = p, h = 1.6 + rnd() * 3; ball(x, y + h * .12, z, .9 + h * .35, '#7d776c', { sq: .8 }); }
  // Sunscar
  for (let i = 0; i < 4; i++) hut(1, '#cfae7e', '#a08562', '#b09468'); pad(...((p) => [p[0], p[2]])(find(1, 4)));
  { const p = find(1, 15, 80, 105); if (p) { const [x, , z] = p, y = low(x, z, 10); for (let i = 0; i < 6; i++) box(x, y + i * 2.1, z, 11 - i * 1.75, 1.05 + (i ? 0 : 2), 11 - i * 1.75, 0, i % 2 ? '#e3b469' : '#d29c56'); box(x, y + 13.1, z, 1.5, .9, 1.5, .78, '#4dffd2', { glow: .9 }); chest(x + 1.2, y + 11.6, z + 1.2); chest(x + 7.5, y + 5.4, z); spots.push([x, y, z]); } }
  for (let i = 0; i < 16; i++) { const p = find(1, 3.5); if (!p) break; let [x, y, z] = p; y -= 1.5; const n = 2 + Math.floor(rnd() * 4); for (let k = 0; k < n; k++) { const r = 2.5 - k * .28 + rnd() * .7, h = 2.2 + rnd() * 1.6; cyl(x + rnd() - .5, y, z + rnd() - .5, r, h, r * .88, ['#d98a4e', '#e8a55e', '#c97545'][k % 3], 7); y += h - .1; } }
  for (let i = 0; i < 4; i++) { const p = find(1, 6); if (!p) break; const [x, y, z] = p, a = rnd() * 3, c = Math.cos(a) * 4, s = -Math.sin(a) * 4; box(x + c, y + 3, z + s, 1, 4.5, 1, a, '#d9a05a'); box(x - c, y + 3, z - s, 1, 4.5, 1, a, '#d9a05a'); box(x, y + 7.9, z, 5.6, .7, 1.2, a, '#e8b56b'); }
  for (let i = 0; i < 22; i++) { const p = find(1, 1.6); if (!p) break; const [x, y, z] = p, h = 2 + rnd() * 2.4; cyl(x, y - .4, z, .5, h, .42, '#3f9a62', 7); box(x + .7, y + h * .45, z, .5, .2, .2, 0, '#3f9a62', { ghost: 1 }); box(x + 1.05, y + h * .62, z, .2, .5, .2, 0, '#46a86b', { ghost: 1 }); put(ICO0, x, y + h - .35, z, .26, .2, .26, 0, 0, 0, '#ff5f8f', .3); }
  // Cinderpit
  for (let i = 0; i < 3; i++) hut(2, '#5a4650', '#8e3a35', '#3d3038'); { const p = find(2, 4); if (p) pad(p[0], p[2], p[1], 30); }
  for (let i = 0; i < 20; i++) { const p = find(2, 4); if (!p) break; const [x, y, z] = p; for (let k = 0; k < 6; k++) { const a = k * 1.047, d = k ? 1.75 : 0; cyl(x + Math.cos(a) * d, y - 2, z + Math.sin(a) * d, 1, 3.4 + rnd() * 7, 1, ['#4b3a47', '#5b4450', '#3d313d'][k % 3], 6); } }
  for (let i = 0; i < 26; i++) { const p = find(2, 1.2); if (!p) break; put(CONE, p[0], p[1] + .4, p[2], .5, 1.8, .5, rnd() * .5, rnd() * 6, 0, '#ff8a3c', 1); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257, x = VOL[0] + Math.cos(a) * 13.5, z = VOL[1] + Math.sin(a) * 13.5; if (i % 2 === 0) chest(x, height(x, z) + .1, z); else floor.push([x, height(x, z) + .6, z]); }
  // Frostfang
  for (let i = 0; i < 4; i++) hut(3, '#b8bcc0', '#8b9096', '#9ba0a4'); { const p = find(3, 4); if (p) pad(p[0], p[2]); }
  for (let i = 0; i < 24; i++) { const p = find(3, 3, 48, R - 18, (x, z) => !onLake(x, z)); if (!p) break; const [x, y, z] = p, n = 1 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) cyl(x + (k ? rnd() * 3 - 1.5 : 0), y - 1, z + (k ? rnd() * 3 - 1.5 : 0), 1.7 - k * .45, 9 + rnd() * 6 - k * 3.5, .15, ['#a9e6ff', '#c9f1ff', '#7fcdf2'][k % 3], 6); }
  for (let i = 0; i < 18; i++) { const p = find(3, 3.4); if (!p) break; const [x, y, z] = p, h = 7 + rnd() * 5; cyl(x, y - .5, z, .5, 2.5, .45, '#6b5145', 6); for (let k = 0; k < 3; k++) { put(CONE, x, y + 2.6 + k * 2, z, 2.7 - k * .7, 3, 2.7 - k * .7, 0, k, 0, k % 2 ? '#8b948f' : '#3d4a40'); } reg({ t: 1, x, y: y + 1.2, z, r: 2.1, r2: .2, h: 7 }, x, z, 2.2); }
  for (let i = 0; i < 3; i++) { const p = find(3, 5); if (!p) break; ball(p[0], p[1] - .6, p[2], 3.6, '#f2fbff'); spots.push(p); floor.push([p[0], p[1] + 3.4, p[2]]); }
  // floating platforms
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5, d = 46 + (i % 2) * 24, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 32 + (i % 3) * 5, r = 5 + i % 3; cyl(x, y, z, r * .9, 1.6, r, BIOMES[biomeAt(x, z)].map, 9); put(CONE, x, y - 3, z, r * .9, 6.2, r * .9, Math.PI, 0, 0, '#6a5566'); chest(x, y + 1.6, z); floor.push([x + 2, y + 2.2, z + 1]); }
  // loose loot
  for (let b = 0; b < 4; b++) { for (let i = 0; i < 5; i++) { const p = find(b, 1.5); if (p) chest(...p); } for (let i = 0; i < 11; i++) { const p = find(b, 1); if (p) floor.push([p[0], p[1] + .5, p[2]]); } }
  for (let i = 0; i < 8; i++) { const a = i * .785 + .4, x = Math.cos(a) * 13, z = Math.sin(a) * 13; floor.push([x, height(x, z) + .5, z]); }

  // the war: wrecks, sandbags, wire, tank traps
  const spot = (b, rr) => { if (b < 4) return find(b, rr); for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, d = 13 + rnd() * 30, x = Math.cos(a) * d, z = Math.sin(a) * d; if (free(x, z, rr)) { taken.push([x, z, rr]); return [x, height(x, z), z]; } } return null; };
  const local = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; };
  const tank = (b, burn) => { const p = spot(b, 4.5); if (!p) return; const [x, y, z] = p, yaw = rnd() * 6.28, L = local(x, z, yaw), c = b === 3 ? '#8d9296' : b === 1 ? '#a08a5c' : '#6c7250', B = (lx, ly, lz, hx, hy, hz, cl, o) => { const [a, d] = L(lx, lz); box(a, y + ly, d, hx, hy, hz, yaw, cl, o); }; for (const s of [-1, 1]) { B(s * 1.45, .5, 0, .38, .55, 3.1, '#2c2a27'); for (let k = 0; k < 6; k++) { const [a, d] = L(s * 1.86, -2.4 + k * .96); put(CYL(10, 1), a, y + .42, d, .4, .1, .4, 0, yaw, Math.PI / 2, '#4a463f'); } B(s * 1.5, 1.1, 0, .45, .06, 3.2, c); } B(0, .95, 0, 1.15, .45, 2.9, c); { const [a, d] = L(0, 3); put(BOX, a, y + .95, d, 2.3, .1, 1.1, .8, yaw, 0, c); } const [tx, tz] = L(0, -.3); cyl(tx, y + 1.4, tz, 1.3, .8, .95, c, 10); const ty = yaw + rnd() * 1.6 - .8, q = 2.7; put(CYL(9, .85), tx + Math.sin(ty) * q, y + 1.72, tz + Math.cos(ty) * q, .13, 3.8, .13, 1.62, ty, 0, '#3b3a34'); cyl(tx, y + 2.2, tz, .4, .18, .36, '#3b3a34', 8, { ghost: 1 }); if (burn) fires.push([x, z, y + 1.6, 1.4]); };
  const car = (b, burn) => { const p = spot(b, 3); if (!p) return; const [x, y, z] = p, yaw = rnd() * 6.28, L = local(x, z, yaw), c = ['#6b3a26', '#54433a', '#3d4a52', '#7a6a4c'][Math.floor(rnd() * 4)], B = (lx, ly, lz, hx, hy, hz, cl, o) => { const [a, d] = L(lx, lz); box(a, y + ly, d, hx, hy, hz, yaw, cl, o); }; B(0, .62, 0, .95, .32, 2.1, c); B(0, 1.2, -.25, .8, .3, 1.05, '#1c1b1a', { ghost: 1 }); B(0, 1.52, -.25, .82, .05, 1, c); for (const sx of [-1, 1]) { for (const zz of [-1.25, .75]) B(sx * .78, 1.2, zz, .05, .32, .05, c, { ghost: 1 }); for (const zz of [-1.35, 1.35]) { if (rnd() < .25) continue; const [a, d] = L(sx * .95, zz); put(CYL(10, 1), a, y + .36, d, .36, .24, .36, 0, yaw, Math.PI / 2, '#1a1918'); } } if (burn) fires.push([...L(0, 1.3), y + .9, 1]); };
  const bags = b => { const p = spot(b, 3.6); if (!p) return; const [x, y, z] = p, y1 = rnd() * 6.28; for (let k = 0; k < 7; k++) { const a = y1 + (k - 3) * .36, bx = x + Math.sin(a) * 2.7, bz = z + Math.cos(a) * 2.7, by = height(bx, bz); box(bx, by + .5, bz, .5, .6, .3, a, '#8c7a58'); for (let q = 0; q < 4; q++) put(ICO, bx + (q % 2 ? .22 : -.22) * Math.cos(a), by + .16 + q * .3, bz - (q % 2 ? .22 : -.22) * Math.sin(a), .62, .19, .4, 0, a, 0, '#ab9a74'); } floor.push([x, y + .5, z]); };
  const trap = b => { const p = spot(b, 1.8); if (!p) return; const [x, y, z] = p, a = rnd() * 3; reg({ t: 1, x, y: y - .3, z, r: .75, r2: .5, h: 1.6 }, x, z, .8); for (const [rx, rz] of [[.75, .6], [-.75, .6], [0, -.95]]) put(BOX, x, y + .7, z, .16, 2.5, .16, rx, a, rz, '#6e4a34'); };
  const wire = b => { const p = spot(b, 3); if (!p) return; const [x, , z] = p, a = rnd() * 3, L = local(x, z, a); for (let k = 0; k < 5; k++) { const [px, pz] = L(k * 1.5 - 3, 0), py = height(px, pz); cyl(px, py - .3, pz, .06, 1.6, .05, '#4a3b2e', 5); if (k < 4) for (let q = 0; q < 3; q++) { const [mx, mz] = L(k * 1.5 - 2.25, 0); put(BOX, mx, height(mx, mz) + .35 + q * .4, mz, 1.6, .025, .025, 0, a, (rnd() - .5) * .3, '#5b5753'); } } };
  const block = b => { const p = spot(b, 2.4); if (!p) return; const [x, y, z] = p, a = rnd() * 3, L = local(x, z, a); for (let k = 0; k < 3; k++) { const [px, pz] = L(k * 1.9 - 1.9, rnd() * .5), py = height(px, pz); box(px, py + .15, pz, .88, .25, .38, a, '#9a958c'); box(px, py + .68, pz, .86, .34, .17, a, '#a5a097'); } };
  for (let b = 0; b < 5; b++) { for (let i = 0; i < (b === 4 ? 1 : 3); i++) tank(b, i === 0); for (let i = 0; i < 4; i++) car(b, i === 1); for (let i = 0; i < 3; i++) bags(b); for (let i = 0; i < 5; i++) trap(b); for (let i = 0; i < 3; i++) block(b); if (b < 4) for (let i = 0; i < 4; i++) wire(b); }
  for (const c of CRATERS) if (biomeAt(c[0], c[1]) !== 3) for (let k = 0; k < 6; k++) { const a = rnd() * 6.28, d = c[2] * (.7 + rnd() * .6), x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d, q = .15 + rnd() * .4; put(ICO0, x, height(x, z) + .05, z, q, q * .6, q, rnd() * 3, rnd() * 6, 0, '#5a5047'); }

  // terrain mesh
  const P = [], C = [], I = [], cs = BIOMES.map(b => new THREE.Color(b.map)), g2 = [['#55563f', '#5f5545'], ['#9d8a6c', '#7e6b54'], ['#322b2b', '#453a36'], ['#c9ced1', '#8f9496'], ['#6f6b65', '#57534e']].map(a => a.map(c => new THREE.Color(c))), t = new THREE.Color(), u = new THREE.Color(), rock = new THREE.Color('#5c544c'), mud = new THREE.Color('#40372d');
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * CS - W / 2, z = j * CS - W / 2, y = H[j * (N + 1) + i]; P.push(x, y, z); const w = weights(x, z), n = noise(x / 8, z / 8); u.setRGB(0, 0, 0); for (let b = 0; b < 4; b++) { t.copy(g2[b][0]).lerp(g2[b][1], n); u.r += t.r * w[b]; u.g += t.g * w[b]; u.b += t.b * w[b]; } t.copy(g2[4][0]).lerp(g2[4][1], n); u.lerp(t, w[4]);
    const sl = Math.hypot(rawH(x + 1, z) - y, rawH(x, z + 1) - y); if (sl > .9) u.lerp(rock, Math.min(.65, (sl - .9) * .9)); { const cr = dent(x, z); if (cr < -.15 && w[3] < .5) u.lerp(mud.set('#2a241f'), Math.min(.8, -cr * .75)); else if (w[0] > .3) u.lerp(mud.set('#4a4032'), ss(.45, .75, noise(x / 13 + 7, z / 13)) * .75); } if (w[3] > .8 && y < LAKE + .12) u.set('#6f8c99'); if (w[2] > .6 && y < LAVA + 1.4 && Math.hypot(x, z) < R - 13) u.lerp(t.set('#ff7a35'), .55); u.multiplyScalar(.94 + hash(i, j) * .12); C.push(u.r, u.g, u.b);
  }
  const inn = k => Math.hypot(P[k * 3], P[k * 3 + 2]) < R + 2, lv = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if (inn(a) && inn(b) && inn(c)) I.push(a, c, b); if (inn(b) && inn(c) && inn(d)) I.push(b, c, d); const x = P[a * 3], z = P[a * 3 + 2]; if (Math.hypot(x, z) < R - 15 && Math.min(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) < LAVA && weights(x, z)[2] > .5) lv.push([x, z]); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); tg.setIndex(I); tg.computeVertexNormals();
  const terr = new THREE.Mesh(tg, detailMat({ scale: .16, amt: 1, bump: 1.4, rough: .97, ground: 1, crack: .18 })); terr.receiveShadow = true; scene.add(terr);
  // lava
  const lm = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 w;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=w.xz*.35;float a=n(p+t*.15+n(p*1.7-t*.1)*2.);vec3 c=mix(vec3(.75,.1,.04),vec3(1.,.55,.1),smoothstep(.3,.6,a));c=mix(c,vec3(1.,.93,.5),smoothstep(.68,.85,a));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
  const lp = []; for (const [x, z] of lv) lp.push(x, LAVA, z, x, LAVA, z + CS, x + CS, LAVA, z, x + CS, LAVA, z, x, LAVA, z + CS, x + CS, LAVA, z + CS); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); if (lp.length) scene.add(new THREE.Mesh(lg, lm));
  const crater = new THREE.CircleGeometry(10, 20); crater.rotateX(-Math.PI / 2); crater.translate(VOL[0], 18.8, VOL[1]); scene.add(new THREE.Mesh(crater, lm));
  // rocky underside
  const ug = new THREE.CylinderGeometry(R + .5, 14, 95, 48, 7, true), up = ug.attributes.position; for (let i = 0; i < up.count; i++) { const x = up.getX(i), y = up.getY(i), z = up.getZ(i), a = Math.atan2(z, x), top = y > 47; const k = top ? 1 : .62 + noise(a * 5 + 20 + (a < -3.1 ? 6.283 * 5 : 0), y / 14) * .5; up.setXYZ(i, x * k, top ? rawH(x, z) + .4 : y - 47 + (noise(a * 7 + 50, y) - .5) * 14, z * k); }
  scene.add(new THREE.Mesh(ug, new THREE.MeshStandardMaterial({ color: '#4d443e', flatShading: true, roughness: 1 })));
  // grass tufts & pebbles
  for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, d = 42 + Math.sqrt(rnd()) * (R - 56), x = Math.cos(a) * d, z = Math.sin(a) * d, b = biomeAt(x, z), y = height(x, z); if (b === 0) put(CONE, x, y + .25, z, .13, .9, .13, .25, rnd() * 6, 0, i % 3 ? '#9a8f55' : '#7d7a4a', 0, .15); else if (i % 4 === 0 && b < 4 && y > LAVA + .3) put(ICO0, x, y, z, .35, .25, .35, rnd() * 3, 0, 0, ['', '#a98a64', '#33262f', '#c4c8ca'][b]); }
  // flush batches
  const mat = detailMat({ scale: .3, amt: .85, bump: 1.1, rough: .86, crack: .5 }), shipMat = detailMat({ scale: .3, amt: .28, bump: .12, rough: .5, metal: .45, panel: 1, crack: 0 }), labMat = detailMat({ scale: .3, amt: .95, bump: .6, rough: .55, metal: .15, panel: 1, crack: .45 }); for (const k in chunks) { const c = chunks[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.c, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(c.g, 1)); const m = new THREE.Mesh(g, +k.split('_')[1] > 6 ? labMat : +k.split('_')[1] > 5 ? shipMat : mat); m.castShadow = m.receiveShadow = true; scene.add(m); }
  // spinning relay rings and beam
  const rings = new THREE.Group(); rings.position.set(0, y0 + 11.8, 0); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(3.4 + i * 1.5, .16, 6, 40), new THREE.MeshBasicMaterial({ color: i ? '#ff8fb8' : '#7dfcff' })); rings.add(m); } scene.add(rings);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .9, 220, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#8ffcff', transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); beam.position.y = 130; scene.add(beam);
  // sky
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: { nt: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: 'uniform float nt;varying vec3 d;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float F(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}void main(){vec3 v=normalize(d);float y=v.y;vec3 L=normalize(vec3(.72,.42,.44));float sd=max(dot(v,L),0.);vec3 c=mix(vec3(.52,.45,.40),vec3(.23,.25,.29),smoothstep(-.02,.55,y));vec3 q=vec3(v.xz/(max(y,0.)+.22),1.)*1.5;float f=F(q),g=F(q+vec3(.18,.13,0.));float cl=smoothstep(.36,.68,f);vec3 cc=mix(vec3(.16,.155,.16),vec3(.50,.46,.42),clamp(.5+(f-g)*4.5,0.,1.));c=mix(c,cc,cl*smoothstep(-.02,.22,y)*.88);c+=vec3(1.,.64,.36)*(pow(sd,7.)*.34+pow(sd,60.)*.55*(1.-cl*.6));c+=vec3(.42,.2,.08)*exp(-abs(y)*11.)*(.25+.55*F(vec3(v.xz*3.,2.)));float s=step(.9985,h(floor(v*160.)));c+=s*(1.-cl)*smoothstep(.35,.8,y)*.4;c=mix(c,vec3(.25,.21,.19),smoothstep(-.02,-.4,y));c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.13,.17,.26),nt);gl_FragColor=vec4(c,1.);}' })); sky.renderOrder = 1; sky.frustumCulled = false; skyMesh = sky; scene.add(sky);
  // broken moon and debris
  const moonM = new THREE.MeshLambertMaterial({ color: '#4c4f58', flatShading: true, fog: false, transparent: true, opacity: .32 }), moon = new THREE.Group(); const mg = new THREE.IcosahedronGeometry(70, 3), mp = mg.attributes.position; for (let i = 0; i < mp.count; i++) { v3.fromBufferAttribute(mp, i); const k = v3.x + v3.y * .6 > 48 ? .62 : 1 - noise(v3.x / 16 + 30, v3.y / 16 + v3.z / 20) * .08; mp.setXYZ(i, v3.x * k, v3.y * k, v3.z * k); } mg.computeVertexNormals(); moon.add(new THREE.Mesh(mg, moonM));
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(ICO0, moonM), s = 3 + rnd() * 9; m.scale.setScalar(s); m.position.set(58 + rnd() * 60, 30 + rnd() * 55, rnd() * 40 - 20); moon.add(m); FAR.push(m); } moon.position.set(-330, 250, -520); scene.add(moon);
  const deb = new THREE.Group(), dm = new THREE.MeshLambertMaterial({ color: '#5b514c', flatShading: true }); for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = R + 30 + rnd() * 110, m = new THREE.Mesh(ICO0, dm), s = 2 + rnd() * 9; m.scale.set(s, s * .7, s); m.position.set(Math.cos(a) * d, rnd() * 60 - 35, Math.sin(a) * d); m.rotation.set(rnd() * 6, rnd() * 6, 0); deb.add(m); } scene.add(deb); FAR.push(deb);
  return { update(t, cam) { lm.uniforms.t.value = t; rings.children[0].rotation.set(t * .7, t, 0); rings.children[1].rotation.set(1 + t * .4, 0, t * .6); sky.position.copy(cam); deb.rotation.y = t * .004; } };
}
export let skyMesh = null, LITE = false; export const MATS = [], FAR = []; export function setLite(v) { LITE = v; for (const m of MATS) m.needsUpdate = true; for (const o of FAR) o.visible = !v; }
let dTex; function detailTex() { // tileable grime: R soft blotches, G grain, B cracks, A bump height
  if (dTex) return dTex; const S = matchMedia('(pointer:coarse)').matches ? 256 : 512, D = new Uint8Array(S * S * 4), tn = (x, y, p) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const m = (i, k) => hash(((i % p) + p) % p + p * 7, ((k % p) + p) % p + p * 3); return (m(a, b) * (1 - u) + m(a + 1, b) * u) * (1 - v) + (m(a, b + 1) * (1 - u) + m(a + 1, b + 1) * u) * v; };
  const P = 9, px = Array.from({ length: P * P }, (_, i) => [hash(i, 401), hash(i, 733)]);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S; let f = 0, a = .5; for (let o = 4; o <= 64; o *= 2) { f += a * tn(u * o, v * o, o); a *= .5; } const g = hash(i, j) * .45 + tn(u * S / 4, v * S / 4, S / 4) * .55; const wx = u * P + (tn(u * 16, v * 16, 16) - .5) * .5, wy = v * P + (tn(u * 16 + 5, v * 16, 16) - .5) * .5, cx = Math.floor(wx), cy = Math.floor(wy); let d1 = 9, d2 = 9; for (let q = -1; q <= 1; q++) for (let w = -1; w <= 1; w++) { const t = px[((cy + q + P) % P) * P + (cx + w + P) % P], dx = cx + w + t[0] - wx, dy = cy + q + t[1] - wy, d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } const cr = 1 - ss(0, .06, d2 - d1), k = (j * S + i) * 4; D[k] = f * 263; D[k + 1] = g * 255; D[k + 2] = cr * 255 * ss(.42, .58, f); D[k + 3] = Math.max(0, Math.min(255, (f * .75 + g * .25 - D[k + 2] / 255 * .16) * 255)); }
  dTex = new THREE.DataTexture(D, S, S); dTex.wrapS = dTex.wrapT = THREE.RepeatWrapping; dTex.magFilter = THREE.LinearFilter; dTex.minFilter = THREE.LinearMipmapLinearFilter; dTex.generateMipmaps = true; dTex.anisotropy = 8; dTex.needsUpdate = true; return dTex;
}
export function detailMat({ scale, amt, bump, rough, metal = 0, ground = 0, wear = 0, panel = 0, crack = .5 }) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal }); MATS.push(m); m.customProgramCacheKey = () => 'd' + [LITE, scale, amt, bump, ground, wear, panel, crack]; const f = x => Number(x).toFixed(3);
  m.onBeforeCompile = s => { s.uniforms.dt = { value: detailTex() }; s.vertexShader = 'attribute float glow;varying float vG;varying vec3 oP,oN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=glow;oP=position;oN=normal;');
    s.fragmentShader = 'varying float vG;varying vec3 oP,oN;uniform sampler2D dt;vec2 dU;vec4 dA,dB;float dH(vec2 u){return texture2D(dt,u).a;}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
vec3 an=abs(oN);dU=(an.y>an.x&&an.y>an.z?oP.xz:an.x>an.z?oP.zy:oP.xy)*${f(scale)};dA=texture2D(dt,dU);dB=texture2D(dt,dU*4.3+.37);
if(vG<.05){vec3 base=diffuseColor.rgb;diffuseColor.rgb*=mix(1.,(.42+dA.r*1.15)*(.72+dB.g*.55),${f(amt)});diffuseColor.rgb*=1.-max(dA.b*.8,dB.b*.4)*${f(crack)};
${ground ? 'float peb=smoothstep(.56,.66,dB.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(base,vec3(.4)))*1.25*(.6+dB.g*.6),peb*.28);' : ''}${panel ? 'vec2 pl=dU/'+f(scale)+'/vec2(1.6,1.1);pl.x+=floor(pl.y)*.5;vec2 pf=abs(fract(pl)-.5);float ln=max(smoothstep(.488,.496,pf.x),smoothstep(.482,.493,pf.y)),bolt=smoothstep(.022,.014,length((vec2(.5)-pf-vec2(.045,.065))*vec2(1.6,1.1)));diffuseColor.rgb*=(1.-ln*.7)*(1.-bolt*.45)*(.93+.12*fract(sin(dot(floor(pl),vec2(12.9,78.2)))*437.5));' : wear ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.11,.1),smoothstep(.56,.74,dA.r)*.3);' : LITE ? '' : 'float dr=smoothstep(.5,.75,texture2D(dt,vec2(dU.x*1.6,dU.y*.12)).r)*(1.-an.y);diffuseColor.rgb*=1.-dr*.38;'}}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(dA.r-.5)*' + (wear ? '.7' : '.35') + ',.08,1.);')
      .replace('#include <normal_fragment_maps>', LITE ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
if(vG<.05){vec2 q=dU*4.3+.37,qx=dFdx(q),qy=dFdy(q);float h0=dH(q),fd=1./(1.+dot(vViewPosition,vViewPosition)*.0012);vec2 g=vec2(dH(q+qx)-h0,dH(q+qy)-h0)*${f(bump * .16)}*fd;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt0=dot(sx,r1)*faceDirection;normal=normalize(abs(dt0)*normal-sign(dt0)*(g.x*r1+g.y*r2));}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*vG*1.1;'); }; return m;
}
let gm; export const glowMat = () => gm ||= detailMat({ scale: 2.2, amt: .2, bump: .02, rough: .36, metal: .1, wear: 1, crack: 0 });
export function mapCanvas(size) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), im = x.createImageData(size, size), k = new THREE.Color(); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const wx = (i / size - .5) * 320, wz = (j / size - .5) * 320, r = Math.hypot(wx, wz), o = (j * size + i) * 4; if (r > R) continue; const y = height(wx, wz); k.set(BIOMES[biomeAt(wx, wz)].map); const sh = .8 + (height(wx - 2, wz - 2) > -900 ? Math.max(-.35, Math.min(.35, (y - height(wx - 2, wz - 2)) * .12)) : 0) + y * .008; const l = lavaAt(wx, y, wz); im.data[o] = l ? 255 : Math.min(255, Math.sqrt(k.r) * 255 * sh); im.data[o + 1] = l ? 130 : Math.min(255, Math.sqrt(k.g) * 255 * sh); im.data[o + 2] = l ? 50 : Math.min(255, Math.sqrt(k.b) * 255 * sh); im.data[o + 3] = 255; } x.putImageData(im, 0, 0); x.fillStyle = '#ffffffb0'; for (const s of spots) x.fillRect((s[0] / 320 + .5) * size - 1.5, (s[2] / 320 + .5) * size - 1.5, 3, 3); return c; }
