(function () {
  'use strict';

  /* ============================================================
     DATOS PARA EDITAR (precios, productos, días y horarios)
     ============================================================ */
  // WhatsApp de la panadería: solo dígitos con código de país.
  var WA = '5492212044260'; // 221 204-4260

  // precio: número en pesos. prox:true = se muestra "Próximamente" y no se puede agregar
  // (para habilitarlo, borrar prox:true).
  var GRUPOS = [
    ['Dulces', [
      { n: 'Panettone de chocolate', d: '1 kg', precio: 35000 },
      { n: 'Panettone de frutas y frutos secos', d: '1 kg', precio: 35000 },
      { n: 'Panettone de frutos secos y chocolate', d: '1 kg', precio: 40000, prox: true },
      { n: 'Budín de vainilla con frutas', d: '750 g aprox.', precio: 18000 },
      { n: 'Budín de chocolate con chips de chocolate', d: '750 g aprox.', precio: 20000 },
      { n: 'Tarta vasca', d: '18 cm, con coulis de frambuesa', precio: 30000 },
      { n: 'Tiramisú clásico', d: '18 cm', precio: 30000 },
      { n: 'Lata navideña con masas secas', d: '300 g', precio: 25000 }
    ]],
    ['Salados', [
      { n: 'Docena de sándwiches de miga de jamón y queso', d: 'Por docena (12 sándwiches)', precio: 34000 },
      { n: 'Docena de sándwiches de miga surtidos', d: 'Por docena (12 sándwiches), 2 de cada uno: jamón y queso, salame y queso, tomate huevo y jamón, roquefort nuez y jamón, crudo y queso, rúcula cherry y queso', precio: 40000 },
      { n: 'Pionono solo', d: '40 × 60 cm, sin relleno', precio: 18000 },
      { n: 'Pionono relleno de atún', d: 'Atún, mayonesa, huevo, morrón y queso', precio: 40000 },
      { n: 'Pionono relleno de palmitos', d: 'Palmitos, mayonesa, lechuga, morrón, jamón y queso', precio: 40000 }
    ]],
    ['Panes', [
      { n: 'Pan común', d: '1 kg', precio: 4000 },
      { n: 'Figacitas de manteca', d: 'Docena', precio: 5000 }
    ]]
  ];
  // f = fiesta a la que corresponde el día (se menciona en el mensaje)
  var DIAS = [
    { t: 'Mié 23/12', f: 'Navidad' }, { t: 'Jue 24/12', f: 'Navidad' },
    { t: 'Mié 30/12', f: 'Año Nuevo' }, { t: 'Jue 31/12', f: 'Año Nuevo' }
  ];
  var FRANJAS = ['10hs - 15hs', '15hs - 18hs'];
  var MAX = 5; // máximo de unidades por producto
  /* ============================================================ */

  var PRODUCTOS = [];
  GRUPOS.forEach(function (g) { g[1].forEach(function (p) { PRODUCTOS.push(p); }); });
  var KEY = 'lp-pedido-fiestas';
  var st = { q: PRODUCTOS.map(function () { return 0; }), dia: null, franja: null };
  var intentado = false;

  function $(id) { return document.getElementById(id); }
  function pesos(v) { return '$ ' + Math.round(v).toLocaleString('es-AR'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }

  /* ---------- sessionStorage: solo el carrito, nunca nombre ni teléfono ---------- */
  function guardar() {
    try {
      var q = {};
      PRODUCTOS.forEach(function (p, i) { if (st.q[i]) q[p.n] = st.q[i]; });
      sessionStorage.setItem(KEY, JSON.stringify({ q: q, dia: st.dia, franja: st.franja }));
    } catch (e) { /* storage no disponible: se sigue sin guardar */ }
  }
  function restaurar() {
    try {
      var d = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (!d) return;
      PRODUCTOS.forEach(function (p, i) {
        var k = d.q && d.q[p.n];
        if (k && !p.prox) st.q[i] = Math.max(0, Math.min(MAX, parseInt(k, 10) || 0));
      });
      if (DIAS.some(function (x) { return x.t === d.dia; })) st.dia = d.dia;
      if (FRANJAS.indexOf(d.franja) > -1) st.franja = d.franja;
    } catch (e) { /* ignorar */ }
  }

  /* ---------- construcción de la lista ---------- */
  var idx = 0;
  $('lista').innerHTML = GRUPOS.map(function (g) {
    return '<h3 class="ped-grupo-t">' + esc(g[0]) + '</h3>' + g[1].map(function (p) {
      var i = idx++;
      return '<div class="ped-row" id="p' + i + '"><div class="n"><strong>' + esc(p.n) + '</strong>' +
        (p.d ? '<small>' + esc(p.d) + '</small>' : '') +
        (p.precio != null ? '<span class="precio">' + pesos(p.precio) + '</span>' : '') +
        (p.prox ? '<span class="prox">Próximamente</span>' : '') + '</div>' +
        '<div class="ped-step"><button type="button" data-i="' + i + '" data-d="-1" aria-label="Quitar ' + esc(p.n) + '">−</button>' +
        '<output id="q' + i + '">0</output>' +
        '<button type="button" data-i="' + i + '" data-d="1" aria-label="Agregar ' + esc(p.n) + '">+</button></div></div>';
    }).join('');
  }).join('');

  $('lista').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    var i = +b.dataset.i;
    st.q[i] = Math.max(0, Math.min(MAX, st.q[i] + +b.dataset.d));
    render();
  });

  function chips(el, items, key) {
    $(el).innerHTML = items.map(function (t) {
      return '<button type="button" class="ped-chip" data-v="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>';
    }).join('');
    $(el).addEventListener('click', function (e) {
      var b = e.target.closest('.ped-chip'); if (!b) return;
      st[key] = b.dataset.v; render();
    });
  }
  chips('dias', DIAS.map(function (d) { return d.t; }), 'dia');
  chips('franjas', FRANJAS, 'franja');
  ['nombre', 'tel', 'notas'].forEach(function (id) { $(id).addEventListener('input', render); });

  /* ---------- validación ---------- */
  function telValido() {
    var v = $('tel').value.trim();
    if (!v) return true; // opcional
    var d = v.replace(/\D/g, '');
    return d.length >= 8 && d.length <= 15 && /^[\d\s+()\-.]+$/.test(v);
  }
  function faltantes(elegidos) {
    var f = [];
    if (!elegidos.length) f.push({ txt: 'al menos un producto', sec: 's-prod' });
    if (!st.dia) f.push({ txt: 'el día de retiro', sec: 's-dia' });
    if (!st.franja) f.push({ txt: 'el horario de retiro', sec: 's-franja' });
    if (!$('nombre').value.trim()) f.push({ txt: 'tu nombre', sec: 's-datos', input: 'nombre' });
    if (!telValido()) f.push({ txt: 'un teléfono válido (o dejalo vacío)', sec: 's-datos', input: 'tel' });
    return f;
  }

  function mensajeWA(el) {
    var fiesta = (DIAS.filter(function (d) { return d.t === st.dia; })[0] || {}).f;
    var l = ['*PEDIDO DE FIESTAS' + (fiesta ? ' · ' + fiesta.toUpperCase() : '') + '*', '',
      '*Retiro:* ' + st.dia + ' · ' + st.franja,
      '*A nombre de:* ' + $('nombre').value.trim()];
    var tel = $('tel').value.trim();
    l.push('*Contacto:* ' + (tel ? tel : 'este mismo WhatsApp'));
    l.push('', '*Productos*');
    el.forEach(function (o) {
      l.push('• ' + o.k + ' × ' + o.x.n + (o.x.precio != null ? ' — ' + pesos(o.k * o.x.precio) : ''));
    });
    var t = el.reduce(function (s, o) { return s + o.k * o.x.precio; }, 0);
    l.push('', '*Total:* ' + pesos(t), '*Seña (50%):* ' + pesos(t / 2));
    var n = $('notas').value.trim();
    if (n) l.push('', '*Detalles:* ' + n);
    return l.join('\n');
  }

  /* ---------- render ---------- */
  var enviar = $('enviar'), enviarOff = $('enviar-off'), barGo = $('bar-go'), barNext = $('bar-next');

  function render() {
    PRODUCTOS.forEach(function (p, i) {
      var row = $('p' + i);
      $('q' + i).textContent = st.q[i];
      row.classList.toggle('on', st.q[i] > 0);
      row.classList.toggle('soon', !!p.prox);
      row.querySelector('[data-d="-1"]').disabled = !st.q[i];
      row.querySelector('[data-d="1"]').disabled = st.q[i] >= MAX || !!p.prox;
    });
    document.querySelectorAll('#dias .ped-chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.v === st.dia)); });
    document.querySelectorAll('#franjas .ped-chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.v === st.franja)); });

    var elegidos = [];
    PRODUCTOS.forEach(function (x, i) { if (st.q[i]) elegidos.push({ x: x, k: st.q[i] }); });
    var unidades = elegidos.reduce(function (s, o) { return s + o.k; }, 0);
    var total = elegidos.reduce(function (s, o) { return s + o.k * o.x.precio; }, 0);

    var r = $('resumen');
    if (!elegidos.length) {
      r.innerHTML = '<span class="ped-vacio">Todavía no elegiste productos.</span>';
    } else {
      r.innerHTML = elegidos.map(function (o) {
        return '<div class="ped-linea"><span>' + o.k + ' × ' + esc(o.x.n) + '</span><span>' + pesos(o.k * o.x.precio) + '</span></div>';
      }).join('') +
        '<div class="ped-linea tot"><span>Total</span><span>' + pesos(total) + '</span></div>' +
        '<div class="ped-linea sena"><span>Seña (50%)</span><span>' + pesos(total / 2) + '</span></div>' +
        '<div class="ped-linea ret"><span>Retiro: ' + esc(st.dia || 'elegí el día') + ' · ' + esc(st.franja || 'elegí el horario') + '</span></div>';
    }

    var falta = faltantes(elegidos);
    $('falta').textContent = falta.length ? 'Falta completar: ' + falta.map(function (x) { return x.txt; }).join(', ') + '.' : '';
    ['s-prod', 's-dia', 's-franja', 's-datos'].forEach(function (s) {
      $(s).classList.toggle('err', intentado && falta.some(function (x) { return x.sec === s; }));
    });
    $('nombre').setAttribute('aria-invalid', String(intentado && !$('nombre').value.trim()));
    $('tel').setAttribute('aria-invalid', String(!telValido()));

    var ok = !falta.length;
    enviar.hidden = !ok; enviarOff.hidden = ok;
    barGo.hidden = !ok; barNext.hidden = ok;
    if (ok) {
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(mensajeWA(elegidos));
      enviar.href = url; barGo.href = url;
    } else {
      enviar.removeAttribute('href'); barGo.removeAttribute('href');
    }

    $('bar-total').textContent = pesos(total);
    $('bar-cant').textContent = plural(unidades, 'unidad', 'unidades');
    $('barra').hidden = !unidades;
    document.body.classList.toggle('con-barra', unidades > 0);
    guardar();
  }

  function intentar() {
    intentado = true;
    render();
    var elegidos = [];
    PRODUCTOS.forEach(function (x, i) { if (st.q[i]) elegidos.push({ x: x, k: st.q[i] }); });
    var f = faltantes(elegidos)[0];
    if (!f) return;
    var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var target = f.input ? $(f.input) : $(f.sec);
    target.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'center' });
    if (f.input) target.focus({ preventScroll: true });
  }
  enviarOff.addEventListener('click', intentar);
  barNext.addEventListener('click', intentar);

  [enviar, barGo].forEach(function (a) {
    a.addEventListener('click', function () { setTimeout(function () { $('hecho').hidden = false; }, 800); });
  });

  /* ---------- copiar pedido ---------- */
  function copiarTexto(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }
  $('copiar').addEventListener('click', function () {
    var elegidos = [];
    PRODUCTOS.forEach(function (x, i) { if (st.q[i]) elegidos.push({ x: x, k: st.q[i] }); });
    if (faltantes(elegidos).length) { intentar(); return; }
    copiarTexto(mensajeWA(elegidos)).then(function () {
      $('copiado').textContent = 'Pedido copiado. Pegalo en un chat de WhatsApp con el 221 204-4260.';
    }, function () {
      $('copiado').textContent = 'No se pudo copiar. Probá con el botón de WhatsApp.';
    });
  });

  restaurar();
  render();
})();
