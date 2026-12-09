"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useScene } from "@/lib/store";
import { MONOGRAM_X } from "./Monogram";

/* The ember at the centre: grows while you hold, flashes on release. */
export default function Core() {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const flash = useRef(0);
  const seen = useRef(0);

  useFrame((_, dt) => {
    const { charge, blastAt, blastPower, mobile } = useScene.getState();
    group.current?.position.set(mobile ? 0 : MONOGRAM_X, mobile ? -0.4 : -0.25, 0.6);
    if (blastAt !== seen.current) { seen.current = blastAt; flash.current = 1 + blastPower; }
    flash.current *= Math.exp(-dt * 5);
    const e = charge + flash.current * 0.4;
    if (glow.current) {
      const s = 0.01 + e * 0.22;   // a small hot core; bloom makes the halo
      glow.current.scale.setScalar(s);
      (glow.current.material as THREE.MeshBasicMaterial).opacity = Math.min(1, e * 1.4);
    }
    if (light.current) light.current.intensity = 2 + e * 60;
  });

  return (
    <group ref={group}>
      <mesh ref={glow}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color={new THREE.Color("#ff6a2b").multiplyScalar(4)} toneMapped={false} transparent opacity={0} />
      </mesh>
      <pointLight ref={light} color="#ff7a3d" distance={12} decay={2} />
    </group>
  );
}
