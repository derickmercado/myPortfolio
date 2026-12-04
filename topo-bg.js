/* ═══════════════════════════════════════════════════════════
   Background: an animated topographic contour map, after the
   ridges and valleys around Baguio.

   A 3D simplex-noise field (one broad octave for the mountains, one
   smaller for detail) is sampled on a coarse grid and traced into
   contour lines with marching squares. Time slowly moves through the
   noise's z axis, scrolling nudges z and slides the terrain, and on
   mouse devices a soft hill follows the cursor so lines ring around it.

   Tweak the look with the constants below.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── tweakables ─────────────────────────────────────────── */
  var CELL          = 10;     // px per grid cell (smaller = smoother lines, more work)
  var CELL_SMALL    = 16;     // px per cell on small screens
  var SMALL_SCREEN  = 720;    // px: below this width, use CELL_SMALL
  var LEVELS        = 14;     // number of contour lines across the height range
  var INDEX_EVERY   = 5;      // every Nth line is a darker "index contour"
  var SCALE_BIG     = 1 / 460;  // broad mountains (1 / wavelength in px)
  var SCALE_DETAIL  = 1 / 150;  // smaller ridges
  var DETAIL_AMOUNT = .3;     // share of the detail octave in the height
  var DRIFT_SPEED   = .018;   // z units per second: the calm drift over time
  var SCROLL_Z      = .00035; // z units per px scrolled
  var SCROLL_SHIFT  = .12;    // the terrain slides this many px per px scrolled
  var SCROLL_EASE   = .08;    // lerp factor per 60fps frame for the scroll value
  var LINE_ALPHA_LIGHT = .09; // normal lines, light theme (--ink)
  var LINE_ALPHA_DARK  = .10; // normal lines, dark theme (--ink is light there)
  var INDEX_ALPHA   = .28;    // index contours (--accent)
  var LINE_WIDTH    = .8;     // px
  var INDEX_WIDTH   = 1.2;    // px
  var CURSOR_RADIUS = 110;    // px: reach of the hill under the mouse
  var CURSOR_HEIGHT = .32;    // height of that hill, in field units (the field spans about -1…1)
  var CURSOR_EASE   = .12;    // lerp factor per 60fps frame for the mouse position
  var MAX_FPS       = 30;     // the drift is slow; 30fps is plenty
  var MAX_DPR       = 2;

  var cv = document.querySelector('canvas.topo');
  if (!cv || !cv.getContext) return;
  // CPU-rasterised canvas: thousands of tiny anti-aliased segments are cheap for
  // Skia's software rasteriser but slow on GPU path rendering (especially on
  // weak / emulated GPUs); the finished bitmap is then just one texture upload
  var ctx = cv.getContext('2d', { willReadFrequently: true, alpha: true });
  var root = document.documentElement;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var useCursor = finePointer && !reduced;

  /* ── 3D simplex noise (Stefan Gustavson's public-domain algorithm) ── */
  var perm = new Uint8Array(512), permMod12 = new Uint8Array(512);
  (function seed(s) {
    var p = new Uint8Array(256), i;
    for (i = 0; i < 256; i++) p[i] = i;
    for (i = 255; i > 0; i--) {                 // small LCG so the map is the same on every visit
      s = (s * 1664525 + 1013904223) >>> 0;
      var j = s % (i + 1), t = p[i]; p[i] = p[j]; p[j] = t;
    }
    for (i = 0; i < 512; i++) { perm[i] = p[i & 255]; permMod12[i] = perm[i] % 12; }
  })(2600);   // Baguio sits around 1,500 m; any seed works
  var GRAD = new Float32Array([1,1,0, -1,1,0, 1,-1,0, -1,-1,0, 1,0,1, -1,0,1, 1,0,-1, -1,0,-1, 0,1,1, 0,-1,1, 0,1,-1, 0,-1,-1]);
  var F3 = 1 / 3, G3 = 1 / 6;
  function noise3(x, y, z) {
    var s = (x + y + z) * F3;
    var i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s);
    var t = (i + j + k) * G3;
    var x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t);
    var i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0)      { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
      else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
      else               { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
    } else {
      if (y0 < z0)       { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
      else if (x0 < z0)  { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
      else               { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
    }
    var x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
    var x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
    var x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
    var ii = i & 255, jj = j & 255, kk = k & 255, n = 0, g, tt;
    tt = .6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (tt > 0) { g = permMod12[ii + perm[jj + perm[kk]]] * 3; tt *= tt; n += tt * tt * (GRAD[g] * x0 + GRAD[g + 1] * y0 + GRAD[g + 2] * z0); }
    tt = .6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (tt > 0) { g = permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3; tt *= tt; n += tt * tt * (GRAD[g] * x1 + GRAD[g + 1] * y1 + GRAD[g + 2] * z1); }
    tt = .6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (tt > 0) { g = permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3; tt *= tt; n += tt * tt * (GRAD[g] * x2 + GRAD[g + 1] * y2 + GRAD[g + 2] * z2); }
    tt = .6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (tt > 0) { g = permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3; tt *= tt; n += tt * tt * (GRAD[g] * x3 + GRAD[g + 1] * y3 + GRAD[g + 2] * z3); }
    return 32 * n;    // about -1…1
  }

  /* ── colours from the CSS variables ────────────────────── */
  var lineColour = 'rgba(24,32,43,.09)', indexColour = 'rgba(169,58,11,.28)';
  function rgbOf(v) {
    v = v.trim();
    var m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) {
      var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)].join(',');
    }
    m = v.match(/rgba?\(([^)]+)\)/);
    return m ? m[1].split(/[ ,\/]+/).filter(Boolean).slice(0, 3).join(',') : null;
  }
  function readColours() {
    var cs = getComputedStyle(root);
    var dark = root.getAttribute('data-theme') === 'dark' ||
      (!root.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var ink = rgbOf(cs.getPropertyValue('--ink')) || (dark ? '238,242,247' : '24,32,43');
    var acc = rgbOf(cs.getPropertyValue('--accent')) || (dark ? '255,122,89' : '169,58,11');
    lineColour = 'rgba(' + ink + ',' + (dark ? LINE_ALPHA_DARK : LINE_ALPHA_LIGHT) + ')';
    indexColour = 'rgba(' + acc + ',' + INDEX_ALPHA + ')';
  }

  /* ── sizing ────────────────────────────────────────────── */
  var W = 0, H = 0, dpr = 1, cell = CELL, cols = 0, rows = 0, field, levels = [];
  function resize() {
    var w = root.clientWidth, h = window.innerHeight;
    // phones: the address bar sliding in and out changes the height by a little;
    // keep the bigger canvas instead of reallocating it mid-scroll
    if (w === W && h <= H && H - h < 160) return false;
    W = w; H = h;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cell = W < SMALL_SCREEN ? CELL_SMALL : CELL;
    cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
    field = new Float32Array(cols * rows);
    return true;
  }
  // contour heights, spread evenly over the part of the range the field really uses
  for (var L = 0; L < LEVELS; L++) levels.push(-.72 + 1.44 * (L + .5) / LEVELS);

  /* ── the height field ──────────────────────────────────── */
  function sample(z, shiftY, mx, my, hill) {
    var s2 = 1 / (2 * Math.pow(CURSOR_RADIUS / 2, 2)), big = 1 - DETAIL_AMOUNT, p = 0;
    for (var j = 0; j < rows; j++) {
      var py = j * cell, wy = py + shiftY, dy = py - my, dy2 = dy * dy;
      for (var i = 0; i < cols; i++) {
        var px = i * cell;
        var v = big * noise3(px * SCALE_BIG, wy * SCALE_BIG, z) +
                DETAIL_AMOUNT * noise3(px * SCALE_DETAIL + 31.7, wy * SCALE_DETAIL, z * 1.6 + 7.3);
        if (hill > 0) {
          var dx = px - mx, d2 = dx * dx + dy2;
          if (d2 < CURSOR_RADIUS * CURSOR_RADIUS * 2.25) v += hill * Math.exp(-d2 * s2);   // a Gaussian bump
        }
        field[p++] = v;
      }
    }
  }

  /* ── marching squares: every level, two batched strokes ── */
  function lerpT(a, b, t) { return (t - a) / (b - a); }
  function trace(t) {
    for (var j = 0; j < rows - 1; j++) {
      var o = j * cols, y = j * cell;
      for (var i = 0; i < cols - 1; i++) {
        var a = field[o + i], b = field[o + i + 1], c = field[o + cols + i + 1], d = field[o + cols + i];
        var idx = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        var x = i * cell;
        // crossing points on the four edges (top, right, bottom, left)
        var tx = x + cell * lerpT(a, b, t), ry = y + cell * lerpT(b, c, t);
        var bx = x + cell * lerpT(d, c, t), ly = y + cell * lerpT(a, d, t);
        var x1 = x + cell, y1 = y + cell;
        switch (idx) {
          case 1: case 14: seg(x, ly, bx, y1); break;           // left–bottom
          case 2: case 13: seg(bx, y1, x1, ry); break;          // bottom–right
          case 3: case 12: seg(x, ly, x1, ry); break;           // left–right
          case 4: case 11: seg(tx, y, x1, ry); break;           // top–right
          case 6: case 9:  seg(tx, y, bx, y1); break;           // top–bottom
          case 7: case 8:  seg(x, ly, tx, y); break;            // left–top
          case 5: case 10: {                                    // saddle: decide by the centre
            var mid = (a + b + c + d) / 4 > t;
            if ((idx === 5) === mid) { seg(x, ly, tx, y); seg(bx, y1, x1, ry); }
            else { seg(x, ly, bx, y1); seg(tx, y, x1, ry); }
            break;
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1) { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }

  function draw(z, shiftY, mx, my, hill) {
    sample(z, shiftY, mx, my, hill);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // butt caps: segments meet exactly on the cell edges, and round caps make
    // the rasteriser ~40× slower on thousands of tiny segments
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (var k = 0; k < LEVELS; k++) if ((k + 1) % INDEX_EVERY) trace(levels[k]);
    ctx.strokeStyle = lineColour; ctx.lineWidth = LINE_WIDTH; ctx.stroke();
    ctx.beginPath();
    for (k = INDEX_EVERY - 1; k < LEVELS; k += INDEX_EVERY) trace(levels[k]);
    ctx.strokeStyle = indexColour; ctx.lineWidth = INDEX_WIDTH; ctx.stroke();
  }

  /* ── state and loop ────────────────────────────────────── */
  var t0 = performance.now(), last = t0, lastDraw = 0, raf = 0;
  var scrollEased = window.pageYOffset;
  var mx = -1e4, my = -1e4, emx = -1e4, emy = -1e4, hill = 0, hillTarget = 0;

  function drawStatic() {               // reduced motion: one still frame (redrawn on resize / theme)
    draw(0, 0, 0, 0, 0);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - lastDraw < 1000 / MAX_FPS - 2) return;
    var dt = Math.min(.1, (now - last) / 1000); last = now; lastDraw = now;
    var k60 = dt * 60;                   // lerp factors are per 60fps frame; keep them frame-rate independent

    scrollEased += (window.pageYOffset - scrollEased) * (1 - Math.pow(1 - SCROLL_EASE, k60));
    if (useCursor) {
      if (emx < -1e3 && mx > -1e3) { emx = mx; emy = my; }
      var ce = 1 - Math.pow(1 - CURSOR_EASE, k60);
      emx += (mx - emx) * ce; emy += (my - emy) * ce;
      hill += (hillTarget - hill) * ce;  // the hill rises and sinks instead of popping
    }
    var z = (now - t0) / 1000 * DRIFT_SPEED + scrollEased * SCROLL_Z;
    draw(z, scrollEased * SCROLL_SHIFT, emx, emy, hill);
  }

  function start() { if (!raf && !reduced && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  if (useCursor) {
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY; hillTarget = CURSOR_HEIGHT;
    }, { passive: true });
    document.addEventListener('pointerleave', function () { hillTarget = 0; });
    window.addEventListener('blur', function () { hillTarget = 0; });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  function repaintIfStatic() { if (reduced) drawStatic(); }
  document.addEventListener('themechange', function () { readColours(); repaintIfStatic(); });
  new MutationObserver(function () { readColours(); repaintIfStatic(); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  var rz;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () { if (resize()) repaintIfStatic(); }, 150);
  });

  readColours();
  resize();
  if (reduced) drawStatic(); else start();
})();
