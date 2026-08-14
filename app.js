/* ============================================================
   FINANZOLOGY — app.js  v2
   Sin dependencias. CSS transforms + IntersectionObserver + rAF.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. NAV ---------- */
  var nav = $('.nav');
  if (nav && !nav.classList.contains('always-stuck')) {
    var onScroll = function () { nav.classList.toggle('stuck', window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var burger = $('.burger'), menu = $('.menu');
  if (burger && menu) {
    var toggleMenu = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', function () {
      toggleMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { toggleMenu(false); burger.focus(); }
    });
  }

  /* ---------- 2. CURSOR ---------- */
  if (fine && !reduced) {
    var cur = document.createElement('div');
    cur.className = 'cursor';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span class="cur-txt"></span>';
    document.body.appendChild(cur);
    var ctxt = $('.cur-txt', cur);
    var cx = 0, cy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
    (function loop() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cur.style.transform = 'translate(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      var media = e.target.closest('[data-cursor]');
      var link = e.target.closest('a,button,input,textarea,label');
      cur.classList.remove('link', 'media');
      if (media) { cur.classList.add('media'); ctxt.textContent = media.getAttribute('data-cursor'); }
      else if (link) { cur.classList.add('link'); ctxt.textContent = ''; }
      else { ctxt.textContent = ''; }
    });
  }

  /* ---------- 3. REVEAL ---------- */
  var rvItems = $$('[data-rv], .lines, .stage');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    rvItems.forEach(function (el) { io.observe(el); });
  } else {
    rvItems.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 4. HERO CINEMATOGRÁFICO ---------- */
  var hero = $('.hero');
  if (hero) {
    requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('in'); }, 60); });

    /* 4a · el video entra sólo cuando vale la pena: nunca bloquea el primer render */
    var film = $('.film-v', hero);
    if (film && !reduced) {
      var conn = navigator.connection || {};
      var slow = /(^|-)2g$/.test(conn.effectiveType || '') || conn.saveData === true;
      if (window.innerWidth >= 860 && !slow) {
        var boot = function () {
          film.src = film.getAttribute('data-src');
          film.addEventListener('playing', function () { film.classList.add('ready'); }, { once: true });
          film.load();
          var p = film.play();
          if (p && p.catch) p.catch(function () { /* autoplay bloqueado: se queda el poster */ });
        };
        if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 2200 });
        else setTimeout(boot, 1000);

        /* pausa fuera de viewport: no gasta batería ni CPU */
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (en) {
            if (!film.src) return;
            if (en[0].isIntersecting) { var q = film.play(); if (q && q.catch) q.catch(function () { }); }
            else film.pause();
          }, { threshold: 0.05 }).observe(hero);
        }
      }
    }

    /* 4b · parallax de salida */
    if (!reduced) {
      var htype = $('.hero-type', hero), hrail = $('.hero-rail', hero), ticking = false;
      var heroScroll = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var p = Math.min(window.scrollY / window.innerHeight, 1);
          if (htype) { htype.style.transform = 'translateY(' + (p * -40).toFixed(1) + 'px)'; htype.style.opacity = String(1 - p * 1.15); }
          if (hrail) hrail.style.opacity = String(1 - p * 1.6);
          ticking = false;
        });
      };
      window.addEventListener('scroll', heroScroll, { passive: true });
    }
  }

  /* ---------- 5. FILAS "QUÉ QUIERES PROTEGER" ---------- */
  $$('.row').forEach(function (row) {
    var btn = $('.row-btn', row);
    var bg = $('.row-bg', row);
    if (btn) {
      btn.addEventListener('click', function () {
        var open = row.classList.contains('open');
        $$('.row').forEach(function (r) {
          r.classList.remove('open');
          var b = $('.row-btn', r); if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (!open) { row.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    }
    if (bg && fine && !reduced) {
      row.addEventListener('mouseenter', function () { row.classList.add('hot'); });
      row.addEventListener('mouseleave', function () { row.classList.remove('hot'); });
      row.addEventListener('mousemove', function (e) {
        var r = row.getBoundingClientRect();
        bg.style.left = (e.clientX - r.left) + 'px';
        bg.style.top = (e.clientY - r.top) + 'px';
      }, { passive: true });
    }
  });

  /* ---------- 6. EL MAPA DE TU VIDA ---------- */
  var map = $('#mapa');
  if (map) {
    var qsteps = $$('.q-step', map);
    var bars = $$('.q-prog span', map);
    var back = $('[data-q-back]', map);
    var next = $('[data-q-next]', map);
    var result = $('.map-result', map);
    var idx = 0, answers = {};

    var AREAS = {
      familia: ['FAMILIA', 'INGRESOS'],
      retiro: ['FUTURO', 'PATRIMONIO'],
      patrimonio: ['PATRIMONIO', 'FUTURO'],
      educacion: ['FAMILIA', 'FUTURO'],
      ingresos: ['INGRESOS'],
      ahorro: ['PATRIMONIO'],
      construyendo: ['INGRESOS'],
      creciendo: ['FAMILIA'],
      consolidando: ['PATRIMONIO'],
      preparando: ['FUTURO']
    };
    var COPY = {
      FAMILIA: 'quién depende hoy de tu ingreso y por cuánto tiempo.',
      INGRESOS: 'cuántos meses aguanta tu vida si dejas de trabajar.',
      PATRIMONIO: 'en qué moneda vive lo que ya construiste.',
      FUTURO: 'qué tan lejos está tu retiro de tu ritmo actual de ahorro.'
    };

    var render = function () {
      qsteps.forEach(function (s, i) { s.classList.toggle('active', i === idx); });
      bars.forEach(function (b, i) { b.classList.toggle('done', i <= idx); });
      back.style.visibility = idx === 0 ? 'hidden' : 'visible';
      var chosen = qsteps[idx] && $('.opt.sel', qsteps[idx]);
      next.disabled = !chosen;
      next.style.opacity = chosen ? '1' : '.4';
      next.textContent = idx === qsteps.length - 1 ? 'Ver mi mapa' : 'Siguiente';
    };

    $$('.opt', map).forEach(function (o) {
      o.addEventListener('click', function () {
        var parent = o.closest('.q-step');
        $$('.opt', parent).forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
        o.classList.add('sel'); o.setAttribute('aria-pressed', 'true');
        answers[parent.getAttribute('data-q')] = o.getAttribute('data-v');
        render();
      });
    });

    back.addEventListener('click', function () { if (idx > 0) { idx--; render(); } });
    next.addEventListener('click', function () {
      if (idx < qsteps.length - 1) { idx++; render(); return; }
      var hot = {};
      Object.keys(answers).forEach(function (k) {
        (AREAS[answers[k]] || []).forEach(function (a) { hot[a] = true; });
      });
      var list = Object.keys(hot);
      ['FAMILIA', 'INGRESOS', 'PATRIMONIO', 'FUTURO'].forEach(function (a) {
        if (list.length < 3 && list.indexOf(a) < 0) list.push(a);
      });
      list = list.slice(0, 3);

      $$('.orbit .node', map).forEach(function (n, i) {
        var on = list.indexOf(n.getAttribute('data-area')) > -1;
        setTimeout(function () { n.classList.toggle('hot', on); }, i * 130);
      });
      $$('.orbit .link', map).forEach(function (l, i) {
        var on = list.indexOf(l.getAttribute('data-area')) > -1;
        setTimeout(function () { l.classList.toggle('hot', on); }, i * 130);
      });

      $('.map-result ul', map).innerHTML = list.map(function (a) {
        return '<li><i class="dotg"></i><span><b>' + a.charAt(0) + a.slice(1).toLowerCase() +
          '</b> — ' + (COPY[a] || '') + '</span></li>';
      }).join('');
      $('.map-result .r-count', map).textContent = String(list.length);
      result.classList.add('show');
      next.disabled = true; next.style.opacity = '.4';
      if (window.innerWidth < 1180) result.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });

    render();
  }

  /* ---------- 7. MÉTODO: línea que avanza ---------- */
  var stepsWrap = $('.steps');
  if (stepsWrap && !reduced) {
    var fill = $('.steps-fill', stepsWrap);
    var stepEls = $$('.step', stepsWrap);
    var tick = false;
    var draw = function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () {
        var r = stepsWrap.getBoundingClientRect();
        var mid = window.innerHeight * 0.6;
        var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
        if (fill) fill.style.height = (p * 100).toFixed(2) + '%';
        stepEls.forEach(function (s) { s.classList.toggle('lit', s.getBoundingClientRect().top < mid); });
        tick = false;
      });
    };
    draw();
    window.addEventListener('scroll', draw, { passive: true });
    window.addEventListener('resize', draw);
  }

  /* ---------- 8. BEAT: statement en dos tiempos ---------- */
  var track = $('.beat-track');
  if (track && !reduced) {
    var stage = $('.beat-stage', track);
    var l1 = $('[data-beat="1"]', track), l2 = $('[data-beat="2"]', track);
    var bt = false;
    var beat = function () {
      if (bt) return;
      bt = true;
      requestAnimationFrame(function () {
        var r = track.getBoundingClientRect();
        var total = r.height - window.innerHeight;
        var p = Math.max(0, Math.min(1, -r.top / (total || 1)));
        // 0–.34 línea 1 · .34–.68 línea 2 · .68–1 fotografía
        l1.classList.toggle('on', p < 0.34);
        l1.classList.toggle('off', p >= 0.34);
        l2.classList.toggle('on', p >= 0.34 && p < 0.72);
        l2.classList.toggle('off', p >= 0.72);
        stage.classList.toggle('reveal', p >= 0.68);
        bt = false;
      });
    };
    beat();
    window.addEventListener('scroll', beat, { passive: true });
    window.addEventListener('resize', beat);
  } else if (track) {
    $$('.beat-line', track).forEach(function (l) { l.classList.add('on'); });
    $('.beat-stage', track).classList.add('reveal');
  }

  /* ---------- 9. ETAPAS ---------- */
  $$('.stage-tab').forEach(function (t) {
    t.addEventListener('click', function () {
      var id = t.getAttribute('data-stage');
      $$('.stage-tab').forEach(function (x) { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', String(x === t)); });
      $$('.stage-pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-stage') === id); });
    });
  });

  /* ---------- 10. CHART ---------- */
  var chart = $('.chart');
  if (chart) {
    $$('.draw', chart).forEach(function (p) {
      try { p.style.setProperty('--len', p.getTotalLength().toFixed(1)); } catch (e) { }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, ob) {
        if (en[0].isIntersecting) { chart.classList.add('in'); ob.disconnect(); }
      }, { threshold: 0.3 }).observe(chart);
    } else { chart.classList.add('in'); }
  }

  /* ---------- 11. FORMULARIO ---------- */
  var form = $('#form-contacto');
  if (form) {
    var fsteps = $$('.f-step', form);
    var fi = 0;
    var fnext = $('[data-f-next]', form);
    var fback = $('[data-f-back]', form);
    var fdone = $('.f-done', form);
    var fnav = $('.f-nav', form);

    var frender = function () {
      fsteps.forEach(function (s, i) { s.classList.toggle('on', i === fi); });
      fback.style.visibility = fi === 0 ? 'hidden' : 'visible';
      fnext.textContent = fi === fsteps.length - 1 ? 'Quiero que me contacten' : 'Continuar';
      var ok = fi !== 0 || !!$('.opt.sel', fsteps[fi]);
      fnext.disabled = !ok; fnext.style.opacity = ok ? '1' : '.4';
    };

    $$('.opt', form).forEach(function (o) {
      o.addEventListener('click', function () {
        $$('.opt', o.closest('.f-step')).forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
        o.classList.add('sel'); o.setAttribute('aria-pressed', 'true');
        frender();
      });
    });

    fback.addEventListener('click', function () { if (fi > 0) { fi--; frender(); } });
    fnext.addEventListener('click', function () {
      if (fi < fsteps.length - 1) { fi++; frender(); return; }
      var nombre = $('#f-nombre', form), tel = $('#f-tel', form);
      if (!nombre.value.trim()) { nombre.focus(); nombre.style.borderColor = '#D94A4A'; return; }
      if (!tel.value.trim()) { tel.focus(); tel.style.borderColor = '#D94A4A'; return; }
      fsteps.forEach(function (s) { s.classList.remove('on'); });
      fnav.style.display = 'none';
      fdone.classList.add('on');
      // DEMO: aquí se conecta el endpoint / CRM real.
    });

    frender();
  }

  /* ---------- 12. AÑO ---------- */
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();
