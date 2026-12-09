"use client";

import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { canvasOpacity, useScene } from "@/lib/store";
import Monogram, { MONOGRAM_X } from "./Monogram";
import Shards from "./Shards";
import Slabs from "./Slabs";
import Core from "./Core";

/* Camera: drifts with the mouse, pulls in as the hero scrolls away,
   then dollies forward and orbits through the about statement.
   The contact section brings it back to the opening shot. */
function CameraRig() {
  const look = useRef(new THREE.Vector3());
  const want = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  useFrame((state, dt) => {
    const s = useScene.getState();
    const cam = state.camera;
    const k = 1 - Math.exp(-dt * 2.5);
    const back = 1 - s.contactProgress;                 // 1 = follow the scroll, 0 = opening shot
    const about = s.aboutProgress * back;
    const hero = s.heroProgress * back;
    const angle = about * 0.9;
    const radius = 8 - hero * 1.2 - about * 2.6;
    const mx = s.reduced ? 0 : s.mouse.x * 0.35;
    const my = s.reduced ? 0 : s.mouse.y * 0.2;
    const ox = s.mobile ? 0 : MONOGRAM_X;
    want.current.set(ox * about + Math.sin(angle) * radius + mx, my + about * 0.6, Math.cos(angle) * radius);
    cam.position.lerp(want.current, k);
    look.current.lerp(target.current.set(ox * about, -0.25 * (1 - about), 0), k);
    cam.lookAt(look.current);
  });
  return null;
}

/* Tells the DOM (preloader) the scene has drawn its first frame. */
function ReadySignal() {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    useScene.getState().set({ sceneReady: true });
  });
  return null;
}

function Effects() {
  return (
    <EffectComposer multisampling={0}>
      {/* half-resolution bloom: looks the same, a fraction of the cost */}
      <Bloom mipmapBlur resolutionScale={0.5} intensity={1.1} luminanceThreshold={0.55} luminanceSmoothing={0.2} />
      <Vignette offset={0.25} darkness={0.85} />
    </EffectComposer>
  );
}

export default function Scene() {
  const mobile = useScene((s) => s.mobile);
  // stop rendering entirely while the light panel hides the scene
  const visible = useScene((s) => canvasOpacity(s) > 0.01);
  // resolution steps down on slow machines (and back up when there's headroom)
  const maxDpr = mobile ? 1.25 : 1.5;
  const [dpr, setDpr] = useState(maxDpr);
  const [fx, setFx] = useState(true);
  return (
    <Canvas
      style={{ pointerEvents: "none" }}
      frameloop={visible ? "always" : "never"}
      dpr={dpr}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ position: [0, 0, 8], fov: 38, near: 0.1, far: 60 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.setClearColor("#040508"); }}
    >
      <fog attach="fog" args={["#040508", 7, 24]} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 5, 6]} intensity={0.6} color="#cfd6ff" />

      {/* local studio lighting for the glass (no network HDR) */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 4, -6]} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ff7a3d" position={[-6, -1, 2]} rotation-y={Math.PI / 2} scale={[6, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#8aa2ff" position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 0.4, 1]} />
      </Environment>

      <Suspense fallback={null}>
        <Monogram />
        <Core />
        <Shards count={mobile ? 50 : 120} />
        <Slabs />
        <ReadySignal />
      </Suspense>

      <CameraRig />
      <PerformanceMonitor
        onDecline={() => setDpr((d) => { const n = Math.max(0.75, d - 0.25); if (n <= 1) setFx(false); return n; })}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        flipflops={3}
        onFallback={() => { setDpr(1); setFx(false); }}
      />
      {!mobile && fx && <Effects />}
    </Canvas>
  );
}
