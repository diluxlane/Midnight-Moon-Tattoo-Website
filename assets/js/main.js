(function () {
  var staticMode = /[?&]static/.test(location.search);
  var reduced = staticMode || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) document.documentElement.classList.add('reduced');
  var hasGSAP0 = typeof gsap !== 'undefined';
  if (reduced || !hasGSAP0) document.documentElement.classList.remove('motion');
  var hasGSAP = typeof gsap !== 'undefined';
  if (hasGSAP && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

  /* loader */
  var loader = document.getElementById('loader');
  if (staticMode && loader) { loader.style.display = 'none'; document.documentElement.classList.add('static'); }
  var bar = loader ? loader.querySelector('.bar') : null;
  var introDone = false;
  function finishLoader() {
    if (loader) loader.classList.add('done');
    if (!introDone) { introDone = true; heroIntro(); }
  }
  window.addEventListener('load', function () {
    if (hasGSAP && !reduced && bar) {
      gsap.to(bar, { width: '100%', duration: 0.55, ease: 'power2.out', onComplete: finishLoader });
      setTimeout(function () { if (loader && !loader.classList.contains('done')) finishLoader(); }, 1600);
    } else {
      finishLoader();
    }
  });
  setTimeout(function () { if (loader && !loader.classList.contains('done')) finishLoader(); }, 3000);

  /* lenis smooth scroll */
  var lenis = null;
  if (typeof Lenis !== 'undefined' && !reduced) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', function () { if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update(); });
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: -80, duration: 1.2 });
      });
    });
  }

  /* header */
  var head = document.getElementById('head');
  var lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (head) {
      head.classList.toggle('solid', y > 24);
      if (y > lastY && y > 220) head.classList.add('hide'); else head.classList.remove('hide');
    }
    lastY = y;
  }, { passive: true });

  /* mobile drawer */
  var burger = document.getElementById('burger'), drawer = document.getElementById('drawer');
  if (burger && drawer) {
    burger.addEventListener('click', function () {
      var open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
      if (lenis) open ? lenis.stop() : lenis.start();
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        drawer.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        if (lenis) lenis.start();
      });
    });
  }

  /* nav dropdowns */
  document.querySelectorAll('.has-menu').forEach(function (m) {
    var btn = m.querySelector('button');
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = m.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.querySelectorAll('.has-menu').forEach(function (o) { if (o !== m) o.classList.remove('open'); });
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-menu')) document.querySelectorAll('.has-menu').forEach(function (o) { o.classList.remove('open'); });
  });

  /* accordions + faq */
  function bindAcc(rootSel, btnSel, bodySel, itemSel) {
    document.querySelectorAll(rootSel).forEach(function (root) {
      root.querySelectorAll(itemSel).forEach(function (item) {
        var btn = item.querySelector(btnSel), body = item.querySelector(bodySel);
        function set(open) {
          item.classList.toggle('open', open);
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          body.style.height = open ? body.scrollHeight + 'px' : '0px';
        }
        if (item.classList.contains('open')) { body.style.height = 'auto'; body.style.height = body.scrollHeight + 'px'; }
        btn.addEventListener('click', function () {
          var open = !item.classList.contains('open');
          root.querySelectorAll(itemSel).forEach(function (o) { if (o !== item) { o.classList.remove('open'); o.querySelector(bodySel).style.height = '0px'; } });
          set(open);
          if (open) setTimeout(function () { body.style.height = body.scrollHeight + 'px'; }, 420);
        });
        window.addEventListener('resize', function () { if (item.classList.contains('open')) body.style.height = body.scrollHeight + 'px'; });
      });
    });
  }
  bindAcc('[data-acc]', '.acc-btn', '.acc-body', '.acc-item');
  bindAcc('[data-faq]', '.faq-q', '.faq-a', '.faq-item');

  /* carousel */
  document.querySelectorAll('[data-carousel]').forEach(function (car) {
    var track = car.querySelector('.car-track');
    var step = function () { var i = track.querySelector('.car-item'); return i ? i.getBoundingClientRect().width + 16 : 300; };
    var prev = car.querySelector('.prev'), next = car.querySelector('.next');
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
  });

  /* modals */
  function openModal(m) { if (!m) return; m.classList.add('open'); document.body.style.overflow = 'hidden'; if (lenis) lenis.stop(); }
  function closeModal(m) { if (!m) return; m.classList.remove('open'); document.body.style.overflow = ''; if (lenis) lenis.start(); var v = m.querySelector('video'); if (v) v.pause(); }
  document.querySelectorAll('[data-credit]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      openModal(document.getElementById('credits'));
    });
  });
  var credits = document.getElementById('credits');
  var cBtn = document.getElementById('credits-open');
  if (cBtn) cBtn.addEventListener('click', function () { openModal(credits); });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeModal(b.closest('.modal')); }); });
  document.querySelectorAll('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(m); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(closeModal);
  });
  var vModal = document.getElementById('video-modal');
  document.querySelectorAll('[data-video]').forEach(function (el) {
    function go() {
      if (!vModal) return;
      openModal(vModal);
      var v = vModal.querySelector('video');
      if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
    el.addEventListener('click', go);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  if (vModal) {
    var vEl = vModal.querySelector('video');
    if (vEl) vEl.addEventListener('error', function () { vEl.style.display = 'none'; });
    var srcEl = vModal.querySelector('source');
    if (srcEl) srcEl.addEventListener('error', function () { if (vEl) vEl.style.display = 'none'; });
  }

  /* demo forms */
  document.querySelectorAll('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = f.querySelector('[data-note]') || f.querySelector('.form-note');
      if (note) { note.textContent = 'Concept site: your enquiry was not sent. In the real studio this goes straight to the front desk.'; note.style.color = 'var(--orange)'; }
      f.reset();
    });
  });

  /* hero intro + scroll reveals */
  function heroIntro() {
    if (!hasGSAP || reduced) return;
    var lines = document.querySelectorAll('.hero-title .hl');
    if (lines.length) {
      gsap.set(lines, { yPercent: 108, opacity: 0 });
      gsap.to(lines, { yPercent: 0, opacity: 1, duration: 1.15, ease: 'expo.out', stagger: 0.07, delay: 0.1 });
    }
    var fade = document.querySelectorAll('.hero-assoc, .hero-side, .hero-video, .hero-badge, .hero-year');
    if (fade.length) gsap.fromTo(fade, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.45 });
    var hm = document.querySelector('.hero-media img');
    if (hm) gsap.from(hm, { scale: 1.08, duration: 1.8, ease: 'power3.out' });
    initScroll();
  }
  var scrollReady = false;
  function revealAll() {
    document.querySelectorAll('.rv').forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
  }
  function initScroll() {
    if (scrollReady || !hasGSAP || reduced) return;
    scrollReady = true;
    try { scrollBuild(); } catch (e) { revealAll(); }
  }
  function scrollBuild() {
    /* per-element depth pass: split headings, staggered children */
    function words(el) {
      var nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        if (!node.nodeValue.trim()) return;
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(function (tok) {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
          var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = tok; frag.appendChild(sp);
        });
        node.parentNode.replaceChild(frag, node);
      });
      return el.querySelectorAll('.w');
    }
    document.querySelectorAll('h2.rv, h3.rv').forEach(function (h) {
      var ws = words(h);
      if (!ws.length) return;
      h.setAttribute('data-split', '1');
      gsap.set(h, { opacity: 1, y: 0 });
      gsap.from(ws, {
        yPercent: 105, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.028,
        scrollTrigger: { trigger: h, start: 'top 86%', once: true }
      });
    });
    document.querySelectorAll('.rv').forEach(function (el) {
      if (el.hasAttribute('data-split')) return;
      var kids = Array.prototype.slice.call(el.children);
      if (kids.length < 2 || kids.some(function (k) { return k.classList.contains('rv'); })) return;
      var cls = kids[0].className;
      if (!cls || kids.some(function (k) { return k.className !== cls; })) return;
      gsap.set(el, { opacity: 1, y: 0 });
      gsap.from(kids, {
        y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true }
      });
    });
    document.querySelectorAll('.rv').forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.85, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 72%', once: true }
      });
    });
    document.querySelectorAll('.frame img, .siren-img img, .video-wrap img').forEach(function (img) {
      gsap.fromTo(img, { clipPath: 'inset(12% 12% 12% 12% round 18px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.3, ease: 'power4.inOut',
        scrollTrigger: { trigger: img, start: 'top 78%', once: true }
      });
    });
    var heroImg = document.querySelector('.hero-media img');
    if (heroImg) {
      gsap.to(heroImg, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    var acImg = document.querySelector('.ac-band img');
    if (acImg) {
      gsap.fromTo(acImg, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.ac-band', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
    if (typeof ScrollTrigger !== 'undefined') {
      window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    }
  }
  if (reduced || !hasGSAP) { document.querySelectorAll('.rv').forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; }); }
  if (document.readyState === 'complete') { setTimeout(function () { if (!scrollReady) heroIntro(); }, 60); }
})();
