"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

/* A few dark glossy slabs far in the background. */
const SLABS: { p: [number, number, number]; s: [number, number, number]; r: number }[] = [
  { p: [-5.5, 0.6, -10], s: [1.6, 6.5, 0.4], r: 0.35 },
  { p: [6.2, -0.8, -12], s: [2.2, 7.5, 0.4], r: -0.45 },
  { p: [1.8, 2.8, -15], s: [4.5, 1.2, 0.4], r: 0.1 },
  { p: [-2.4, -3.4, -13], s: [3.2, 1.4, 0.4], r: -0.2 },
];

export default function Slabs() {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.05) * 0.03;
  });
  return (
    <group ref={group}>
      {SLABS.map((s, i) => (
        <mesh key={i} position={s.p} rotation={[0, s.r, s.r * 0.3]}>
          <boxGeometry args={s.s} />
          <meshStandardMaterial color="#07080d" roughness={0.18} metalness={0.85} envMapIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );
}
