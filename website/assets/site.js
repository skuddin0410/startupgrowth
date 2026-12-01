/* Startup Growth Magazine — shared page behaviour: menu, newsletter forms, search. */
(function () {
  'use strict';

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('mainnav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Newsletter forms. With no provider configured, show a friendly message instead of posting nowhere.
  document.querySelectorAll('form.nl-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var msg = form.querySelector('.nl-msg');
      if (!form.getAttribute('action')) {
        e.preventDefault();
        if (msg) msg.textContent = 'Thanks! Sign-ups open soon. (Newsletter provider not connected yet.)';
      }
    });
  });

  // Search page: loads a small JSON index of every article and filters it in the browser.
  var searchRoot = document.getElementById('search-results');
  if (searchRoot) {
    var input = document.getElementById('q');
    var count = document.getElementById('search-count');
    var index = null;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var run = function () {
      if (!index) return;
      var q = input.value.trim().toLowerCase();
      var params = new URLSearchParams(location.search);
      if (q) params.set('q', q); else params.delete('q');
      history.replaceState(null, '', location.pathname + (q ? '?' + params.toString() : ''));
      if (!q) { searchRoot.innerHTML = ''; count.textContent = index.length + ' articles. Type to search.'; return; }
      var words = q.split(/\s+/);
      var hits = index.map(function (a) {
        var hay = (a.t + ' ' + a.e + ' ' + a.c).toLowerCase();
        var title = a.t.toLowerCase();
        var score = 0;
        for (var i = 0; i < words.length; i++) {
          if (hay.indexOf(words[i]) === -1) return null;
          score += title.indexOf(words[i]) > -1 ? 3 : 1;
        }
        return { a: a, s: score };
      }).filter(Boolean).sort(function (x, y) { return y.s - x.s || (x.a.d < y.a.d ? 1 : -1); });
      count.textContent = hits.length === 1 ? '1 result' : hits.length + ' results';
      searchRoot.innerHTML = hits.slice(0, 60).map(function (h) {
        var a = h.a;
        return '<article class="row">' + (a.i ? '<a class="cover" href="' + esc(a.u) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(a.i) + '" alt="" loading="lazy"></a>' : '') +
          '<div class="body"><span class="kicker">' + esc(a.c) + '</span><h2><a href="' + esc(a.u) + '">' + esc(a.t) + '</a></h2><p>' + esc(a.e) + '</p><span class="meta">' + esc(a.dl) + '</span></div></article>';
      }).join('') || '<div class="empty">No articles match. Try fewer or different words.</div>';
    };
    fetch((window.SG_BASE || '') + '/search-index.json').then(function (r) { return r.json(); }).then(function (data) {
      index = data;
      var q0 = new URLSearchParams(location.search).get('q');
      if (q0) input.value = q0;
      run();
    });
    input.addEventListener('input', run);
  }
})();

/* Homepage slider: autoplay (paused on hover/focus and for reduced motion), dots, arrows, keys, swipe. */
(function () {
  'use strict';
  var root = document.querySelector('.hs');
  if (!root) return;
  var slides = root.querySelectorAll('.hs-slide');
  var dots = root.querySelectorAll('.hs-dot');
  if (slides.length < 2) { var c = root.querySelector('.hs-controls'); if (c) c.hidden = true; return; }
  var cur = 0, timer = null, paused = false;
  var delay = (parseFloat(root.getAttribute('data-autoplay')) || 7) * 1000;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) {
      var on = i === cur;
      s.classList.toggle('is-active', on);
      if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
      s.querySelectorAll('a').forEach(function (a) { if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
    });
    dots.forEach(function (d, i) { d.classList.toggle('is-active', i === cur); if (i === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }
  function start() { stop(); if (!still && !paused) timer = setInterval(function () { go(cur + 1); }, delay); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  root.querySelector('.hs-next').addEventListener('click', function () { go(cur + 1); start(); });
  root.querySelector('.hs-prev').addEventListener('click', function () { go(cur - 1); start(); });
  dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.getAttribute('data-i')); start(); }); });
  root.addEventListener('mouseenter', function () { paused = true; stop(); });
  root.addEventListener('mouseleave', function () { paused = false; start(); });
  root.addEventListener('focusin', function () { paused = true; stop(); });
  root.addEventListener('focusout', function () { paused = false; start(); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { go(cur + 1); } else if (e.key === 'ArrowLeft') { go(cur - 1); }
  });
  var x0 = null;
  root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); start(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  start();
})();

(function () {
  document.querySelectorAll('.ticker').forEach(function (t) {
    var tr = t.querySelector('.ticker-track');
    t.querySelectorAll('.tk-btn').forEach(function (b) {
      b.addEventListener('click', function () { tr.scrollBy({ left: +b.dataset.dir * tr.clientWidth * 0.8, behavior: 'smooth' }); });
    });
  });
  document.querySelectorAll('.copy-link').forEach(function (b) {
    b.addEventListener('click', function () {
      var u = b.dataset.url;
      try { navigator.clipboard.writeText(u).then(function () { b.classList.add('ok'); b.setAttribute('aria-label', 'Link copied'); setTimeout(function () { b.classList.remove('ok'); b.setAttribute('aria-label', 'Copy link'); }, 2000); }); } catch (e) { window.prompt('Copy this link', u); }
    });
  });
})();

(function () {
  document.querySelectorAll('.pd-vid').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.dataset.yt) + '?autoplay=1&rel=0';
      f.title = 'Startup Growth Podcast video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      f.className = 'pd-frame';
      b.replaceWith(f);
    });
  });
})();
