/**
 * Procedural materials, vessels, botanicals and props for the demo still lifes.
 * Every vessel is deliberately unbranded: blank paper labels and a geometric mark only.
 */
import * as THREE from 'three';
export { THREE };
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function rng(seed = 1) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/* ------------------------------------------------------------------ textures */

const TEX = 1024;
const cache = new Map();

function makeNoise(seed) {
  const r = rng(seed);
  const size = 256;
  const g = new Float32Array(size * size);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const at = (x, y) => g[(y & 255) * size + (x & 255)];
  const smooth = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = smooth(x - xi), yf = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

function fbm(n, x, y, oct = 4) {
  let v = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    v += amp * n(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return v;
}

function canvasTexture(draw, { srgb = true, repeat = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = TEX;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

function pixelTexture(fn, opts) {
  return canvasTexture((ctx) => {
    const img = ctx.createImageData(TEX, TEX);
    for (let y = 0; y < TEX; y++) {
      for (let x = 0; x < TEX; x++) {
        const [r, g, b] = fn(x / TEX, y / TEX);
        const i = (y * TEX + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, opts);
}

function memo(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

/** Greyscale multiplier textures: the material colour supplies the hue. */
const grain = {
  plaster: () => memo('plaster', () => {
    const n = makeNoise(3);
    return pixelTexture((u, v) => {
      const m = fbm(n, u * 5, v * 5, 5);
      const s = fbm(n, u * 90, v * 90, 2);
      const k = 255 * Math.min(1, 0.93 + (m - 0.45) * 0.16 + (s - 0.4) * 0.06 + 0.04);
      return [k, k, k];
    });
  }),
  travertine: () => memo('travertine', () => {
    const n = makeNoise(11);
    return pixelTexture((u, v) => {
      const warp = fbm(n, u * 3, v * 3, 3) * 0.9;
      const band = fbm(n, u * 2.5, (v + warp * 0.12) * 22, 4);
      let k = 0.93 + (band - 0.47) * 0.42;
      const pit = fbm(n, u * 70, v * 190, 3);
      if (pit > 0.66) k -= (pit - 0.66) * 1.9;
      k = 255 * Math.max(0.35, Math.min(1, k));
      return [k, k * 0.995, k * 0.985];
    });
  }),
  linen: () => memo('linen', () => {
    const n = makeNoise(17);
    return pixelTexture((u, v) => {
      const warp = n(u * 420, v * 14);
      const weft = n(u * 14, v * 420);
      const k = 255 * Math.min(1, 0.86 + (warp + weft) * 0.085 + (fbm(n, u * 6, v * 6) - 0.45) * 0.1);
      return [k, k, k];
    });
  }),
  wood: () => memo('wood', () => {
    const n = makeNoise(23);
    return pixelTexture((u, v) => {
      const w = fbm(n, u * 4, v * 2, 3);
      const ring = Math.abs(Math.sin((u * 38 + w * 14) * 1.3));
      const k = 255 * Math.min(1, 0.68 + ring * 0.22 + (fbm(n, u * 80, v * 8) - 0.45) * 0.3);
      return [k, k * 0.97, k * 0.94];
    });
  }),
  speckle: () => memo('speckle', () => {
    const n = makeNoise(31);
    return pixelTexture((u, v) => {
      let k = 0.95 + (fbm(n, u * 8, v * 8) - 0.45) * 0.14;
      const s = n(u * 260, v * 260);
      if (s > 0.8) k -= (s - 0.8) * 1.5;
      k = 255 * Math.max(0.4, Math.min(1, k));
      return [k, k, k];
    });
  }),
};

const bump = {
  plaster: () => memo('bplaster', () => heightToNormal(makeNoise(5), 14, 14, 2.4)),
  stone: () => memo('bstone', () => heightToNormal(makeNoise(7), 30, 60, 2.0)),
  linen: () => memo('blinen', () => heightToNormal(makeNoise(9), 220, 220, 1.6)),
};

function heightToNormal(n, fx, fy, strength) {
  const h = (u, v) => fbm(n, u * fx, v * fy, 4);
  const e = 1 / TEX;
  return pixelTexture((u, v) => {
    const dx = (h(u + e, v) - h(u - e, v)) * strength * 14;
    const dy = (h(u, v + e) - h(u, v - e)) * strength * 14;
    const len = Math.hypot(dx, dy, 1);
    return [(-dx / len) * 127 + 128, (dy / len) * 127 + 128, (1 / len) * 127 + 128];
  }, { srgb: false });
}

/** Pale at the base, full colour at the tip, with fine veins. */
function petalTexture(color) {
  return memo(`petal-${color}`, () => canvasTexture((ctx) => {
    const tip = new THREE.Color(color);
    const base = tip.clone().lerp(new THREE.Color('#fff6e8'), 0.72);
    const g = ctx.createLinearGradient(0, TEX, 0, 0);
    g.addColorStop(0, '#' + base.getHexString());
    g.addColorStop(0.45, '#' + base.clone().lerp(tip, 0.55).getHexString());
    g.addColorStop(1, '#' + tip.clone().offsetHSL(0, 0.04, -0.04).getHexString());
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TEX, TEX);
    ctx.lineWidth = 3;
    const r = rng(hashString(color));
    for (let i = 0; i < 26; i++) {
      const x = TEX * (0.08 + (i / 26) * 0.84);
      ctx.strokeStyle = i % 2 ? 'rgba(150,60,60,0.13)' : 'rgba(255,250,240,0.22)';
      ctx.beginPath();
      ctx.moveTo(TEX / 2 + (x - TEX / 2) * 0.25, TEX);
      ctx.quadraticCurveTo(x + (r() - 0.5) * 60, TEX * 0.5, TEX / 2 + (x - TEX / 2) * 0.55, TEX * r() * 0.25);
      ctx.stroke();
    }
  }));
}

/* ----------------------------------------------------------------- materials */

const std = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.8, metalness: 0, ...o });

export const mat = {
  plaster: (color) => std({ color, map: grain.plaster(), normalMap: bump.plaster(), normalScale: new THREE.Vector2(0.22, 0.22), roughness: 0.95 }),
  stone: (color) => std({ color, map: grain.travertine(), normalMap: bump.stone(), normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.72 }),
  linen: (color) => std({ color, map: grain.linen(), normalMap: bump.linen(), normalScale: new THREE.Vector2(0.18, 0.18), roughness: 0.96, side: THREE.DoubleSide }),
  /** Smooth woven ground for flat lays: a fine repeated weave with no relief. */
  flax: (color) => {
    const map = grain.linen().clone();
    map.repeat.set(9, 8);
    return std({ color, map, roughness: 0.96 });
  },
  wood: (color = '#8a5a36') => std({ color, map: grain.wood(), roughness: 0.55 }),
  ceramic: (color, roughness = 0.5) => std({ color, map: grain.speckle(), roughness, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
  matte: (color, roughness = 0.85) => std({ color, roughness }),
  leaf: (color) => std({ color, roughness: 0.62, side: THREE.DoubleSide }),
  petal: (color) => std({ color: '#ffffff', map: petalTexture(color), roughness: 0.62, side: THREE.DoubleSide, sheen: 0.3, sheenColor: new THREE.Color(color) }),
  gold: (roughness = 0.28) => std({ color: '#c9a35f', metalness: 1, roughness }),
  brass: () => std({ color: '#b88a42', metalness: 1, roughness: 0.42, map: grain.speckle() }),
  dark: (roughness = 0.34) => std({ color: '#24110c', roughness, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
  paper: (map, color = '#f3e8d0') => std({ color: map ? '#ffffff' : color, map, roughness: 0.86, side: THREE.DoubleSide }),
  glass: (tint = '#b8621c', distance = 0.32, roughness = 0.05) => {
    const m = std({ color: '#ffffff', roughness, transmission: 1, ior: 1.48, thickness: 1 });
    m.attenuationColor = new THREE.Color(tint);
    m.attenuationDistance = distance;
    return m;
  },
  glow: (color, intensity) => std({ color: '#000000', emissive: color, emissiveIntensity: intensity }),
};

/* ------------------------------------------------------------------ geometry */

export function mesh(geometry, material, position, rotation) {
  const m = new THREE.Mesh(geometry, material);
  if (position) m.position.copy(position);
  if (rotation) m.rotation.set(...rotation);
  return m;
}

/** Turns a sparse (radius, height) outline into a lathe profile with softened corners. */
function roundedProfile(pts, radius = 0.025, steps = 6) {
  const p = pts.map(([x, y]) => new THREE.Vector2(x, y));
  const out = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1], b = p[i], c = p[i + 1];
    const r1 = Math.min(radius, a.distanceTo(b) * 0.45);
    const r2 = Math.min(radius, c.distanceTo(b) * 0.45);
    const s = b.clone().add(a.clone().sub(b).setLength(r1));
    const e = b.clone().add(c.clone().sub(b).setLength(r2));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      out.push(new THREE.Vector2(
        (1 - t) ** 2 * s.x + 2 * (1 - t) * t * b.x + t * t * e.x,
        (1 - t) ** 2 * s.y + 2 * (1 - t) * t * b.y + t * t * e.y,
      ));
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

export function lathe(points, material, radius, segments = 72) {
  return mesh(new THREE.LatheGeometry(roundedProfile(points, radius), segments), material);
}

export function cylinder(rt, rb, h, material, position, rotation, seg = 48) {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material, position, rotation);
}

export function box(w, h, d, material, position, rotation, r = 0.02) {
  return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), material, position, rotation);
}

export function tube(points, r, material, seg = 40) {
  const curve = new THREE.CatmullRomCurve3(points);
  return mesh(new THREE.TubeGeometry(curve, seg, r, 7), material);
}

export function blob(radius, material, seed = 1, squash = [1, 1, 1], rough = 0.12, detail = 4) {
  const g = new THREE.IcosahedronGeometry(radius, detail);
  const n = makeNoise(seed);
  const pos = g.attributes.position;
  const v = V();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const d = v.clone().normalize();
    const k = 1 + (fbm(n, d.x * 2.1 + d.z * 1.3 + 9, d.y * 2.1 + d.z * 0.7 + 9, 3) - 0.45) * rough * 4;
    pos.setXYZ(i, v.x * k * squash[0], v.y * k * squash[1], v.z * k * squash[2]);
  }
  g.computeVertexNormals();
  return mesh(g, material);
}

/**
 * A leaf or petal: a curved strip that grows along +Y from the origin.
 * cup folds the sides forward, curl bends the tip.
 */
export function blade({ length = 0.4, width = 0.14, cup = 0.3, curl = 0.2, point = 1.4, seg = 14 }) {
  const g = new THREE.PlaneGeometry(1, 1, 12, seg);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2;
    const t = pos.getY(i) + 0.5;
    const w = (width / 2) * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(t, 0.82) * 0.985 + 0.01)), point > 1 ? 0.85 : 0.6) * (1 - Math.pow(t, 6) * (point - 1));
    const x = u * w;
    const y = t * length;
    const z = curl * length * t * t + cup * width * u * u * Math.sin(Math.PI * t);
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------------------------------------------------------------- botanicals */

export function lotus({ color = '#e8b7ad', centre = '#c79a3e', size = 0.3, seed = 1, open = 1 }) {
  const r = rng(seed);
  const group = new THREE.Group();
  const pale = new THREE.Color(color).lerp(new THREE.Color('#fbf1e4'), 0.45);
  const rings = [
    { n: 11, tilt: 1.32, len: 1.0, m: mat.petal(color) },
    { n: 9, tilt: 0.95, len: 0.92, m: mat.petal(color) },
    { n: 8, tilt: 0.58, len: 0.8, m: mat.petal('#' + pale.getHexString()) },
    { n: 6, tilt: 0.3, len: 0.62, m: mat.petal('#' + pale.getHexString()) },
  ];
  rings.forEach((ring, k) => {
    const geo = blade({ length: size * ring.len, width: size * 0.5, cup: 0.3, curl: 0.24 + k * 0.07, point: 1.22, seg: 22 });
    for (let i = 0; i < ring.n; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / ring.n) * Math.PI * 2 + k * 0.33 + (r() - 0.5) * 0.18;
      const p = mesh(geo, ring.m, V(0, size * 0.03 * k, size * 0.06));
      p.rotation.x = ring.tilt * open + (r() - 0.5) * 0.14;
      pivot.add(p);
      group.add(pivot);
    }
  });
  group.add(cylinder(size * 0.16, size * 0.11, size * 0.14, mat.matte(centre, 0.6), V(0, size * 0.2, 0)));
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2;
    const d = size * (0.17 + r() * 0.08);
    group.add(tube([V(Math.cos(a) * d * 0.5, size * 0.1, Math.sin(a) * d * 0.5), V(Math.cos(a) * d, size * (0.27 + r() * 0.1), Math.sin(a) * d)], size * 0.007, mat.matte('#d3a64a', 0.5), 6));
  }
  return group;
}

/** Leafy stem. `dir` is the direction of growth. */
export function sprig({ length = 1, leaves = 12, color = '#6f7f4e', leaf = 0.2, width = 0.075, seed = 1, bend = 0.25 }) {
  const r = rng(seed);
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    V(0, 0, 0),
    V((r() - 0.5) * bend * length, length * 0.35, (r() - 0.5) * bend * length * 0.5),
    V((r() - 0.2) * bend * length, length * 0.7, (r() - 0.5) * bend * length * 0.5),
    V((r() + 0.1) * bend * length, length, (r() - 0.5) * bend * length * 0.5),
  ]);
  group.add(mesh(new THREE.TubeGeometry(curve, 30, 0.006, 6), mat.matte('#6b5a38')));
  const geo = blade({ length: leaf, width, cup: 0.22, curl: 0.16, point: 1.5 });
  const m = mat.leaf(color);
  const m2 = mat.leaf('#' + new THREE.Color(color).offsetHSL(0.01, -0.04, 0.07).getHexString());
  const up = V(0, 1, 0);
  for (let i = 0; i < leaves; i++) {
    const t = 0.12 + (i / leaves) * 0.88;
    const p = curve.getPointAt(t);
    const side = i % 2 ? 1 : -1;
    const dir = V(side * (0.7 + r() * 0.4), 0.55 + r() * 0.4, (r() - 0.5) * 0.9).normalize();
    const l = mesh(geo, i % 3 ? m : m2, p);
    l.quaternion.setFromUnitVectors(up, dir);
    l.rotateY((r() - 0.5) * 1.6);
    l.scale.setScalar(1.05 - t * 0.4 + r() * 0.15);
    group.add(l);
  }
  return group;
}

/** Dried flower heads and seed clusters on fine stems. */
export function dried({ height = 1, stems = 14, color = '#d9b26f', head = 0.018, spread = 0.45, seed = 1, stem = '#9a7b4f' }) {
  const r = rng(seed);
  const group = new THREE.Group();
  const stemMat = mat.matte(stem, 0.9);
  const headMats = [mat.matte(color, 0.9), mat.matte('#' + new THREE.Color(color).offsetHSL(0, -0.05, 0.12).getHexString(), 0.9)];
  const headGeo = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < stems; i++) {
    const h = height * (0.62 + r() * 0.38);
    const x = (r() - 0.5) * spread * 2 * (h / height);
    const z = (r() - 0.5) * spread;
    const end = V(x, h, z);
    group.add(tube([V((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.04), V(x * 0.3, h * 0.55, z * 0.35), end], 0.0035, stemMat, 16));
    for (let k = 0; k < 16; k++) {
      const s = mesh(headGeo, headMats[k % 2], V(end.x + (r() - 0.5) * 0.09, end.y + (r() - 0.5) * 0.07, end.z + (r() - 0.5) * 0.09));
      s.scale.setScalar(head * (0.45 + r() * 0.7));
      group.add(s);
    }
  }
  return group;
}

/** Feathery dried grass plumes. */
export function grass({ height = 1.3, plumes = 6, color = '#d8c196', seed = 1, spread = 0.5 }) {
  const r = rng(seed);
  const group = new THREE.Group();
  const stemMat = mat.matte('#a98d62', 0.9);
  const fibre = blade({ length: 0.13, width: 0.008, cup: 0, curl: 0.45, point: 1.8, seg: 5 });
  const m = mat.leaf(color);
  const up = V(0, 1, 0);
  for (let i = 0; i < plumes; i++) {
    const h = height * (0.65 + r() * 0.35);
    const x = (r() - 0.45) * spread * 2;
    const z = (r() - 0.5) * spread * 0.6;
    const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(x * 0.25, h * 0.5, z * 0.3), V(x * 0.7, h * 0.86, z * 0.8), V(x * 1.15, h, z)]);
    group.add(mesh(new THREE.TubeGeometry(curve, 24, 0.0045, 5), stemMat));
    for (let k = 0; k < 150; k++) {
      const t = 0.66 + r() * 0.34;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const a = r() * Math.PI * 2;
      const dir = tan.clone().add(V(Math.cos(a) * 0.55, -0.1, Math.sin(a) * 0.55)).normalize();
      const f = mesh(fibre, m, p);
      f.quaternion.setFromUnitVectors(up, dir);
      f.scale.setScalar(0.6 + (1 - (t - 0.66) / 0.34) * 0.7);
      group.add(f);
    }
  }
  return group;
}

export function petals({ count = 10, color = '#dfa79c', centre = V(), spread = [0.8, 0.4], seed = 1, size = 0.09 }) {
  const r = rng(seed);
  const group = new THREE.Group();
  const geo = blade({ length: size, width: size * 0.72, cup: 0.45, curl: 0.3, point: 1.1 });
  const mats = [mat.petal(color), mat.petal('#' + new THREE.Color(color).offsetHSL(0, -0.03, 0.09).getHexString())];
  for (let i = 0; i < count; i++) {
    const p = mesh(geo, mats[i % 2], V(centre.x + (r() - 0.5) * spread[0] * 2, centre.y + size * 0.14, centre.z + (r() - 0.5) * spread[1] * 2));
    p.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.35, (r() - 0.5) * 0.3, r() * Math.PI * 2, 'XYZ');
    p.scale.setScalar(0.7 + r() * 0.5);
    group.add(p);
  }
  return group;
}

export function sticks({ count = 3, length = 0.6, radius = 0.028, seed = 1, color = '#a96f46' }) {
  const r = rng(seed);
  const group = new THREE.Group();
  const m = mat.wood(color);
  for (let i = 0; i < count; i++) {
    const s = cylinder(radius, radius * 0.94, length * (0.85 + r() * 0.2), m, V((r() - 0.5) * 0.06, radius + (i === 2 ? radius * 1.6 : 0), (i - 1) * radius * 2.1), [0, (r() - 0.5) * 0.25, Math.PI / 2], 12);
    s.rotation.order = 'YXZ';
    group.add(s);
  }
  return group;
}

export function crystals({ count = 90, radius = 0.2, color = '#f0e0d4', size = 0.022, seed = 1 }) {
  const r = rng(seed);
  const group = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const mats = [mat.matte(color, 0.3), mat.matte('#fbf4ea', 0.25)];
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * radius;
    const c = mesh(geo, mats[i % 2], V(Math.cos(a) * d, (1 - d / radius) * radius * 0.45 * r() + size * 0.5, Math.sin(a) * d));
    c.rotation.set(r() * 3, r() * 3, r() * 3);
    c.scale.setScalar(size * (0.5 + r()));
    group.add(c);
  }
  return group;
}

/* ------------------------------------------------------------------- vessels */

/** Blank paper label with a fine gold geometric mark. No wording on purpose. */
function labelTexture(mark, accent) {
  return memo(`label-${mark}-${accent}-v3`, () => canvasTexture((ctx) => {
    ctx.fillStyle = '#f3e7cd';
    ctx.fillRect(0, 0, TEX, TEX);
    // The front of a lathe (+Z) sits at u = 0, so draw the mark across the seam.
    for (const cx of [0, TEX]) {
      ctx.fillStyle = accent;
      ctx.fillRect(cx - TEX / 2, TEX * 0.8, TEX, TEX * 0.2);
      ctx.save();
      ctx.translate(cx, TEX * 0.47);
      ctx.scale(0.3, 1); // counter the horizontal stretch of a wrapped label
      ctx.strokeStyle = '#9c7a3c';
      ctx.fillStyle = accent;
      ctx.lineWidth = 9;
      const R = 140;
      ctx.beginPath(); ctx.arc(0, -40, R, 0, Math.PI * 2); ctx.stroke();
      if (mark === 'sun') {
        ctx.beginPath(); ctx.arc(0, -40, 56, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * 80, -40 + Math.sin(a) * 80); ctx.lineTo(Math.cos(a) * 118, -40 + Math.sin(a) * 118); ctx.stroke();
        }
      } else if (mark === 'moon') {
        ctx.beginPath(); ctx.arc(0, -40, 92, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f3e7cd'; ctx.beginPath(); ctx.arc(46, -62, 82, 0, Math.PI * 2); ctx.fill();
      } else if (mark === 'saturn') {
        ctx.beginPath(); ctx.arc(0, -40, 62, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -40, 122, 36, -0.35, 0, Math.PI * 2); ctx.stroke();
      } else {
        for (let i = -3; i <= 3; i++) {
          ctx.save();
          ctx.translate(0, 26);
          ctx.rotate(i * 0.36);
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-34, -70, 0, -142 + Math.abs(i) * 14);
          ctx.quadraticCurveTo(34, -70, 0, 0);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.fillStyle = '#6d5030';
      ctx.fillRect(-120, 165, 240, 8);
      ctx.fillStyle = accent;
      ctx.fillRect(-56, 205, 112, 8);
      ctx.restore();
    }
  }));
}

function label(group, radius, y, height, mark, accent) {
  const g = new THREE.CylinderGeometry(radius + 0.004, radius + 0.004, height, 96, 1, true);
  group.add(mesh(g, mat.paper(labelTexture(mark, accent)), V(0, y, 0)));
  for (const dy of [height / 2 - 0.018, -height / 2 + 0.018]) {
    group.add(mesh(new THREE.TorusGeometry(radius + 0.0055, 0.0022, 6, 96), mat.gold(), V(0, y + dy, 0), [Math.PI / 2, 0, 0]));
  }
}

const AMBER = '#bd6616';

export function dropperBottle({ h = 0.62, r = 0.2, tint = AMBER, distance = 0.3, mark = 'lotus', accent = '#8a4a2c', cap = 'dark' } = {}) {
  const g = new THREE.Group();
  g.add(lathe([[0, 0.004], [r, 0.004], [r, h], [r * 0.42, h + r * 0.5], [r * 0.42, h + r * 0.78], [0, h + r * 0.78]], mat.glass(tint, distance), r * 0.32));
  const top = h + r * 0.74;
  const collar = cap === 'gold' ? mat.gold() : mat.dark();
  g.add(lathe([[0, top], [r * 0.52, top], [r * 0.52, top + r * 0.55], [0, top + r * 0.55]], collar, 0.012));
  g.add(lathe([[0, top + r * 0.55], [r * 0.3, top + r * 0.55], [r * 0.26, top + r * 1.15], [r * 0.34, top + r * 1.45], [r * 0.24, top + r * 1.68], [0, top + r * 1.68]], mat.dark(0.55), 0.04));
  label(g, r, h * 0.45, h * 0.5, mark, accent);
  return g;
}

export function pumpBottle({ h = 0.9, r = 0.21, tint = AMBER, distance = 0.32, mark = 'sun', accent = '#9c6a24', cap = 'dark' } = {}) {
  const g = new THREE.Group();
  g.add(lathe([[0, 0.004], [r, 0.004], [r, h], [r * 0.38, h + r * 0.55], [r * 0.38, h + r * 0.72], [0, h + r * 0.72]], mat.glass(tint, distance), r * 0.4));
  const top = h + r * 0.68;
  const m = cap === 'gold' ? mat.gold() : mat.dark();
  g.add(lathe([[0, top], [r * 0.5, top], [r * 0.5, top + 0.1], [0, top + 0.1]], m, 0.012));
  g.add(cylinder(r * 0.16, r * 0.16, 0.13, m, V(0, top + 0.16, 0)));
  g.add(lathe([[0, top + 0.22], [r * 0.34, top + 0.22], [r * 0.34, top + 0.3], [0, top + 0.3]], m, 0.02));
  g.add(box(r * 1.15, 0.034, 0.05, m, V(r * 0.6, top + 0.272, 0), null, 0.014));
  g.add(cylinder(0.012, 0.016, 0.05, m, V(r * 1.14, top + 0.25, 0)));
  label(g, r, h * 0.46, h * 0.52, mark, accent);
  return g;
}

export function roundFlacon({ r = 0.26, tint = '#d8963a', distance = 0.55, stopper = 'gold' } = {}) {
  const g = new THREE.Group();
  const h = r * 1.85;
  g.add(lathe([[0, 0.004], [r * 0.62, 0.004], [r, h * 0.28], [r, h * 0.7], [r * 0.55, h * 0.96], [r * 0.24, h], [r * 0.24, h + 0.07], [0, h + 0.07]], mat.glass(tint, distance), r * 0.45));
  g.add(lathe([[0, h + 0.07], [r * 0.34, h + 0.07], [r * 0.34, h + 0.12], [0, h + 0.12]], mat.gold(), 0.01));
  const ball = mesh(new THREE.SphereGeometry(r * 0.34, 48, 32), stopper === 'gold' ? mat.gold(0.2) : mat.glass(tint, 0.8), V(0, h + 0.12 + r * 0.3, 0));
  g.add(ball);
  return g;
}

export function squareFlacon({ w = 0.42, h = 0.55, d = 0.22, tint = '#e0a548', distance = 0.5, cap = 'dark' } = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, mat.glass(tint, distance), V(0, h / 2 + 0.003, 0), null, 0.05));
  g.add(cylinder(0.06, 0.06, 0.06, mat.gold(), V(0, h + 0.03, 0)));
  g.add(box(w * 0.42, 0.16, d * 0.7, cap === 'gold' ? mat.gold() : mat.dark(), V(0, h + 0.13, 0), null, 0.02));
  const plate = box(w * 0.55, h * 0.3, 0.006, mat.paper(null), V(0, h * 0.45, d / 2 + 0.004), null, 0.002);
  g.add(plate);
  g.add(mesh(new THREE.TorusGeometry(w * 0.07, 0.003, 6, 48), mat.gold(), V(0, h * 0.48, d / 2 + 0.01)));
  g.add(box(w * 0.26, 0.004, 0.002, mat.gold(), V(0, h * 0.37, d / 2 + 0.01), null, 0.001));
  return g;
}

export function jar({ r = 0.2, h = 0.2, body = 'amber', lid = 'gold', mark = 'lotus', accent = '#8a4a2c' } = {}) {
  const g = new THREE.Group();
  const bodyMat = body === 'amber' ? mat.glass(AMBER, 0.25) : mat.ceramic(body);
  g.add(lathe([[0, 0.004], [r, 0.004], [r, h], [0, h]], bodyMat, 0.045));
  const lidMat = lid === 'gold' ? mat.gold(0.34) : lid === 'wood' ? mat.wood('#9a6a42') : mat.dark();
  g.add(lathe([[0, h], [r * 1.03, h], [r * 1.03, h + h * 0.36], [0, h + h * 0.36]], lidMat, 0.02));
  label(g, r, h * 0.48, h * 0.62, mark, accent);
  return g;
}

export function bowl({ r = 0.26, h = 0.13, color = '#c9a884', material } = {}) {
  const m = material ?? mat.ceramic(color);
  return lathe([[0, 0.004], [r * 0.5, 0.004], [r * 0.92, h * 0.55], [r, h], [r * 0.93, h + 0.012], [r * 0.82, h * 0.6], [r * 0.45, h * 0.28], [0, h * 0.26]], m, 0.02);
}

export function reedDiffuser({ color = '#d8c3a5', shape = 'round', seed = 1, reed = '#7a5434' } = {}) {
  const r = rng(seed);
  const g = new THREE.Group();
  const m = shape === 'glass' ? mat.glass(AMBER, 0.3) : mat.ceramic(color, 0.6);
  const prof = shape === 'tall'
    ? [[0, 0.004], [0.17, 0.004], [0.19, 0.4], [0.08, 0.52], [0.08, 0.6], [0.055, 0.6], [0, 0.56]]
    : [[0, 0.004], [0.14, 0.004], [0.27, 0.16], [0.24, 0.34], [0.09, 0.43], [0.085, 0.5], [0.06, 0.5], [0, 0.46]];
  g.add(lathe(prof, m, 0.06));
  const neck = shape === 'tall' ? 0.58 : 0.48;
  const stick = mat.wood(reed);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4;
    const lean = 0.14 + r() * 0.24;
    g.add(tube([V(0, neck - 0.3, 0), V(Math.cos(a) * 0.035, neck, Math.sin(a) * 0.035), V(Math.cos(a) * lean, neck + 0.62 + r() * 0.16, Math.sin(a) * lean * 0.6)], 0.007, stick, 14));
  }
  return g;
}

export function mistDiffuser({ color = '#e6d6bd' } = {}) {
  const g = new THREE.Group();
  g.add(lathe([[0, 0.004], [0.27, 0.004], [0.3, 0.05], [0.3, 0.13], [0, 0.13]], mat.wood('#9a6a42'), 0.03));
  g.add(lathe([[0, 0.132], [0.29, 0.132], [0.285, 0.34], [0.2, 0.56], [0.06, 0.66], [0.025, 0.665], [0, 0.64]], mat.ceramic(color, 0.7), 0.12));
  g.add(mesh(new THREE.TorusGeometry(0.291, 0.006, 8, 96), mat.gold(), V(0, 0.135, 0), [Math.PI / 2, 0, 0]));
  return g;
}

export function brassLamp({ flame = true } = {}) {
  const g = new THREE.Group();
  g.add(lathe([[0, 0.004], [0.16, 0.004], [0.1, 0.05], [0.045, 0.11], [0.05, 0.17], [0.2, 0.22], [0.24, 0.29], [0.22, 0.3], [0.17, 0.24], [0, 0.23]], mat.brass(), 0.02));
  if (flame) {
    g.add(cylinder(0.006, 0.006, 0.06, mat.matte('#3a2618'), V(0, 0.27, 0)));
    const f = lathe([[0, 0], [0.022, 0.02], [0.018, 0.05], [0, 0.11]], mat.glow('#ff9f36', 3.2), 0.012, 24);
    f.position.y = 0.29;
    g.add(f);
  }
  return g;
}

export function incense({ seed = 1 } = {}) {
  const r = rng(seed);
  const g = new THREE.Group();
  g.add(lathe([[0, 0.004], [0.22, 0.004], [0.25, 0.045], [0.23, 0.052], [0.2, 0.026], [0, 0.026]], mat.brass(), 0.01));
  for (let i = 0; i < 4; i++) {
    const x = (r() - 0.5) * 0.09;
    const tip = V(x + (r() - 0.5) * 0.32, 0.72 + r() * 0.16, (r() - 0.5) * 0.14);
    g.add(tube([V(x, 0.02, 0), tip], 0.0055, mat.wood('#6b4126'), 6));
    g.add(mesh(new THREE.SphereGeometry(0.009, 12, 8), mat.glow('#ff7a2a', 6), tip));
  }
  return g;
}

export function soap({ color = '#cdb089', w = 0.34, h = 0.11, d = 0.22 } = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, mat.ceramic(color, 0.6), V(0, h / 2, 0), null, 0.045));
  g.add(mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.24, 0.004, 6, 64), mat.matte('#a68a62'), V(0, h + 0.001, 0), [Math.PI / 2, 0, 0]));
  return g;
}

export function brush({ seed = 1 } = {}) {
  const r = rng(seed);
  const g = new THREE.Group();
  g.add(lathe([[0, 0.11], [0.19, 0.11], [0.2, 0.15], [0.17, 0.19], [0, 0.195]], mat.wood('#a8764a'), 0.025));
  const m = mat.matte('#d9bd8c', 0.9);
  for (let i = 0; i < 420; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.17;
    g.add(cylinder(0.0035, 0.003, 0.11, m, V(Math.cos(a) * d, 0.056, Math.sin(a) * d), [Math.sin(a) * d * 0.7, 0, -Math.cos(a) * d * 0.7], 4));
  }
  return g;
}

export function pouch({ color = '#d9c6a2' } = {}) {
  const g = new THREE.Group();
  g.add(lathe([[0, 0.004], [0.17, 0.004], [0.2, 0.12], [0.16, 0.28], [0.055, 0.37], [0.085, 0.45], [0, 0.4]], mat.linen(color), 0.07));
  g.add(mesh(new THREE.TorusGeometry(0.063, 0.011, 8, 48), mat.matte('#5a2e20'), V(0, 0.37, 0), [Math.PI / 2, 0, 0]));
  return g;
}

export function giftBox({ w = 0.9, h = 0.2, d = 0.6, color = '#3f1f17' } = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, mat.matte(color, 0.6), V(0, h / 2, 0), null, 0.015));
  g.add(box(w + 0.006, 0.014, d + 0.006, mat.gold(), V(0, h * 0.62, 0), null, 0.003));
  return g;
}

export function cloth({ w = 1.6, d = 0.9, color = '#e4d3b4', seed = 1, fold = 0.035 } = {}) {
  const n = makeNoise(seed);
  const g = new THREE.PlaneGeometry(w, d, 110, 80);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const k = fbm(n, x * 3.2 + 7, z * 1.6 + 7, 3);
    pos.setY(i, 0.008 + Math.max(0, k - 0.3) * fold * 2.2);
  }
  g.computeVertexNormals();
  return mesh(g, mat.linen(color));
}

export function stoneDisc({ r = 0.5, h = 0.1, color = '#d8c4a2' } = {}) {
  return lathe([[0, 0], [r, 0], [r, h], [0, h]], mat.stone(color), 0.022, 96);
}

export function ring(radius, thickness, material) {
  return mesh(new THREE.TorusGeometry(radius, thickness, 10, 160), material ?? mat.gold(0.35));
}

/** A wall with an arched opening, standing in front of a back wall. */
export function archWall({ width = 8, height = 5, open = 1.5, spring = 1.5, depth = 0.28, color = '#e9d9bb' } = {}) {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, -0.01);
  s.lineTo(-open / 2, -0.01);
  s.lineTo(-open / 2, spring);
  s.absarc(0, spring, open / 2, Math.PI, 0, true);
  s.lineTo(open / 2, -0.01);
  s.lineTo(width / 2, -0.01);
  s.lineTo(width / 2, height);
  s.lineTo(-width / 2, height);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 64 });
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.3, uv.getY(i) * 0.3);
  return mesh(g, mat.plaster(color));
}

export function place(obj, x, y, z, ry = 0, scale = 1) {
  obj.position.set(x, y, z);
  obj.rotation.y = ry;
  obj.scale.multiplyScalar(scale);
  return obj;
}
