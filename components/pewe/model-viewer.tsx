"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildStBus } from "./engine/models/st-bus";
import { buildBusStop } from "./engine/models/bus-stop";

/**
 * A turntable for one model, for checking it by eye: the bus on a strip of
 * road under the Konkan sky. Query: az, el (degrees), dist (metres),
 * night (0..1), model (bus | stop). Sets data-ready on the canvas once the
 * first frame is drawn, so a screenshot knows when to look.
 */
export function ModelViewer({ az, el, dist, night, model }: { az: number; el: number; dist: number; night: number; model: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1 + night * 0.5;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const sky = new THREE.Color().lerpColors(new THREE.Color("#cfe0ea"), new THREE.Color("#0c1220"), night);
    scene.background = sky;
    scene.fog = new THREE.Fog(sky, 60, 160);

    const ctx = { anisotropy: renderer.capabilities.getMaxAnisotropy(), lowPower: false };
    const handle = model === "stop" ? buildBusStop(ctx) : buildStBus(ctx);
    handle.setNight(night);
    scene.add(handle.group);

    // a strip of laterite road and the verge
    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 60), new THREE.MeshStandardMaterial({ color: "#6d6660", roughness: 0.95 }));
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);
    const verge = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: "#6f7f4a", roughness: 1 }));
    verge.rotation.x = -Math.PI / 2;
    verge.position.y = -0.02;
    verge.receiveShadow = true;
    scene.add(verge);

    const sun = new THREE.DirectionalLight(new THREE.Color().lerpColors(new THREE.Color("#fff1dc"), new THREE.Color("#8da0c8"), night), 3.2 * (1 - night * 0.85));
    sun.position.set(18, 26, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -14;
    sun.shadow.camera.right = 14;
    sun.shadow.camera.top = 14;
    sun.shadow.camera.bottom = -14;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 80;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    scene.add(new THREE.HemisphereLight(new THREE.Color("#dfe9f0"), new THREE.Color("#4e5a3a"), 1.1 * (1 - night * 0.8) + 0.08));

    const camera = new THREE.PerspectiveCamera(32, canvas.clientWidth / canvas.clientHeight, 0.1, 400);
    const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
    camera.position.set(Math.sin(a) * Math.cos(e) * dist, Math.sin(e) * dist + 1.2, Math.cos(a) * Math.cos(e) * dist);
    camera.lookAt(0, 1.5, 0);

    const wheels = (handle.group.userData.wheels as THREE.Object3D[] | undefined) ?? [];
    let raf = 0;
    const t0 = performance.now();
    let last = t0;
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      for (const w of wheels) w.rotation.x += dt * 1.2;
      handle.update?.((now - t0) / 1000, dt);
      renderer.render(scene, camera);
      if (!canvas.dataset.ready) canvas.dataset.ready = "1";
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      handle.dispose();
      renderer.dispose();
    };
  }, [az, el, dist, night, model]);
  return <canvas ref={ref} style={{ width: "100vw", height: "100vh", display: "block" }} />;
}
