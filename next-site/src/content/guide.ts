/* ═══════════════════════════════════════════════════════════
   The guided tour: every stop and every line he says.
   Edit copy here; no component needs touching.
   ═══════════════════════════════════════════════════════════ */

export type TourPage = "/" | "/about" | "/projects";

export type Stop = {
  /** Which route this stop belongs to. */
  page: TourPage;
  /** CSS selector for the element he talks about. */
  anchor: string;
  /** Pinned sections only: how far through the pin to stop, 0–1. */
  offset?: number;
  /** Which side of the anchor he hovers on. */
  side: "left" | "right";
  /** What he says. One or two short sentences — it types out. */
  line: string;
};

export const guide = {
  /** Shown on the button that starts the tour. */
  cta: "Take the tour",
  /** While he is flying between stops. */
  travelling: "…",
  /** The last thing he says, after the final stop. */
  farewell: "That's me. Thanks for staying.",

  stops: [
    // ── home ──────────────────────────────────────────────
    {
      page: "/",
      anchor: "#top h1",
      side: "right",
      line: "Hey — I'm mini Derick. Give me ninety seconds and I'll show you what I build.",
    },
    {
      page: "/",
      anchor: "#about p.font-display",
      side: "right",
      line: "I build the software small businesses actually run on. Payroll, billing, ticketing, kitchens.",
    },
    {
      page: "/",
      anchor: "#services [data-service] h3",
      side: "right",
      line: "Five things I get asked for most. This one's payroll, running across every branch.",
    },
    {
      page: "/",
      anchor: "#work-title",
      offset: 0,
      side: "right",
      line: "Six systems, all shipped for real clients. Come across with me.",
    },
    {
      page: "/",
      anchor: "#work-title",
      offset: 0.45,
      side: "right",
      line: "This one bills property owners. I wrote 121 of its 223 commits.",
    },
    {
      page: "/",
      anchor: "#skills-title",
      side: "right",
      line: "The tools I reach for. Open any row to see what's underneath.",
    },
    {
      page: "/",
      anchor: "#process-title",
      offset: 0.35,
      side: "right",
      line: "Three steps, the same on every system. Understand it, build it, hand it over properly.",
    },
    {
      page: "/",
      anchor: "#contact h2",
      side: "right",
      line: "That's the work. If you've got a system that needs building, this button reaches me.",
    },

    // ── about ─────────────────────────────────────────────
    {
      page: "/about",
      anchor: "#portrait-name",
      side: "right",
      line: "That's me. TESDA-certified, BS IT Class of 2026, based in Baguio City.",
    },
    {
      page: "/about",
      anchor: "#exp-title",
      side: "right",
      line: "Where I've worked. I led the intern team here, then stayed on as a junior developer.",
    },
    {
      page: "/about",
      anchor: "#cred-title",
      side: "right",
      line: "And the paperwork — NC III in web development, a Six Sigma green belt, a couple of awards.",
    },

    // ── all projects ──────────────────────────────────────
    {
      page: "/projects",
      anchor: "main h1",
      side: "right",
      line: "Every system in one place. That's the tour — thanks for staying. I'm one click away.",
    },
  ] satisfies Stop[] as Stop[],
};

export const TOUR_LENGTH = guide.stops.length;
