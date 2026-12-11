"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useScene } from "@/lib/store";
import { buildFigure, figureHeightPx } from "./figure";

/* He eases toward whatever screen position the driver has set, banks into
   the turn, and his flames stretch with speed. All damping is the
   frame-rate-independent 1 - e^(-dt·k) form used elsewhere in the scene. */
export default function GuideFigure() {
  const group = useRef<THREE.Group>(null);
  const flames = useRef<THREE.Group>(null);
  const { size, viewport } = useThree();

  const layers = useMemo(() => buildFigure(), []);
  useEffect(() => () => layers.forEach((l) => l.geometry.dispose()), [layers]);

  const motion = useRef({ x: 0, y: 0, vx: 0, placed: false });

  useFrame((_, rawDt) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(rawDt, 1 / 30);
    const s = useScene.getState();
    const unitsPerPx = viewport.height / size.height;

    g.scale.setScalar(figureHeightPx(s.mobile) * unitsPerPx);

    const target = s.tourTarget;
    if (!target) return;

    // his centre, in world units
    const tx = (target.x - size.width / 2) * unitsPerPx;
    const ty = -(target.y - size.height / 2) * unitsPerPx;

    const m = motion.current;
    if (!m.placed) {
      // fly in from below the fold the first time
      m.x = tx;
      m.y = ty - viewport.height;
      m.placed = true;
    }

    const k = s.reduced ? 1 : 1 - Math.exp(-dt * 3.4);
    const nx = m.x + (tx - m.x) * k;
    const ny = m.y + (ty - m.y) * k;
    m.vx = dt > 0 ? (nx - m.x) / dt : 0;
    const speed = Math.hypot(nx - m.x, ny - m.y) / Math.max(dt, 1e-4);
    m.x = nx;
    m.y = ny;

    const t = performance.now() / 1000;
    const bob = s.reduced ? 0 : Math.sin(t * 1.7) * 0.012;
    g.position.set(nx, ny + bob, 0);

    if (!s.reduced) {
      g.rotation.z = THREE.MathUtils.clamp(-m.vx * 0.1, -0.45, 0.45);
      g.rotation.y = THREE.MathUtils.clamp(m.vx * 0.07, -0.35, 0.35);
      if (flames.current) {
        const stretch = 1 + THREE.MathUtils.clamp(speed * 0.5, 0, 2.2);
        flames.current.scale.y += (stretch - flames.current.scale.y) * (1 - Math.exp(-dt * 8));
      }
    }
  });

  return (
    <group ref={group}>
      <group ref={flames}>
        {layers.filter((l) => l.glow).map((l) => (
          <mesh key={l.color} geometry={l.geometry}>
            <meshBasicMaterial color={new THREE.Color(l.color).multiplyScalar(1.8)} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {layers.filter((l) => !l.glow).map((l) => (
        <mesh key={l.color} geometry={l.geometry}>
          <meshStandardMaterial color={l.color} roughness={0.62} metalness={0.02} />
        </mesh>
      ))}
    </group>
  );
}
