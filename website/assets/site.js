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
