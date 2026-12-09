/* ═══════════════════════════════════════════════════════════
   Derick Myles M. Mercado — portfolio behaviour
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hasIO = 'IntersectionObserver' in window;
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ── project cards from data/projects.js ─────────────────
     Plain-text fields are escaped; bullets and `extra` are trusted
     HTML written in the data file. Runs first so the reveal and the
     guide (guide.js) find the cards. */
  (function () {
    var mount = document.querySelector('[data-projects]');
    var data = window.PROJECTS;
    if (!mount || !Array.isArray(data)) return;
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function safeUrl(u) { return /^(https?:\/\/|mailto:|assets\/|\.?\/)/i.test(u || '') ? esc(u) : ''; }
    mount.innerHTML = data.map(function (p) {
      var h = '<article class="proj reveal">';
      var img = p.image && safeUrl(p.image.src);
      if (img) {
        h += '<figure class="proj__shot"><img src="' + img + '" alt="' + esc(p.image.alt || '') + '"' +
             ' loading="lazy" decoding="async" width="1600" height="1000"' +
             (p.image.position ? ' style="object-position:' + esc(p.image.position) + '"' : '') + '></figure>';
      }
      h += '<header class="proj__head"><h3>' + esc(p.title) + '</h3>' +
           (p.subtitle ? '<p class="proj__sub">' + esc(p.subtitle) + '</p>' : '') + '</header>';
      if (p.client) h += '<p class="proj__client">' + esc(p.client) + '</p>';
      if (p.bullets && p.bullets.length) {
        h += '<ul class="proj__work">' + p.bullets.map(function (b) {
          return typeof b === 'string' ? '<li>' + b + '</li>'
            : '<li' + (b.flag ? ' class="proj__flag"' : '') + '>' + b.html + '</li>';
        }).join('') + '</ul>';
      }
      if (p.extra) h += p.extra;
      if (p.stack && p.stack.length) {
        h += '<ul class="stack">' + p.stack.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
      }
      var live = safeUrl(p.live), gh = safeUrl(p.github), links = '';
      if (live) links += '<a href="' + live + '" target="_blank" rel="noopener">Live site ↗</a>';
      if (gh) links += '<a href="' + gh + '" target="_blank" rel="noopener">GitHub ↗</a>';
      if (links) h += '<p class="proj__links">' + links + '</p>';
      if (!gh && p.privateRepo) {
        h += '<p class="proj__note"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
             '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' +
             'Private client repo — demo on request</p>';
      }
      return h + '</article>';
    }).join('');
  })();

  /* ── projects carousel: arrows page through the track ── */
  qsa('[data-carousel]').forEach(function (box) {
    var track = box.querySelector('[data-projects]');
    var prev = box.querySelector('[data-prev]'), next = box.querySelector('[data-next]');
    if (!track || !prev || !next) return;
    function step() {
      var card = track.firstElementChild;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      if (!card) return track.clientWidth;
      // move by as many whole cards as fit on screen
      var w = card.getBoundingClientRect().width + gap;
      return Math.max(1, Math.floor((track.clientWidth + gap) / w)) * w;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ── stagger siblings so lists cascade in ───────────── */
  ['.entries', '.projects', '.skills', '.record'].forEach(function (sel) {
    qsa(sel).forEach(function (list) {
      qsa(':scope > .reveal', list).forEach(function (el, i) {
        // carousel cards reveal as they scroll in, so restart the stagger per screenful
        el.dataset.d = (list.matches('.projects') ? i % 3 : i) * 1.5;
      });
    });
  });

  /* ── scroll reveal ──────────────────────────────────── */
  var revealables = qsa('.reveal');

  revealables.forEach(function (el) {
    if (el.dataset.d) el.style.setProperty('--d', el.dataset.d);
  });

  if (hasIO && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });   // start as soon as an edge shows

    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── pause looping animations while they're off screen ── */
  if (hasIO) {
    var pauser = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('is-paused', !e.isIntersecting); });
    });
    qsa('.hero').forEach(function (el) { pauser.observe(el); });
  }

  /* ── light / dark theme ──────────────────────────────────
     The <head> script already picked a theme before first paint. The
     button flips it and remembers the choice; with no saved choice the
     page keeps following the system setting. Other scripts (the
     topographic background, topo-bg.js) listen for 'themechange' to repaint. */
  (function () {
    var root = document.documentElement;
    var btn = document.querySelector('.theme');
    var sysLight = window.matchMedia('(prefers-color-scheme: light)');
    function saved() { try { var t = localStorage.getItem('dmm-theme'); return t === 'light' || t === 'dark' ? t : ''; } catch (e) { return ''; } }
    function label() {
      if (btn) btn.setAttribute('aria-label', root.getAttribute('data-theme') === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
    function apply(t) {
      if (root.getAttribute('data-theme') === t) return;
      root.setAttribute('data-theme', t);
      label();
      document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
    }
    if (btn) btn.addEventListener('click', function () {
      var t = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('dmm-theme', t); } catch (e) {}
      apply(t);
    });
    sysLight.addEventListener('change', function (e) { if (!saved()) apply(e.matches ? 'light' : 'dark'); });
    label();
  })();

  /* ── phone menu ─────────────────────────────────────── */
  var menuBtn = document.querySelector('.menu');
  var bar0 = document.querySelector('.topbar');
  if (menuBtn && bar0) {
    var setMenu = function (open) {
      bar0.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', function () { setMenu(!bar0.classList.contains('is-open')); });
    qsa('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bar0.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (bar0.classList.contains('is-open') && !bar0.contains(e.target)) setMenu(false);
    });
    window.matchMedia('(min-width: 721px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* ── current section in the nav ──────────────────────────
     Section tops are cached in measure() (layout offsets, so the
     contact card's scale transform can't skew them); each scroll
     frame only compares numbers. The current section is the last one
     whose top has passed 40% of the screen; at the very bottom of the
     page it's always the last link (Contact), even if that section is
     too short to reach the 40% line. */
  var links = qsa('.nav a[href^="#"]');
  var spyTargets = links.map(function (a) {
    var id = a.getAttribute('href');
    return id === '#top' ? document.querySelector('.hero') : document.querySelector(id);
  });
  var spyTops = [], spyCur = -1;
  function spyMeasure() { spyTops = spyTargets.map(function (t) { return t ? absTop(t) : Infinity; }); }
  function spyUpdate(y) {
    var line = y + m.vh * .4, k = 0;
    for (var i = 0; i < spyTops.length; i++) if (spyTops[i] <= line) k = i;
    if (y >= m.max - 2) k = spyTops.length - 1;
    if (k === spyCur) return;
    spyCur = k;
    links.forEach(function (a, i) {
      a.classList.toggle('is-current', i === k);
      if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  /* ── scroll-linked motion ───────────────────────────────
     One rAF per scroll, transforms/opacity only, and every
     layout measurement cached up front so a frame never
     forces a reflow. */
  var topbar   = document.querySelector('.topbar');
  var bar      = document.querySelector('.scrollbar i');
  var hero     = document.querySelector('.hero');
  var heroLede = document.querySelector('.hero__lede');
  var heroLines = qsa('.hero__title .line');
  var heroFloat = document.querySelector('.hero__float');
  var contact  = document.querySelector('.sec--contact');
  var m = { vh: 0, max: 1, heroH: 1, cTop: 0 };
  var lastY = -1, scrolled = null, ticking = false, lastContact = '';

  // Layout offsets ignore transforms, so a scaled element still measures true.
  function absTop(el) {
    var t = 0;
    for (; el; el = el.offsetParent) t += el.offsetTop;
    return t;
  }

  function measure() {
    var d = document.documentElement;
    m.vh = window.innerHeight;
    m.max = Math.max(1, d.scrollHeight - m.vh);
    if (hero) m.heroH = Math.max(1, hero.offsetHeight);
    if (contact) m.cTop = absTop(contact);
    spyMeasure(); spyCur = -1;
    lastY = -1;
    frame();
  }

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  function frame() {
    ticking = false;
    var y = window.pageYOffset;
    if (y === lastY) return;
    lastY = y;

    if (bar) bar.style.transform = 'scaleX(' + (y / m.max).toFixed(4) + ')';
    spyUpdate(y);

    var s = y > 8;
    if (s !== scrolled) { scrolled = s; topbar.classList.toggle('is-scrolled', s); }

    if (reduced) return;

    // Hero: the two headline words drift apart, the photo sinks and shrinks.
    if (y < m.heroH) {
      var p = y / m.heroH;
      if (heroLines[0]) heroLines[0].style.transform = 'translate3d(' + (-p * 22).toFixed(2) + '%,0,0)';
      if (heroLines[1]) heroLines[1].style.transform = 'translate3d(' + (p * 16).toFixed(2) + '%,0,0)';
      if (heroFloat) heroFloat.style.transform = 'translate3d(0,' + (p * 90).toFixed(1) + 'px,0) scale(' + (1 - p * .12).toFixed(4) + ') rotate(' + (p * -6).toFixed(2) + 'deg)';
      if (heroLede) heroLede.style.opacity = (1 - p * 1.1).toFixed(3);
    }

    // Contact card grows into place as it arrives.
    if (contact && y + m.vh > m.cTop) {
      var q = clamp01((y + m.vh - m.cTop) / (m.vh * .7));
      var sc = 'scale(' + (.88 + q * .12).toFixed(3) + ')';
      if (sc !== lastContact) { contact.style.transform = sc; lastContact = sc; }   // skip no-op style writes
    }
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }, { passive: true });

  var rsz;
  window.addEventListener('resize', function () {
    clearTimeout(rsz);
    rsz = setTimeout(measure, 120);
  });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  // page height changes (images loading, cards rendered from data) move the section tops
  if ('ResizeObserver' in window) new ResizeObserver(function () {
    clearTimeout(rsz); rsz = setTimeout(measure, 120);
  }).observe(document.body);
  measure();
})();
