(function () {
  'use strict';

  // Menú mobile
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('nav-mob');

  if (btn && nav) (function () {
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
  })();

  // Abierto / cerrado (hora de Buenos Aires).
  // Lunes 07:00 a 17:00 · martes a domingo 07:00 a 23:00
  var OPEN = 7 * 60;
  function closeAt(day) { return (day === 'Mon' ? 17 : 23) * 60; }
  var fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Argentina/Buenos_Aires',
    weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function updateStatus() {
    var h = 0, m = 0, day = '';
    fmt.formatToParts(new Date()).forEach(function (p) {
      if (p.type === 'hour') h = parseInt(p.value, 10);
      if (p.type === 'minute') m = parseInt(p.value, 10);
      if (p.type === 'weekday') day = p.value;
    });
    var mins = h * 60 + m;
    var close = closeAt(day);
    var open = mins >= OPEN && mins < close;
    var long = open ? 'Abierto ahora · hasta las ' + pad(close / 60) + ':00'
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

  // Pedidos de fiestas: los accesos del menú se ocultan pasado el último día de retiro.
  // La página /pedidos/ en sí no se cierra por fecha. Editar FIESTAS_HASTA (AAAA-MM-DD).
  var FIESTAS_HASTA = '2026-12-31';
  var hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
  if (hoy > FIESTAS_HASTA) {
    document.querySelectorAll('[data-fiestas]').forEach(function (el) { el.hidden = true; });
  }

  // Año del footer
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
