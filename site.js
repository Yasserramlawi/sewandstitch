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


  /* motion: section titles rise and their accent word is stitched under */
  var heads = $$('main section:not(.hero) h2');
  heads.forEach(function (h) { h.classList.add('sec-h'); });
  if (reduce || !('IntersectionObserver' in window)) heads.forEach(function (h) { h.classList.add('is-in'); });
  else { var ho = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ho.unobserve(e.target); } }); }, { threshold: .5, rootMargin: '0px 0px -8% 0px' }); heads.forEach(function (h) { ho.observe(h); }); }

  /* motion: the app phone's measurements count up once */
  var sizes = $$('.ph-sizes dd'), appSec = $('.app');
  if (sizes.length && appSec && !reduce && 'IntersectionObserver' in window) {
    var goals = sizes.map(function (d) { var m = d.textContent.match(/([\d.]+)\s*(.*)/); return { d: d, v: parseFloat(m[1]), dec: (m[1].split('.')[1] || '').length, u: m[2] }; });
    goals.forEach(function (g) { g.d.textContent = (0).toFixed(g.dec) + ' ' + g.u; });
    new IntersectionObserver(function (e, o) {
      if (!e[0].isIntersecting) return; o.disconnect();
      var t0 = performance.now();
      (function count(t) {
        var done = true;
        goals.forEach(function (g, i) {
          var p = clamp((t - t0 - i * 90) / 1300, 0, 1), k = 1 - Math.pow(1 - p, 3);
          g.d.textContent = (g.v * k).toFixed(g.dec) + ' ' + g.u; if (p < 1) done = false;
        });
        if (!done) requestAnimationFrame(count);
      })(t0);
    }, { threshold: .35 }).observe(appSec);
  }

  /* motion: the tapes, the drifting photographs and the hero, all read from the scroll */
  var tapes = $$('[data-tape]'), tapeBox = $('.tape'), drift = $$('.story__pic img, .step__pic img'), heroIn = $('.hero__in'), film = $('.hero__film');
  var moveAll = function () {
    if (reduce) return;
    var vh = innerHeight;
    if (tapeBox) {
      var r = tapeBox.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
        tapes.forEach(function (t) { var dir = +t.getAttribute('data-tape'); t.style.setProperty('--tx', (dir > 0 ? -200 - p * 900 : -1100 + p * 900).toFixed(1) + 'px'); });
      }
    }
    drift.forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var c = clamp((r.top + r.height / 2 - vh / 2) / vh, -.8, .8);
      im.style.setProperty('--py', (-c * 7).toFixed(2) + '%');
    });
    if (film && heroIn && scrollY < vh * 1.1) {
      film.style.setProperty('--hy', (scrollY * .35).toFixed(1) + 'px'); film.style.setProperty('--sy', clamp(scrollY / vh, 0, 1).toFixed(3));
      heroIn.style.setProperty('--ho', clamp(1 - scrollY / (vh * .65), 0, 1).toFixed(3));
    }
  };


  /* services: each pattern piece is drawn by the scroll; the photo inside leans toward the pointer */
  var svcs = $$('[data-svc]');
  svcs.forEach(function (it) {
    if (reduce) { it.style.setProperty('--p', 1); it.classList.add('is-in'); return; }
    var img = $('.svc__img', it);
    if (fine && img) {
      it.addEventListener('pointermove', function (e) {
        var r = it.getBoundingClientRect();
        img.style.setProperty('--ix', (((e.clientX - r.left) / r.width - .5) * -18).toFixed(1) + 'px');
        img.style.setProperty('--iy', (((e.clientY - r.top) / r.height - .5) * -18).toFixed(1) + 'px');
      });
      it.addEventListener('pointerleave', function () { img.style.setProperty('--ix', '0px'); img.style.setProperty('--iy', '0px'); });
    }
  });
  if (!reduce && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); so.unobserve(e.target); } }); }, { threshold: .35 });
    svcs.forEach(function (it) { so.observe(it); });
  } else svcs.forEach(function (it) { it.classList.add('is-in'); });

  /* the tailors: a seam sews down the proof as you read it */
  var seam = $('[data-seam]'), proofs = seam ? $$('li', seam) : [];
  if (seam && reduce) { seam.classList.add('is-still'); seam.style.setProperty('--sp', 1); }

  /* the tailors: the loupe glides on its own until a pointer or finger takes it */
  var lens = $('[data-lens]'), loupe = lens && $('.tlr__loupe', lens), lensImg = lens && $('img', lens), held = false, lensOn = false;
  var placeLoupe = function (x, y) {
    if (!lens) return;
    var w = lens.clientWidth, h = lens.clientHeight, d = loupe.offsetWidth, z = 2.4;
    var iw = lensImg.naturalWidth || 1050, ih = lensImg.naturalHeight || 591, sc = Math.max(w / iw, h / ih), dw = iw * sc, dh = ih * sc, ox = (w - dw) / 2, oy = (h - dh) / 2;
    loupe.style.setProperty('--lx', x + 'px'); loupe.style.setProperty('--ly', y + 'px');
    loupe.style.backgroundSize = (dw * z) + 'px ' + (dh * z) + 'px';
    loupe.style.backgroundPosition = (-(x - ox) * z + d / 2) + 'px ' + (-(y - oy) * z + d / 2) + 'px';
  };
  if (lens && loupe) {
    var lensAt = function (e) { var r = lens.getBoundingClientRect(); placeLoupe(clamp(e.clientX - r.left, 0, r.width), clamp(e.clientY - r.top, 0, r.height)); };
    lens.addEventListener('pointermove', function (e) { held = true; lensAt(e); });
    lens.addEventListener('pointerdown', function (e) { held = true; lensAt(e); });
    lens.addEventListener('pointerleave', function () { held = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { lensOn = e[0].isIntersecting; }, { threshold: 0 }).observe(lens);
    var glide = function (t) {
      if (lensOn && !held) {
        var w = lens.clientWidth, h = lens.clientHeight, k = reduce ? 0 : t / 1000;
        placeLoupe(w * (.5 + .3 * Math.sin(k * .55)), h * (.5 + .26 * Math.sin(k * .9 + 1)));
      }
      if (!reduce) requestAnimationFrame(glide);
    };
    requestAnimationFrame(function () { placeLoupe(lens.clientWidth * .45, lens.clientHeight * .5); glide(0); });
    addEventListener('load', function () { placeLoupe(lens.clientWidth * .45, lens.clientHeight * .5); });
  }

  var moveSvc = function () {
    if (reduce) return;
    var vh = innerHeight;
    svcs.forEach(function (it) {
      var r = it.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) { if (r.bottom < 0) it.style.setProperty('--p', 1); return; }
      it.style.setProperty('--p', clamp((vh * .95 - r.top) / (vh * .7), 0, 1).toFixed(3));
    });
    if (seam) {
      var s = seam.getBoundingClientRect();
      var sp = clamp((vh * .6 - s.top) / s.height, 0, 1);
      seam.style.setProperty('--sp', sp.toFixed(3));
      proofs.forEach(function (li) { li.classList.toggle('is-lit', (li.offsetTop + 20) / s.height <= sp + .02); });
    }
  };


  /* stores and brands: the woven label is sewn on as it comes into view */
  var label = $('[data-label]');
  if (label) {
    if (reduce || !('IntersectionObserver' in window)) label.classList.add('is-in');
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { label.classList.add('is-in'); o.disconnect(); } }, { threshold: .45 }).observe(label);
  }


  /* v3: the cover changes piece every few seconds, a stitched line running up as the next one is revealed */
  var cover = $('[data-cover]'), gs = cover ? $$('.cover__g', cover) : [], seamEl = cover && $('.cover__seam', cover), gi = 0, coverOn = true;
  if (cover && gs.length > 1 && !reduce) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { coverOn = e[0].isIntersecting; }, { threshold: .2 }).observe(cover);
    setInterval(function () {
      if (!coverOn || document.hidden) return;
      var cur = gs[gi]; gi = (gi + 1) % gs.length; var nx = gs[gi];
      gs.forEach(function (g) { g.classList.remove('is-out'); });
      nx.style.transition = 'none'; nx.classList.remove('is-on'); void nx.offsetWidth; nx.style.transition = '';
      cur.classList.add('is-out'); cur.classList.remove('is-on'); nx.classList.add('is-on');
      if (seamEl) { seamEl.classList.remove('is-run'); void seamEl.offsetWidth; seamEl.classList.add('is-run'); }
    }, 4200);
    if (fine) cover.addEventListener('pointermove', function (e) { cover.style.setProperty('--gx', (((e.clientX / innerWidth) - .5) * 24).toFixed(1) + 'px'); });
  }

  /* v3: the craft list, one skill at a time; it moves on by itself until someone chooses */
  var crafts = $('[data-crafts]');
  if (crafts) {
    var cItems = $$('.crafts__item', crafts), cPics = $$('.crafts__pic', crafts), ci = 0, craftsOn = false;
    var showCraft = function (n) {
      if (n === ci) return;
      cPics.forEach(function (p) { p.classList.remove('is-out'); });
      cPics[ci].classList.add('is-out'); cPics[ci].classList.remove('is-on');
      cItems[ci].classList.remove('is-on'); $('button', cItems[ci]).setAttribute('aria-expanded', 'false');
      ci = n;
      var np = cPics[ci]; np.style.transition = 'none'; np.classList.remove('is-out'); void np.offsetWidth; np.style.transition = '';
      np.classList.add('is-on'); cItems[ci].classList.add('is-on'); $('button', cItems[ci]).setAttribute('aria-expanded', 'true');
    };
    cItems.forEach(function (it, n) {
      $('button', it).addEventListener('click', function () { crafts.classList.add('is-held'); showCraft(n); });
      $('.crafts__bar i', it).addEventListener('animationend', function () { if (!crafts.classList.contains('is-held')) showCraft((ci + 1) % cItems.length); });
    });
    if (reduce) crafts.classList.add('is-held');
    else if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { crafts.style.setProperty('--dur', e[0].isIntersecting ? '5.5s' : '99999s'); }, { threshold: .3 }).observe(crafts);
  }

  /* v3: scroll-read values for the cover and the bride */
  var storyEl = $('[data-story]');
  var moveV3 = function () {
    if (reduce) return;
    var vh = innerHeight;
    if (cover && scrollY < vh * 1.2) cover.style.setProperty('--hs', clamp(scrollY / vh, 0, 1).toFixed(3));
    if (storyEl) {
      var r = storyEl.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) storyEl.style.setProperty('--sp', clamp(-r.top / (r.height - vh), 0, 1).toFixed(3));
    }
  };

  var raf = 0;
  var tick = function () { raf = 0; onScroll(); litWords(); if (typeof drawThread === 'function') drawThread(); moveAll(); moveSvc(); moveV3(); };
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  tick();
})();
