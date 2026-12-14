/* =========================================================
   YOUR CONTACT DETAILS — fill these in (nothing is invented here)
   ---------------------------------------------------------
   formEndpoint : your Formspree form URL, e.g. 'https://formspree.io/f/abcdwxyz'
                  (create a free form at formspree.io → it gives you this URL).
                  While it is empty, the form will NOT pretend to send anything.
   email        : e.g. 'hello@yourdomain.com'
   instagram    : full profile URL, e.g. 'https://instagram.com/yourname'
   linkedin     : full profile URL, e.g. 'https://www.linkedin.com/in/yourname'
   whatsapp     : number with country code, digits only, e.g. '4915112345678'
   Empty values show as "soon" and are not clickable.
   ========================================================= */
var CONTACT = {
  formEndpoint: '',
  email: 'anashdaib12@gmail.com',
  instagram: 'https://www.instagram.com/Anashd12/',
  linkedin: '',
  whatsapp: '962790354412'
};

/* =========================================================
   Anas — Portfolio · Hero interactions
   Vanilla JS, no libraries.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* =========================================================
     0. LANGUAGE — one global state for the whole site
     ---------------------------------------------------------
     LANG is 'en' or 'ar'. Static texts carry data-i18n /
     data-i18n-html / data-i18n-attr; their English stays in
     the HTML, Arabic comes from i18n.js. Parts built by this
     script listen for the 'langchange' event and re-render.
     ========================================================= */
  var DICT = window.I18N || { en: {}, ar: {} };
  var LANG = root.lang === 'ar' ? 'ar' : 'en';
  function isAr() { return LANG === 'ar'; }
  // t('key', { name: 'x' }) → text in the current language
  function t(key, vars) {
    var d = DICT[LANG] || {};
    var str = (d[key] !== undefined) ? d[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
    if (vars) Object.keys(vars).forEach(function (k) { str = str.split('{' + k + '}').join(vars[k]); });
    return str;
  }
  function applyStatic() {
    var ar = isAr(), A = DICT.ar || {};
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      if (el.__en === undefined) el.__en = el.textContent;
      var k = el.getAttribute('data-i18n');
      el.textContent = ar && A[k] !== undefined ? A[k] : el.__en;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-html]'), function (el) {
      if (el.__enHtml === undefined) el.__enHtml = el.innerHTML;
      var k = el.getAttribute('data-i18n-html');
      el.innerHTML = ar && A[k] !== undefined ? A[k] : el.__enHtml;      // trusted strings from i18n.js only
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-attr]'), function (el) {
      el.__enAttr = el.__enAttr || {};
      el.getAttribute('data-i18n-attr').split(',').forEach(function (pair) {
        var bits = pair.split(':'), attr = bits[0].trim(), k = bits[1].trim();
        if (el.__enAttr[attr] === undefined) el.__enAttr[attr] = el.getAttribute(attr) || '';
        el.setAttribute(attr, ar && A[k] !== undefined ? A[k] : el.__enAttr[attr]);
      });
    });
    // labels drawn by CSS on touch screens
    Array.prototype.forEach.call(document.querySelectorAll('.door__enter'), function (el) { el.setAttribute('data-touch', t('touch.enter')); });
    Array.prototype.forEach.call(document.querySelectorAll('.room__hint'), function (el) { el.setAttribute('data-touch', t('touch.return')); });
    var lf = document.querySelector('[data-lang-field]'); if (lf) lf.value = LANG;
  }
  // keep whatever the visitor is looking at in the same place while the layout flips
  function viewAnchor() {
    var x = window.innerWidth / 2, y = window.innerHeight * 0.42;
    var el = document.elementFromPoint(x, y);
    var box = el && el.closest && el.closest('.milestone, .door, .field, .closing__card, .doors-head, .hero, section, main');
    if (!box) return null;
    return { el: box, top: box.getBoundingClientRect().top };
  }
  function setLang(lang, animate) {
    if (lang !== 'ar') lang = 'en';
    if (lang === LANG && root.getAttribute('dir') === (lang === 'ar' ? 'rtl' : 'ltr')) return;
    var swap = function () {
      var anchor = viewAnchor();
      LANG = lang;
      root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
      try { localStorage.setItem('anas-lang', lang); } catch (e) {}
      applyStatic();
      document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
      if (anchor && anchor.el.isConnected) {                // restore the exact position, no jump
        var diff = anchor.el.getBoundingClientRect().top - anchor.top;
        if (Math.abs(diff) > 1) window.scrollTo(0, window.scrollY + diff);
      }
      window.dispatchEvent(new Event('scroll'));
    };
    if (!animate || reduceMotion.matches) { swap(); return; }
    root.classList.add('lang-fading');                      // soft fade, never a blank flash
    setTimeout(function () {
      swap();
      requestAnimationFrame(function () { root.classList.remove('lang-fading'); });
    }, 300);
  }
  // first paint: put the saved language in place
  applyStatic();
  root.classList.remove('lang-loading');

  /* ---------- 1. Entrance ---------- */
  function startEntrance() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.add('is-loaded'); });
    });
  }
  // Wait for fonts (max 600ms) so text doesn't reflow mid-animation
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 600); })]).then(startEntrance);

  /* ---------- 2. Local time (Magdeburg) ---------- */
  var timeEl = document.querySelector('[data-clock-time]');
  var dateEl = document.querySelector('[data-clock-date]');
  var TZ = 'Europe/Berlin';

  function updateClock() {
    var now = new Date();
    try {
      var loc = isAr() ? 'ar-u-nu-latn' : 'en-GB';
      timeEl.textContent = new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).format(now);
      dateEl.textContent = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ }).format(now);
    } catch (e) {
      timeEl.textContent = now.toTimeString().slice(0, 5);
    }
  }
  if (timeEl) {
    updateClock();
    setInterval(updateClock, 15000);
    document.addEventListener('langchange', updateClock);
  }

  /* ---------- 3. Pull cord — one cord, two jobs depending on where you are ----------
     • In the HERO: it is the LIGHT cord. Pull down and the background dims
       continuously with the pull distance; move back up and it returns. Let go
       and the cord springs back; the light stays. The next pull goes the other way.
     • Everywhere else (doors, timeline, closing, contact page): it is the
       LANGUAGE cord. Pull DOWN past the threshold → Arabic (RTL), the cord stays
       latched a little lower; pull UP past the threshold → English.
     A plain click does nothing. Only the weight is draggable. */
  var cord = document.querySelector('[data-cord]');
  var weight = cord && cord.querySelector('.cord__weight');
  var cordLine = cord && cord.querySelector('.cord__line');
  var cordShadow = cord && cord.querySelector('.cord__shadow');

  if (cord && weight && cordLine) {
    var THRESHOLD = 78;            // px of pull needed to switch
    var LATCH = 56;                // in Arabic the cord rests this much lower
    var MAX_PULL = 210;
    var off = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
    var pull = null;               // { id, sx, sy, from, fired }
    var loop = null, audio = null;
    var heroEl = document.querySelector('.hero');
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    var PULL_RANGE = 170;          // light: pull distance for a full light → dark change
    // the cord is the light cord while the hero fills the top of the screen
    function inHero() {
      if (!heroEl) return false;
      return heroEl.getBoundingClientRect().bottom > window.innerHeight * 0.45;
    }
    function getLevel() { var v = parseFloat(getComputedStyle(root).getPropertyValue('--t')); return v >= 0 && v <= 1 ? v : 1; }
    function mixChannel(a, b, k) { return Math.round(a + (b - a) * k); }
    function setLevel(v) {
      v = Math.max(0, Math.min(1, v));
      root.style.setProperty('--t', v.toFixed(4));
      root.setAttribute('data-theme', v > 0.5 ? 'light' : 'dark');
      if (metaTheme) metaTheme.setAttribute('content', 'rgb(' + mixChannel(14, 239, v) + ',' + mixChannel(14, 235, v) + ',' + mixChannel(13, 227, v) + ')');
    }
    function saveLevel() { try { localStorage.setItem('anas-light-level', getLevel().toFixed(3)); } catch (e) {} }

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function geom() {
      var cs = getComputedStyle(cord);
      return { ax: cord.clientWidth / 2, ay: parseFloat(cs.getPropertyValue('--anchor')) || 0, base: parseFloat(cs.getPropertyValue('--rest')) || 118 };
    }
    function restFor(lang) { return geom().base + (lang === 'ar' ? LATCH : 0); }
    function syncAria() {
      if (inHero()) {
        weight.setAttribute('role', 'slider');
        weight.removeAttribute('aria-checked');
        weight.setAttribute('aria-valuemin', '0'); weight.setAttribute('aria-valuemax', '100');
        weight.setAttribute('aria-valuenow', String(Math.round(getLevel() * 100)));
        weight.setAttribute('aria-label', t('cord.light'));
      } else {
        weight.setAttribute('role', 'switch');
        ['aria-valuemin', 'aria-valuemax', 'aria-valuenow'].forEach(function (a) { weight.removeAttribute(a); });
        weight.setAttribute('aria-checked', isAr() ? 'true' : 'false');
        weight.setAttribute('aria-label', isAr() ? t('cord.toEn') : t('cord.toAr'));
      }
    }

    function draw() {
      var g = geom(), rest = restFor(LANG);
      var ex = g.ax + off.x, ey = g.ay + rest + off.y;
      var cx = g.ax + off.x * 0.35 - vel.x * 1.6, cy = g.ay + (rest + off.y) * 0.55;
      var d = 'M' + g.ax + ' ' + (g.ay - 2) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
      cordLine.setAttribute('d', d);
      if (cordShadow) cordShadow.setAttribute('d', d);
      var tilt = clamp(Math.atan2(off.x, rest + off.y) * -57.3, -25, 25);
      weight.style.transform = 'translate3d(' + ex.toFixed(1) + 'px,' + ey.toFixed(1) + 'px,0) rotate(' + tilt.toFixed(1) + 'deg)';
    }
    function physics() {
      if (pull) { loop = null; return; }
      var k = 0.14, damp = 0.78;
      vel.x = (vel.x - off.x * k) * damp;
      vel.y = (vel.y - off.y * k) * damp;
      off.x += vel.x; off.y += vel.y;
      draw();
      if (Math.abs(off.x) + Math.abs(off.y) + Math.abs(vel.x) + Math.abs(vel.y) > 0.08) loop = requestAnimationFrame(physics);
      else { off.x = off.y = vel.x = vel.y = 0; draw(); loop = null; }
    }
    function startPhysics() { if (!loop) loop = requestAnimationFrame(physics); }

    // a very soft mechanical "click" (made in the browser, no audio file)
    function clickSound() {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audio = audio || new AC();
        var len = Math.floor(audio.sampleRate * 0.03), buf = audio.createBuffer(1, len, audio.sampleRate), ch = buf.getChannelData(0);
        for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
        var src = audio.createBufferSource(), filt = audio.createBiquadFilter(), gain = audio.createGain();
        filt.type = 'bandpass'; filt.frequency.value = 2200; gain.gain.value = 0.08;
        src.buffer = buf; src.connect(filt); filt.connect(gain); gain.connect(audio.destination); src.start();
      } catch (e) {}
    }
    function fire(toLang) {
      cord.classList.add('is-switching');                  // glow on the weight
      setTimeout(function () { cord.classList.remove('is-switching'); }, 1100);
      clickSound();
      setLang(toLang, true);
    }

    weight.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      if (loop) { cancelAnimationFrame(loop); loop = null; }
      var lvl = getLevel();
      pull = { id: e.pointerId, sx: e.clientX - off.x, sy: e.clientY - off.y, from: LANG, fired: false, base: restFor(LANG),
               mode: inHero() ? 'light' : 'lang', startLevel: lvl, dir: lvl >= 0.5 ? -1 : 1 };
      try { weight.setPointerCapture(e.pointerId); } catch (err) {}
      cord.classList.add('is-pulling', 'is-used');
    });
    weight.addEventListener('pointermove', function (e) {
      if (!pull || e.pointerId !== pull.id) return;
      e.preventDefault();
      var dy = e.clientY - pull.sy, dx = e.clientX - pull.sx, y;
      if (pull.mode === 'light') {       // HERO: light follows the pull distance, both ways
        y = dy < 0 ? dy * 0.25 : (dy > 230 ? 230 + (dy - 230) * 0.15 : dy);
        y = Math.max(-24, y);
        setLevel(pull.startLevel + pull.dir * clamp(dy, 0, PULL_RANGE) / PULL_RANGE);
      } else if (pull.from === 'en') {   // English: pull DOWN
        y = dy < 0 ? dy * 0.25 : (dy <= THRESHOLD ? dy : THRESHOLD + (dy - THRESHOLD) * 0.35);
        y = clamp(y, -20, MAX_PULL);
        if (!pull.fired && dy >= THRESHOLD) { pull.fired = true; fire('ar'); }
      } else {                           // Arabic: pull UP
        y = dy > 0 ? dy * 0.25 : (-dy <= THRESHOLD ? dy : -THRESHOLD + (dy + THRESHOLD) * 0.35);
        y = clamp(y, -(pull.base - 34), 40);
        if (!pull.fired && dy <= -THRESHOLD) { pull.fired = true; fire('en'); }
      }
      var x = clamp(dx * 0.55, -55, 55);
      vel.x = x - off.x;
      // keep the weight under the finger even after the resting length changes
      var newOff = pull.base + y - restFor(LANG);
      vel.y = newOff - off.y;
      off.x = x; off.y = newOff;
      draw();
    });
    function release(e) {
      if (!pull || e.pointerId !== pull.id) return;
      try { weight.releasePointerCapture(e.pointerId); } catch (err) {}
      if (pull.mode === 'light') { saveLevel(); syncAria(); }
      pull = null;
      cord.classList.remove('is-pulling');
      startPhysics();                    // springs back to its (new) resting length
    }
    weight.addEventListener('pointerup', release);
    weight.addEventListener('pointercancel', release);
    weight.addEventListener('lostpointercapture', function (e) { if (pull) release(e); });
    weight.addEventListener('touchmove', function (e) { if (pull) e.preventDefault(); }, { passive: false });

    // keyboard (accessibility): in the hero ↓/↑ dim / brighten; elsewhere ↓ Arabic, ↑ English
    weight.addEventListener('keydown', function (e) {
      if (inHero()) {
        var stepSize = e.shiftKey ? 0.2 : 0.05, v = null;
        if (e.key === 'ArrowDown' || e.key === 'PageDown') v = getLevel() - stepSize;
        else if (e.key === 'ArrowUp' || e.key === 'PageUp') v = getLevel() + stepSize;
        if (v === null) return;
        e.preventDefault(); cord.classList.add('is-used');
        setLevel(v); saveLevel(); syncAria(); vel.y += 6; startPhysics();
        return;
      }
      var to = null;
      if ((e.key === 'ArrowDown' || e.key === 'PageDown') && !isAr()) to = 'ar';
      else if ((e.key === 'ArrowUp' || e.key === 'PageUp') && isAr()) to = 'en';
      else if (e.key === 'Enter' || e.key === ' ') to = isAr() ? 'en' : 'ar';
      if (!to) return;
      e.preventDefault();
      cord.classList.add('is-used');
      off.y = to === 'ar' ? -LATCH + 30 : LATCH - 30; vel.y = 0;
      fire(to); startPhysics();
    });

    // an occasional gentle sway until it has been pulled once
    if (!reduceMotion.matches) {
      var swayTimer = setInterval(function () {
        if (cord.classList.contains('is-used')) { clearInterval(swayTimer); return; }
        if (!pull) { vel.x += 2.2; vel.y += 1.2; startPhysics(); }
      }, 4200);
    }

    document.addEventListener('langchange', function () { syncAria(); if (!pull) startPhysics(); });
    window.addEventListener('scroll', function () { if (!pull) syncAria(); }, { passive: true });
    window.addEventListener('resize', draw);
    syncAria();
    draw();
  }

  /* ---------- 4. Mobile menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (m) { if (m.matches) closeMenu(); });
  }

  /* ---------- 5. Notebook: one paper sheet per skill, flipping over the rings ----------
     It used to stop because it paused itself (on hover, on hidden tab, or when an
     observer thought it was off-screen) and then never resumed in some viewers.
     Now one clock drives it and nothing can pause it: every 250 ms it checks
     whether the current page has been shown long enough, and flips it. */
  var sheetList = document.querySelector('[data-skills]');

  if (sheetList) {
    var sheets = Array.prototype.slice.call(sheetList.children);
    var current = 0;
    var HOLD = 2400;                                   // time each page stays
    var FLIP = reduceMotion.matches ? 350 : 900;       // flip duration (matches CSS)
    var flipping = false;
    var shownAt = Date.now() + 200;                    // first flip ≈ 2.6 s after load
    sheetList.style.setProperty('--flip', FLIP + 'ms');

    function setStates() {
      sheets.forEach(function (el, i) {
        el.classList.remove('is-flipping', 'is-revealing');
        el.classList.toggle('is-current', i === current);
        el.classList.toggle('is-next', i === (current + 1) % sheets.length);
      });
    }
    function flip() {
      flipping = true;
      var top = sheets[current];
      var next = sheets[(current + 1) % sheets.length];
      next.classList.add('is-next', 'is-revealing');
      top.classList.add('is-flipping');
      setTimeout(function () {
        current = (current + 1) % sheets.length;
        setStates();
        shownAt = Date.now();                        // the auto timer restarts after every flip
        flipping = false;
        if (queued) { queued = false; flip(); }
      }, FLIP + 30);
    }

    setStates();
    setInterval(function () {
      if (!flipping && !queued && Date.now() - shownAt >= HOLD) flip();
    }, 250);

    // Manual: tap / click the paper (or press Enter/Space) to turn to the next page.
    // A tap during a flip is queued, so quick taps still feel responsive.
    var queued = false;
    function manualFlip() {
      if (flipping) { queued = true; return; }
      flip();
    }
    var card = sheetList.closest('.skill-card');
    if (card) {
      card.addEventListener('click', manualFlip);        // fires on a tap, not on a scroll
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); manualFlip(); }
      });
    }
  }

  /* ---------- 6. Subtle portrait parallax (mouse only) ---------- */
  var portrait = document.querySelector('[data-parallax]');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  if (portrait && finePointer.matches && !reduceMotion.matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    function loop() {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      portrait.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) raf = requestAnimationFrame(loop);
      else raf = null;
    }
    window.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * -8;
      ty = (e.clientY / window.innerHeight - 0.5) * -5;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  /* ---------- 7. Paint the colour back with a soft brush ----------
     Two layers of the same photo: the <img> (black & white, CSS filter) and a
     <canvas> on top that shows the original colours ONLY where a soft brush has
     painted a mask. The mouse (just moving) or a finger (touch + drag) is the brush.
     Painted areas stay coloured during the gesture and fade back to B&W when the
     mouse leaves the photo or the finger is lifted. The canvas draws the colours
     from the same <img>, so the photo is not downloaded twice. */
  var paintFrame = document.querySelector('[data-paint]');
  var paintImg = paintFrame && paintFrame.querySelector('.portrait__img');
  var paintCanvas = paintFrame && paintFrame.querySelector('.portrait__paint');

  if (paintFrame && paintImg && paintCanvas && paintCanvas.getContext) {
    var pctx = paintCanvas.getContext('2d');
    var mask = document.createElement('canvas');           // painted area (alpha only)
    var mctx = mask.getContext('2d');
    var dpr = 1, cw = 0, ch = 0, brush = 50;
    var last = null, dirty = false, painting = false, fadeTimer = null, frameReq = null;

    function sizeCanvas() {
      var r = paintFrame.getBoundingClientRect();
      if (!r.width) return;
      // high-DPI, but capped so big phones stay smooth
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var px = r.width * r.height * dpr * dpr;
      if (px > 3.2e6) dpr = Math.sqrt(3.2e6 / (r.width * r.height));
      var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (w === cw && h === ch) return;
      cw = w; ch = h;
      paintCanvas.width = mask.width = cw;
      paintCanvas.height = mask.height = ch;
      brush = Math.max(26, Math.min(64, r.width * 0.11)) * dpr;   // medium soft brush
      dirty = true; schedule();
    }

    // one soft, feathered dab (no hard edge)
    function dab(x, y) {
      var g = mctx.createRadialGradient(x, y, 0, x, y, brush);
      g.addColorStop(0, 'rgba(0,0,0,0.55)');
      g.addColorStop(0.45, 'rgba(0,0,0,0.35)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.beginPath(); mctx.arc(x, y, brush, 0, Math.PI * 2); mctx.fill();
    }
    // continuous stroke: fill the gap between two pointer positions with dabs
    function strokeTo(x, y) {
      if (!last) { dab(x, y); last = { x: x, y: y }; return; }
      var dx = x - last.x, dy = y - last.y, dist = Math.sqrt(dx * dx + dy * dy);
      var stepLen = brush * 0.22, n = Math.max(1, Math.ceil(dist / stepLen));
      for (var i = 1; i <= n; i++) dab(last.x + dx * i / n, last.y + dy * i / n);
      last = { x: x, y: y };
    }
    function render() {
      frameReq = null;
      if (!dirty) return;
      dirty = false;
      pctx.globalCompositeOperation = 'source-over';
      pctx.clearRect(0, 0, cw, ch);
      if (!paintImg.complete || !paintImg.naturalWidth) return;
      pctx.drawImage(paintImg, 0, 0, cw, ch);               // original colours
      pctx.globalCompositeOperation = 'destination-in';     // keep them only where painted
      pctx.drawImage(mask, 0, 0);
      pctx.globalCompositeOperation = 'source-over';
    }
    function schedule() { if (!frameReq) frameReq = requestAnimationFrame(render); }

    function toLocal(e) {
      var r = paintFrame.getBoundingClientRect();
      return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr };
    }
    function paintEvent(e) {
      var list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
      if (!list.length) list = [e];
      for (var i = 0; i < list.length; i++) { var p = toLocal(list[i]); strokeTo(p.x, p.y); }
      dirty = true; schedule();
    }
    function beginStroke(e) {
      clearTimeout(fadeTimer);
      paintCanvas.classList.remove('is-fading');            // painting again cancels a running fade
      painting = true; last = null;
      sizeCanvas();
      paintEvent(e);
    }
    function endStroke() {
      if (!painting) return;
      painting = false; last = null;
      paintCanvas.classList.add('is-fading');               // smooth fade back to black & white
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(function () {
        mctx.clearRect(0, 0, cw, ch);
        dirty = true; render();
        paintCanvas.classList.remove('is-fading');
      }, 720);
    }

    paintFrame.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') beginStroke(e); });
    paintFrame.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { if (!painting) beginStroke(e); else paintEvent(e); }
      else if (painting) { e.preventDefault(); paintEvent(e); }
    });
    paintFrame.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') endStroke(); });
    paintFrame.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      try { paintFrame.setPointerCapture(e.pointerId); } catch (err) {}
      beginStroke(e);
    });
    function touchEnd(e) {
      if (e.pointerType === 'mouse') return;
      try { paintFrame.releasePointerCapture(e.pointerId); } catch (err) {}
      endStroke();
    }
    paintFrame.addEventListener('pointerup', touchEnd);
    paintFrame.addEventListener('pointercancel', touchEnd);
    paintFrame.addEventListener('touchmove', function (e) { if (painting) e.preventDefault(); }, { passive: false });
    paintFrame.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('blur', endStroke);

    window.addEventListener('resize', sizeCanvas);
    if (paintImg.complete) sizeCanvas(); else paintImg.addEventListener('load', sizeCanvas);
    sizeCanvas();
  }

  (function () {   // own scope: nothing here can clash with the hero code above
  /* =========================================================
     9. SECTION 02 — The four doors
     Hover (mouse) or tap (finger) selects a door: it lights up,
     the others dim, and its details appear on the opposite side.
     Click / second tap opens it:
       A. the lever is pressed down          (~260 ms)
       B. the door swings in on its hinges   (~1000 ms)
       C. the camera moves in and through    (~600 + 1100 ms)
       D. the room behind the door appears   (~700 ms)
     ========================================================= */
  var DOORS = {
    web: {
      num: '01', title: 'Website Developer', color: '#2c4f8f', roomBg: '#0b1220',
      quote: '“I use AI, but not at all.”',
      intro: 'Websites and landing pages, designed and built from the first sketch to the live site.',
      points: [
        'Modern, responsive websites tailored to your brand.',
        'Fast delivery without compromising quality.',
        'Seamless experiences across mobile, tablet, and desktop.',
        'Clean layouts, smooth animations, and intuitive navigation.',
        'Performance-focused development and SEO-friendly structure.'
      ]
    },
    photo: {
      num: '02', title: 'Photographer', color: '#5b4d72', roomBg: '#110e17',
      quote: '“Every frame has a story worth telling.”',
      intro: 'Photography with a clear visual direction, from the shoot to the final edit.',
      points: [
        'Creative photography with a clear visual direction.',
        'Professional photo editing and color correction.',
        'Portraits that capture personality and character.',
        'Product and brand photography.',
        'Consistent visual storytelling for social media.'
      ]
    },
    video: {
      num: '03', title: 'Video Editor', color: '#7f9f86', roomBg: '#0c130e',
      quote: '“Turning raw footage into something people remember.”',
      intro: 'Editing that turns raw footage into short, sharp stories.',
      points: [
        'Engaging short-form videos for Reels, TikTok, and Shorts.',
        'Cinematic cuts and seamless transitions.',
        'Professional color grading and visual enhancement.',
        'Motion graphics, captions, and sound design.',
        'Story-driven editing that keeps viewers engaged.'
      ]
    },
    community: {
      num: '04', title: 'Community Moderator', color: '#c0561f', roomBg: '#170d07',
      quote: '“Leading communities, managing campaigns, and turning engagement into results.”',
      intro: 'I managed multiple large-scale online campaigns, including communities with over 6,000 participants, ensuring smooth operations, clear communication, and a positive experience for everyone involved.',
      points: [
        'Large-Scale Campaign Management',
        'Community Leadership',
        'Member Support',
        'Task Coordination',
        'Problem Solving'
      ],
      // text-only room: one figure + the five responsibilities (no project cards)
      stat: { value: '6,000+', caption: 'Community members managed' },
      details: [
        ['Large-Scale Campaign Management', 'Successfully managed campaigns involving 6,000+ participants.'],
        ['Community Leadership', 'Organized and guided large communities while maintaining engagement and structure.'],
        ['Member Support', 'Assisted participants, answered questions, and helped resolve issues efficiently.'],
        ['Task Coordination', 'Ensured campaign tasks were completed smoothly and according to requirements.'],
        ['Problem Solving', 'Handled challenges, maintained order, and kept operations running effectively.']
      ]
    }
  };

  /* Your projects go here. Each item: { title, text, image, link }
     image = path inside images/ (e.g. 'images/projects/site-1.jpg'), link is optional.
     While a list is empty, the room shows elegant empty slots. */
  var PROJECTS = {
    // Website Developer — the only door now; every project lives here. Top 3 first, then the newer ones.
    // fit: 'contain' shows the whole image (used for the square one) over a soft blurred copy of itself.
    web: [
      { title: 'Shaheen Money', textKey: 'work.shaheen', link: 'https://shaheen-money.vercel.app/',
        shot: 'images/projects/shaheen-money.webp', w: 1254, h: 1254, fit: 'contain' },
      { title: 'Hamada', textKey: 'work.hamada', link: 'https://hamada-beta.vercel.app/',
        shot: 'images/projects/hamada.webp', w: 1600, h: 900 },
      { title: 'Rekya', textKey: 'work.rekya', link: 'https://rekya.vercel.app/',
        shot: 'images/projects/rekya.webp', w: 1600, h: 900 },
      { title: 'VODA', textKey: 'work.voda', link: 'https://voda-virid.vercel.app/',
        shot: 'images/projects/voda.webp', w: 1600, h: 900 },
      { title: 'Address Coffee', textKey: 'work.address', link: 'https://peach-five-75.vercel.app/',
        shot: 'images/projects/address-coffee.webp', w: 1600, h: 900 },
      { title: 'Ahmad Alshawabkeh', textKey: 'work.ahmadDoors', link: 'https://ahmadprotofolio.vercel.app/',
        shot: 'images/projects/ahmad-doors.webp', w: 1600, h: 900 },
      { title: 'Ahmad — Portfolio', textKey: 'work.ahmadPortfolio', link: 'https://ahmadprotofolio2.vercel.app/',
        shot: 'images/projects/ahmad-portfolio.webp', w: 1600, h: 900 }
    ],
    // Photographer — no films for now: the room shows a short note instead (room.photoNote)
    photo: [],
    video: [],
    community: []
  };

  var stage = document.querySelector('[data-doors]');
  if (stage) {
    var camera = stage.querySelector('[data-camera]');
    var info = stage.querySelector('.door-info');
    var veil = stage.querySelector('.doors-veil');
    var doorEls = Array.prototype.slice.call(stage.querySelectorAll('.door'));
    var room = document.querySelector('[data-room]');
    var section = stage.closest('.doors-section');
    var activeKey = null, busy = false, openDoor = null, pinned = false;
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, reduceMotion.matches ? Math.min(ms, 60) : ms); }); };
    var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

    // door texts in the current language (Arabic from i18n.js → DOORS_AR)
    function doorText(key) {
      var en = DOORS[key], ar = (window.DOORS_AR || {})[key];
      if (!isAr() || !ar) return en;
      return { num: en.num, color: en.color, roomBg: en.roomBg, title: ar.title, quote: ar.quote, intro: ar.intro, points: ar.points, stat: ar.stat || en.stat, details: ar.details || en.details };
    }
    function renderInfo(key) {
      var d = doorText(key);
      var html = '<h3 class="door-info__title" data-line style="--i:0">' + esc(d.title) + '</h3>' +
                 '<p class="door-info__quote" data-line style="--i:1">' + esc(d.quote) + '</p><ul class="door-info__list">';
      d.points.forEach(function (pt, i) { html += '<li data-line style="--i:' + (i + 2) + '">' + esc(pt) + '</li>'; });
      info.innerHTML = html + '</ul>';
    }

    /* ---- phones: the details open in a gap between / under the door rows ---- */
    var phoneMQ = window.matchMedia('(max-width: 760px)');
    var row = stage.querySelector('.doors-row');
    var gapTop = document.createElement('div'), gapBottom = document.createElement('div');
    gapTop.className = gapBottom.className = 'doors-gap';
    gapTop.setAttribute('data-gap', 'top'); gapBottom.setAttribute('data-gap', 'bottom');
    row.appendChild(gapTop); row.appendChild(gapBottom);
    var infoHome = info.parentNode, infoNext = info.nextSibling;   // where it lives on desktop
    function isPhone() { return phoneMQ.matches; }
    function fitGaps() {
      if (!isPhone()) return;
      [gapTop, gapBottom].forEach(function (g) {
        g.style.height = (activeKey && info.parentNode === g) ? info.offsetHeight + 'px' : '0px';
      });
    }
    function placeInfoForPhone(idx) {
      var target = idx < 2 ? gapTop : gapBottom;
      if (info.parentNode !== target) target.appendChild(info);
      // the notch points at the selected door
      var door = doorEls[idx], r = door.getBoundingClientRect(), rr = row.getBoundingClientRect();
      info.style.setProperty('--notch-x', Math.round(r.left + r.width / 2 - rr.left) + 'px');
      fitGaps();
    }
    function placeInfoForDesktop() {
      if (info.parentNode !== infoHome) infoHome.insertBefore(info, infoNext);
      gapTop.style.height = gapBottom.style.height = '';
      info.style.removeProperty('--notch-x');
    }
    phoneMQ.addEventListener('change', function () {
      if (isPhone()) { if (activeKey) placeInfoForPhone(doorIndex(activeKey)); }
      else placeInfoForDesktop();
    });
    window.addEventListener('resize', function () { if (isPhone() && activeKey) placeInfoForPhone(doorIndex(activeKey)); });
    function doorIndex(key) { for (var i = 0; i < doorEls.length; i++) if (doorEls[i].getAttribute('data-door') === key) return i; return 0; }

    function select(key) {
      if (busy || key === activeKey) return;
      var switching = isPhone() && activeKey && (doorIndex(activeKey) < 2) !== (doorIndex(key) < 2);
      activeKey = key;
      var idx = 0;
      doorEls.forEach(function (el, i) {
        var on = el.getAttribute('data-door') === key;
        el.classList.toggle('is-active', on);
        if (on) idx = i;
      });
      stage.classList.add('has-active');
      info.classList.remove('is-shown');
      renderInfo(key);
      // details on the opposite side of the selected door (the row is mirrored in Arabic)
      var onRight = (idx < 2) !== isAr();
      info.classList.toggle('is-right', onRight);
      info.classList.toggle('is-left', !onRight);
      if (isPhone()) {
        if (switching) {
          // top ↔ bottom: close the old gap while the new one opens, then fade the details in
          gapTop.style.height = gapBottom.style.height = '0px';
          var target = idx < 2 ? gapTop : gapBottom;
          target.appendChild(info);
          void info.offsetWidth;
          placeInfoForPhone(idx);
        } else {
          placeInfoForPhone(idx);
        }
      }
      void info.offsetWidth;
      info.classList.add('is-shown');
    }
    // back to the start: all four doors equal, details faded out. The page does not move.
    function clearSelection() {
      if (busy) return;
      var focused = document.activeElement;
      activeKey = null; pinned = false;
      doorEls.forEach(function (el) { el.classList.remove('is-active'); });
      stage.classList.remove('has-active');
      info.classList.remove('is-shown');
      if (isPhone()) { gapTop.style.height = gapBottom.style.height = '0px'; }   // lower doors slide back up
      if (focused && focused.classList && focused.classList.contains('door__leaf')) focused.blur();
    }

    function renderRoom(key) {
      var d = doorText(key), list = PROJECTS[key] || [];
      room.style.setProperty('--room-bg', d.roomBg);
      room.style.setProperty('--room-color', d.color);
      room.querySelector('[data-room-num]').textContent = t('door.num') + ' ' + d.num;
      room.querySelector('[data-room-title]').textContent = d.title;
      room.querySelector('[data-room-quote]').textContent = d.quote;
      room.querySelector('[data-room-intro]').textContent = d.intro;
      room.querySelector('[data-room-count]').textContent = list.length ? list.length + ' ' + (list.length === 1 ? t('room.projects.one') : t('room.projects.many')) : t('room.soon');
      var html = '';
      var grid = room.querySelector('[data-room-grid]');
      var showcase = list.length && list[0].shot;
      var films = list.length && list[0].kind;
      grid.classList.toggle('room__grid--showcase', !!(showcase || films));
      if (films) {
        list.forEach(function (p, i) {
          var num = (i + 1 < 10 ? '0' : '') + (i + 1);
          var title = t(p.titleKey), sub = t(p.subKey), frame;
          if (p.kind === 'film') {
            frame = '<div class="showcase__media film__frame" data-film>' +
              '<video class="film__video" preload="none" playsinline poster="' + esc(p.poster) + '">' +
                '<source src="' + esc(p.video) + '" type="video/mp4"></video>' +
              '<img class="film__poster" src="' + esc(p.poster) + '" alt="' + esc(title + ' — ' + sub) + '" loading="lazy" decoding="async">' +
              '<button class="film__play" type="button" aria-label="' + esc(t('film.play') + ': ' + title + ' — ' + sub) + '">' +
                '<span class="film__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>' +
                '<span class="film__label">' + esc(t('film.play')) + '</span></button>' +
            '</div>';
          } else {
            frame = '<div class="showcase__media film__frame film--soon">' +
              '<span class="film__grain" aria-hidden="true"></span>' +
              '<span class="film__rec" aria-hidden="true"><i></i>' + esc(t('film.rec')) + '</span>' +
              '<div class="film__soon"><strong>' + esc(t('film.soonBig')) + '</strong><p>' + esc(t('film.soonText')) + '</p></div>' +
              '<span class="film__line" aria-hidden="true"></span>' +
            '</div>';
          }
          html += '<article class="showcase film" data-show>' + frame +
            '<div class="showcase__meta film__meta"><span class="showcase__num">' + num + '</span>' +
            '<div class="showcase__text"><h4>' + esc(title) + '</h4><p class="film__sub">' + esc(sub) + '</p></div></div></article>';
        });
        grid.innerHTML = html;
        setupFilms(grid);
        watchShowcase(grid);
      } else if (showcase) {
        list.forEach(function (p, i) {
          var num = (i + 1 < 10 ? '0' : '') + (i + 1);
          var host = p.link.replace(/^https?:\/\//, '').replace(/\/$/, '');
          html += '<article class="showcase" data-show>' +
            '<a class="showcase__media' + (p.fit === 'contain' ? ' showcase__media--contain' : '') + '" href="' + esc(p.link) + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">' +
              (p.fit === 'contain' ? '<img class="showcase__fill" src="' + esc(p.shot) + '" alt="" aria-hidden="true">' : '') +
              '<img class="showcase__img" src="' + esc(p.shot) + '" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.title) + ' — ' + esc(host) + '" loading="lazy" decoding="async">' +
              '<span class="showcase__missing"><b>' + esc(p.title) + '</b><i>' + esc(t('work.missing')) + '</i></span>' +
            '</a>' +
            '<div class="showcase__meta">' +
              '<span class="showcase__num">' + num + '</span>' +
              '<div class="showcase__text"><h4>' + esc(p.title) + '</h4><p>' + esc(t(p.textKey)) + '</p></div>' +
              '<a class="showcase__link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(t('work.live')) + ' <span aria-hidden="true">↗</span></a>' +
            '</div></article>';
        });
        grid.innerHTML = html;
        // a missing screenshot shows an honest empty frame (no fake preview)
        Array.prototype.forEach.call(grid.querySelectorAll('.showcase__img'), function (img) {
          var mark = function () { img.closest('.showcase__media').classList.add('is-missing'); };
          if (img.complete && !img.naturalWidth) mark(); else img.addEventListener('error', mark);
        });
        watchShowcase(grid);
      } else if (list.length) {
        list.forEach(function (p, i) {
          var media = p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy">' : '';
          var body = '<div class="project-card__body"><strong>' + esc(p.title) + '</strong>' + (p.text ? '<span>' + esc(p.text) + '</span>' : '') + '</div>';
          var inner = '<div class="project-card__media">' + media + '</div>' + body;
          html += p.link
            ? '<a class="project-card" data-rin style="--i:' + (i + 5) + '" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + inner + '</a>'
            : '<article class="project-card" data-rin style="--i:' + (i + 5) + '">' + inner + '</article>';
        });
      } else if (d.details) {
        // Community Moderator: text only — the figure, then the responsibilities
        html = '<div class="room__text" data-rin style="--i:4">' +
          '<div class="room__stat"><strong>' + esc(d.stat.value) + '</strong><span>' + esc(d.stat.caption) + '</span></div>' +
          '<ul class="door-info__list room__points">';
        d.details.forEach(function (it) { html += '<li><strong>' + esc(it[0]) + '</strong>' + esc(it[1]) + '</li>'; });
        html += '</ul></div>';
      } else if (key === 'photo') {
        // Photographer: something new is coming; for now the focus is on websites
        html = '<p class="room__note" data-rin style="--i:5">' + esc(t('room.photoNote')) + '</p>';
      } else if (key === 'video') {
        // Video Editor: no placeholder cards, just a short note
        html = '<p class="room__note" data-rin style="--i:5">' + esc(t('room.videoNote')) + '</p>';
      } else {
        for (var i = 0; i < 3; i++) {
          html += '<div class="project-slot" data-rin style="--i:' + (i + 5) + '"><div class="project-slot__media">' + esc(t('room.slot.media')) + '</div>' +
                  '<div class="project-slot__body"><strong>' + esc(t('room.slot.title')) + ' ' + (i + 1) + '</strong><span>' + esc(t('room.soon')) + '</span></div></div>';
        }
      }
      if (!showcase && !films) grid.innerHTML = html;
      room.querySelector('.room__projects').classList.toggle('room__projects--text', !!d.details);
      var order = ['.room__top', '.room__title', '.room__quote', '.room__intro', '.room__projects-head'];
      order.forEach(function (sel, i) { var el = room.querySelector(sel); el.setAttribute('data-rin', ''); el.style.setProperty('--i', i); });
    }

    // films: poster first, play button starts the real video (with sound, only on click)
    function stopFilms(except) {
      Array.prototype.forEach.call(room.querySelectorAll('.film__video'), function (v) { if (v !== except && !v.paused) v.pause(); });
    }
    function setupFilms(grid) {
      Array.prototype.forEach.call(grid.querySelectorAll('[data-film]'), function (frame) {
        var v = frame.querySelector('video'), btn = frame.querySelector('.film__play');
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          stopFilms(v);
          frame.classList.add('is-started');
          v.controls = true;
          v.preload = 'auto';
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () {});
        });
        v.addEventListener('play', function () { stopFilms(v); frame.classList.add('is-started', 'is-playing'); });
        v.addEventListener('pause', function () { frame.classList.remove('is-playing'); });
        v.addEventListener('ended', function () {
          // back to the thumbnail, ready to play again
          frame.classList.remove('is-started', 'is-playing');
          v.controls = false;
          try { v.currentTime = 0; } catch (err) {}
        });
      });
    }

    // project screenshots: reveal on scroll + a very soft parallax, inside the room
    var showIO = null, parRaf = 0;
    function watchShowcase(grid) {
      if (showIO) showIO.disconnect();
      var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-show]'));
      if (!('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('is-in'); }); return; }
      showIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); showIO.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      cards.forEach(function (c) { showIO.observe(c); });
      parallax();
    }
    function parallax() {
      if (reduceMotion.matches) return;
      var vh = window.innerHeight;
      Array.prototype.forEach.call(room.querySelectorAll('.showcase__media'), function (img) {
        var r = img.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var k = ((r.top + r.height / 2) - vh / 2) / vh;          // 0 at the centre, + below it
        img.style.setProperty('--par', (Math.max(-1, Math.min(1, k)) * -16).toFixed(1) + 'px');
      });
    }
    room.addEventListener('scroll', function () {
      if (parRaf) return;
      parRaf = requestAnimationFrame(function () { parRaf = 0; parallax(); });
    }, { passive: true });

    // camera: geometry is measured ONCE before the camera moves (base), then every
    // camera position is computed from it, so no measurement is ever taken mid-move.
    function measureBase(target) {
      camera.classList.remove('is-moving');
      camera.style.transform = 'none';
      var cam = camera.getBoundingClientRect(), r = target.getBoundingClientRect();
      return { camL: cam.left, camT: cam.top, px: r.left + r.width / 2 - cam.left, py: r.top + r.height / 2 - cam.top, w: r.width, h: r.height };
    }
    // put the base point at the centre of the screen, at scale s
    function aimCamera(base, s, dur, ease) {
      var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      return { tx: cx - base.camL - s * base.px, ty: cy - base.camT - s * base.py, s: s, dur: dur, ease: ease };
    }
    function applyCamera(a, animate) {
      camera.style.setProperty('--cam-dur', a.dur + 'ms');
      camera.style.setProperty('--cam-ease', a.ease);
      camera.classList.toggle('is-moving', !!animate && !reduceMotion.matches);
      camera.style.transform = 'translate3d(' + a.tx.toFixed(1) + 'px,' + a.ty.toFixed(1) + 'px,0) scale(' + a.s.toFixed(3) + ')';
    }

    async function enter(key) {
      if (busy) return;
      busy = true;
      var door = stage.querySelector('.door[data-door="' + key + '"]');
      var d = DOORS[key];
      select(key); activeKey = key; pinned = true;
      openDoor = door;
      stage.classList.add('is-entering');
      section.classList.add('is-entering');
      section.style.setProperty('--room-bg', d.roomBg);
      veil.style.setProperty('--room-bg', d.roomBg);

      // bring the whole section into view and hold the page still during the scene
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (Math.abs(window.scrollY - top) > 2) {
        window.scrollTo({ top: top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        await wait(Math.min(650, 250 + Math.abs(window.scrollY - top) * 0.6));
        window.scrollTo(0, top);
      }
      root.classList.add('doors-locked', 'doors-scene');

      // A. press the handle
      door.classList.add('is-pressing');
      await wait(280);
      // B. the door swings inward on its hinges; the lever comes back up as it opens
      door.classList.add('is-open');
      setTimeout(function () { door.classList.remove('is-pressing'); }, reduceMotion.matches ? 0 : 420);
      // C1. the camera starts walking towards the doorway while the door opens
      var opening = door.querySelector('.door__opening');
      var vh = window.innerHeight, vw = window.innerWidth;
      var base = measureBase(opening);
      var near = aimCamera(base, Math.min(2.2, (vh * 0.78) / base.h), 950, 'cubic-bezier(.45, 0, .25, 1)');
      void camera.offsetWidth;
      requestAnimationFrame(function () { applyCamera(near, true); });
      await wait(980);
      // C2. ... and through it: the dark doorway fills the screen
      var through = Math.max((vh * 2.6) / base.h, (vw * 2.2) / base.w);
      applyCamera(aimCamera(base, through, 1100, 'cubic-bezier(.7, 0, .84, .2)'), true);
      setTimeout(function () { veil.classList.remove('is-off'); veil.classList.add('is-on'); }, reduceMotion.matches ? 0 : 650);
      await wait(1120);

      // D. inside: the room of this discipline
      renderRoom(key);
      room.hidden = false;
      room.scrollTop = 0;
      room.classList.remove('is-out', 'is-ready');
      void room.offsetWidth;
      room.classList.add('is-in');
      await wait(120);
      room.classList.add('is-ready');
      try { room.focus({ preventScroll: true }); } catch (e) { room.focus(); }
      busy = false;
    }

    async function leave() {
      stopFilms(null);
      if (busy || room.hidden) return;
      busy = true;
      room.classList.remove('is-ready');
      room.classList.add('is-out');
      await wait(300);
      room.hidden = true;
      room.classList.remove('is-in', 'is-out');
      // walk back out: the camera pulls back while the door closes behind us
      root.classList.remove('doors-scene');
      veil.classList.remove('is-on'); veil.classList.add('is-off');
      applyCamera({ tx: 0, ty: 0, s: 1, dur: 1150, ease: 'cubic-bezier(.2, .7, .2, 1)' }, true);
      var door = openDoor;
      setTimeout(function () { if (door) door.classList.remove('is-open'); }, reduceMotion.matches ? 0 : 450);
      await wait(1200);
      camera.classList.remove('is-moving');
      camera.style.transform = '';
      veil.classList.remove('is-off');
      stage.classList.remove('is-entering');
      section.classList.remove('is-entering');
      root.classList.remove('doors-locked');
      busy = false;
      if (door) { var leaf = door.querySelector('.door__leaf'); try { leaf.focus({ preventScroll: true }); } catch (e) { leaf.focus(); } }
      openDoor = null;
    }

    doorEls.forEach(function (el) {
      var key = el.getAttribute('data-door');
      var leaf = el.querySelector('.door__leaf');
      // mouse: hovering previews a door, as long as no door has been clicked (pinned)
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !pinned && Date.now() > hoverPausedUntil) select(key); });
      // keyboard focus selects; focus caused by a tap/click must not (the click decides)
      leaf.addEventListener('focus', function () {
        var kb = true;
        try { kb = leaf.matches(':focus-visible'); } catch (e) {}
        if (kb) select(key);
      });
      leaf.addEventListener('click', function (e) {
        if (busy) return;
        if (e.detail === 0) { enter(key); return; }          // Enter / Space on the keyboard opens directly
        // phones: tap selects, tapping the same door again closes it ("Tap to enter" opens it)
        if (isPhone()) {
          if (pinned && activeKey === key) {
            // the "Tap to enter" label sits on the door: a tap on it opens the door
            var pr = el.querySelector('.door__enter').getBoundingClientRect(), pad = 8;
            if (e.clientX >= pr.left - pad && e.clientX <= pr.right + pad && e.clientY >= pr.top - pad && e.clientY <= pr.bottom + pad) { enter(key); return; }
            clearSelection(); return;
          }
          select(key); pinned = true;
          return;
        }
        // desktop: the first click selects and pins the door, a second one on the same door opens it
        if (pinned && activeKey === key) { enter(key); return; }
        select(key); pinned = true;
      });
      el.querySelector('.door__enter').addEventListener('click', function (e) { e.stopPropagation(); enter(key); });
    });
    stage.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !pinned) clearSelection(); });

    // language switched: re-write whatever is on screen
    document.addEventListener('langchange', function () {
      if (activeKey && !busy) {
        var k = activeKey, keepPinned = pinned;
        activeKey = null;                                   // force a re-render
        select(k); pinned = keepPinned;
        requestAnimationFrame(fitGaps);
      }
      if (!room.hidden && openDoor) {
        renderRoom(openDoor.getAttribute('data-door'));
        room.classList.add('is-ready');
      }
    });

    // other parts of the page (e.g. "See my work") can ask for the default state
    // (hover previews pause briefly, so doors that scroll under a resting mouse don't light up)
    var hoverPausedUntil = 0;
    document.addEventListener('doors:reset', function () { hoverPausedUntil = Date.now() + 1600; clearSelection(); });

    // Click / tap anywhere outside the selected door → back to all four doors.
    // Doors handle their own clicks (another door = switch), and the details panel stays open when clicked.
    document.addEventListener('click', function (e) {
      if (!activeKey || busy || !room.hidden) return;
      var t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('.door') || t.closest('.door-info')) return;
      clearSelection();
    });

    // Inside a door: no back button. Click / tap outside the content (or press Esc) to return.
    room.addEventListener('click', function (e) {
      if (busy) return;
      var t = e.target;
      // text and real project cards stay; empty space and empty project slots count as outside
      if (t.closest('.room__title, .room__quote, .room__intro, .room__projects-head h3, .project-card, .showcase__media, .showcase__text, video, a, button')) return;
      leave();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!room.hidden) leave();
      else if (activeKey) clearSelection();
    });

    // menu links (#web, #photo, …) scroll to the doors and select that door
    function fromHash() {
      var k = location.hash.replace('#', '');
      if (DOORS[k]) { section.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' }); setTimeout(function () { select(k); pinned = true; }, 500); }
    }
    window.addEventListener('hashchange', fromHash);


    if (location.hash) fromHash();
  }

  })();

  /* ---------- Header tone: dark glass bar over any dark section ---------- */
  var headerBar = document.querySelector('.site-header');
  var darkSections = Array.prototype.slice.call(document.querySelectorAll('[data-dark-section]'));
  function headerTone() {
    var h = headerBar ? headerBar.offsetHeight : 70, on = false;
    darkSections.forEach(function (sec) { var r = sec.getBoundingClientRect(); if (r.top <= h && r.bottom > h) on = true; });
    root.classList.toggle('header-dark', on);
  }
  window.addEventListener('scroll', headerTone, { passive: true });
  window.addEventListener('resize', headerTone);
  headerTone();

  (function () {   // own scope for the timeline
  /* =========================================================
     10. SECTION 03 — Let's go back in time
     Everything follows the real scroll position (both ways):
     the milestone crossing the reading line becomes active →
     the year rolls (only the digits that change), the date and
     counter update, the dot travels along the rail, and the
     background eases to that milestone's tone.
     ========================================================= */
  var story = document.querySelector('.story');
  if (story) {
    var stones = Array.prototype.slice.call(story.querySelectorAll('.milestone'));
    var yearEl = story.querySelector('[data-year-display]');
    var dateEl = story.querySelector('[data-date-display]');
    var countEl = story.querySelector('[data-count]');
    var barEl = story.querySelector('[data-bar]');
    var rail = story.querySelector('.story__rail');
    var ticks = story.querySelector('.story__ticks');
    var leftCol = story.querySelector('.story__left');
    var current = -1, digits = [], queued = false;

    // build the odometer: one rolling strip 0–9 per digit
    function buildYear(year) {
      yearEl.textContent = '';
      digits = String(year).split('').map(function (ch) {
        var win = document.createElement('span'); win.className = 'digit';
        var strip = document.createElement('span'); strip.className = 'digit__strip';
        for (var n = 0; n <= 9; n++) { var d = document.createElement('span'); d.textContent = n; strip.appendChild(d); }
        win.appendChild(strip); yearEl.appendChild(win);
        strip.style.transform = 'translateY(' + (-parseInt(ch, 10)) + 'em)';
        return { win: win, strip: strip, value: parseInt(ch, 10) };
      });
    }
    function setYear(year) {
      String(year).split('').forEach(function (ch, i) {
        var d = digits[i], v = parseInt(ch, 10);
        if (!d || d.value === v) return;
        d.value = v;
        d.win.classList.add('is-rolling');
        d.strip.style.transform = 'translateY(' + (-v) + 'em)';
        setTimeout(function () { d.win.classList.remove('is-rolling'); }, 900);
      });
    }
    buildYear(stones[0].getAttribute('data-year'));

    function dateText(m) {
      var d = m.getAttribute('data-date'), k = 'date.' + d;
      return isAr() && t(k) !== k ? t(k) : d;
    }
    document.addEventListener('langchange', function () { if (current >= 0) dateEl.textContent = dateText(stones[current]); });
    function activate(i) {
      if (i === current) return;
      var first = current === -1;
      current = i;
      var m = stones[i];
      stones.forEach(function (el, k) {
        el.classList.toggle('is-active', k === i);
        el.classList.toggle('is-past', k < i);
      });
      setYear(m.getAttribute('data-year'));
      countEl.textContent = String(i + 1).padStart(2, '0');
      // date label fades out and back in with the new text
      var date = dateText(m);
      if (first || reduceMotion.matches) dateEl.textContent = date;
      else {
        dateEl.classList.add('is-swapping');
        setTimeout(function () { dateEl.textContent = date; dateEl.classList.remove('is-swapping'); }, 220);
      }
      story.style.setProperty('--tl-bg', m.getAttribute('data-bg'));
      story.style.setProperty('--tl-glow', m.getAttribute('data-glow'));
    }

    function update() {
      queued = false;
      var vh = window.innerHeight;
      // the "reading line": a bit above the middle (under the sticky year bar on phones)
      var mobile = window.matchMedia('(max-width: 960px)').matches;
      var ref = mobile ? (leftCol.getBoundingClientRect().bottom + (vh - leftCol.getBoundingClientRect().bottom) * 0.32) : vh * 0.45;
      var tops = stones.map(function (el) { return el.getBoundingClientRect().top; });
      var idx = 0;
      for (var i = 0; i < tops.length; i++) if (tops[i] <= ref) idx = i;
      activate(idx);
      // continuous progress through the timeline (0 → 1)
      var p = (ref - tops[0]) / Math.max(1, tops[tops.length - 1] - tops[0]);
      p = Math.max(0, Math.min(1, p));
      barEl.style.setProperty('--p', p.toFixed(4));
      if (ticks) story.style.setProperty('--tick-rot', (p * 90).toFixed(2) + 'deg');
      // the glowing dot sits where the reading line crosses the rail
      var rr = rail.getBoundingClientRect();
      var y = Math.max(0, Math.min(rr.height, ref - rr.top));
      rail.style.setProperty('--dot-y', y.toFixed(1) + 'px');
    }
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // only do work while the section is near the screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) onScroll(); }, { rootMargin: '200px 0px' }).observe(story);
    }
    update();
  }
  })();

  /* =========================================================
     11. Closing section + contact page
     ========================================================= */
  (function () {
    // ---- contact links (from CONTACT above; empty = "soon", not clickable) ----
    function contactHref(kind, v) {
      if (!v) return '';
      if (kind === 'email') return 'mailto:' + v;
      if (kind === 'whatsapp') return 'https://wa.me/' + String(v).replace(/\D/g, '');
      return v;
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-contact]'), function (a) {
      var kind = a.getAttribute('data-contact'), href = contactHref(kind, CONTACT[kind]);
      if (href) {
        a.href = href;
        if (kind !== 'email') { a.target = '_blank'; a.rel = 'noopener'; }
      } else {
        a.removeAttribute('href');
        a.classList.add('is-missing');
        a.setAttribute('aria-disabled', 'true');
        a.title = 'Coming soon';
      }
    });
    function soonLabels() {
      Array.prototype.forEach.call(document.querySelectorAll('[data-contact].is-missing'), function (a) {
        a.setAttribute('data-soon', t('contact.soon'));
        a.title = t('room.soon');
      });
    }
    soonLabels();
    document.addEventListener('langchange', soonLabels);

    // ---- local time in the footer ----
    var mirror = document.querySelector('[data-clock-mirror]');
    if (mirror) {
      var tick = function () {
        try { mirror.textContent = new Intl.DateTimeFormat(isAr() ? 'ar-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Berlin' }).format(new Date()); }
        catch (e) { mirror.textContent = new Date().toTimeString().slice(0, 5); }
      };
      tick(); setInterval(tick, 15000);
      document.addEventListener('langchange', tick);
    }

    // ---- reveal on scroll (plays once) ----
    var revealEls = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
      Array.prototype.forEach.call(revealEls, function (el) { ro.observe(el); });
    } else {
      Array.prototype.forEach.call(revealEls, function (el) { el.classList.add('is-in'); });
    }

    // ---- "See my work": smooth to the top of the doors, all four in their default state ----
    Array.prototype.forEach.call(document.querySelectorAll('[data-see-work]'), function (btn) {
      btn.addEventListener('click', function (e) {
        var target = document.getElementById('work');
        if (!target) return;
        e.preventDefault();
        document.dispatchEvent(new CustomEvent('doors:reset'));
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      });
    });

    // ---- project inquiry form ----
    var form = document.querySelector('[data-inquiry]');
    if (!form) return;
    var statusEl = form.querySelector('[data-form-status]');
    var submitBtn = form.querySelector('[data-submit]');
    var sent = document.querySelector('[data-sent]');
    var sending = false, tried = false, sentWho = null;
    // success message, written in the current language (text only — no HTML from the visitor)
    function renderSent() {
      if (!sentWho) return;
      sent.querySelector('[data-sent-title]').textContent = t('sent.title', { name: sentWho.name ? (isAr() ? ' ' : ', ') + sentWho.name : '' });
      var p = sent.querySelector('[data-sent-text]'), parts = t('sent.text').split('{email}');
      p.textContent = '';
      p.appendChild(document.createTextNode(parts[0]));
      var b = document.createElement('strong'); b.textContent = sentWho.email; b.dir = 'ltr'; p.appendChild(b);
      p.appendChild(document.createTextNode(parts[1] || ''));
    }
    document.addEventListener('langchange', function () {
      if (tried) rules.forEach(function (r) { check(r); });
      if (lastStatus) setStatus(lastStatus.key, lastStatus.vars, lastStatus.err);
      if (!sending) form.querySelector('[data-submit-label]').textContent = t('form.send');
      if (!sent.hidden) renderSent();
    });
    form.querySelector('[data-submit-label]').textContent = t('form.send');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var rules = [
      { name: 'name', field: form.querySelector('#f-name'), test: function (v) { return v.trim().length >= 2; }, msg: function () { return t('form.err.name'); } },
      { name: 'email', field: form.querySelector('#f-email'), test: function (v) { return v.trim() !== '' && EMAIL_RE.test(v.trim()); },
        msg: function (v) { return v.trim() === '' ? t('form.err.emailEmpty') : t('form.err.emailBad'); } },
      { name: 'service', group: true, test: function () { return !!form.querySelector('input[name="service"]:checked'); }, msg: function () { return t('form.err.service'); } },
      { name: 'message', field: form.querySelector('#f-message'), test: function (v) { return v.trim().length >= 10; },
        msg: function (v) { return v.trim() === '' ? t('form.err.messageEmpty') : t('form.err.messageShort'); } }
    ];
    function boxFor(r) { return r.group ? form.querySelector('input[name="service"]').closest('.field') : r.field.closest('.field'); }
    function check(r) {
      var v = r.group ? '' : r.field.value, ok = r.test(v), box = boxFor(r);
      var err = box.querySelector('.field__error');
      box.classList.toggle('is-invalid', !ok);
      if (r.field) r.field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      err.textContent = ok ? '' : (typeof r.msg === 'function' ? r.msg(v) : r.msg);
      return ok;
    }
    rules.forEach(function (r) {
      var els = r.group ? form.querySelectorAll('input[name="service"]') : [r.field];
      Array.prototype.forEach.call(els, function (el) {
        el.addEventListener(r.group ? 'change' : 'input', function () { if (tried) check(r); });
        if (!r.group) el.addEventListener('blur', function () { if (tried || el.value) check(r); });
      });
    });

    var lastStatus = null;                                   // { key, vars } so it can be re-translated
    function setStatus(key, vars, isError) {
      lastStatus = key ? { key: key, vars: vars, err: isError } : null;
      statusEl.textContent = key ? t(key, vars) : '';
      statusEl.classList.toggle('is-error', !!isError);
    }
    function setSending(on) {
      sending = on;
      form.classList.toggle('is-sending', on);
      submitBtn.disabled = on;
      submitBtn.setAttribute('aria-busy', on ? 'true' : 'false');
      form.querySelector('[data-submit-label]').textContent = on ? t('form.sending') : t('form.send');
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (sending) return;                                   // no double submissions
      tried = true;
      setStatus(null);
      var firstBad = null;
      rules.forEach(function (r) { if (!check(r) && !firstBad) firstBad = r; });
      if (firstBad) {
        var focusEl = firstBad.group ? form.querySelector('input[name="service"]') : firstBad.field;
        boxFor(firstBad).scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
        try { focusEl.focus({ preventScroll: true }); } catch (err) { focusEl.focus(); }
        return;
      }
      // Honest: if no inbox is connected yet, say so — never fake a success.
      if (!CONTACT.formEndpoint) {
        setStatus('form.notConnected', null, true);
        return;
      }
      setSending(true);
      try {
        var res = await fetch(CONTACT.formEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        var data = null;
        try { data = await res.json(); } catch (err) {}
        if (!res.ok) {
          var why = data && data.errors && data.errors.length ? data.errors.map(function (x) { return x.message; }).join(' ') : '';
          throw new Error(why || 'server');
        }
        // confirmed delivery → success state
        sentWho = { name: form.querySelector('#f-name').value.trim().split(' ')[0], email: form.querySelector('#f-email').value.trim() };
        renderSent();
        form.hidden = true;
        sent.hidden = false;
        try { sent.focus({ preventScroll: true }); } catch (err) {}
        sent.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
        form.reset(); tried = false;
      } catch (err) {
        var offline = err instanceof TypeError;               // network failure
        if (offline) setStatus('form.offline', null, true);
        else setStatus('form.failed', { why: err.message && err.message !== 'server' ? ' (' + err.message + ')' : '' }, true);
      } finally {
        setSending(false);
      }
    });

    var again = document.querySelector('[data-send-another]');
    if (again) again.addEventListener('click', function () {
      sent.hidden = true; form.hidden = false; setStatus(null);
      form.querySelector('#f-name').focus();
    });
  })();
})();
