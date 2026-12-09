"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { useScene } from "@/lib/store";

/* "DM" monogram as SVG: a rounded D (with its counter cut out)
   and a geometric M, on a 150×100 grid. Edit the path to change the logo. */
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100">
<path d="M0 0 H38 C62 0 72 20 72 50 C72 80 62 100 38 100 H0 Z M15 15 V85 H36 C50 85 57 72 57 50 C57 28 50 15 36 15 Z"/>
<path d="M80 100 V0 H95 L115 42 L135 0 H150 V100 H135 V34 L118 70 H112 L95 34 V100 Z"/>
</svg>`;

/** Where the logo sits on wide screens (scene units right of centre). */
export const MONOGRAM_X = 1.1;

const ACCENT = new THREE.Color("#ff6a2b");
const EDGE = new THREE.Color("#d9dde6");

export default function Monogram() {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const spark = useRef(0);
  const intro = useRef(0);   // 0 → 1 once the preloader hands over

  const { geometry, edges } = useMemo(() => {
    const data = new SVGLoader().parse(SVG);
    const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 18, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.2, bevelSegments: 2, curveSegments: 10,   // kept low: fewer triangles to draw and to hit-test
    });
    geo.center();
    geo.scale(0.0155, -0.0155, 0.0155);   // SVG y points down
    geo.computeVertexNormals();
    return { geometry: geo, edges: new THREE.EdgesGeometry(geo, 24) };
  }, []);

  useEffect(() => () => { geometry.dispose(); edges.dispose(); }, [geometry, edges]);

  const lineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const ndc = useRef(new THREE.Vector2());
  const lastMouse = useRef({ x: 9, y: 9 });
  const hitRef = useRef(false);

  useFrame((state, dt) => {
    const g = group.current;
    const lineMat = lineMatRef.current;
    if (!g || !mesh.current || !lineMat) return;
    const { mouse, reduced, charge, pointerSeen, mobile, loaded, heroProgress } = useScene.getState();
    const t = state.clock.elapsedTime;

    // slow turn + damped tilt toward the mouse
    const k = 1 - Math.exp(-dt * 3);
    const targetY = (reduced ? 0 : Math.sin(t * 0.25) * 0.35) + mouse.x * 0.45;
    const targetX = -mouse.y * 0.3;
    g.rotation.y += (targetY - g.rotation.y) * k;
    g.rotation.x += (targetX - g.rotation.x) * k;
    // sits right of centre on wide screens, under the headline on phones
    g.position.x = mobile ? 0 : MONOGRAM_X;
    // the preloader wordmark "morphs" into the logo: it grows and turns into place
    intro.current += ((loaded ? 1 : 0) - intro.current) * (reduced ? 1 : 1 - Math.exp(-dt * 2.2));
    g.scale.setScalar(0.55 + intro.current * 0.45);
    g.rotation.z = (1 - intro.current) * -0.35;
    g.position.y = (mobile ? -0.4 : -0.25) + (reduced ? 0 : Math.sin(t * 0.6) * 0.06);

    // hover near the lines makes them spark
    // (hit-test only when the mouse actually moved, and only while the hero is in view)
    if (pointerSeen && !mobile && heroProgress < 0.9 && (mouse.x !== lastMouse.current.x || mouse.y !== lastMouse.current.y)) {
      lastMouse.current = { x: mouse.x, y: mouse.y };
      ndc.current.set(mouse.x, mouse.y);
      state.raycaster.setFromCamera(ndc.current, state.camera);
      hitRef.current = state.raycaster.intersectObject(mesh.current, false).length > 0;
    }
    const hit = hitRef.current;
    spark.current += ((hit ? 1 : 0) - spark.current) * (1 - Math.exp(-dt * 6));

    const s = Math.max(spark.current, charge * 0.8);
    const flicker = hit && !reduced ? 0.75 + Math.random() * 0.5 : 1;
    lineMat.color.copy(EDGE).lerp(ACCENT, s).multiplyScalar(0.9 + s * 2.2 * flicker);
    lineMat.opacity = 0.4 + s * 0.6;
  });

  return (
    <group ref={group}>
      <mesh ref={mesh} geometry={geometry}>
        {/* dark polished glass look without real transmission
            (transmission renders the whole scene a second time every frame) */}
        <meshStandardMaterial color="#0b0d14" roughness={0.14} metalness={0.92} envMapIntensity={1.3} />
      </mesh>
      <lineSegments ref={lines} geometry={edges}>
        <lineBasicMaterial ref={lineMatRef} color={EDGE} transparent opacity={0.4} toneMapped={false} />
      </lineSegments>
    </group>
  );
}
