/* Startup Growth Magazine — shared page behaviour: menu, newsletter forms, slider, ticker, copy link, videos. */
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

  // Menu panels: click or keyboard everywhere, hover with a mouse. Escape or a click elsewhere closes them.
  var items = [].slice.call(document.querySelectorAll('.mn-item'));
  var wide = window.matchMedia('(min-width:861px)');
  var mouse = window.matchMedia('(hover:hover) and (pointer:fine)');
  var show = function (item, open) {
    item.classList.toggle('open', open);
    item.querySelector('button').setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  var only = function (item) { items.forEach(function (x) { show(x, x === item); }); };
  items.forEach(function (item) {
    var b = item.querySelector('button'), timer = null, hovered = 0;
    b.addEventListener('click', function () {
      // The hover that came just before this click has already opened the panel: keep it open.
      if (item.classList.contains('open') && Date.now() - hovered > 400) show(item, false); else only(item);
    });
    item.addEventListener('mouseenter', function () {
      if (!wide.matches || !mouse.matches) return;
      clearTimeout(timer);
      if (!item.classList.contains('open')) { hovered = Date.now(); only(item); }
    });
    item.addEventListener('mouseleave', function () {
      if (wide.matches && mouse.matches) timer = setTimeout(function () { show(item, false); }, 180);
    });
    item.addEventListener('focusout', function (e) {
      if (wide.matches && e.relatedTarget && !item.contains(e.relatedTarget)) show(item, false);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    items.forEach(function (x) { if (x.classList.contains('open')) { show(x, false); x.querySelector('button').focus(); } });
  });
  document.addEventListener('click', function (e) {
    if (wide.matches && !e.target.closest('.mn-item')) only(null);
  });

  // Newsletter forms: sent to the CMS (Inbox and Subscribers).
  document.querySelectorAll('form.nl-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.hasAttribute('data-busy')) return;
      var msg = form.querySelector('.nl-msg');
      form.setAttribute('data-busy', '');
      msg.textContent = 'Sending…';
      fetch('/api/forms/newsletter/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: form.elements.email.value, fundingAlerts: form.elements.fundingAlerts.checked, company_website: form.elements.company_website.value, source: location.pathname })
      }).then(function (r) { return r.json(); }).then(function (r) {
        msg.textContent = r.ok ? (r.confirm ? 'Almost done! Please click the link in the email we just sent you.' : 'Thank you! We have your sign-up.') : r.error || 'Please check your email address and try again.';
        if (r.ok) form.reset();
      }).catch(function () {
        msg.textContent = 'We could not send this. Please try again.';
      }).finally(function () { form.removeAttribute('data-busy'); });
    });
  });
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
  // Contact form (CanadianSME Forms) tells us its height; never make it smaller than the form itself (site.css).
  window.addEventListener('message', function (e) {
    var f = document.querySelector('.ct-frame'), h = e.data && e.data.csmeFormHeight;
    if (f && e.source === f.contentWindow && e.origin === new URL(f.src).origin && typeof h === 'number') f.style.height = Math.min(h + 4, 4000) + 'px';
  });
  document.querySelectorAll('[data-player]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('section').querySelector('.hm-player');
      if (!box || box.firstChild) return;
      var f = document.createElement('iframe');
      f.src = b.dataset.player; f.title = b.dataset.title || 'Podcast player';
      f.allow = 'autoplay; encrypted-media; fullscreen';
      box.hidden = false; box.appendChild(f); b.hidden = true; f.focus();
    });
  });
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
