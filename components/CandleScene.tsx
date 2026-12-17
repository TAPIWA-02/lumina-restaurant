"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Candles on a dark table: flickering flames that light the scene, rising
// embers and a camera that drifts with the pointer. Decorative only.

// Kept low and spread wide so the headline in the middle stays readable.
const CANDLES: { x: number; z: number; h: number }[] = [
  { x: -3.1, z: -0.6, h: 1.35 },
  { x: -1.9, z: 0.6, h: 0.75 },
  { x: -0.3, z: 0.9, h: 0.45 },
  { x: 1.6, z: 0.5, h: 0.9 },
  { x: 2.9, z: -0.5, h: 1.2 },
];

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,214,150,1)");
  grad.addColorStop(0.25, "rgba(255,170,80,0.45)");
  grad.addColorStop(1, "rgba(255,140,40,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function CandleScene() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // No WebGL: the CSS glow behind stays as the fallback.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0f0d0b, 7, 16);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    // Looking above the candles places them in the lower part of the hero.
    const lookAt = new THREE.Vector3(0, 2.1, 0);
    let baseZ = 8.5;
    let baseLookY = 2.1;

    scene.add(new THREE.AmbientLight(0xffe2b0, 0.06));

    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

    // Table top: dark, slightly glossy so it catches the candlelight.
    const table = new THREE.Mesh(
      track(new THREE.CircleGeometry(9, 64)),
      track(new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.32, metalness: 0.15 })),
    );
    table.rotation.x = -Math.PI / 2;
    scene.add(table);

    const wax = track(new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.55, emissive: 0x2a1a08 }));
    const wickMat = track(new THREE.MeshBasicMaterial({ color: 0x1a1410 }));
    const flameMat = track(new THREE.MeshBasicMaterial({ color: 0xffd08a }));
    const glowTex = track(glowTexture());
    const flameGeo = track(new THREE.SphereGeometry(0.075, 16, 16));
    const wickGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6));

    const flames = CANDLES.map((c, i) => {
      const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.25, c.h, 40)), wax);
      body.position.set(c.x, c.h / 2, c.z);
      scene.add(body);

      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.set(c.x, c.h + 0.05, c.z);
      scene.add(wick);

      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(c.x, c.h + 0.2, c.z);
      flame.scale.set(1, 2.4, 1);
      scene.add(flame);

      const halo = new THREE.Sprite(
        track(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })),
      );
      halo.position.copy(flame.position);
      halo.scale.setScalar(1.1);
      scene.add(halo);

      const light = new THREE.PointLight(0xffa24a, 3.2, 7, 1.6);
      light.position.set(c.x, c.h + 0.35, c.z);
      scene.add(light);

      return { flame, halo, light, base: flame.position.clone(), phase: i * 1.7 };
    });

    // Embers drifting up from the flames.
    const EMBERS = 90;
    const positions = new Float32Array(EMBERS * 3);
    const speeds = new Float32Array(EMBERS);
    const resetEmber = (i: number, anywhere: boolean) => {
      const c = CANDLES[i % CANDLES.length];
      positions[i * 3] = c.x + (Math.random() - 0.5) * 0.3;
      positions[i * 3 + 1] = c.h + 0.3 + (anywhere ? Math.random() * 3 : 0);
      positions[i * 3 + 2] = c.z + (Math.random() - 0.5) * 0.3;
      speeds[i] = 0.25 + Math.random() * 0.45;
    };
    for (let i = 0; i < EMBERS; i++) resetEmber(i, true);
    const emberGeo = track(new THREE.BufferGeometry());
    emberGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const embers = new THREE.Points(
      emberGeo,
      track(
        new THREE.PointsMaterial({
          map: glowTex,
          size: 0.09,
          color: 0xffb35c,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    scene.add(embers);

    // Sizing: wide screens see the whole row, narrow ones step back.
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const portrait = w / h < 0.8;
      // Portrait: step back to fit the row and aim higher to sit it at the bottom.
      baseLookY = portrait ? 4.1 : 2.1;
      baseZ = portrait ? 15 : 8.5;
      lookAt.y = baseLookY;
      camera.position.set(0, 2.2, baseZ);
      camera.updateProjectionMatrix();
      camera.lookAt(lookAt);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const clock = new THREE.Clock();
    const step = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      for (const f of flames) {
        const flicker = 1 + 0.09 * Math.sin(t * 9 + f.phase) + 0.05 * Math.sin(t * 23 + f.phase * 2.3);
        f.flame.scale.set(1, 2.4 * flicker, 1);
        f.flame.position.x = f.base.x + 0.015 * Math.sin(t * 3.1 + f.phase);
        f.halo.position.x = f.flame.position.x;
        f.halo.scale.setScalar(1.05 * flicker);
        f.light.intensity = 3.2 * flicker;
      }

      for (let i = 0; i < EMBERS; i++) {
        positions[i * 3 + 1] += speeds[i] * dt;
        positions[i * 3] += Math.sin(t * 1.5 + i) * 0.002;
        if (positions[i * 3 + 1] > 5) resetEmber(i, false);
      }
      emberGeo.attributes.position.needsUpdate = true;

      // Scrolling away from the hero eases the camera back and up.
      const scroll = Math.min(window.scrollY / window.innerHeight, 1);
      camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.03;
      camera.position.y += (2.2 + scroll * 1.5 - pointer.y * 0.6 - camera.position.y) * 0.06;
      camera.position.z += (baseZ + scroll * 3 - camera.position.z) * 0.06;
      lookAt.y = baseLookY + scroll * 0.8;
      camera.lookAt(lookAt);

      renderer.render(scene, camera);
    };

    // Only animate while the hero is on screen and the tab is visible.
    let raf = 0;
    let visible = true;
    const loop = () => {
      step();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden && !reduceMotion) {
        clock.getDelta();
        raf = requestAnimationFrame(loop);
      }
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

    if (reduceMotion) step(); // One still frame.
    else start();
    el.dataset.ready = "true";

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose());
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
