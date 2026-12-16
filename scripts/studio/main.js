import * as THREE from 'three';
import { WebGLPathTracer, PhysicalCamera, ShapedAreaLight, GradientEquirectTexture, DenoiseMaterial } from 'three-gpu-pathtracer';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { getShot, allShots, SUN } from './shots.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const tracer = new WebGLPathTracer(renderer);
tracer.bounces = 5;
tracer.transmissiveBounces = 10;
tracer.filterGlossyFactor = 0.6;
tracer.textureSize.set(1024, 1024);
tracer.renderDelay = 0;
tracer.fadeDuration = 0;
tracer.minSamples = 1;
tracer.dynamicLowRes = false;
tracer.rasterizeScene = false;
tracer.renderToCanvas = false;

const sky = new GradientEquirectTexture();
sky.topColor.set('#ffffff');
sky.bottomColor.set('#bda78e');
sky.update();

const denoise = new DenoiseMaterial({ sigma: 2.2, threshold: 0.09, kSigma: 1 });
const quad = new FullScreenQuad(denoise);

const tick = () => new Promise((r) => setTimeout(r, 0));

/** A lost context renders as a flat frame, so refuse anything without real detail. */
function assertPicture(canvas) {
  const probe = document.createElement('canvas');
  probe.width = probe.height = 48;
  const ctx = probe.getContext('2d');
  // Centre crop only: the vignette alone would otherwise look like detail.
  ctx.drawImage(canvas, canvas.width * 0.2, canvas.height * 0.2, canvas.width * 0.6, canvas.height * 0.6, 0, 0, 48, 48);
  const d = ctx.getImageData(0, 0, 48, 48).data;
  let sum = 0;
  let squares = 0;
  for (let i = 0; i < d.length; i += 4) {
    const l = (d[i] + d[i + 1] + d[i + 2]) / 3;
    sum += l;
    squares += l * l;
  }
  const n = d.length / 4;
  const spread = Math.sqrt(Math.max(0, squares / n - (sum / n) ** 2));
  if (spread < 6) throw new Error(`blank frame (spread ${spread.toFixed(1)})`);
}

function areaLight(color, intensity, w, h, position, target) {
  const l = new ShapedAreaLight(color, intensity, w, h);
  l.position.copy(position);
  l.lookAt(target);
  return l;
}

/** Gentle warm grade, vignette and film grain applied to the finished frame. */
function grade(source, width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  ctx.filter = 'contrast(1.06) saturate(1.04)';
  ctx.drawImage(source, 0, 0);
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = 'rgba(214,190,160,0.05)';
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'multiply';
  const v = ctx.createRadialGradient(width * 0.45, height * 0.45, Math.min(width, height) * 0.35, width * 0.5, height * 0.5, Math.hypot(width, height) * 0.62);
  v.addColorStop(0, '#ffffff');
  v.addColorStop(1, '#e2d5c0');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;
  let s = 1234567;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const n = (s / 2147483647 - 0.5) * 5;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

async function render(id, { scale = 1, samples } = {}) {
  const shot = getShot(id);
  const width = Math.round(shot.width * scale);
  const height = Math.round(shot.height * scale);
  const count = samples ?? shot.samples;
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  // Small tiles keep each GPU submission well inside the Windows driver timeout.
  const tiles = Math.max(2, Math.ceil(Math.sqrt((width * height) / 120000)));
  tracer.tiles.set(tiles, tiles);
  renderer.toneMappingExposure = (shot.exposure ?? 1) * 1.52;

  const scene = new THREE.Scene();
  scene.environment = sky;
  scene.background = sky;
  scene.environmentIntensity = shot.envIntensity ?? 0.5;
  shot.build(scene);

  const cam = shot.camera;
  const target = cam.target;
  const sun = shot.sun ?? {};
  const dir = (sun.dir ?? SUN).clone().normalize();
  scene.add(areaLight(sun.color ?? '#ffe8d0', sun.intensity ?? 160, 0.7, 0.7, target.clone().addScaledVector(dir, 7), target));
  scene.add(areaLight('#fff6ea', 2.4, 0.5, 2.6, new THREE.Vector3(3.2, 1.4, 1.8), target));

  const camera = new PhysicalCamera(cam.fov, width / height, 0.05, 60);
  camera.position.copy(cam.pos);
  camera.lookAt(target);
  camera.fStop = cam.fStop ?? 2;
  camera.focusDistance = cam.pos.distanceTo(target);
  camera.apertureBlades = 7;
  camera.updateMatrixWorld();
  scene.updateMatrixWorld(true);

  const t0 = performance.now();
  tracer.setScene(scene, camera);
  const t1 = performance.now();
  let tFirst = 0;

  const gl = renderer.getContext();
  const px = new Uint8Array(4);
  let i = 0;
  const deadline = performance.now() + 15 * 60 * 1000;
  while (tracer.samples < count) {
    tracer.renderSample();
    if (renderer.getContext().isContextLost()) throw new Error('graphics context lost');
    if (tracer.isCompiling) {
      await new Promise((r) => setTimeout(r, 100));
    } else if (++i % 2 === 0) {
      if (!tFirst && tracer.samples >= 1) tFirst = performance.now();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      await tick();
    }
    if (performance.now() > deadline) throw new Error(`render stalled at ${tracer.samples} samples`);
  }

  const t2 = performance.now();
  console.info(`setScene ${((t1 - t0) / 1000).toFixed(1)}s, to first sample ${((tFirst - t1) / 1000).toFixed(1)}s, ${((t2 - tFirst) / Math.max(1, count - 1)).toFixed(0)}ms/sample at ${width}x${height}`);

  renderer.setRenderTarget(null);
  denoise.map = tracer.target.texture;
  quad.render(renderer);
  const out = grade(renderer.domElement, width, height);
  assertPicture(out);

  scene.traverse((o) => o.geometry?.dispose());
  return out.toDataURL('image/webp', 0.86);
}

window.studio = { render, allShots };
