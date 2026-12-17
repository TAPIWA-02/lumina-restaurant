// Shared building blocks for the photographic 3D scenes: real candle
// flames, melted wax candles, a varnished wood table, an out-of-focus
// restaurant background, and camera-style post-processing (bloom, grain,
// vignette). Browser only: everything here draws to canvases or WebGL.

import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

export const INK = 0x0f0d0b;

/** Small seeded random generator, so every visit draws the same room. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Phones and low-power devices get fewer shadows and a lighter bloom. */
export function isLowPower() {
  return window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
}

// ---------------------------------------------------------------- textures

/** Dark walnut with sinuous grain, the table everything stands on. */
export function woodTexture(seed = 7) {
  const rand = seeded(seed);
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const base = g.createLinearGradient(0, 0, 0, size);
  base.addColorStop(0, "#2c1c12");
  base.addColorStop(0.5, "#24170f");
  base.addColorStop(1, "#2e1d13");
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);

  for (let i = 0; i < 320; i++) {
    const y0 = rand() * size;
    const amp = 4 + rand() * 18;
    const freq = 0.002 + rand() * 0.006;
    const phase = rand() * Math.PI * 2;
    const dark = rand() > 0.35;
    g.strokeStyle = dark
      ? `rgba(8,4,2,${0.05 + rand() * 0.18})`
      : `rgba(120,78,46,${0.03 + rand() * 0.08})`;
    g.lineWidth = 0.6 + rand() * 3;
    g.beginPath();
    for (let x = 0; x <= size; x += 8) {
      const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.7 + phase) * amp * 0.25;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  // A couple of knots.
  for (let k = 0; k < 3; k++) {
    const kx = rand() * size;
    const ky = rand() * size;
    for (let r = 4; r < 40; r += 3) {
      g.strokeStyle = `rgba(10,5,2,${0.12 - r * 0.0025})`;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(kx, ky, r * 2.4, r, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/**
 * The room behind the table, out of focus: a dark wall with soft warm
 * circles of light, like candles and lamps seen through a wide-open lens.
 */
export function bokehTexture(seed = 3, count = 70) {
  const rand = seeded(seed);
  const w = 2048;
  const h = 1024;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0b0907");
  bg.addColorStop(0.55, "#17110b");
  bg.addColorStop(1, "#0f0d0b");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  // A broad warm haze where the room's light pools.
  const haze = g.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, w * 0.45);
  haze.addColorStop(0, "rgba(140,82,30,0.22)");
  haze.addColorStop(1, "rgba(140,82,30,0)");
  g.fillStyle = haze;
  g.fillRect(0, 0, w, h);

  g.filter = "blur(3px)";
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = h * (0.42 + rand() * 0.4);
    const r = 14 + rand() * rand() * 70;
    const hue = 24 + rand() * 18;
    const light = 52 + rand() * 22;
    const a = 0.04 + rand() * 0.18;
    const disc = g.createRadialGradient(x, y, 0, x, y, r);
    disc.addColorStop(0, `hsla(${hue},90%,${light}%,${a * 0.75})`);
    disc.addColorStop(0.82, `hsla(${hue},90%,${light}%,${a})`);
    disc.addColorStop(1, `hsla(${hue},90%,${light}%,0)`);
    g.fillStyle = disc;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.filter = "none";
  // Fade the lower part into the room's darkness, so the table's far edge
  // melts into the background instead of meeting it at a line.
  const floor = g.createLinearGradient(0, h * 0.6, 0, h);
  floor.addColorStop(0, "rgba(15,13,11,0)");
  floor.addColorStop(1, "rgba(15,13,11,1)");
  g.fillStyle = floor;
  g.fillRect(0, h * 0.6, w, h * 0.4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft round glow, for halos and embers. */
export function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,220,170,1)");
  grad.addColorStop(0.2, "rgba(255,170,90,0.5)");
  grad.addColorStop(1, "rgba(255,130,40,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft dark disc for contact shadows under objects. */
export function contactShadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.8)");
  grad.addColorStop(0.5, "rgba(0,0,0,0.35)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// ------------------------------------------------------------------- flame

const flameVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// A candle flame drawn per pixel: teardrop body that wavers with noise,
// white-hot core, orange skin, a faint blue base by the wick.
const flameFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uIntensity;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fall(float a, float b, float x) { return 1.0 - smoothstep(a, b, x); }

  void main() {
    float y = vUv.y;
    float x = vUv.x - 0.5;
    float t = uTime;

    float n1 = noise(vec2(y * 3.5 - t * 3.2, uSeed));
    float n2 = noise(vec2(y * 9.0 - t * 7.0, uSeed + 7.0));
    float gust = noise(vec2(t * 0.6, uSeed + 3.0));
    // The tip sways more than the base, as hot air rises.
    x += ((n1 - 0.5) * 0.11 + (n2 - 0.5) * 0.035 + (gust - 0.5) * 0.06) * y * y;

    float tip = 0.80 + (n1 - 0.5) * 0.10 + (gust - 0.5) * 0.06;
    float w = 0.24 * pow(max(sin(3.14159 * pow(clamp(y / tip, 0.0, 1.0), 0.62)), 0.0), 0.85);
    float d = abs(x) / max(w, 0.0001);

    float body = fall(0.3, 1.0, d) * smoothstep(0.0, 0.07, y) * fall(tip * 0.92, tip, y);
    float core = fall(0.0, 0.62, d) * smoothstep(0.08, 0.2, y) * fall(tip * 0.35, tip * 0.78, y);

    vec3 skin = vec3(1.0, 0.38, 0.06);
    vec3 mid = vec3(1.0, 0.72, 0.32);
    vec3 hot = vec3(1.0, 0.95, 0.84);
    vec3 col = mix(skin, mid, smoothstep(0.0, 0.55, core));
    col = mix(col, hot, smoothstep(0.45, 1.0, core));

    // Faint blue where the wax vapour first burns, low and to the sides.
    float blue = fall(0.02, 0.2, y) * smoothstep(0.15, 0.7, d) * fall(0.7, 1.1, d);
    col = mix(col, vec3(0.25, 0.4, 1.0), blue * 0.8);

    float a = body * (0.85 + 0.15 * n2);
    gl_FragColor = vec4(col * a * uIntensity, a);
  }
`;

export function flameMaterial(seed: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uIntensity: { value: 2.1 } },
    vertexShader: flameVertex,
    fragmentShader: flameFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

// ------------------------------------------------------------------ candle

export type Candle = {
  group: THREE.Group;
  light: THREE.PointLight;
  /** Height of the flame's base, in the candle group's space. */
  flameY: number;
  update(t: number, camera: THREE.Camera): void;
  dispose(): void;
};

/**
 * A lit pillar candle: lathe-turned wax with an uneven melted rim, a pool
 * of liquid wax, drips, a curved wick with a glowing tip, a shader flame,
 * a halo, and a warm point light. Wax near the flame glows from inside.
 */
export function createCandle(opts: {
  height: number;
  radius?: number;
  seed: number;
  shadows?: boolean;
  glowTex: THREE.Texture;
}): Candle {
  const { height: h, seed, glowTex } = opts;
  const r = opts.radius ?? 0.27;
  const rand = seeded(seed * 97 + 13);
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const group = new THREE.Group();

  // Body: straight sides, rounded base, a rim that dips into a melt pool.
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r * 0.94, 0),
    new THREE.Vector2(r * 0.995, 0.015),
    new THREE.Vector2(r, 0.04),
    new THREE.Vector2(r, h - 0.07),
    new THREE.Vector2(r * 0.985, h - 0.025),
    new THREE.Vector2(r * 0.93, h),
    new THREE.Vector2(r * 0.84, h - 0.012),
    new THREE.Vector2(r * 0.72, h - 0.04),
    new THREE.Vector2(0, h - 0.05),
  ];
  const bodyGeo = track(new THREE.LatheGeometry(profile, 72));
  // Melted candles are never perfectly round: wobble the rim and the sides.
  const pos = bodyGeo.attributes.position as THREE.BufferAttribute;
  const p1 = rand() * 10;
  const p2 = rand() * 10;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const top = THREE.MathUtils.smoothstep(y, h - 0.12, h);
    const rimDip = (Math.sin(ang * 3 + p1) * 0.022 + Math.sin(ang * 7 + p2) * 0.01) * top;
    const radial = 1 + Math.sin(ang * 2 + p2 + y * 1.3) * 0.006 + Math.sin(ang * 5 + y * 4) * 0.003;
    pos.setXYZ(i, x * radial, y + rimDip, z * radial);
  }
  bodyGeo.computeVertexNormals();

  const glowStrength = { value: 0.2 };
  const waxMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1e3cb,
      roughness: 0.5,
      sheen: 0.6,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xffe0b0),
      clearcoat: 0.15,
      clearcoatRoughness: 0.6,
    }),
  );
  // Light passing through wax: the top of the candle glows warm, fading down.
  waxMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTop = { value: h };
    shader.uniforms.uGlow = glowStrength;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vLocalY;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocalY = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vLocalY;\nuniform float uTop;\nuniform float uGlow;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         float glowBand = smoothstep(uTop - 0.42, uTop, vLocalY);
         totalEmissiveRadiance += vec3(1.0, 0.42, 0.12) * glowBand * glowBand * glowBand * uGlow;`,
      );
  };

  const body = new THREE.Mesh(bodyGeo, waxMat);
  body.castShadow = body.receiveShadow = !!opts.shadows;
  group.add(body);

  // Pool of molten wax, glossy and lit from the flame above.
  const poolMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffe9c2,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      emissive: 0xff8a30,
      emissiveIntensity: 0.15,
    }),
  );
  const pool = new THREE.Mesh(track(new THREE.CircleGeometry(r * 0.76, 48)), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = h - 0.038;
  group.add(pool);

  // Drips running down from low points in the rim.
  const drips = 1 + Math.floor(rand() * 3);
  for (let i = 0; i < drips; i++) {
    const len = 0.06 + rand() * 0.22;
    const ang = rand() * Math.PI * 2;
    // Flattened against the side and sunk into it, thicker at the bottom bead.
    const drip = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.013 + rand() * 0.006, len, 4, 12)), waxMat);
    drip.position.set(Math.cos(ang) * (r - 0.004), h - 0.035 - len / 2, Math.sin(ang) * (r - 0.004));
    drip.scale.set(1.1, 1, 0.45);
    drip.lookAt(Math.cos(ang) * 10, drip.position.y, Math.sin(ang) * 10);
    drip.castShadow = !!opts.shadows;
    group.add(drip);
  }

  // Wick: a short charred curl with a glowing ember at the tip.
  const wickCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, h - 0.05, 0),
    new THREE.Vector3(0.003, h + 0.02, 0),
    new THREE.Vector3(0.012, h + 0.07, 0.004),
    new THREE.Vector3(0.026, h + 0.1, 0.01),
  ]);
  const wick = new THREE.Mesh(
    track(new THREE.TubeGeometry(wickCurve, 12, 0.007, 6)),
    track(new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 0.9 })),
  );
  group.add(wick);
  const ember = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.011, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.4, 0.4) })),
  );
  ember.position.copy(wickCurve.getPoint(1));
  group.add(ember);

  // Flame: a camera-facing card, upright, its base just above the wick.
  const flameH = 0.3 + rand() * 0.04;
  const flameGeo = track(new THREE.PlaneGeometry(flameH * 0.5, flameH));
  flameGeo.translate(0, flameH / 2, 0);
  const flameMat = track(flameMaterial(rand() * 100));
  const flame = new THREE.Mesh(flameGeo, flameMat);
  const flameY = h + 0.015;
  flame.position.set(0.004, flameY, 0);
  flame.renderOrder = 2;
  group.add(flame);

  const halo = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffb060,
        transparent: true,
        opacity: 0.32,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  halo.position.set(0, flameY + flameH * 0.4, 0);
  halo.scale.setScalar(0.8);
  group.add(halo);

  // The light sits in the upper flame, high enough not to blow out the wax.
  const light = new THREE.PointLight(0xff9a45, 2.2, 9, 1.7);
  light.position.set(0, flameY + 0.3, 0);
  if (opts.shadows) {
    light.castShadow = true;
    light.shadow.mapSize.set(512, 512);
    light.shadow.bias = -0.004;
    light.shadow.radius = 6;
    light.shadow.camera.near = 0.05;
  }
  group.add(light);

  const phase = rand() * 100;
  const worldPos = new THREE.Vector3();
  return {
    group,
    light,
    flameY,
    update(t, camera) {
      flameMat.uniforms.uTime.value = t + phase;
      // Turn the flame card to face the camera, staying upright.
      flame.getWorldPosition(worldPos);
      flame.rotation.y = Math.atan2(camera.position.x - worldPos.x, camera.position.z - worldPos.z) - group.rotation.y;
      const flicker =
        1 + 0.07 * Math.sin(t * 8.3 + phase) + 0.05 * Math.sin(t * 19.7 + phase * 1.7) + 0.04 * Math.sin(t * 2.1 + phase);
      light.intensity = 2.2 * flicker;
      light.position.x = Math.sin(t * 2.7 + phase) * 0.02;
      glowStrength.value = 0.2 * flicker;
      halo.material.opacity = 0.3 * flicker;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

// ------------------------------------------------------- post-processing

const grainShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: 0.035 }, uVignette: { value: 0.55 } },
  vertexShader: flameVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uVignette;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float v = 1.0 - smoothstep(0.35, 0.95, length(vUv - 0.5) * 1.25);
      c.rgb *= mix(1.0 - uVignette, 1.0, v);
      c.rgb += (hash(vUv * 1000.0 + fract(uTime) * 37.0) - 0.5) * uGrain;
      gl_FragColor = c;
    }
  `,
};

/** Camera look: bloom around bright light, film grain and a soft vignette. */
export function createComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  opts: { bloom?: number; vignette?: number } = {},
) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), opts.bloom ?? 0.7, 0.5, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grain = new ShaderPass(grainShader);
  grain.uniforms.uVignette.value = opts.vignette ?? 0.55;
  composer.addPass(grain);
  return {
    composer,
    setSize(w: number, h: number, pixelRatio: number) {
      composer.setPixelRatio(pixelRatio);
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
    },
    render(t: number) {
      grain.uniforms.uTime.value = t;
      composer.render();
    },
    dispose() {
      bloom.dispose();
      grain.dispose();
      composer.dispose();
    },
  };
}

/** A shared WebGL renderer setup, or null when WebGL is unavailable. */
export function createRenderer(shadows: boolean) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(INK, 1);
  return renderer;
}
