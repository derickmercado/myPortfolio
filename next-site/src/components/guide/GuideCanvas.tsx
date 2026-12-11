"use client";

import { Canvas } from "@react-three/fiber";
import { useScene } from "@/lib/store";
import GuideFigure from "./GuideFigure";

/* A transparent canvas laid over the page. The main scene sits behind the
   content and stops rendering under the light panels, so the guide needs
   his own. Mounted only while the tour runs; no postprocessing. */
export default function GuideCanvas() {
  const mobile = useScene((s) => s.mobile);
  return (
    <Canvas
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 75 }}
      dpr={mobile ? 1.25 : 1.5}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power", stencil: false, depth: true }}
      camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 40 }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[2.5, 4, 6]} intensity={1.5} color="#fff4e8" />
      <directionalLight position={[-4, -1, 3]} intensity={0.5} color="#9fc0ff" />
      <pointLight position={[0, -0.5, 1.4]} color="#ff7a3d" intensity={5} distance={5} decay={2} />
      <GuideFigure />
    </Canvas>
  );
}
