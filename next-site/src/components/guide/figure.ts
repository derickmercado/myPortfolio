/* ═══════════════════════════════════════════════════════════
   The papercut figure.

   His shapes (ported from the old site's guide.js) are grouped into
   pieces, each extruded with SVGLoader + ExtrudeGeometry — the same
   technique three/Monogram.tsx uses for the DM logo — then stacked at
   different depths. The z offsets are what give him real thickness and
   the parallax you see when he banks.

   Pieces sharing a colour are merged into one geometry, so the whole
   figure draws in about a dozen meshes.
   ═══════════════════════════════════════════════════════════ */

import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* palette, carried over from the old guide */
const SKIN = "#C98B5E";
const SKIN_D = "#A86F47";
const HAIR = "#1B1613";
const HOOD = "#EFE6D6";
const HOOD_D = "#D3C6AF";
const INK = "#100E0C";
const JEANS = "#3C5675";
const SHOE = "#F4EFE8";
const EMBER = "#ff6a2b";
const FLAME = "#FFF3D6";
const CUP = "#2A2520";
const MOUTH = "#5A2A1E";

/** SVG units the figure is drawn in. */
const VB_W = 120;
const VB_H = 150;
/** One world unit tall, so callers scale by the height they want. */
const S = 1 / VB_H;

type Piece = {
  /** Inner SVG markup. Any shape SVGLoader understands. */
  d: string;
  color: string;
  /** Depth, in SVG units. Higher is nearer the viewer. */
  z: number;
  /** Unlit and tone-mapped off, so it reads as a light source. */
  glow?: boolean;
};

/* back to front */
const PIECES: Piece[] = [
  // jetpack
  {
    z: -7, color: EMBER, glow: true,
    d: `<path d="M22.5 124Q21 134 28 149Q35 134 33.5 124Z"/>
        <path d="M86.5 124Q85 134 92 149Q99 134 97.5 124Z"/>`,
  },
  {
    z: -6.4, color: FLAME, glow: true,
    d: `<path d="M25.2 124Q24.5 130 28 138Q31.5 130 30.8 124Z"/>
        <path d="M89.2 124Q88.5 130 92 138Q95.5 130 94.8 124Z"/>`,
  },
  {
    z: -6, color: EMBER,
    d: `<rect x="20.5" y="92" width="15" height="29" rx="7"/>
        <rect x="84.5" y="92" width="15" height="29" rx="7"/>`,
  },
  {
    z: -5.4, color: CUP,
    d: `<path d="M23 120h10l-1.5 5h-7z"/><path d="M87 120h10l-1.5 5h-7z"/>`,
  },

  // legs
  {
    z: -3, color: JEANS,
    d: `<rect x="44.5" y="112" width="11.5" height="23" rx="5"/>
        <rect x="64" y="112" width="11.5" height="23" rx="5"/>`,
  },
  {
    z: -2.6, color: SHOE,
    d: `<path d="M41 133.5h16a3 3 0 0 1 3 3v3.5H42a4 4 0 0 1-1-6.5z"/>
        <path d="M60 136.5a3 3 0 0 1 3-3h16a4 4 0 0 1 1 6.5H60z"/>`,
  },

  // back arm
  {
    z: -2, color: HOOD_D,
    d: `<rect x="27" y="77" width="13" height="37" rx="6.5"/><circle cx="33.5" cy="116" r="6"/>`,
  },

  // hoodie
  { z: 0, color: HOOD, d: `<path d="M35 81Q37 69 60 68Q83 69 85 81L88 119Q60 127 32 119Z"/>` },
  { z: 0.5, color: HOOD_D, d: `<path d="M43 103h34l2.5 14Q60 122 40.5 117z"/>` },
  {
    z: 0.9, color: EMBER,
    d: `<rect x="53.9" y="78" width="2.4" height="15" rx="1.2"/>
        <rect x="63.7" y="78" width="2.4" height="15" rx="1.2"/>`,
  },

  // front arm
  { z: 2, color: HOOD, d: `<rect x="80" y="77" width="13" height="37" rx="6.5"/>` },
  { z: 2.3, color: SKIN, d: `<circle cx="86.5" cy="116" r="6"/>` },

  // head
  { z: 2.4, color: SKIN_D, d: `<rect x="54" y="57" width="12" height="14" rx="4"/>` },
  {
    z: 3, color: SKIN,
    d: `<circle cx="60" cy="42" r="24"/><circle cx="36" cy="44" r="5"/><circle cx="84" cy="44" r="5"/>`,
  },
  {
    z: 3.7, color: HAIR,
    d: `<path d="M35.5 44Q31 17 58 13.5Q87 11.5 86 41Q83 32 76 29.5Q73 35 65 31.5Q59 37.5 51 32.5Q44 37 38.5 33.5Q36.5 38 35.5 44Z"/>`,
  },

  // face
  {
    z: 3.9, color: HAIR,
    d: `<ellipse cx="50.5" cy="41.5" rx="2.4" ry="2.8"/><ellipse cx="69.5" cy="41.5" rx="2.4" ry="2.8"/>`,
  },
  { z: 3.9, color: MOUTH, d: `<path d="M53.5 53Q60 60.5 66.5 53Q60 57.5 53.5 53Z"/>` },

  // glasses
  {
    z: 4.1, color: INK,
    d: `<rect x="42" y="34.5" width="17" height="13.5" rx="5"/>
        <rect x="61" y="34.5" width="17" height="13.5" rx="5"/>
        <rect x="57.5" y="39.5" width="5" height="2.4" rx="1.2"/>`,
  },
  {
    z: 4.35, color: "#BFD7E8",
    d: `<rect x="44" y="36.5" width="13" height="9.5" rx="3.5"/>
        <rect x="63" y="36.5" width="13" height="9.5" rx="3.5"/>`,
  },

  // headphones
  { z: 4.2, color: EMBER, d: `<path d="M30 45Q29 8 60 8Q91 8 90 45L86 45Q87 12 60 12Q33 12 34 45Z"/>` },
  {
    z: 4.4, color: CUP,
    d: `<rect x="27" y="35.5" width="11" height="18" rx="4.5"/>
        <rect x="82" y="35.5" width="11" height="18" rx="4.5"/>`,
  },
  {
    z: 4.6, color: EMBER,
    d: `<rect x="29.5" y="39" width="6" height="11" rx="3"/>
        <rect x="84.5" y="39" width="6" height="11" rx="3"/>`,
  },
];

export type FigureLayer = {
  geometry: THREE.BufferGeometry;
  color: string;
  glow: boolean;
};

function extrude(piece: Piece): THREE.BufferGeometry | null {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}">${piece.d}</svg>`;
  const shapes = new SVGLoader().parse(svg).paths.flatMap((p) => SVGLoader.createShapes(p));
  if (!shapes.length) return null;

  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 2.6,
    bevelEnabled: true,
    bevelThickness: 0.5,
    bevelSize: 0.4,
    bevelSegments: 1,
    curveSegments: 6,
  });
  geo.translate(-VB_W / 2, -VB_H / 2, 0);   // centre him on his own origin
  geo.scale(S, -S, S);                       // SVG y points down; this also rights him
  geo.translate(0, 0, piece.z * S);
  return geo;
}

/** Build every layer once. One world unit tall; scale to taste. */
export function buildFigure(): FigureLayer[] {
  const byColour = new Map<string, { geos: THREE.BufferGeometry[]; glow: boolean }>();

  for (const piece of PIECES) {
    const geo = extrude(piece);
    if (!geo) continue;
    const key = `${piece.color}|${piece.glow ? "glow" : "lit"}`;
    const bucket = byColour.get(key) ?? { geos: [], glow: !!piece.glow };
    bucket.geos.push(geo);
    byColour.set(key, bucket);
  }

  const layers: FigureLayer[] = [];
  for (const [key, { geos, glow }] of byColour) {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (!merged) continue;
    if (geos.length > 1) geos.forEach((g) => g.dispose());
    merged.computeVertexNormals();             // the y flip inverted them
    layers.push({ geometry: merged, color: key.split("|")[0], glow });
  }
  return layers;
}

/** His drawn size, in his own units, so callers can work out a pixel box. */
export const FIGURE_ASPECT = VB_W / VB_H;

/** How tall he is drawn on screen. Driver, canvas and bubble all read this. */
export const figureHeightPx = (mobile: boolean) => (mobile ? 92 : 132);
export const figureWidthPx = (mobile: boolean) => figureHeightPx(mobile) * FIGURE_ASPECT;
