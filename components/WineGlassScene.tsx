"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// A glass of red wine: lathe-turned glass with real refraction, slowly
// turning, tilting a little as the section scrolls past. Decorative only.

const v = (x: number, y: number) => new THREE.Vector2(x, y);

// Outer profile of the glass, from the centre of the foot up to the rim.
const GLASS = [
  v(0, 0), v(0.62, 0), v(0.64, 0.025), v(0.3, 0.05), v(0.07, 0.09), v(0.045, 0.2),
  v(0.04, 0.95), v(0.07, 1.05), v(0.22, 1.12), v(0.46, 1.3), v(0.62, 1.58),
  v(0.66, 1.9), v(0.6, 2.25), v(0.53, 2.5),
];

// The wine inside the bowl, closed off flat at the surface.
const WINE = [v(0, 1.11), v(0.2, 1.14), v(0.43, 1.31), v(0.58, 1.56), v(0.615, 1.7), v(0, 1.7)];

/**
 * A dark room lit by a few warm softboxes. Glass reflects its surroundings,
 * so a dark room keeps it clear and the panels become crisp highlights.
 */
function candleRoom() {
  const room = new THREE.Scene();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, place: (m: THREE.Mesh) => void) => {
    geos.push(geo);
    mats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    place(m);
    room.add(m);
  };
  add(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x080605, side: THREE.BackSide }), () => {});
  const panel = (color: number, w: number, h: number, pos: [number, number, number]) =>
    add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), (m) => {
      m.position.set(...pos);
      m.lookAt(0, 1.2, 0);
    });
  panel(0xffc27a, 1.2, 7, [-5, 2, 3]); // tall warm strip, left
  panel(0xffe2b8, 1.8, 3.5, [5, 3, 2]); // key softbox, right
  panel(0xff9a40, 6, 0.6, [0, 7, -4]); // low glow from above and behind
  return { room, dispose: () => [...geos, ...mats].forEach((d) => d.dispose()) };
}

/** Page-coloured backdrop with a warm glow, for the glass to refract. */
function backdropTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0f0d0b";
  g.fillRect(0, 0, 512, 512);
  // Only the middle third of the plane is in view, so the glow stays small.
  const grad = g.createRadialGradient(256, 240, 0, 256, 250, 95);
  grad.addColorStop(0, "rgba(201,162,92,0.32)");
  grad.addColorStop(0.5, "rgba(201,162,92,0.08)");
  grad.addColorStop(1, "rgba(15,13,11,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.75)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export default function WineGlassScene() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = candleRoom();
    const envMap = pmrem.fromScene(room.room, 0.02).texture;
    scene.environment = envMap;
    scene.environmentIntensity = 1.4;

    // Transmission refracts what is behind the glass, so the scene needs a
    // real backdrop: the page colour, with a warm glow behind the bowl.
    scene.background = new THREE.Color(0x0f0d0b);
    const backdropTex = backdropTexture();
    const backdropMat = new THREE.MeshBasicMaterial({ map: backdropTex, toneMapped: false });
    const backdropGeo = new THREE.PlaneGeometry(16, 16);
    const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
    backdrop.position.set(0, 1.4, -4);
    scene.add(backdrop);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 1.55, 6.2);
    camera.lookAt(0, 1.25, 0);

    // Warm key light from the side, like a candle just out of frame.
    const key = new THREE.PointLight(0xffb060, 14, 12, 1.6);
    key.position.set(2.2, 2.6, 1.8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffd9a0, 1.2);
    rim.position.set(-3, 3, -2);
    scene.add(rim);

    const glassGeo = new THREE.LatheGeometry(GLASS, 96);
    // Clear crystal: fully transmissive, only the outer surface, so it stays
    // clear against the dark room and catches light on its edges.
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0,
      transmission: 1,
      thickness: 0.05,
      ior: 1.5,
      specularIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0,
    });
    const wineGeo = new THREE.LatheGeometry(WINE, 96);
    // The wine is solid on purpose: three.js refracts only solid objects
    // through glass, so a see-through wine would vanish inside it.
    const wineMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c0915,
      roughness: 0.12,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      sheen: 0.4,
      sheenColor: new THREE.Color(0xb3283a),
      envMapIntensity: 1.6,
    });

    const group = new THREE.Group();
    const wine = new THREE.Mesh(wineGeo, wineMat);
    const glass = new THREE.Mesh(glassGeo, glassMat);
    wine.renderOrder = 0;
    glass.renderOrder = 1;
    group.add(wine, glass);
    scene.add(group);

    const shadowTex = shadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadowGeo = new THREE.PlaneGeometry(2.4, 2.4);
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.001;
    scene.add(shadow);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const clock = new THREE.Clock();
    const step = () => {
      const t = clock.getElapsedTime();
      const rect = el.getBoundingClientRect();
      // -1 when the section enters from below, +1 as it leaves at the top.
      const progress = Math.max(-1, Math.min(1, 1 - (rect.top + rect.height / 2) / (window.innerHeight / 2)));
      group.rotation.y = t * 0.35 + progress * 1.2;
      group.rotation.z = progress * 0.12;
      key.intensity = 14 * (1 + 0.06 * Math.sin(t * 7) + 0.04 * Math.sin(t * 17));
      renderer.render(scene, camera);
    };

    let raf = 0;
    let visible = false;
    const loop = () => {
      step();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden && !reduceMotion) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(el);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    step();
    el.dataset.ready = "true";

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      [glassGeo, glassMat, wineGeo, wineMat, shadowTex, shadowMat, shadowGeo, backdropTex, backdropMat, backdropGeo, envMap, pmrem].forEach((d) => d.dispose());
      room.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={mount}
      aria-hidden
      className="absolute inset-0 opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100 [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
