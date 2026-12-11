import { create } from "zustand";

/* Shared state between the DOM and the WebGL scene.
   The scene reads it with useScene.getState() inside useFrame,
   so frequent updates (mouse, scroll) never re-render React. */
type SceneState = {
  mouse: { x: number; y: number };   // -1..1, y up
  pointerSeen: boolean;              // true after the first real pointer move
  scroll: number;                    // 0..1 over the whole page
  heroProgress: number;              // 0..1 while the hero scrolls away
  aboutProgress: number;             // 0..1 through the about statement (camera dolly)
  lightProgress: number;             // 0..1 as the light panel wipes over the scene
  contactProgress: number;           // 0..1 as the contact section brings the scene back
  charge: number;                    // 0..1 while holding
  holding: boolean;
  blastAt: number;                   // performance.now() of the last release
  blastPower: number;                // charge at release
  sceneReady: boolean;               // canvas has rendered its first frame
  loaded: boolean;                   // preloader finished
  muted: boolean;
  contactOpen: boolean;              // the "Let's talk" drawer

  /* guided tour (see content/guide.ts) */
  tourActive: boolean;
  tourStop: number;                            // index into guide.stops
  tourPhase: "travelling" | "speaking" | "waiting";
  tourTarget: { x: number; y: number } | null; // his centre, in CSS pixels
  reduced: boolean;                  // prefers-reduced-motion
  mobile: boolean;                   // < 768px
  set: (p: Partial<SceneState>) => void;
};

export const useScene = create<SceneState>((set) => ({
  mouse: { x: 0, y: 0 },
  pointerSeen: false,
  scroll: 0,
  heroProgress: 0,
  aboutProgress: 0,
  lightProgress: 0,
  contactProgress: 0,
  charge: 0,
  holding: false,
  blastAt: 0,
  blastPower: 0,
  sceneReady: false,
  loaded: false,
  muted: true,
  contactOpen: false,
  tourActive: false,
  tourStop: 0,
  tourPhase: "travelling",
  tourTarget: null,
  reduced: false,
  mobile: false,
  set: (p) => set(p),
}));

/** How visible the 3D scene should be right now (0..1). */
export const canvasOpacity = (s: { lightProgress: number; contactProgress: number }) =>
  Math.min(1, Math.max(0, 1 - s.lightProgress + s.contactProgress));
