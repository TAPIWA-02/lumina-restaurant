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
} from "@/lib/three/realism";

// A glass of red wine on the walnut table, a candle burning beside it and
// the room out of focus behind. The glass has real wall thickness, so it
// bends the candlelight and the room through it. Decorative only.

const v = (x: number, y: number) => new THREE.Vector2(x, y);

// One closed profile: up the outside, over a rounded rim, down the inside.
// Turned on a lathe this gives glass with walls about 2.5 mm thick.
const GLASS = [
  v(0, 0), v(0.6, 0), v(0.625, 0.008), v(0.63, 0.02), v(0.6, 0.032), v(0.3, 0.05),
  v(0.1, 0.085), v(0.05, 0.16), v(0.042, 0.5), v(0.04, 0.9), v(0.055, 1.0), v(0.12, 1.07),
  v(0.3, 1.16), v(0.5, 1.33), v(0.63, 1.6), v(0.665, 1.92), v(0.615, 2.26), v(0.545, 2.52),
  v(0.538, 2.535), v(0.528, 2.53), // rim
  v(0.533, 2.5), v(0.6, 2.25), v(0.648, 1.92), v(0.612, 1.6), v(0.483, 1.34),
  v(0.29, 1.18), v(0.11, 1.115), v(0, 1.105),
];

// The wine fills the bowl to 1.62, curving up where it meets the glass.
const WINE = [
  v(0, 1.11), v(0.105, 1.12), v(0.285, 1.185), v(0.478, 1.345), v(0.6, 1.58),
  v(0.607, 1.625), v(0.6, 1.627), v(0.58, 1.62), v(0.3, 1.617), v(0, 1.617),
];

export default function WineGlassScene() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const low = isLowPower();

    const renderer = createRenderer(!low);
    if (!renderer) return;
    const pixelRatio = Math.min(window.devicePixelRatio, low ? 1.25 : 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(INK);
    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

    // Reflections: a dark room with a few warm softboxes, so the glass
    // shows crisp highlights instead of a milky sheen.
    const pmrem = track(new THREE.PMREMGenerator(renderer));
    const room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x070504, side: THREE.BackSide })));
    const softbox = (color: THREE.Color, w: number, h: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 1.3, 0);
      room.add(m);
    };
    softbox(new THREE.Color(3, 1.6, 0.7), 0.8, 6, -5, 2.5, 2.5);
    softbox(new THREE.Color(2.4, 1.5, 0.9), 1.6, 3, 5, 3, 2);
    softbox(new THREE.Color(1.4, 0.6, 0.2), 6, 0.5, 0, 7, -4);
    const envMap = track(pmrem.fromScene(room, 0.02).texture);
    room.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

    // Table and room.
    const wood = track(woodTexture(21));
    wood.repeat.set(2, 2);
    const table = new THREE.Mesh(
      track(new THREE.PlaneGeometry(24, 24)),
      track(new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.5, clearcoat: 0.85, clearcoatRoughness: 0.1 })),
    );
    table.rotation.x = -Math.PI / 2;
    table.receiveShadow = !low;
    scene.add(table);

    const bokeh = track(bokehTexture(29, 40));
    const backdrop = new THREE.Mesh(
      track(new THREE.PlaneGeometry(30, 15)),
      track(new THREE.MeshBasicMaterial({ map: bokeh, toneMapped: false })),
    );
    backdrop.position.set(0, 4.5, -10);
    scene.add(backdrop);

    // A candle burning just behind and beside the glass.
    const glow = track(glowTexture());
    const candle = createCandle({ height: 1.05, radius: 0.27, seed: 42, shadows: !low, glowTex: glow });
    candle.group.position.set(1.7, 0, -0.95);
    scene.add(candle.group);

    // Glass: clear crystal with real thickness and the faintest green tint
    // where it is thickest, as in real glass.
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0,
        transmission: 1,
        thickness: 0.06,
        ior: 1.52,
        attenuationColor: new THREE.Color(0xeef6ee),
        attenuationDistance: 1.5,
        specularIntensity: 1,
        envMapIntensity: 1.2,
        clearcoat: 1,
        clearcoatRoughness: 0,
      }),
    );
    const glass = new THREE.Mesh(track(new THREE.LatheGeometry(GLASS, 128)), glassMat);

    // Wine: very dark in depth, ruby at the edges where light gets in.
    // Three.js refracts only solid objects through glass, so the wine is
    // solid and its ruby edge comes from a fresnel glow in the material.
    const wineMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x2a0207,
        roughness: 0.03,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 1.3,
      }),
    );
    wineMat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
         totalEmissiveRadiance += vec3(0.36, 0.01, 0.04) * edge;`,
      );
    };
    const wine = new THREE.Mesh(track(new THREE.LatheGeometry(WINE, 128)), wineMat);

    const glassGroup = new THREE.Group();
    glassGroup.add(wine, glass);
    scene.add(glassGroup);

    // Soft contact shadows under the glass and the candle.
    const shadowTex = track(contactShadowTexture());
    const shadowMat = track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.85 }));
    const shadowGeo = track(new THREE.PlaneGeometry(1, 1));
    for (const [x, z, s] of [
      [0, 0, 1.7],
      [1.7, -0.95, 0.9],
    ]) {
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(x, 0.002, z);
      shadow.scale.setScalar(s);
      scene.add(shadow);
    }

    // A warm key light from the front left, like another candle out of frame.
    const key = new THREE.PointLight(0xffa860, 6, 10, 1.8);
    key.position.set(-1.8, 1.8, 2.2);
    scene.add(key);

    const post = createComposer(renderer, scene, camera, { bloom: 0.6, vignette: 0.6 });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      post.setSize(w, h, pixelRatio);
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
      // -1 as the section enters from below, +1 as it leaves at the top.
      const progress = Math.max(-1, Math.min(1, 1 - (rect.top + rect.height / 2) / (window.innerHeight / 2)));
      // The camera orbits slowly around the glass as you scroll.
      const angle = -0.35 + progress * 0.35 + Math.sin(t * 0.15) * 0.05;
      const dist = 6.4;
      camera.position.set(Math.sin(angle) * dist, 1.75 - progress * 0.25, Math.cos(angle) * dist);
      camera.lookAt(0.25, 1.25, -0.2);
      glassGroup.rotation.y = t * 0.05;
      candle.update(t, camera);
      key.intensity = 6 * (1 + 0.05 * Math.sin(t * 6.1) + 0.03 * Math.sin(t * 15.3));
      post.render(t);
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
      candle.dispose();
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
