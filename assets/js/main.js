'use strict';

(function () {
  var root = document.documentElement;
  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Preloader ---------- */
  body.classList.add('is-loading');
  var started = Date.now();
  var loadedOnce = false;
  function finishLoading() {
    if (loadedOnce) return;
    loadedOnce = true;
    var wait = Math.max(0, 700 - (Date.now() - started));
    setTimeout(function () {
      body.classList.remove('is-loading');
      body.classList.add('loaded');
      runCounters($$('.hero .count'));
      startTyping();
    }, reduce ? 0 : wait);
  }
  if (document.readyState === 'complete') finishLoading();
  else window.addEventListener('load', finishLoading);
  setTimeout(finishLoading, 2500); // never block on slow fonts

  /* ---------- Theme ---------- */
  var themeBtn = $('#themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
  });

  /* ---------- Mobile menu ---------- */
  var navToggle = $('#navToggle');
  var navLinks = $('#navLinks');
  function setMenu(open) {
    navLinks.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () { setMenu(!navLinks.classList.contains('is-open')); });
    navLinks.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Scroll: progress bar, nav state, timeline ---------- */
  var nav = $('.nav');
  var progress = $('#progress');
  var timeline = $('#timeline');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 20);
      var menuOpen = navLinks && navLinks.classList.contains('is-open');
      nav.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 400);
    }
    if (timeline) {
      var r = timeline.getBoundingClientRect();
      var p = (window.innerHeight * 0.6 - r.top) / r.height;
      timeline.style.setProperty('--tl', Math.min(1, Math.max(0, p)).toFixed(3));
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Footer year ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Typing roles ---------- */
  var roles = ['Laravel Backend Engineer', 'REST API Developer', 'Full-Stack Developer', 'Front-end Developer', 'Mobile App Developer', 'Data Engineer', 'LLM / AI Engineer'];
  var typedEl = $('#typed');
  var typingStarted = false;
  function startTyping() {
    if (!typedEl || typingStarted || reduce) return;
    typingStarted = true;
    var i = 0, chars = roles[0].length, deleting = true;
    function tick() {
      var word = roles[i];
      if (deleting) {
        chars--;
        if (chars <= 0) { deleting = false; i = (i + 1) % roles.length; word = roles[i]; }
      } else {
        chars++;
        if (chars >= word.length) { typedEl.textContent = word; deleting = true; return setTimeout(tick, 1900); }
      }
      typedEl.textContent = roles[i].slice(0, Math.max(chars, 0));
      setTimeout(tick, deleting ? 38 : 75);
    }
    setTimeout(tick, 2200);
  }

  /* ---------- Counters ---------- */
  function runCounters(list) {
    list.forEach(function (el) {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      var to = parseInt(el.getAttribute('data-to'), 10) || 0;
      if (reduce) { el.textContent = String(to); return; }
      var start = null, dur = 1800;
      function step(t) {
        if (!start) start = t;
        var k = Math.min(1, (t - start) / dur);
        var eased = 1 - Math.pow(1 - k, 4);
        el.textContent = String(Math.round(to * eased));
        if (k < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    });
  }

  /* ---------- Reveal on scroll (staggered) ---------- */
  var reveals = $$('.reveal');
  function show(el) {
    var siblings = $$('.reveal', el.parentElement).filter(function (s) { return s.parentElement === el.parentElement; });
    var idx = Math.max(0, siblings.indexOf(el));
    var delay = reduce ? 0 : Math.min(idx, 6) * 90;
    el.style.transitionDelay = delay + 'ms';
    el.classList.add('is-visible');
    runCounters($$('.count', el));
    // Hand transitions back to the component once the entrance has finished.
    setTimeout(function () { el.style.transitionDelay = ''; el.classList.remove('reveal'); }, delay + 1200);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });

    // Active nav link
    var links = {};
    $$('.nav__links a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !links[e.target.id]) return;
        Object.keys(links).forEach(function (k) { links[k].classList.remove('is-active'); });
        links[e.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  } else {
    reveals.forEach(show);
  }

  /* ---------- Code tabs (accessible: click + arrow keys) ---------- */
  var tabs = $$('.codebox__tab');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (j === null) return;
      e.preventDefault();
      selectTab(tabs[(j + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- ERP dashboard language switch ---------- */
  var langBtns = $$('[data-erp-lang]');
  langBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lang = btn.getAttribute('data-erp-lang');
      langBtns.forEach(function (b) { var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      $$('[data-erp-shot]').forEach(function (img) { img.classList.toggle('is-on', img.getAttribute('data-erp-shot') === lang); });
    });
  });

  /* ---------- Project filters ---------- */
  var filters = $$('.filter');
  var projects = $$('#projectGrid .project');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', String(b === btn)); });
      projects.forEach(function (p) {
        var match = f === 'all' || (' ' + p.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') !== -1;
        p.classList.toggle('is-hidden', !match);
        p.classList.remove('is-entering');
        if (match) { void p.offsetWidth; p.classList.add('is-entering'); }
      });
    });
  });

  if (reduce || !finePointer) return;

  /* ---------- Pointer effects (desktop only) ---------- */
  body.classList.add('has-pointer');

  // Cursor glow
  var glow = $('#cursorGlow');
  var gx = innerWidth / 2, gy = innerHeight / 2, cx = gx, cy = gy;
  var dot = $('#cursorDot');
  var ring = $('#cursorRing');
  var rx = gx, ry = gy;
  var hoverSel = 'a, button, .filter, .spotlight, .tilt, .tags li';
  window.addEventListener('pointermove', function (e) {
    gx = e.clientX; gy = e.clientY;
    body.classList.remove('cursor-out');
    if (dot) dot.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
  }, { passive: true });
  document.addEventListener('pointerover', function (e) {
    if (ring) ring.classList.toggle('is-hover', !!(e.target.closest && e.target.closest(hoverSel)));
  });
  document.addEventListener('pointerdown', function () { if (ring) ring.classList.add('is-down'); });
  document.addEventListener('pointerup', function () { if (ring) ring.classList.remove('is-down'); });
  document.documentElement.addEventListener('mouseleave', function () { body.classList.add('cursor-out'); });
  (function loop() {
    cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12;
    rx += (gx - rx) * 0.22; ry += (gy - ry) * 0.22;
    if (glow) glow.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    if (ring) ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    window.requestAnimationFrame(loop);
  })();

  // Spotlight cards
  $$('.spotlight').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // 3D tilt
  $$('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (el.classList.contains('reveal')) return;
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateX(' + (-y * 8).toFixed(2) + 'deg) rotateY(' + (x * 10).toFixed(2) + 'deg) translateY(-4px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  // Magnetic buttons
  $$('.magnetic').forEach(function (btn) {
    btn.addEventListener('pointermove', function (e) {
      var r = btn.getBoundingClientRect();
      var x = e.clientX - r.left - r.width / 2;
      var y = e.clientY - r.top - r.height / 2;
      btn.style.transform = 'translate(' + (x * 0.18).toFixed(1) + 'px,' + (y * 0.3).toFixed(1) + 'px)';
    });
    btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
  });

  // Hero parallax
  var visual = $('.hero__visual');
  var hero = $('.hero');
  if (visual && hero) {
    hero.addEventListener('pointermove', function (e) {
      var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      $$('.orbit, .float-card', visual).forEach(function (el, i) {
        var d = (i % 3 + 1) * 10;
        el.style.translate = (x * d).toFixed(1) + 'px ' + (y * d).toFixed(1) + 'px';
      });
    });
  }
})();
