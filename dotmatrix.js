/* ═══════════════════════════════════════════════════════════
   Dot-matrix background (the default; see the BG_MODE switch in
   index.html — the old 3D cubes live in gl3d-voxel.js).

   The page's faint CSS dot grid (.bg__grid in styles.css) is the
   "screen". This script paints on one 2D canvas exactly over that grid:
   for the section on screen, the dots in one empty patch grow and turn
   the accent colour to draw the section's icon (the same icons the
   voxel version builds: </>, briefcase, app window, gear, medal,
   envelope). Every other dot stays the plain CSS grid.

   • Placement: the icon only goes where nothing is — side gutters,
     or under the photo in the hero (never behind or above the hero
     text). If content scrolls over it, it melts back into the grid and
     finds a free patch once scrolling settles; no room, no icon.
   • Changing icon: old dots shrink back, new ones pulse in rippling
     out from the centre (~0.9s). A few icon dots pulse like a loader.
   • Mouse: grid dots within ~80px swell a little (not on touch).
   • Reduced motion: icon drawn statically, no animation, no cursor.
   • Cost: layout is measured only on load/resize; a scroll frame
     works from cached numbers. Draws ≤ 30fps when only the idle pulse
     moves, nothing at all when the tab is hidden.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  if (window.BG_MODE === 'voxel') return;
  var root = document.documentElement;
  var cv = document.querySelector('.bg__canvas');
  if (!cv || !cv.getContext) return;
  var gl = document.querySelector('.bg__gl');
  if (gl) gl.remove();
  root.classList.add('has-dots');            // script.js leaves this canvas to us
  var ctx = cv.getContext('2d');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mobileMq = window.matchMedia('(max-width: 819px), (pointer: coarse)');

  /* the CSS grid: 32px tiles, a dot in the centre of each, anchored to the
     viewport's top-left (.bg is position:fixed) — keep in step with styles.css */
  var P = 32, OFF = 16;
  var R_GRID = 1.25;                         // the CSS dot's visual radius
  var R_ICON = 5.2;                          // a fully lit icon dot
  var A_ICON = 0.5, A_MAX = 0.6;             // icon dot opacity (pulse peaks at A_MAX)
  var CURSOR_R = 80;

  /* ── icons: the voxel version's drawings, in a 100×70 box ── */
  var ICONS = [
    function (c) {                           // 0 hero: </>
      c.lineWidth = 9; c.lineJoin = 'miter'; c.lineCap = 'square';
      c.beginPath(); c.moveTo(24, 12); c.lineTo(9, 35); c.lineTo(24, 58);
      c.moveTo(76, 12); c.lineTo(91, 35); c.lineTo(76, 58);
      c.moveTo(58, 8); c.lineTo(42, 62); c.stroke();
    },
    function (c) {                           // 1 work: briefcase
      c.lineWidth = 7; c.strokeRect(36, 6, 28, 14);
      c.fillRect(6, 18, 88, 46);
      c.globalCompositeOperation = 'destination-out'; c.fillRect(6, 36, 88, 6);
      c.globalCompositeOperation = 'source-over'; c.fillRect(42, 30, 16, 17);
    },
    function (c) {                           // 2 projects: an app window
      c.lineWidth = 8; c.strokeRect(6, 6, 88, 58); c.fillRect(6, 6, 88, 15);
      c.fillRect(16, 30, 28, 26);
      c.fillRect(52, 30, 32, 8); c.fillRect(52, 46, 24, 8);
    },
    function (c) {                           // 3 skills: a gear
      c.translate(50, 35);
      for (var k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.fillRect(-7, -34, 14, 15); }
      c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
    },
    function (c) {                           // 4 record: an award medal
      c.beginPath(); c.moveTo(30, 0); c.lineTo(44, 0); c.lineTo(56, 28); c.lineTo(42, 28); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(70, 0); c.lineTo(56, 0); c.lineTo(44, 28); c.lineTo(58, 28); c.closePath(); c.fill();
      c.beginPath(); c.arc(50, 46, 23, 0, 7); c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.arc(50, 46, 9, 0, 7); c.fill();
    },
    function (c) {                           // 5 contact: an envelope
      c.lineWidth = 8; c.lineJoin = 'round';
      c.strokeRect(7, 9, 86, 52);
      c.beginPath(); c.moveTo(7, 9); c.lineTo(50, 40); c.lineTo(93, 9); c.stroke();
    }
  ];
  var SIDE = [1, -1, 1, -1, 1, 1];           // preferred gutter per section (-1 left, 1 right)

  // Below ~12 dots a rasterised drawing turns to mush, so the smaller sizes
  // are the same shapes hand-placed on the dot grid ('#' = lit).
  var SMALL = [
    [['..#...#.#..', '.#...#...#.', '#....#....#', '.#..#....#.', '..#.#...#..']],          // </>
    [['...####...', '...#..#...', '##########', '##########', '....##....', '##########', '##########'],
     ['..###..', '#######', '#######', '...#...', '#######'],
     ['.###.', '#####', '..#..', '#####'],
     ['.##.', '####', '....', '####']],                                                      // briefcase
    [['##########', '#........#', '#.##.###.#', '#.##.##..#', '#.##.###.#', '#........#', '##########'],
     ['########', '#......#', '#.#.##.#', '#.#.#..#', '#......#', '########'],
     ['#####', '#####', '#...#', '#####'],
     ['####', '####', '#..#', '####']],                                                      // app window
    [['#..#..#', '.#####.', '.#####.', '###.###', '.#####.', '.#####.', '#..#..#'],
     ['#.#.#', '.###.', '##.##', '.###.', '#.#.#'],
     ['.##.', '#..#', '#..#', '.##.']],                                             // gear
    [['##...##', '.##.##.', '..###..', '.#####.', '###.###', '.#####.', '..###..'],
     ['#...#', '.#.#.', '.###.', '#####', '.###.'],
     ['#..#', '.##.', '####', '.##.']],                                             // medal
    [['########', '##....##', '#.####.#', '#..##..#', '#......#', '########'],
     ['#####', '##.##', '#.#.#', '#####'],
     ['####', '.##.', '#..#', '####']]                                                       // envelope
  ];
  function fromRows(rows) {
    var cells = [];
    rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r.charAt(i) === '#') cells.push([i, j]); });
    return { cells: cells, cols: rows[0].length, rows: rows.length };
  }
  function trim(s) {             // drop empty outer rows/columns of a rasterised shape
    if (!s.cells.length) return s;
    var i0 = 1e9, j0 = 1e9, i1 = -1, j1 = -1;
    s.cells.forEach(function (c) { i0 = Math.min(i0, c[0]); j0 = Math.min(j0, c[1]); i1 = Math.max(i1, c[0]); j1 = Math.max(j1, c[1]); });
    return { cells: s.cells.map(function (c) { return [c[0] - i0, c[1] - j0]; }), cols: i1 - i0 + 1, rows: j1 - j0 + 1 };
  }
  // every size of icon k, biggest first
  var shapeCache = {};
  function shapes(k) {
    if (shapeCache[k]) return shapeCache[k];
    var list = [trim(raster(k, 12))].concat(SMALL[k].map(fromRows));
    list.sort(function (a, b) { return b.cols * b.rows - a.cols * a.rows; });
    return (shapeCache[k] = list);
  }

  function rowsFor(cols) { return Math.max(3, Math.round(cols * .7)); }

  // Rasterise an icon onto a cols×rows patch of grid dots (supersampled
  // coverage per cell). Cached per icon and size.
  var rasterCache = {};
  function raster(k, cols) {
    var key = k + ':' + cols;
    if (rasterCache[key]) return rasterCache[key];
    var rows = rowsFor(cols), S = 10;
    var c2 = document.createElement('canvas'); c2.width = cols * S; c2.height = rows * S;
    var x = c2.getContext('2d');
    var kx = cols * S / 100, ky = rows * S / 70;
    x.scale(kx, ky);
    x.fillStyle = x.strokeStyle = '#fff';
    ICONS[k](x);
    var d = x.getImageData(0, 0, c2.width, c2.height).data, out = [];
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var n = 0;
      for (var v = 0; v < S; v++) for (var u = 0; u < S; u++) {
        if (d[(((j * S + v) * c2.width) + i * S + u) * 4 + 3] > 127) n++;
      }
      if (n / (S * S) >= .34) out.push([i, j]);
    }
    return (rasterCache[key] = { cells: out, cols: cols, rows: rows });
  }

  /* ── theme colours, read from the CSS variables ───────── */
  var accent = '#FF7A59', gridRGB = '147,160,178', gridA = .16;
  function readColours() {
    var cs = getComputedStyle(root);
    accent = cs.getPropertyValue('--accent').trim() || accent;
    var g = cs.getPropertyValue('--grid-dot').match(/rgba?\(([^)]+)\)/);
    if (g) {
      var p = g[1].split(/[ ,\/]+/).filter(Boolean);
      gridRGB = p.slice(0, 3).join(','); gridA = p.length > 3 ? parseFloat(p[3]) : 1;
    }
    dirty = true; kick();
  }

  /* ── layout (measured on load / resize only) ──────────── */
  var W = 0, H = 0, dpr = 1, gc = 0, gr = 0, occ, sum, maxCols = 12;
  var secTops = [], maxScroll = 1, heroH = 1, barH = 72;
  var avoid = [];          // page-space rects the icon must not sit behind: { x, y, w, h, photo }
  var colL = 0, colR = 0;  // the content column
  var lede = null;         // hero text block: { l, t, r, b } in page space
  var heroAnchor = null;   // viewport point below the photo

  function pageBox(el) {
    var x = 0, y = 0;
    for (var e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  }
  function qsa(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  function sizeCanvas() {
    var w = root.clientWidth, h = window.innerHeight;   // clientWidth: the fixed .bg layer stops at the scrollbar
    // phones: ignore the address bar sliding (it would reallocate mid-scroll);
    // the grid is anchored top-left, so a taller canvas still lines up
    if (!(w === W && h <= H && H - h < 160)) {
      W = w; H = h;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    gc = Math.ceil((W - OFF) / P) + 1; gr = Math.ceil((window.innerHeight - OFF) / P) + 1;
    occ = new Uint8Array(gc * gr);
    sum = new Int32Array((gc + 1) * (gr + 1));
  }

  function measure() {
    sizeCanvas();
    maxCols = mobileMq.matches ? 8 : 12;
    var vh = window.innerHeight;
    maxScroll = Math.max(1, root.scrollHeight - vh);
    var bar = document.querySelector('.topbar');
    barH = bar ? bar.offsetHeight : 72;
    secTops = ['.hero', '#work', '#systems', '#skills', '#record', '#contact'].map(function (s) {
      var el = document.querySelector(s); return el ? pageBox(el).y : Infinity;
    });
    var hero = document.querySelector('.hero');
    heroH = hero ? Math.max(1, hero.offsetHeight) : 1;

    var col = document.querySelector('.entries') || document.querySelector('.sec');
    var cb = col ? pageBox(col) : { x: 0, w: W };
    colL = cb.x; colR = cb.x + cb.w;

    avoid = [];
    qsa('.hero__hey, .hero__sub, .hero__actions, .sec__title, .entry, .proj, .skills__row, .record__group, .contact, .foot')
      .forEach(function (el) { if (el.offsetWidth) avoid.push(pageBox(el)); });
    var t = document.querySelector('.hero__title');
    if (t) { var tb = pageBox(t); avoid.push({ x: tb.x, y: tb.y, w: tb.w * 1.18, h: tb.h }); }   // its lines drift sideways on scroll
    var ph = document.querySelector('.hero__photo');
    var pb = ph ? pageBox(ph) : null;
    if (pb) avoid.push({ x: pb.x, y: pb.y, w: pb.w, h: pb.h, photo: true });

    // the hero's text block: the icon stays right of it or below it
    lede = null;
    qsa('.hero__hey, .hero__title, .hero__sub, .hero__actions').forEach(function (el) {
      var b = pageBox(el), r = b.x + b.w * (el.classList.contains('hero__title') ? 1.18 : 1);
      if (!lede) lede = { l: b.x, t: b.y, r: r, b: b.y + b.h };
      else { lede.l = Math.min(lede.l, b.x); lede.t = Math.min(lede.t, b.y); lede.r = Math.max(lede.r, r); lede.b = Math.max(lede.b, b.y + b.h); }
    });
    heroAnchor = pb ? { x: pb.x + pb.w / 2, y: (pb.y + pb.h + Math.min(vh, heroH + (hero ? pageBox(hero).y : 0))) / 2 } : null;

    // the tour guide (guide.js) and its speech bubble hover in a few known spots
    guideRects = [];
    if (root.classList.contains('guide-on') && window.innerWidth >= 900) {
      // (each spot only matters while its own section is the current one)
      ['.entries > .entry', '.projects > .proj', '.skills > .skills__row', '.record', '.contact'].forEach(function (s, n) {
        var el = document.querySelector(s); if (!el) return;
        var b = pageBox(el);
        guideRects.push({ sec: n + 1, x: b.x + b.w - 440, y: b.y - 175, w: 440, h: 175 });
      });
      var btn = document.querySelector('.hero__actions .btn:last-child');
      if (btn) { var bb = pageBox(btn); guideRects.push({ sec: 0, x: bb.x + bb.w, y: bb.y - 90, w: 440, h: bb.h + 170 }); }
    }

    lastY = -1; wantSearch = true;
    dirty = true; kick();
  }
  var guideRects = [];

  /* ── occupancy: which grid dots are covered by content right now ── */
  var MARGIN = 12, DOT_R = 10;
  function mark(x, y, w, h) {
    var i0 = Math.max(0, Math.ceil((x - MARGIN - DOT_R - OFF) / P));
    var i1 = Math.min(gc - 1, Math.floor((x + w + MARGIN + DOT_R - OFF) / P));
    var j0 = Math.max(0, Math.ceil((y - MARGIN - DOT_R - OFF) / P));
    var j1 = Math.min(gr - 1, Math.floor((y + h + MARGIN + DOT_R - OFF) / P));
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) occ[j * gc + i] = 1;
  }
  function photoDrop(y) { return reduced ? 0 : Math.min(1, y / heroH) * 90; }   // mirrors script.js's hero parallax

  function buildOcc(y, k) {
    occ.fill(0);
    var vh = window.innerHeight;
    mark(0, -1000, W, barH + 1000);                                   // the sticky top bar
    avoid.forEach(function (r) {
      var top = r.y - y + (r.photo ? photoDrop(y) : 0);
      if (top > vh + 40 || top + r.h < -40) return;
      mark(r.x, top, r.w, r.h);
    });
    guideRects.forEach(function (r) { var top = r.y - y; if (r.sec === k && top < vh && top + r.h > 0) mark(r.x, top, r.w, r.h); });
    if (window.innerWidth >= 900) {
      mark(W - 120, vh - 64, 120, 64);                                // the guide's "show" button
      if (k > 0) mark(colR, vh - 180, W - colR, 180);                 // where the guide docks (right gutter, not in the hero)
    }
    if (k === 0 && lede) {
      mark(0, -1000, W, lede.t - y + 1000);                           // nothing above the hero text…
      mark(0, -1000, lede.r, lede.b - y + 1000);                      // …or beside it on the left
    }
    // prefix sums for O(1) "is this block empty?" checks
    for (var j = 0; j < gr; j++) {
      var run = 0;
      for (var i = 0; i < gc; i++) {
        run += occ[j * gc + i];
        sum[(j + 1) * (gc + 1) + i + 1] = sum[j * (gc + 1) + i + 1] + run;
      }
    }
  }
  function blockSum(i0, j0, c, r) {
    var a = (j0) * (gc + 1) + i0, b = (j0 + r) * (gc + 1) + i0;
    return sum[b + c] - sum[a + c] - sum[b] + sum[a];
  }
  function fits(pl) {
    if (pl.i0 < 0 || pl.j0 < 0 || pl.i0 + pl.cols > gc || pl.j0 + pl.rows > gr) return false;
    if (OFF + P * (pl.j0 + pl.rows - 1) + DOT_R > window.innerHeight) return false;
    if (OFF + P * (pl.i0 + pl.cols - 1) + DOT_R > W) return false;
    var cells = pl.shape.cells;
    for (var n = 0; n < cells.length; n++) if (occ[(pl.j0 + cells[n][1]) * gc + pl.i0 + cells[n][0]]) return false;
    return true;
  }

  // Find the biggest free patch for icon k, nearest its preferred spot.
  // While the page is scrolling only "stable" spots count: ones entirely in a
  // side gutter, which content never scrolls through.
  function search(k, stableOnly) {
    var vh = window.innerHeight, ax, ay;
    if (k === 0 && heroAnchor) { ax = heroAnchor.x; ay = heroAnchor.y; }
    else { ax = SIDE[k] < 0 ? colL / 2 : (colR + W) / 2; ay = (barH + vh) / 2; }
    var list = shapes(k);
    for (var s = 0; s < list.length; s++) {
      var shape = list[s], cols = shape.cols, rows = shape.rows, best = null, bestD = Infinity;
      if (cols > maxCols) continue;
      for (var j0 = 0; j0 + rows <= gr; j0++) {
        if (OFF + P * (j0 + rows - 1) + DOT_R > vh) break;
        for (var i0 = 0; i0 + cols <= gc; i0++) {
          if (OFF + P * (i0 + cols - 1) + DOT_R > W) break;
          if (blockSum(i0, j0, cols, rows)) continue;
          var x0 = OFF + P * i0, x1 = OFF + P * (i0 + cols - 1);
          if (stableOnly && !(x1 + DOT_R < colL - MARGIN || x0 - DOT_R > colR + MARGIN)) continue;
          var cx = (x0 + x1) / 2, cy = OFF + P * (j0 + (rows - 1) / 2);
          var dd = (cx - ax) * (cx - ax) + (cy - ay) * (cy - ay);
          if (dd < bestD) { bestD = dd; best = { k: k, i0: i0, j0: j0, cols: cols, rows: rows, shape: shape }; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  /* ── lit dots and their animations ───────────────────── */
  var dots = {};            // "i,j" → { i, j, from, to, t0, dur, inn, pulse }
  function level(d, now) {
    if (now < d.t0) return d.from;
    var p = d.dur ? Math.min(1, (now - d.t0) / d.dur) : 1;
    var e = d.inn ? backOut(p) : p * p * (3 - 2 * p);
    return d.from + (d.to - d.from) * e;
  }
  function backOut(p) { var c = 2.2; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }
  function busy(now) {
    for (var key in dots) { var d = dots[key]; if (now < d.t0 + d.dur) return true; }
    return false;
  }

  var placed = null, pulseSet = [];
  function hide(now) {
    if (!placed) return;
    var cx = placed.i0 + (placed.cols - 1) / 2, cy = placed.j0 + (placed.rows - 1) / 2, mx = 0, key, d;
    for (key in dots) { d = dots[key]; mx = Math.max(mx, Math.hypot(d.i - cx, d.j - cy)); }
    for (key in dots) {
      d = dots[key];
      var cur = level(d, now);
      d.from = cur; d.to = 0; d.inn = false;
      d.t0 = reduced ? now : now + (mx ? (1 - Math.hypot(d.i - cx, d.j - cy) / mx) * 120 : 0);   // edges first
      d.dur = reduced ? 0 : 300; d.pulse = -1;
    }
    placed = null; pulseSet = [];
    dirty = true;
  }
  function show(pl, now) {
    var r = pl.shape, had = false, key;
    for (key in dots) if (dots[key].to > 0 || level(dots[key], now) > .02) { had = true; break; }
    var cx = (pl.cols - 1) / 2, cy = (pl.rows - 1) / 2, mx = Math.hypot(cx, cy) || 1;
    var start = now + (had && !reduced ? 180 : 0);
    var lit = [];
    r.cells.forEach(function (c) {
      var i = pl.i0 + c[0], j = pl.j0 + c[1];
      key = i + ',' + j;
      var d = dots[key] || (dots[key] = { i: i, j: j, from: 0, to: 0, t0: 0, dur: 0 });
      d.from = level(d, now); d.to = 1; d.inn = true;
      d.t0 = reduced ? now : start + Math.hypot(c[0] - cx, c[1] - cy) / mx * 300;   // ripple from the centre
      d.dur = reduced ? 0 : 420;
      lit.push(d);
    });
    // a handful of dots around the icon take turns pulsing, like a loader
    lit.sort(function (a, b) {
      return Math.atan2(a.j - pl.j0 - cy, a.i - pl.i0 - cx) - Math.atan2(b.j - pl.j0 - cy, b.i - pl.i0 - cx);
    });
    pulseSet = [];
    var n = Math.min(5, lit.length), step = lit.length / n;
    for (var q = 0; q < n; q++) { lit[Math.floor(q * step)].pulse = q; pulseSet.push(lit[Math.floor(q * step)]); }
    placed = pl;
    dirty = true;
  }
  function sweep(now) {     // forget dots that have fully melted back into the grid
    for (var key in dots) { var d = dots[key]; if (d.to === 0 && now >= d.t0 + d.dur) delete dots[key]; }
  }

  /* ── drawing ──────────────────────────────────────────── */
  // the CSS grid's edge fade: mask radial-gradient(ellipse 95% 85% at 50% 50%, #000 25%, transparent 85%)
  function gridMask(x, y) {
    var dx = (x - W / 2) / (W * .95), dy = (y - window.innerHeight / 2) / (window.innerHeight * .85);
    var d = Math.sqrt(dx * dx + dy * dy);
    return d <= .25 ? 1 : d >= .85 ? 0 : 1 - (d - .25) / .6;
  }

  var mx = -1e4, my = -1e4, smx = -1e4, smy = -1e4, pointerIn = false;
  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, window.innerHeight + 200);

    // cursor: nearby grid dots swell a little, in the grid's own colour
    if (pointerIn && smx > -1e3) {
      var i0 = Math.max(0, Math.ceil((smx - CURSOR_R - OFF) / P)), i1 = Math.min(gc - 1, Math.floor((smx + CURSOR_R - OFF) / P));
      var j0 = Math.max(0, Math.ceil((smy - CURSOR_R - OFF) / P)), j1 = Math.min(gr - 1, Math.floor((smy + CURSOR_R - OFF) / P));
      ctx.fillStyle = 'rgb(' + gridRGB + ')';
      for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
        if (dots[i + ',' + j]) continue;
        var x = OFF + P * i, y = OFF + P * j, dd = Math.hypot(x - smx, y - smy);
        if (dd >= CURSOR_R) continue;
        var s = 1 - dd / CURSOR_R; s *= s;
        ctx.globalAlpha = Math.min(1, gridA * gridMask(x, y) * (1 + 1.2 * s));
        ctx.beginPath(); ctx.arc(x, y, R_GRID + 1.7 * s, 0, 6.2832); ctx.fill();
      }
    }

    // the icon
    ctx.fillStyle = accent;
    var t = now / 1000;
    for (var key in dots) {
      var d = dots[key], lv = level(d, now);
      if (lv <= .02) continue;
      var boost = 0;
      if (!reduced && d.pulse >= 0 && d.to === 1 && now >= d.t0 + d.dur) {
        boost = Math.pow(Math.max(0, Math.sin(t * 2.4 - d.pulse * .9)), 8);
      }
      ctx.globalAlpha = Math.min(A_MAX, A_ICON * Math.min(1, lv) + (A_MAX - A_ICON) * boost);
      ctx.beginPath();
      ctx.arc(OFF + P * d.i, OFF + P * d.j, R_GRID + (R_ICON - R_GRID) * lv + 1.4 * boost, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ── the loop: runs only while something changes ─────── */
  var raf = 0, dirty = true, lastY = -1, lastScroll = 0, lastDraw = 0, current = -1, wantSearch = true;
  function kick() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }

  function sectionAt(y) {
    var line = y + window.innerHeight * .5, k = 0;
    for (var i = 0; i < secTops.length; i++) if (secTops[i] <= line) k = i;
    if (y >= maxScroll - 2) k = secTops.length - 1;
    return k;
  }

  function frame(now) {
    raf = 0;
    var y = window.pageYOffset;
    var scrolling = now - lastScroll < 160;
    var k = sectionAt(y);

    if (y !== lastY || k !== current) {
      buildOcc(y, k);
      if (k !== current) { current = k; hide(now); wantSearch = true; }
      else if (placed && !fits(placed)) { hide(now); wantSearch = true; }   // content scrolled over it
      else if (!placed) wantSearch = true;
      lastY = y;
    }
    if (!placed && wantSearch) {
      var pl = search(current, scrolling);
      if (pl) { show(pl, now); wantSearch = false; }
      else if (!scrolling) wantSearch = false;          // nowhere free right now
    }

    if (finePointer && !reduced) {
      var ox = smx, oy = smy;
      if (smx < -1e3) { smx = mx; smy = my; }
      smx += (mx - smx) * .35; smy += (my - smy) * .35;
      if (Math.abs(smx - ox) > .3 || Math.abs(smy - oy) > .3) dirty = true;
    }

    var animating = busy(now);
    var pulsing = !reduced && placed && pulseSet.length;
    if (dirty || animating || (pulsing && now - lastDraw >= 33)) {
      draw(now); lastDraw = now; dirty = false;
    }
    sweep(now);
    if (animating || pulsing || scrolling || (!placed && wantSearch) ||
        (finePointer && pointerIn && (Math.abs(mx - smx) > .3 || Math.abs(my - smy) > .3))) kick();
  }

  window.addEventListener('scroll', function () { lastScroll = performance.now(); kick(); }, { passive: true });
  if (finePointer && !reduced) {
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; pointerIn = true; kick(); }, { passive: true });
    document.addEventListener('pointerleave', function () { pointerIn = false; dirty = true; kick(); });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { dirty = true; kick(); } });
  document.addEventListener('themechange', readColours);

  var rz;
  function remeasure() { clearTimeout(rz); rz = setTimeout(measure, 120); }
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  // page height changes (project cards rendered by script.js, images, the guide toggling)
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  new MutationObserver(remeasure).observe(root, { attributes: true, attributeFilter: ['class'] });

  readColours();
  measure();

  // for debugging / comparing: window.__dots.ascii(1, 8) prints the briefcase at 8 columns
  window.__dots = {
    placed: function () { return placed && { k: placed.k, i0: placed.i0, j0: placed.j0, cols: placed.cols, rows: placed.rows }; },
    section: function () { return current; },
    ascii: function (k, n) {      // n-th size of icon k (0 = biggest)
      var r = shapes(k)[n || 0], g = [];
      if (!r) return '';
      for (var j = 0; j < r.rows; j++) { g.push(new Array(r.cols + 1).join('.').split('')); }
      r.cells.forEach(function (c) { g[c[1]][c[0]] = '#'; });
      return g.map(function (row) { return row.join(''); }).join('\n');
    }
  };
})();
