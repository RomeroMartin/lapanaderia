(function () {
  'use strict';

  // Menú mobile
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('nav-mob');

  function setMenu(open) {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('open', open);
  }

  btn.addEventListener('click', function () {
    setMenu(btn.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      btn.focus();
    }
  });
  window.matchMedia('(min-width: 641px)').addEventListener('change', function (e) {
    if (e.matches) setMenu(false);
  });

  // Abierto / cerrado: todos los días 07:00 a 23:00 (hora de Buenos Aires)
  var OPEN = 7 * 60, CLOSE = 23 * 60;
  var fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Argentina/Buenos_Aires',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });

  function updateStatus() {
    var h = 0, m = 0;
    fmt.formatToParts(new Date()).forEach(function (p) {
      if (p.type === 'hour') h = parseInt(p.value, 10);
      if (p.type === 'minute') m = parseInt(p.value, 10);
    });
    var mins = h * 60 + m;
    var open = mins >= OPEN && mins < CLOSE;
    var long = open ? 'Abierto ahora · hasta las 23:00'
      : (mins < OPEN ? 'Cerrado · abrimos hoy a las 07:00' : 'Cerrado · mañana desde las 07:00');
    var short = open ? 'Abierto ahora' : 'Cerrado ahora · abrimos 07:00';
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', open);
      var l = el.querySelector('[data-status-text]');
      var s = el.querySelector('[data-status-short]');
      if (l) l.textContent = long;
      if (s) s.textContent = short;
    });
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  // Año del footer
  document.getElementById('year').textContent = new Date().getFullYear();
})();
