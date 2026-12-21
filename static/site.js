(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // whole row opens the detail page, but text stays selectable and inner links work
  document.addEventListener('click', function (ev) {
    var row = ev.target.closest('[data-href]');
    if (!row || ev.target.closest('a, button, summary')) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    window.location.href = row.getAttribute('data-href');
  });

  // analytics: only when the page loaded the tag (own domain build on its own host)
  function ga() {
    return typeof window.gtag === 'function' ? window.gtag : null;
  }
  function goParams(a) {
    var d = a.dataset;
    var p = { service: d.gaSvc, placement: d.gaPlace, link_type: d.gaType };
    if (d.gaRank) p.rank = Number(d.gaRank);
    return p;
  }
  // a click on a site link sends go_service once; same-tab moves wait up to 0.8s for the hit
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-ga-svc]');
    var send = ga();
    if (!a || !send) return;
    var p = goParams(a);
    var newTab = a.target === '_blank' || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || ev.button !== 0;
    if (newTab || ev.defaultPrevented) {
      send('event', 'go_service', p);
      return;
    }
    ev.preventDefault();
    var gone = false;
    var go = function () {
      if (gone) return;
      gone = true;
      window.location.href = a.href;
    };
    p.event_callback = go;
    send('event', 'go_service', p);
    // gtag batches hits for a few seconds and flushes them on pagehide; flush now so the hit leaves before we move
    window.dispatchEvent(new Event('pagehide'));
    setTimeout(go, 800);
  });
  // middle click opens a new tab and fires no click event
  document.addEventListener('auxclick', function (ev) {
    var a = ev.target.closest('a[data-ga-svc]');
    var send = ga();
    if (a && send && ev.button === 1) send('event', 'go_service', goParams(a));
  });
  // ranking sort tab switch
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    var send = ga();
    if (send && t.matches('input[data-ga-view]') && t.checked) send('event', 'ranking_tab', { view: t.dataset.gaView });
  });

  // back to top: shown after scrolling well down or at the bottom
  var btn = document.querySelector('.va-totop');
  if (!btn) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update() {
    var y = window.scrollY || 0;
    var atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
    var show = y > window.innerHeight * 1.5 || (atEnd && y > 200);
    btn.hidden = !show;
  }
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var main = document.getElementById('main');
    if (main) {
      main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: true });
    }
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
