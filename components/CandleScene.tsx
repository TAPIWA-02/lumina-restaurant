"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  INK,
  bokehTexture,
  contactShadowTexture,
  createCandle,
  createComposer,
  createRenderer,
  glowTexture,
  isLowPower,
  woodTexture,
  type Candle,
} from "@/lib/three/realism";

// Pillar candles burning on a varnished walnut table, the room behind out
// of focus. Real flames, melted wax, shadows and bloom. Decorative only.

const CANDLES = [
  { x: -3.15, z: -0.7, h: 1.45, r: 0.3 },
  { x: -2.0, z: 0.55, h: 0.8, r: 0.26 },
  { x: -0.35, z: 1.0, h: 0.5, r: 0.24 },
  { x: 1.55, z: 0.45, h: 0.95, r: 0.28 },
  { x: 2.95, z: -0.55, h: 1.25, r: 0.31 },
];

export default function CandleScene() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const low = isLowPower();

    const renderer = createRenderer(false);
    if (!renderer) return; // No WebGL: the CSS glow behind stays as the fallback.
    const pixelRatio = Math.min(window.devicePixelRatio, low ? 1 : 1.25);
    renderer.setPixelRatio(pixelRatio);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(INK);
    scene.fog = new THREE.Fog(INK, 9, 22);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    const lookAt = new THREE.Vector3(0, 2.1, 0);
    let baseZ = 8.5;
    let baseLookY = 2.1;

    scene.add(new THREE.AmbientLight(0xffd9a8, 0.05));
    // Faint cool fill from the room so shadows aren't pure black.
    const fill = new THREE.HemisphereLight(0x3a4a66, 0x1a0f08, 0.12);
    scene.add(fill);

    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

    // Varnished walnut table: the flames reflect in the clearcoat.
    const wood = track(woodTexture());
    wood.repeat.set(3, 3);
    const table = new THREE.Mesh(
      track(new THREE.PlaneGeometry(60, 60)),
      track(
        new THREE.MeshStandardMaterial({ map: wood, roughness: 0.32, metalness: 0 }),
      ),
    );
    table.rotation.x = -Math.PI / 2;
    scene.add(table);

    // The restaurant behind, out of focus.
    const bokeh = track(bokehTexture(11, 46));
    const backdrop = new THREE.Mesh(
      track(new THREE.PlaneGeometry(44, 22)),
      track(new THREE.MeshBasicMaterial({ map: bokeh, fog: false, toneMapped: false })),
    );
    backdrop.position.set(0, 6, -16);
    scene.add(backdrop);

    const glow = track(glowTexture());
    const shadowTex = track(contactShadowTexture());
    const shadowGeo = track(new THREE.PlaneGeometry(1, 1));
    const shadowMat = track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));

    const candles: Candle[] = CANDLES.map((c, i) => {
      // Soft contact shadows instead of shadow maps: five shadowed point
      // lights would cost thirty extra renders a frame.
      const candle = createCandle({ height: c.h, radius: c.r, seed: i + 1, glowTex: glow });
      candle.group.position.set(c.x, 0, c.z);
      candle.group.rotation.y = i * 1.3;
      scene.add(candle.group);
      // Soft contact shadow where the candle meets the table.
      const contact = new THREE.Mesh(shadowGeo, shadowMat);
      contact.rotation.x = -Math.PI / 2;
      contact.position.set(c.x, 0.002, c.z);
      contact.scale.setScalar(c.r * 3.2);
      scene.add(contact);
      return candle;
    });

    // A few embers lifting off the flames.
    const EMBERS = low ? 24 : 48;
    const positions = new Float32Array(EMBERS * 3);
    const speeds = new Float32Array(EMBERS);
    const resetEmber = (i: number, anywhere: boolean) => {
      const c = CANDLES[i % CANDLES.length];
      positions[i * 3] = c.x + (Math.random() - 0.5) * 0.08;
      positions[i * 3 + 1] = c.h + 0.45 + (anywhere ? Math.random() * 2.5 : 0);
      positions[i * 3 + 2] = c.z + (Math.random() - 0.5) * 0.08;
      speeds[i] = 0.18 + Math.random() * 0.3;
    };
    for (let i = 0; i < EMBERS; i++) resetEmber(i, true);
    const emberGeo = track(new THREE.BufferGeometry());
    emberGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const embers = new THREE.Points(
      emberGeo,
      track(
        new THREE.PointsMaterial({
          map: glow,
          size: 0.045,
          color: new THREE.Color(2.2, 0.9, 0.3),
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    scene.add(embers);

    const post = createComposer(renderer, scene, camera, { bloom: low ? 0.55 : 0.7 });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      post.setSize(w, h, pixelRatio);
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

      for (const c of candles) c.update(t, camera);

      for (let i = 0; i < EMBERS; i++) {
        positions[i * 3 + 1] += speeds[i] * dt;
        positions[i * 3] += Math.sin(t * 1.3 + i) * 0.0015;
        if (positions[i * 3 + 1] > 4.5) resetEmber(i, false);
      }
      emberGeo.attributes.position.needsUpdate = true;

      // Scrolling away from the hero eases the camera back and up.
      const scroll = Math.min(window.scrollY / window.innerHeight, 1);
      camera.position.x += (pointer.x * 1.1 - camera.position.x) * 0.03;
      camera.position.y += (2.2 + scroll * 1.5 - pointer.y * 0.5 - camera.position.y) * 0.06;
      camera.position.z += (baseZ + scroll * 3 - camera.position.z) * 0.06;
      lookAt.y = baseLookY + scroll * 0.8;
      camera.lookAt(lookAt);

      post.render(t);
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
      candles.forEach((c) => c.dispose());
      disposables.forEach((d) => d.dispose());
      post.dispose();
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
