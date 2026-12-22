/* Sew & Stitch: the opening stitch, the film, the lit statement, the craft swatches, the steps, the tilt,
   the sign, the thread and the cursor. Everything checks reduced motion and touch, and the page reads whole without it. */
(function () {
  var root = document.documentElement;
  window.ssReady = true;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* the opening */
  var intro = $('.intro');
  var ready = function () { root.classList.add('is-ready'); };
  if (root.classList.contains('intro-on') && intro) {
    try { sessionStorage.setItem('ss-intro', '1'); } catch (e) {}
    var lift = function () {
      if (intro.classList.contains('is-out')) return;
      intro.classList.add('is-out');
      setTimeout(ready, 250);
      setTimeout(function () { root.classList.remove('intro-on'); intro.remove(); }, 950);
    };
    setTimeout(lift, 2500);
    intro.addEventListener('click', lift);
    addEventListener('keydown', lift, { once: true });
    addEventListener('touchstart', lift, { once: true, passive: true });
    addEventListener('wheel', lift, { once: true, passive: true });
  } else { if (intro) intro.remove(); requestAnimationFrame(ready); }

  /* nav turns solid past the film; the phone bar shows once the hero's buttons are gone */
  var nav = $('[data-nav]'), bar = $('.wa-bar'), hero = $('.hero'), branches = $('#branches');
  var onScroll = function () {
    var y = scrollY, h = hero ? hero.offsetHeight : 600;
    nav.classList.toggle('is-solid', y > 40);
    if (!bar) return;
    var b = branches ? branches.getBoundingClientRect() : null;
    var nearBranches = b && b.top < innerHeight && b.bottom > 0;
    bar.classList.toggle('is-on', y > h * .75 && !nearBranches && (!b || b.top > 0));
  };

  /* the film: pause button, and it rests for reduced motion */
  var vid = $('.hero video'), pause = $('[data-pause]');
  if (vid) {
    if (reduce) { vid.removeAttribute('autoplay'); vid.pause(); if (pause) { pause.setAttribute('aria-pressed', 'true'); } }
    if (pause) pause.addEventListener('click', function () {
      if (vid.paused) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause();
    });
    var sync = function () { if (pause) pause.setAttribute('aria-pressed', vid.paused ? 'true' : 'false'); };
    vid.addEventListener('play', sync); vid.addEventListener('pause', sync);
  }

  /* the statement lights word by word as it crosses the middle of the screen */
  var say = $('[data-words]'), words = [];
  if (say && !reduce) {
    say.innerHTML = say.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    words = $$('.w', say);
  }
  var litWords = function () {
    if (!words.length) return;
    var r = say.getBoundingClientRect();
    var p = clamp((innerHeight * .78 - r.top) / (r.height + innerHeight * .3), 0, 1);
    var n = Math.round(p * words.length);
    words.forEach(function (w, i) { w.classList.toggle('is-lit', i < n); });
  };

  /* how a piece is made: the stitched line draws and the four steps arrive once, when the row comes into view */
  var stepsRow = $('[data-steps]');
  if (stepsRow) {
    if (reduce || !('IntersectionObserver' in window)) stepsRow.classList.add('is-in');
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { stepsRow.classList.add('is-in'); o.disconnect(); } }, { threshold: .2 }).observe(stepsRow);
  }

  /* the app phone turns toward the pointer */
  var stage = $('[data-tilt]'), tphone = stage && $('.phone', stage);
  if (stage && fine && !reduce) {
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tphone.style.setProperty('--ry', (x * 22) + 'deg'); tphone.style.setProperty('--rx', (-y * 14) + 'deg');
    });
    stage.addEventListener('pointerleave', function () { tphone.style.removeProperty('--ry'); tphone.style.removeProperty('--rx'); });
  }

  /* photographs open like a curtain as they come into view */
  var reveals = $$('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) reveals.forEach(function (r) { r.classList.add('is-in'); });
  else { var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }); }, { threshold: .2 }); reveals.forEach(function (r) { ro.observe(r); }); }

  /* the tags settle on their rail when it comes into view */
  var rail = $('[data-rail]');
  if (rail) {
    if (reduce || !('IntersectionObserver' in window)) rail.classList.add('is-in');
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { rail.classList.add('is-in'); o.disconnect(); } }, { threshold: .25 }).observe(rail);
  }

  /* the sign sews itself when it comes into view */
  var sign = $('[data-sign]');
  if (sign) {
    if (reduce || !('IntersectionObserver' in window)) sign.classList.add('is-in');
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { sign.classList.add('is-in'); o.disconnect(); } }, { threshold: .4 }).observe(sign);
  }

  /* magnetic buttons */
  if (fine && !reduce) $$('[data-magnet]').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .22) + 'px');
      b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .3) + 'px');
    });
    b.addEventListener('pointerleave', function () { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });

  /* the thread: a running stitch down the left margin, sewn as far as you have read, a needle at its tip */
  var thread = $('.thread');
  if (thread && !reduce) {
    var svg = $('svg', thread), sew = $('.thread__sew', thread), mask = $('.thread__mask', thread), needle = $('.thread__needle', thread), len = 0, H = 0;
    var build = function () {
      H = document.body.scrollHeight;
      var gut = parseFloat(getComputedStyle(root).getPropertyValue('--gut')) || 80;
      gut = $('.hero__in') ? parseFloat(getComputedStyle($('.hero__in')).paddingLeft) : 80;
      var x0 = gut / 2, amp = Math.min(12, gut / 5), step = 200, d = 'M' + x0 + ' 90';
      for (var y = 90, i = 0; y < H; y += step, i++) d += ' Q' + (x0 + (i % 2 ? amp : -amp)) + ' ' + (y + step / 2) + ' ' + x0 + ' ' + (y + step);
      svg.setAttribute('viewBox', '0 0 ' + gut + ' ' + H); svg.style.width = gut + 'px'; svg.style.height = H + 'px';
      sew.setAttribute('d', d); mask.setAttribute('d', d);
      len = mask.getTotalLength(); mask.style.strokeDasharray = len; drawThread();
    };
    var drawThread = function () {
      if (!len) return;
      var at = len * clamp((scrollY + innerHeight * .6) / H, 0, 1);
      mask.style.strokeDashoffset = len - at;
      var p = mask.getPointAtLength(at), q = mask.getPointAtLength(Math.max(0, at - 4));
      needle.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + (Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI - 90) + ')');
    };
    addEventListener('load', build); setTimeout(build, 1500);
    addEventListener('resize', function () { clearTimeout(build.t); build.t = setTimeout(build, 200); });
  } else if (thread) thread.remove();

  /* the cursor */
  if (fine && !reduce) {
    var dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cur cur--dot'; ring.className = 'cur cur--ring';
    document.body.append(dot, ring);
    var mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY; dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      root.classList.toggle('cur-hot', !!(e.target.closest && e.target.closest('a, button')));
      root.classList.add('cur-on');
    }, { passive: true });
    document.addEventListener('pointerleave', function () { root.classList.remove('cur-on'); });
    (function loop() { rx += (mx - rx) * .2; ry += (my - ry) * .2; ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(loop); })();
  }

  var raf = 0;
  var tick = function () { raf = 0; onScroll(); litWords(); if (typeof drawThread === 'function') drawThread(); };
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  tick();
})();
