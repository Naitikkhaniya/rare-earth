/**
 * Art direction for every image on the site. Product shots are keyed by the
 * slugs used in src/data/products.ts; each has a main view and an alternate view.
 */
import * as K from './kit.js';

const { V, mat, place } = K;

const SUN = V(-0.68, 0.72, 0.55).normalize();

/** Shadow-casting foliage that sits out of frame, between the sun and the wall. */
function gobo(wallPoint, distance = 2.4, seed = 4, sun = SUN) {
  const r = K.rng(seed);
  const g = new K.THREE.Group();
  for (let i = 0; i < 7; i++) {
    const s = K.sprig({ length: 0.75 + r() * 0.35, leaves: 13, leaf: 0.26, width: 0.1, seed: seed + i * 7, bend: 0.3 });
    s.rotation.set((r() - 0.5) * 0.8, r() * 6, 2.1 + (r() - 0.5) * 1.3);
    s.position.set((r() - 0.4) * 0.45, (r() - 0.5) * 0.35, (r() - 0.5) * 0.25);
    g.add(s);
  }
  g.position.copy(wallPoint).addScaledVector(sun, distance);
  return g;
}

function room(scene, { wall = '#f0e0c0', floor = '#e6d0ab', floorMat = 'stone', wallZ = -0.95 } = {}) {
  const floorM = floorMat === 'linen' ? mat.flax(floor) : floorMat === 'wood' ? mat.wood(floor) : floorMat === 'plaster' ? mat.plaster(floor) : mat.stone(floor);
  const f = K.mesh(new K.THREE.PlaneGeometry(14, 12), floorM, V(0, 0, 2), [-Math.PI / 2, 0, 0]);
  scene.add(f);
  if (wall) scene.add(K.mesh(new K.THREE.PlaneGeometry(14, 9), mat.plaster(wall), V(0, 3.5, wallZ)));
}

/* ------------------------------------------------------------ product shots */

const CHAKRA = {
  'root-chakra-oil': ['#9e3b2e', 'sticks'],
  'sacral-chakra-oil': ['#c4682b', 'petals'],
  'solar-plexus-chakra-oil': ['#c99a2e', 'dried'],
  'heart-chakra-oil': ['#6f8a58', 'sprig'],
  'throat-chakra-oil': ['#4e7c93', 'stones'],
  'third-eye-chakra-oil': ['#4a4d80', 'dried'],
  'crown-chakra-oil': ['#8a6a9e', 'lotus'],
};

const PLANETARY = {
  'sun-body-wash': ['#c8862b', 'sun', '#a84f10', 'dried'],
  'moon-body-wash': ['#8f98a6', 'moon', '#c9b79a', 'stones'],
  'mars-body-wash': ['#9c3f32', 'sun', '#8c2f14', 'petals'],
  'mercury-body-wash': ['#5f7f5c', 'lotus', '#7d7a22', 'sprig'],
  'jupiter-body-wash': ['#b08a26', 'saturn', '#b87812', 'sticks'],
  'venus-body-wash': ['#c4848d', 'lotus', '#c66a48', 'lotus'],
  'saturn-body-wash': ['#3f4a63', 'saturn', '#5a3010', 'dried'],
};

/** Small accent props placed around a vessel. */
function accentProps(scene, kind, color, seed, side = 1) {
  if (kind === 'sticks') scene.add(place(K.sticks({ seed, length: 0.55 }), 0.3 * side, 0, 0.3, 0.45 * side));
  if (kind === 'petals') scene.add(K.petals({ count: 9, color, centre: V(0.2 * side, 0, 0.3), spread: [0.36, 0.18], seed }));
  if (kind === 'dried') {
    scene.add(place(K.dried({ height: 1.15, stems: 9, color: color, seed, spread: 0.28 }), 0.36 * side, 0, -0.38));
    scene.add(K.petals({ count: 4, color, centre: V(0.28 * side, 0, 0.32), spread: [0.22, 0.12], seed: seed + 2, size: 0.05 }));
  }
  if (kind === 'sprig') {
    scene.add(place(K.sprig({ length: 1.05, leaves: 14, leaf: 0.2, width: 0.11, color: '#71845a', seed }), 0.34 * side, 0, -0.36));
    const flat = K.sprig({ length: 0.55, leaves: 9, leaf: 0.14, width: 0.07, color: '#829477', seed: seed + 4 });
    flat.rotation.set(-Math.PI / 2 + 0.06, 0, 1.9 * side);
    flat.position.set(0.45 * side, 0.015, 0.34);
    scene.add(flat);
  }
  if (kind === 'stones') {
    scene.add(place(K.blob(0.12, mat.stone('#b9ab93'), seed, [1.25, 0.6, 1]), 0.36 * side, 0.07, 0.2));
    scene.add(place(K.blob(0.075, mat.ceramic(color, 0.35), seed + 1, [1.2, 0.7, 1]), 0.22 * side, 0.052, 0.38));
    scene.add(place(K.blob(0.05, mat.stone('#e4d8c2'), seed + 2, [1.2, 0.7, 1]), 0.48 * side, 0.035, 0.37));
  }
  if (kind === 'lotus') scene.add(place(K.lotus({ color: '#e7bbb1', size: 0.25, seed }), 0.37 * side, 0.02, 0.2));
}

function productSet(scene, wall, alt) {
  room(scene, { wall: alt ? '#ecd9b8' : wall, floor: '#e3cca6', wallZ: alt ? -1.25 : -0.9 });
  scene.add(gobo(V(alt ? -0.55 : 0.75, 1.35, alt ? -1.25 : -0.9), 2.5, alt ? 19 : 4));
}

// `tall` widens the close view so pumps and reeds stay inside the frame.
const productCamera = (alt, ty = 0.55, tall = false) =>
  alt
    ? { pos: V(1.25, ty + 0.95, 3.3), target: V(0, tall ? ty : ty - 0.06, 0), fov: tall ? 26.5 : 22.5, fStop: 1.4 }
    : { pos: V(0, ty + 0.42, 4.5), target: V(0, ty, 0), fov: ty > 0.6 ? 23 : 21.5, fStop: 2 };

function productShot(slug, alt) {
  const seed = (K.hashString(slug) % 9000) + 10;

  if (CHAKRA[slug]) {
    const [color, prop] = CHAKRA[slug];
    return {
      camera: productCamera(alt, 0.55),
      build(scene) {
        productSet(scene, '#f2e3c4', alt);
        scene.add(K.stoneDisc({ r: 0.42, h: 0.09, color: '#dcc6a0' }));
        scene.add(place(K.dropperBottle({ accent: color, mark: 'lotus' }), alt ? -0.05 : -0.04, 0.09, 0, alt ? 0.25 : 0));
        scene.add(place(K.blob(0.07, mat.ceramic(color, 0.3), seed, [1.15, 0.7, 1]), alt ? -0.34 : 0.24, 0.135, 0.22));
        accentProps(scene, prop, color, seed, alt ? -1 : 1);
      },
    };
  }

  if (PLANETARY[slug]) {
    const [color, mark, tint, prop] = PLANETARY[slug];
    return {
      camera: productCamera(alt, 0.68, true),
      build(scene) {
        productSet(scene, '#f0ddbe', alt);
        scene.add(K.box(0.82, 0.14, 0.62, mat.stone('#d9c29c'), V(0, 0.07, 0), null, 0.018));
        scene.add(place(K.pumpBottle({ accent: color, mark, tint }), -0.06, 0.14, 0, alt ? -0.3 : -0.12));
        scene.add(place(K.ring(0.34, 0.008), alt ? 0.5 : 0.4, 1.02, alt ? -1.15 : -0.82));
        accentProps(scene, prop, color, seed, alt ? -1 : 1);
      },
    };
  }

  const temple = {
    'dawn-aarti-mist': (s) => {
      s.add(place(K.pumpBottle({ h: 0.78, r: 0.17, tint: '#d99a3c', distance: 0.5, cap: 'gold', mark: 'sun', accent: '#c8742b' }), -0.14, 0.001, 0));
      s.add(place(K.brassLamp(), 0.3, 0, 0.18));
      s.add(K.petals({ count: 12, color: '#d98a2e', centre: V(0.05, 0, 0.38), spread: [0.46, 0.14], seed }));
    },
    'sanctum-perfume-oil': (s) => {
      s.add(place(K.squareFlacon({ tint: '#c98a32', distance: 0.3 }), -0.08, 0.001, 0, 0.12));
      s.add(place(K.sticks({ seed, length: 0.7, radius: 0.036, color: '#b87c4e' }), 0.3, 0, 0.26, 0.5));
      s.add(place(K.bowl({ r: 0.2, color: '#6a3a26' }), 0.36, 0, -0.14));
      s.add(place(K.crystals({ radius: 0.13, color: '#c99a68', count: 90, seed }), 0.36, 0.06, -0.14));
    },
    'shrine-mist': (s) => {
      s.add(place(K.roundFlacon({ tint: '#e8b49a', distance: 0.6 }), -0.14, 0.001, -0.02));
      s.add(place(K.lotus({ color: '#dfa1a0', size: 0.32, seed }), 0.29, 0.02, 0.2));
      s.add(K.petals({ count: 5, color: '#e2aca2', centre: V(-0.2, 0, 0.4), spread: [0.28, 0.1], seed: seed + 3 }));
    },
    'evening-lamp-incense': (s) => {
      s.add(place(K.incense({ seed }), -0.16, 0, 0));
      s.add(place(K.brassLamp(), 0.3, 0, 0.12, 0, 1.1));
      s.add(place(K.jar({ r: 0.13, h: 0.16, body: '#4a2318', lid: 'gold', mark: 'sun' }), 0.2, 0, -0.32));
    },
    'monsoon-courtyard-perfume-oil': (s) => {
      s.add(place(K.squareFlacon({ w: 0.3, h: 0.7, d: 0.2, tint: '#9aa05a', distance: 0.35, cap: 'gold' }), -0.08, 0.001, 0, -0.14));
      s.add(place(K.sprig({ length: 1.15, leaves: 15, leaf: 0.22, width: 0.12, color: '#647349', seed }), 0.32, 0, -0.34));
      s.add(place(K.blob(0.13, mat.stone('#8f8a76'), seed, [1.3, 0.55, 1]), 0.3, 0.075, 0.22));
      s.add(place(K.blob(0.06, mat.stone('#aaa390'), seed + 1, [1.2, 0.6, 1]), 0.1, 0.035, 0.38));
    },
  };
  if (temple[slug]) {
    return {
      camera: productCamera(alt, 0.52, slug === 'dawn-aarti-mist'),
      build(scene) {
        productSet(scene, '#efdbb9', alt);
        const g = new K.THREE.Group();
        temple[slug](g);
        if (alt) g.rotation.y = -0.22;
        scene.add(g);
      },
    };
  }

  const diffusers = {
    'stone-reed-diffuser': (s) => {
      s.add(place(K.reedDiffuser({ color: '#d5c3a3', seed }), -0.06, 0.001, 0));
      s.add(place(K.blob(0.11, mat.stone('#b5a68c'), seed, [1.3, 0.55, 1]), 0.36, 0.06, 0.26));
      s.add(K.petals({ count: 4, color: '#e2aca2', centre: V(-0.3, 0, 0.32), spread: [0.14, 0.1], seed }));
    },
    'amber-reed-diffuser': (s) => {
      s.add(place(K.reedDiffuser({ shape: 'glass', seed, reed: '#4f3320' }), -0.06, 0.001, 0));
      s.add(place(K.sticks({ seed, length: 0.5 }), 0.3, 0, 0.3, 0.4));
    },
    'ceramic-mist-diffuser': (s) => {
      s.add(place(K.mistDiffuser(), -0.04, 0.001, 0));
      s.add(place(K.sprig({ length: 0.95, leaves: 14, leaf: 0.17, width: 0.09, color: '#829477', seed }), 0.38, 0, -0.34));
      s.add(place(K.jar({ r: 0.1, h: 0.13, lid: 'dark' }), 0.34, 0, 0.26));
    },
    'brass-lamp-diffuser': (s) => {
      s.add(place(K.brassLamp(), -0.04, 0, 0.02, 0, 1.55));
      s.add(place(K.dropperBottle({ h: 0.34, r: 0.11, accent: '#8a4a2c' }), 0.38, 0, -0.14));
      s.add(K.petals({ count: 9, color: '#c96f3a', centre: V(0, 0, 0.42), spread: [0.45, 0.12], seed }));
    },
  };
  if (diffusers[slug]) {
    return {
      camera: productCamera(alt, 0.55, slug.endsWith('reed-diffuser')),
      build(scene) {
        productSet(scene, '#eedcba', alt);
        const g = new K.THREE.Group();
        diffusers[slug](g);
        if (alt) g.rotation.y = -0.22;
        scene.add(g);
      },
    };
  }

  const kits = {
    'morning-reset-kit': ['#829477', '#d9c6a2', 'sprig'],
    'weekend-unwind-kit': ['#c98f84', '#e2bfb3', 'petals'],
    'full-moon-ritual-kit': ['#8f98a6', '#e8dfcc', 'stones'],
    'seasonal-renewal-kit': ['#65734a', '#c7bd92', 'dried'],
  };
  if (kits[slug]) {
    const [color, fabric, prop] = kits[slug];
    return {
      camera: alt
        ? { pos: V(0.15, 3.1, 1.9), target: V(0, 0.2, -0.1), fov: 31, fStop: 2.2 }
        : { pos: V(0, 1.45, 4.3), target: V(0, 0.34, 0), fov: 24, fStop: 2 },
      build(scene) {
        productSet(scene, '#efdcbb', false);
        scene.add(place(K.cloth({ w: 1.7, d: 1.05, color: fabric, seed }), 0, 0, 0.05, 0.08));
        scene.add(place(K.giftBox({ w: 0.62, h: 0.16, d: 0.4, color: '#43221a' }), -0.2, 0.02, -0.3, 0.1));
        scene.add(place(K.dropperBottle({ h: 0.36, r: 0.115, accent: color }), -0.34, 0.18, -0.3));
        scene.add(place(K.pumpBottle({ h: 0.48, r: 0.12, accent: color, mark: 'moon' }), -0.08, 0.18, -0.3, -0.15));
        scene.add(place(K.jar({ r: 0.14, h: 0.13, lid: 'wood', accent: color }), 0.24, 0.03, -0.04));
        scene.add(place(K.soap(), -0.3, 0.035, 0.22, 0.28));
        scene.add(place(K.brush({ seed }), 0.34, 0.03, 0.3, 0, 0.85));
        scene.add(place(K.bowl({ r: 0.14, color: '#d5b795' }), 0.04, 0.03, 0.3));
        scene.add(place(K.crystals({ radius: 0.09, count: 70, size: 0.016, seed }), 0.04, 0.07, 0.3));
        accentProps(scene, prop === 'sprig' ? 'sprig' : prop, color, seed, 1.25);
      },
    };
  }
  return null;
}

/* ---------------------------------------------------------- editorial shots */

const editorial = {
  /* Full-bleed opening: the left half is left quiet for the headline. */
  'hero-wide': {
    width: 1920, height: 1200, samples: 130,
    camera: { pos: V(0, 1.4, 6.2), target: V(0, 0.86, 0), fov: 23, fStop: 1.8 },
    build(scene) {
      room(scene, { wall: '#f2e2c2', floor: '#dfc59c', wallZ: -1.1 });
      scene.add(gobo(V(-0.9, 1.75, -1.1), 3, 7));
      scene.add(gobo(V(1.9, 1.9, -1.1), 2.9, 4));
      scene.add(place(K.ring(0.76, 0.008), 0.86, 1.18, -1.05));
      scene.add(K.box(0.74, 0.24, 0.66, mat.stone('#d6bd93'), V(0.82, 0.12, -0.12), [0, -0.12, 0], 0.02));
      scene.add(place(K.stoneDisc({ r: 0.3, h: 0.09, color: '#e6d4b2' }), 0.82, 0.24, -0.1));
      scene.add(place(K.dropperBottle({ h: 0.66, r: 0.21, accent: '#8a4a2c' }), 0.82, 0.33, -0.1));
      scene.add(place(K.blob(0.16, mat.stone('#b7a78c'), 12, [1.35, 0.55, 1]), 0.3, 0.085, 0.3));
      scene.add(place(K.blob(0.09, mat.stone('#d9ccb2'), 13, [1.2, 0.6, 1]), 0.52, 0.05, 0.52));
      scene.add(place(K.lathe([[0, 0], [0.12, 0], [0.22, 0.2], [0.18, 0.46], [0.08, 0.56], [0.1, 0.62], [0.075, 0.62], [0, 0.55]], mat.ceramic('#a56a48', 0.75), 0.07), 1.62, 0, -0.5));
      scene.add(place(K.grass({ height: 1.3, plumes: 7, seed: 15, spread: 0.4 }), 1.62, 0.55, -0.5));
      scene.add(place(K.jar({ r: 0.15, h: 0.14, mark: 'moon' }), 1.34, 0.001, 0.26));
      scene.add(K.petals({ count: 9, color: '#dfa79c', centre: V(0.86, 0, 0.6), spread: [0.55, 0.16], seed: 17 }));
    },
  },
  /* Stone, leaf and light. */
  elements: {
    width: 1200, height: 1500, samples: 120,
    camera: { pos: V(0.15, 1.6, 5.2), target: V(0, 0.68, 0), fov: 24, fStop: 1.8 },
    build(scene) {
      room(scene, { wall: '#eeddbb', floor: '#dcc39b', wallZ: -1.0 });
      scene.add(gobo(V(0.5, 1.5, -1.0), 2.8, 105));
      scene.add(K.box(1.15, 0.2, 0.62, mat.stone('#d8c09a'), V(0, 0.1, -0.1), [0, 0.1, 0], 0.02));
      scene.add(place(K.blob(0.27, mat.stone('#b3a187'), 21, [1.4, 0.55, 1.05]), -0.2, 0.34, -0.1));
      scene.add(place(K.blob(0.2, mat.stone('#d3c2a3'), 22, [1.3, 0.6, 1]), -0.17, 0.57, -0.08));
      scene.add(place(K.blob(0.13, mat.stone('#8f7a66'), 23, [1.25, 0.65, 1]), -0.2, 0.75, -0.08));
      scene.add(place(K.sprig({ length: 1.35, leaves: 18, leaf: 0.23, width: 0.1, color: '#748659', seed: 107 }), 0.36, 0.2, -0.3));
      scene.add(place(K.bowl({ r: 0.2, h: 0.11, color: '#a9714d' }), 0.3, 0.2, 0.05));
      scene.add(K.petals({ count: 6, color: '#dfa79c', centre: V(-0.3, 0, 0.5), spread: [0.4, 0.14], seed: 108 }));
    },
  },
  /* A lamp-lit table for the consultation invitation. */
  conversation: {
    width: 1200, height: 1500, samples: 150, exposure: 1.3, envIntensity: 0.34,
    camera: { pos: V(0, 1.75, 5.0), target: V(0, 0.6, 0), fov: 25, fStop: 1.8 },
    sun: { intensity: 160, color: '#ffc084', dir: V(-0.8, 0.6, 0.35) },
    build(scene) {
      room(scene, { wall: '#4a2318', floor: '#5c3426', wallZ: -1.0 });
      scene.add(place(K.ring(0.6, 0.007), 0.05, 1.0, -0.95));
      scene.add(place(K.cloth({ w: 1.5, d: 0.85, color: '#c9ab82', seed: 6 }), 0, 0, 0.1, 0.12));
      scene.add(place(K.bowl({ r: 0.3, h: 0.17, color: '#e2cda9' }), -0.4, 0.02, 0.12));
      scene.add(K.petals({ count: 18, color: '#d5867c', centre: V(-0.4, 0.08, 0.12), spread: [0.16, 0.14], seed: 109 }));
      scene.add(place(K.brassLamp(), 0.3, 0.02, 0.2, 0, 1.2));
      scene.add(place(K.dropperBottle({ h: 0.5, r: 0.16 }), 0.04, 0.02, -0.3));
      scene.add(place(K.dried({ height: 1.3, stems: 11, color: '#d8b56c', seed: 111, spread: 0.3 }), 0.56, 0, -0.55));
    },
  },
  hero: {
    width: 1300, height: 1580, samples: 120,
    camera: { pos: V(0.1, 1.5, 6.1), target: V(0.02, 0.98, 0), fov: 24, fStop: 2 },
    build(scene) {
      room(scene, { wall: '#f1dfbd', floor: '#e1c8a0', wallZ: -1.15 });
      scene.add(gobo(V(0.75, 2.05, -1.15), 2.9, 4));
      scene.add(place(K.ring(0.78, 0.009), 0.3, 1.45, -1.1));
      scene.add(K.box(0.66, 0.5, 0.6, mat.stone('#d8bf96'), V(-0.36, 0.25, -0.25), [0, 0.14, 0], 0.02));
      scene.add(place(K.pumpBottle({ accent: '#9c6a24', mark: 'sun' }), -0.38, 0.5, -0.25, 0.05));
      scene.add(place(K.stoneDisc({ r: 0.4, h: 0.2, color: '#e3d0ae' }), 0.27, 0, 0.08));
      scene.add(place(K.dropperBottle({ accent: '#8a4a2c', mark: 'lotus' }), 0.27, 0.2, 0.08));
      scene.add(place(K.jar({ r: 0.19, h: 0.17, mark: 'moon', accent: '#8a4a2c' }), -0.24, 0.001, 0.46));
      scene.add(place(K.lotus({ color: '#e3ada2', size: 0.33, seed: 8 }), 0.66, 0.02, 0.5));
      scene.add(place(K.lathe([[0, 0], [0.12, 0], [0.22, 0.2], [0.18, 0.46], [0.08, 0.56], [0.1, 0.62], [0.075, 0.62], [0, 0.55]], mat.ceramic('#b98a68', 0.75), 0.07), 0.68, 0, -0.55));
      scene.add(place(K.grass({ height: 1.45, plumes: 7, seed: 5, spread: 0.42 }), 0.68, 0.55, -0.55));
      scene.add(K.petals({ count: 8, color: '#dfa79c', centre: V(0.14, 0, 0.72), spread: [0.55, 0.18], seed: 12 }));
    },
  },
  philosophy: {
    width: 1200, height: 1500, samples: 120,
    camera: { pos: V(0.1, 3.5, 2.5), target: V(0, 0.08, 0), fov: 27, fStop: 2.4 },
    build(scene) {
      room(scene, { wall: null, floor: '#e8d6b4', floorMat: 'linen' });
      scene.add(gobo(V(0.8, 0, -0.6), 3, 9));
      scene.add(K.bowl({ r: 0.72, h: 0.26, color: '#6f4a35' }));
      const water = K.cylinder(0.64, 0.6, 0.11, mat.glass('#c9c4a0', 2.5, 0.015), V(0, 0.14, 0), null, 96);
      water.material.ior = 1.33;
      scene.add(water);
      scene.add(place(K.lotus({ color: '#dc9f99', size: 0.36, seed: 3, open: 1.02 }), 0.06, 0.19, -0.04));
      scene.add(K.petals({ count: 6, color: '#e6bcb0', centre: V(0, 0.19, 0.1), spread: [0.4, 0.36], seed: 4 }));
      const s = K.sprig({ length: 1.1, leaves: 16, leaf: 0.22, width: 0.11, color: '#748659', seed: 6 });
      s.rotation.set(-Math.PI / 2 + 0.05, 0, -1.25);
      s.position.set(-0.75, 0.03, 1.16);
      scene.add(s);
    },
  },
  'collection-chakra': {
    width: 1200, height: 1500, samples: 120,
    camera: { pos: V(0, 2.0, 5.6), target: V(0, 0.68, 0), fov: 25, fStop: 2 },
    build(scene) {
      room(scene, { wall: '#efdcb9', floor: '#e2caa3', wallZ: -1.15 });
      scene.add(gobo(V(0.6, 1.9, -1.15), 2.8, 14));
      scene.add(K.box(1.75, 0.3, 0.42, mat.stone('#d6bd93'), V(0, 0.15, -0.42)));
      scene.add(K.box(1.75, 0.6, 0.3, mat.stone('#dcc6a0'), V(0, 0.3, -0.8)));
      const colors = Object.values(CHAKRA).map((c) => c[0]);
      const spots = [[-0.52, 0.6, -0.8], [0, 0.6, -0.8], [0.52, 0.6, -0.8], [-0.28, 0.3, -0.4], [0.28, 0.3, -0.4], [-0.3, 0, 0.14], [0.22, 0, 0.14]];
      spots.forEach(([x, y, z], i) => scene.add(place(K.dropperBottle({ h: 0.44, r: 0.14, accent: colors[i] }), x, y, z)));
      scene.add(place(K.lotus({ color: '#e5b4aa', size: 0.24, seed: 2 }), 0.62, 0.02, 0.45));
      scene.add(K.petals({ count: 7, color: '#dfa79c', centre: V(-0.3, 0, 0.56), spread: [0.4, 0.14], seed: 21 }));
    },
  },
  'collection-planetary': {
    width: 1500, height: 1100, samples: 120,
    camera: { pos: V(0, 1.4, 5.4), target: V(0, 0.76, 0), fov: 25, fStop: 2 },
    build(scene) {
      room(scene, { wall: '#eed3bb', floor: '#e0c49d', wallZ: -1.1 });
      scene.add(gobo(V(1.3, 1.5, -1.1), 2.8, 27));
      scene.add(K.cylinder(0.62, 0.62, 0.04, mat.gold(0.45), V(0.05, 1.05, -1.06), [Math.PI / 2, 0, 0], 96));
      scene.add(K.box(0.5, 0.42, 0.5, mat.stone('#d8c09a'), V(0, 0.21, -0.2)));
      scene.add(place(K.pumpBottle({ accent: '#c8862b', mark: 'sun' }), 0, 0.42, -0.2));
      scene.add(place(K.stoneDisc({ r: 0.32, h: 0.16 }), -0.7, 0, 0.08));
      scene.add(place(K.pumpBottle({ h: 0.76, r: 0.19, accent: '#8f98a6', mark: 'moon', tint: '#c9b79a', distance: 0.3 }), -0.7, 0.16, 0.08, 0.1));
      scene.add(place(K.pumpBottle({ h: 0.84, r: 0.2, accent: '#3f4a63', mark: 'saturn', tint: '#5a3010' }), 0.68, 0.001, 0.14, -0.14));
      scene.add(place(K.blob(0.13, mat.stone('#b8a98f'), 6, [1.3, 0.6, 1]), -0.16, 0.075, 0.42));
      scene.add(place(K.sprig({ length: 1.2, leaves: 16, leaf: 0.22, width: 0.1, color: '#71845a', seed: 31 }), 1.18, 0, -0.5));
    },
  },
  'collection-temple': {
    width: 1200, height: 1200, samples: 160, exposure: 1.3, envIntensity: 0.36,
    camera: { pos: V(0, 1.3, 4.9), target: V(0, 0.66, 0), fov: 25, fStop: 2 },
    sun: { intensity: 150, color: '#ffc58a', dir: V(-0.85, 0.6, 0.35) },
    build(scene) {
      room(scene, { wall: '#5a2c1f', floor: '#6d4130', wallZ: -0.95 });
      scene.add(place(K.ring(0.66, 0.008), 0.02, 0.92, -0.9));
      scene.add(place(K.stoneDisc({ r: 0.4, h: 0.22, color: '#b7936c' }), -0.12, 0, -0.14));
      scene.add(place(K.roundFlacon({ r: 0.27, tint: '#e3983c', distance: 0.85 }), -0.12, 0.22, -0.14));
      scene.add(place(K.squareFlacon({ w: 0.3, h: 0.46, d: 0.18, tint: '#d28a34', distance: 0.6, cap: 'gold' }), -0.66, 0.001, 0.14, 0.25));
      scene.add(place(K.brassLamp(), 0.46, 0, 0.26, 0, 1.15));
      scene.add(place(K.incense({ seed: 4 }), 0.66, 0, -0.36));
      scene.add(K.petals({ count: 22, color: '#d98a2e', centre: V(0.02, 0, 0.56), spread: [0.8, 0.18], seed: 41 }));
    },
  },
  'collection-diffusers': {
    width: 1200, height: 1500, samples: 120,
    camera: { pos: V(0.05, 1.5, 5.4), target: V(0, 0.76, 0), fov: 25, fStop: 2 },
    build(scene) {
      room(scene, { wall: '#c3ccae', floor: '#dec59c', wallZ: -1.0 });
      scene.add(gobo(V(0.5, 1.9, -1.0), 2.7, 33));
      scene.add(K.box(0.62, 0.36, 0.56, mat.stone('#d9c29b'), V(0.3, 0.18, -0.2), [0, -0.16, 0]));
      scene.add(place(K.reedDiffuser({ color: '#e3d3b6', shape: 'tall', seed: 8 }), 0.3, 0.36, -0.2));
      scene.add(place(K.mistDiffuser({ color: '#efe2ca' }), -0.36, 0.001, 0.2));
      scene.add(place(K.blob(0.1, mat.stone('#b5a68c'), 3, [1.3, 0.55, 1]), 0.42, 0.055, 0.42));
    },
  },
  'collection-detox': {
    width: 1500, height: 1100, samples: 120,
    camera: { pos: V(0, 4.3, 1.9), target: V(-0.04, 0, 0.02), fov: 21.5, fStop: 2.8 },
    build(scene) {
      room(scene, { wall: null, floor: '#d9c49d', floorMat: 'linen' });
      scene.add(gobo(V(1.0, 0, -0.5), 3, 44));
      scene.add(place(K.giftBox({ w: 1.15, h: 0.09, d: 0.82, color: '#4a261c' }), -0.2, 0, 0, 0.06));
      scene.add(place(K.cloth({ w: 1.0, d: 0.68, color: '#e8d6b6', seed: 3, fold: 0.05 }), -0.2, 0.09, 0, 0.06));
      const lay = (o, x, y, z, ry) => { o.rotation.set(-Math.PI / 2, 0, ry); o.position.set(x, y, z); scene.add(o); };
      lay(K.dropperBottle({ h: 0.34, r: 0.1 }), -0.54, 0.22, 0.26, 0.04);
      lay(K.pumpBottle({ h: 0.4, r: 0.11, mark: 'moon', accent: '#8f98a6' }), -0.26, 0.23, 0.28, -0.02);
      scene.add(place(K.soap({ w: 0.3 }), 0.08, 0.11, -0.18, 0.1));
      scene.add(place(K.jar({ r: 0.14, h: 0.12, lid: 'wood' }), 0.08, 0.11, 0.18));
      scene.add(place(K.brush({ seed: 7 }), 0.74, 0, 0.16));
      scene.add(place(K.bowl({ r: 0.19, color: '#c9a27e' }), 0.7, 0, -0.34));
      scene.add(place(K.crystals({ radius: 0.13, count: 130, size: 0.018, seed: 9 }), 0.7, 0.04, -0.34));
      const s = K.sprig({ length: 0.85, leaves: 14, leaf: 0.17, width: 0.085, color: '#6f7f50', seed: 12 });
      s.rotation.set(-Math.PI / 2, 0, -2.3);
      s.position.set(-1.15, 0.02, -0.5);
      scene.add(s);
      scene.add(K.petals({ count: 9, color: '#dfa79c', centre: V(0.34, 0, 0.56), spread: [0.3, 0.14], seed: 51 }));
    },
  },
  'founder-portrait': {
    width: 1200, height: 1500, samples: 120,
    camera: { pos: V(0, 1.35, 6.6), target: V(0, 1.12, 0), fov: 26, fStop: 2.4 },
    build(scene) {
      room(scene, { wall: '#d9b992', floor: '#d8bc92', wallZ: -1.35 });
      scene.add(place(K.archWall({ open: 1.62, spring: 1.42, depth: 0.3, color: '#efdebc' }), 0, 0, -0.95));
      scene.add(gobo(V(0.7, 2.0, -0.6), 3, 57));
      scene.add(place(K.lathe([[0, 0], [0.16, 0], [0.3, 0.26], [0.24, 0.62], [0.1, 0.74], [0.13, 0.82], [0.1, 0.82], [0, 0.72]], mat.ceramic('#8a4f36', 0.8), 0.09), 0.88, 0, -0.28));
      scene.add(place(K.grass({ height: 1.35, plumes: 8, seed: 61, spread: 0.34 }), 0.88, 0.72, -0.28));
      scene.add(place(K.stoneDisc({ r: 0.3, h: 0.42, color: '#d6bd94' }), -0.86, 0, -0.2));
      scene.add(place(K.bowl({ r: 0.24 }), -0.86, 0.42, -0.2));
      scene.add(K.petals({ count: 7, color: '#dfa79c', centre: V(-0.55, 0, 0.3), spread: [0.3, 0.2], seed: 63 }));
    },
  },
  'founder-study': {
    width: 1500, height: 1100, samples: 120,
    camera: { pos: V(0.2, 2.3, 3.5), target: V(0, 0.18, 0), fov: 26, fStop: 1.8 },
    build(scene) {
      room(scene, { wall: '#ecd8b4', floor: '#b4845a', floorMat: 'wood', wallZ: -1.2 });
      scene.add(gobo(V(1.0, 1.0, -1.2), 2.8, 71));
      scene.add(place(K.bowl({ r: 0.38, h: 0.2, color: '#d9c3a0' }), -0.55, 0, -0.05));
      scene.add(K.petals({ count: 34, color: '#cf8f86', centre: V(-0.55, 0.075, -0.05), spread: [0.2, 0.2], seed: 73 }));
      scene.add(place(K.lathe([[0, 0], [0.14, 0], [0.22, 0.1], [0.25, 0.3], [0.21, 0.3], [0.17, 0.1], [0, 0.08]], mat.stone('#a99a82'), 0.04), 0.2, 0, -0.35));
      scene.add(K.tube([V(0.17, 0.12, -0.34), V(0.36, 0.34, -0.33), V(0.52, 0.5, -0.31)], 0.038, mat.wood('#8a5a36')));
      scene.add(place(K.sticks({ seed: 75, length: 0.6, radius: 0.033 }), 0.28, 0, 0.36, 0.35));
      scene.add(place(K.jar({ r: 0.17, h: 0.24, lid: 'wood' }), 0.82, 0, -0.1));
      scene.add(place(K.dropperBottle({ h: 0.42, r: 0.14 }), 0.72, 0, -0.66));
      scene.add(place(K.dried({ height: 1.0, stems: 16, color: '#d3ac62', seed: 77, spread: 0.3 }), -0.05, 0, -0.85));
    },
  },
  about: {
    width: 1500, height: 1100, samples: 120,
    camera: { pos: V(0, 4.4, 1.6), target: V(0, 0, 0), fov: 25, fStop: 2.8 },
    build(scene) {
      room(scene, { wall: null, floor: '#ecdcbc', floorMat: 'plaster' });
      scene.add(gobo(V(0.9, 0, -0.4), 6, 81));
      scene.add(K.ring(0.56, 0.008).rotateX(Math.PI / 2).translateZ(-0.012));
      scene.add(place(K.lotus({ color: '#dfa49c', size: 0.3, seed: 83 }), 0, 0.02, 0));
      const lay = (x, z, rz, color, seed) => {
        const s = K.sprig({ length: 0.68, leaves: 13, leaf: 0.17, width: 0.08, color, seed });
        s.rotation.set(-Math.PI / 2, 0, rz);
        s.position.set(x, 0.02, z);
        scene.add(s);
      };
      lay(-1.75, 0.9, -1.35, '#6f8052', 84);
      lay(1.35, -0.55, 2.05, '#829477', 85);
      scene.add(place(K.sticks({ seed: 86, length: 0.6 }), -0.9, 0, -0.42, 0.7));
      scene.add(place(K.bowl({ r: 0.22, color: '#8a5a40' }), 0.95, 0, 0.36));
      scene.add(place(K.crystals({ radius: 0.15, color: '#e0b24c', count: 150, size: 0.018, seed: 87 }), 0.95, 0.05, 0.36));
      scene.add(place(K.blob(0.13, mat.stone('#bcae94'), 88, [1.3, 0.55, 1]), -0.78, 0.075, 0.5));
      scene.add(K.petals({ count: 8, color: '#e0ada3', centre: V(0.5, 0, -0.5), spread: [0.3, 0.2], seed: 89 }));
    },
  },
  ritual: {
    width: 1200, height: 1500, samples: 120,
    camera: { pos: V(0.1, 1.9, 5.0), target: V(0, 0.55, 0), fov: 25, fStop: 2 },
    build(scene) {
      room(scene, { wall: '#aab598', floor: '#ddc7a0', wallZ: -1.0 });
      scene.add(gobo(V(0.6, 1.7, -1.0), 2.7, 91));
      scene.add(place(K.cloth({ w: 1.5, d: 0.9, color: '#eadbbd', seed: 4 }), 0, 0, 0.1, -0.1));
      scene.add(place(K.bowl({ r: 0.4, h: 0.22, color: '#d8b897' }), -0.28, 0.02, 0.06));
      scene.add(K.petals({ count: 26, color: '#dca096', centre: V(-0.28, 0.1, 0.06), spread: [0.22, 0.2], seed: 93 }));
      scene.add(place(K.dropperBottle({ h: 0.55, r: 0.17 }), 0.3, 0.02, -0.14));
      scene.add(place(K.jar({ r: 0.13, h: 0.14, body: '#efe3cc', lid: 'gold' }), 0.36, 0.02, 0.34));
      scene.add(place(K.dried({ height: 1.25, stems: 12, color: '#e3cfa4', seed: 95, spread: 0.3 }), 0.58, 0, -0.62));
    },
  },
  closing: {
    width: 1890, height: 900, samples: 160, exposure: 1.25, envIntensity: 0.34,
    camera: { pos: V(0, 1.25, 6.4), target: V(0, 0.66, 0), fov: 20, fStop: 2 },
    sun: { intensity: 160, color: '#ffc084', dir: V(0.82, 0.55, 0.3) },
    build(scene) {
      room(scene, { wall: '#3f1d14', floor: '#553024', wallZ: -1.1 });
      // Composition is weighted to the right so headline copy can sit on the left.
      scene.add(place(K.stoneDisc({ r: 0.4, h: 0.26, color: '#a9825c' }), 0.72, 0, -0.2));
      scene.add(place(K.pumpBottle({ h: 0.72, r: 0.18, mark: 'sun' }), 0.72, 0.26, -0.2));
      scene.add(place(K.dropperBottle({ accent: '#8a4a2c' }), 1.24, 0.001, 0.1));
      scene.add(place(K.lotus({ color: '#cf8a86', size: 0.33, seed: 97 }), 0.36, 0.02, 0.32));
      scene.add(place(K.brassLamp(), 1.74, 0, 0.3));
      scene.add(place(K.grass({ height: 1.4, plumes: 6, seed: 99, spread: 0.45, color: '#c8a770' }), 1.62, 0, -0.62));
      scene.add(K.petals({ count: 12, color: '#c97f78', centre: V(0.6, 0, 0.62), spread: [0.9, 0.16], seed: 101 }));
    },
  },
};

export function getShot(id) {
  if (editorial[id]) return editorial[id];
  const alt = id.endsWith('--alt');
  const slug = alt ? id.slice(0, -5) : id;
  const shot = productShot(slug, alt);
  if (!shot) throw new Error(`Unknown shot: ${id}`);
  return { width: 800, height: 1000, samples: 72, ...shot };
}

export const allShots = [
  ...Object.keys(editorial),
  ...[
    ...Object.keys(CHAKRA),
    ...Object.keys(PLANETARY),
    'dawn-aarti-mist', 'sanctum-perfume-oil', 'shrine-mist', 'evening-lamp-incense', 'monsoon-courtyard-perfume-oil',
    'stone-reed-diffuser', 'amber-reed-diffuser', 'ceramic-mist-diffuser', 'brass-lamp-diffuser',
    'morning-reset-kit', 'weekend-unwind-kit', 'full-moon-ritual-kit', 'seasonal-renewal-kit',
  ].flatMap((s) => [s, `${s}--alt`]),
];

export { SUN };
