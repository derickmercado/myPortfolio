"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useScene } from "@/lib/store";

/* Thin light streaks drifting through space (one instanced mesh).
   Each streak has a drifting home position plus a spring offset:
   a blast kicks the offset outward and the spring eases it back. */

type Shard = {
  home: THREE.Vector3; speed: number; len: number; tilt: number; spin: number;
  off: THREE.Vector3; vel: THREE.Vector3;
};

// seeded so the layout is the same on every load
function makeShards(count: number, seed = 7): Shard[] {
  let a = seed;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rnd = (lo: number, hi: number) => lo + rand() * (hi - lo);
  return Array.from({ length: count }, () => ({
    home: new THREE.Vector3(rnd(-9, 9), rnd(-5, 5), rnd(-14, 4)),
    speed: rnd(0.15, 0.6),
    len: rnd(0.25, 1.4),
    tilt: rnd(-0.6, 0.6),
    spin: rnd(-0.3, 0.3),
    off: new THREE.Vector3(),
    vel: new THREE.Vector3(),
  }));
}

const COLOR = new THREE.Color("#ffd9c2").multiplyScalar(1.6);

export default function Shards({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const shards = useRef<Shard[]>([]);
  const lastBlast = useRef(0);
  const tmp = useRef({ m: new THREE.Object3D(), dir: new THREE.Vector3() });

  useEffect(() => { shards.current = makeShards(count); }, [count]);

  useFrame((state, rawDt) => {
    const mesh = ref.current;
    if (!mesh || !mat.current) return;
    const dt = Math.min(rawDt, 1 / 30);
    const { reduced, blastAt, blastPower, charge } = useScene.getState();
    const t = state.clock.elapsedTime;
    const { m, dir } = tmp.current;

    // a new release → push every shard outward from the centre
    const fresh = blastAt !== lastBlast.current && !reduced;
    if (fresh) lastBlast.current = blastAt;
    // while charging, shards are pulled slightly toward the centre
    const pull = charge * 0.35;

    shards.current.forEach((d, i) => {
      if (!reduced) {
        d.home.z += d.speed * dt;
        if (d.home.z > 6) d.home.z = -14;
      }
      if (fresh) {
        dir.copy(d.home).setZ(d.home.z * 0.3).normalize();
        d.vel.addScaledVector(dir, (6 + ((i * 37) % 10)) * (0.35 + blastPower));
      }
      // spring back home
      d.vel.addScaledVector(d.off, -6 * dt).multiplyScalar(1 - 2.6 * dt);
      d.off.addScaledVector(d.vel, dt);

      m.position.copy(d.home).multiplyScalar(1 - pull).add(d.off);
      m.rotation.set(d.tilt, 0, d.tilt + (reduced ? 0 : t * d.spin));
      const stretch = 1 + Math.min(d.vel.length() * 0.15, 3);
      m.scale.set(1, d.len * stretch, 1);
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
    });
    mesh.count = shards.current.length;
    mesh.instanceMatrix.needsUpdate = true;
    mat.current.opacity = 0.65 + charge * 0.35;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.012, 1, 0.012]} />
      <meshBasicMaterial ref={mat} color={COLOR} toneMapped={false} transparent opacity={0.8} />
    </instancedMesh>
  );
}
