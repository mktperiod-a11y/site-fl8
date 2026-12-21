// GA4 loader: runs only on the host the build was made for; sends nothing elsewhere
(function () {
  var me = document.currentScript;
  var id = me && me.dataset.id;
  if (!id || location.hostname !== me.dataset.host) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);
})();
