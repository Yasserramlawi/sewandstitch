/* Sew & Stitch: the opening stitch, the film, the lit statement, the jobs gallery, the steps, the tilt,
   the sign, the thread and the cursor. Everything checks reduced motion and touch, and the page reads whole without it. */
(function () {
  var root = document.documentElement;
  window.ssReady = true;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* smooth scrolling: on a computer the wheel glides to where it is heading instead of jumping in steps.
     The page still scrolls natively underneath, so sticky sections, keys and the scrollbar all work as normal */
  var gT = 0, gC = 0, gOn = false;
  var gLoop = function () {
    if (!gOn) return;
    gC += (gT - gC) * .1;
    if (Math.abs(gT - gC) < .4) { gC = gT; gOn = false; }
    scrollTo(0, gC);
    if (gOn) requestAnimationFrame(gLoop);
  };
  var glide = function (y) {
    if (reduce || !fine) { scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (!gOn) gC = scrollY;
    gT = clamp(y, 0, root.scrollHeight - innerHeight);
    if (!gOn) { gOn = true; requestAnimationFrame(gLoop); }
  };
  if (fine && !reduce) {
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented || root.classList.contains('intro-on')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      for (var n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentNode) {
        if (/(auto|scroll)/.test(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight) return;
      }
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      glide((gOn ? gT : scrollY) + d);
    }, { passive: false });
    /* a key or grabbing the scrollbar stops the glide where it is */
    addEventListener('keydown', function () { gOn = false; });
    addEventListener('mousedown', function () { gOn = false; });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      e.preventDefault();
      glide(t.getBoundingClientRect().top + scrollY);
      history.replaceState(null, '', a.getAttribute('href'));
    });
  }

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

  /* positions read at the start of each frame */
  var RC = new Map(), rect = function (el) { var r = RC.get(el); if (!r) { r = el.getBoundingClientRect(); RC.set(el, r); } return r; };

  /* nav turns solid past the film; the phone bar shows once the hero's buttons are gone */
  var nav = $('[data-nav]'), bar = $('.wa-bar'), hero = $('.hero'), branches = $('#branches');
  var onScroll = function () {
    var y = scrollY, h = hero ? hero.offsetHeight : 600;
    nav.classList.toggle('is-solid', y > 40);
    if (!bar) return;
    var b = branches ? rect(branches) : null;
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
    var r = rect(say);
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
    var svg = $('svg', thread), sew = $('.thread__sew', thread), mask = $('.thread__mask', thread), needle = $('.thread__needle', thread), len = 0, H = 0, pts = [], lastAt = -1;
    var build = function () {
      H = document.body.scrollHeight;
      var gut = parseFloat(getComputedStyle(root).getPropertyValue('--gut')) || 80;
      gut = $('.hero__in') ? parseFloat(getComputedStyle($('.hero__in')).paddingLeft) : 80;
      var x0 = gut / 2, amp = Math.min(12, gut / 5), step = 200, d = 'M' + x0 + ' 90';
      for (var y = 90, i = 0; y < H; y += step, i++) d += ' Q' + (x0 + (i % 2 ? amp : -amp)) + ' ' + (y + step / 2) + ' ' + x0 + ' ' + (y + step);
      svg.setAttribute('viewBox', '0 0 ' + gut + ' ' + H); svg.style.width = gut + 'px'; svg.style.height = H + 'px';
      sew.setAttribute('d', d); mask.setAttribute('d', d);
      len = mask.getTotalLength(); mask.style.strokeDasharray = len;
      pts = []; for (var L = 0; L <= len; L += 6) { var q = mask.getPointAtLength(L); pts.push(q.x, q.y); }
      lastAt = -1; drawThread();
    };
    var drawThread = function () {
      if (!len) return;
      var at = len * clamp((scrollY + innerHeight * .6) / H, 0, 1);
      if (Math.abs(at - lastAt) < .5) return; lastAt = at;
      mask.style.strokeDashoffset = len - at;
      var pt = function (L) { var i = Math.min(pts.length / 2 - 2, Math.floor(L / 6)), f = clamp(L / 6 - i, 0, 1); return { x: pts[i * 2] + (pts[i * 2 + 2] - pts[i * 2]) * f, y: pts[i * 2 + 1] + (pts[i * 2 + 3] - pts[i * 2 + 1]) * f }; };
      var p = pt(at), q = pt(Math.max(0, at - 4));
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
  /* the tapes ease after the scroll instead of jumping with it, moved by transform only */
  var tapeRuns = tapes.map(function (t) { return { el: $('.tape__run', t), dir: +t.getAttribute('data-tape'), x: null, to: 0 }; }), tapeLoop = 0;
  var tapeStep = function () {
    tapeLoop = 0; var busy = false;
    tapeRuns.forEach(function (o) {
      if (o.x === null) o.x = o.to;
      o.x += (o.to - o.x) * .09;
      if (Math.abs(o.to - o.x) > .15) busy = true; else o.x = o.to;
      o.el.style.transform = 'translate3d(' + o.x.toFixed(2) + 'px,0,0)';
    });
    if (busy) tapeLoop = requestAnimationFrame(tapeStep);
  };
  var moveAll = function () {
    if (reduce) return;
    var vh = innerHeight;
    if (tapeBox) {
      var r = rect(tapeBox);
      if (r.bottom > -100 && r.top < vh + 100) {
        var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
        tapeRuns.forEach(function (o) { o.to = o.dir > 0 ? -200 - p * 900 : -1100 + p * 900; });
        if (!tapeLoop) tapeLoop = requestAnimationFrame(tapeStep);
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


  /* services: the three ways rise in and stitch their icons; the seam across the top follows the scroll */
  var waysEl = $('[data-ways]');
  if (waysEl) {
    if (reduce || !('IntersectionObserver' in window)) { waysEl.classList.add('is-in'); waysEl.style.setProperty('--wv', 1); }
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { waysEl.classList.add('is-in'); o.disconnect(); } }, { threshold: .2 }).observe(waysEl);
  }

  /* the tailors: the years count up and the rule fills to ten as the section comes in */
  var yrs = $('[data-years]');
  if (yrs) {
    var yNum = $('[data-count]', yrs);
    var yRun = function () {
      yrs.classList.add('is-in');
      if (reduce) { yrs.style.setProperty('--yf', 1); return; }
      var t0 = 0;
      var step = function (t) { if (!t0) t0 = t; var k = clamp((t - t0) / 1600, 0, 1), e = 1 - Math.pow(1 - k, 3); yNum.textContent = Math.round(e * 10); yrs.style.setProperty('--yf', e.toFixed(3)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    if (!reduce && 'IntersectionObserver' in window) { yNum.textContent = '0'; new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); yRun(); } }, { threshold: .35 }).observe(yrs); }
    else yRun();
  }

  var moveSvc = function () {
    if (reduce || !waysEl) return;
    var r = rect(waysEl), vh = innerHeight;
    if (r.top > vh || r.bottom < 0) return;
    waysEl.style.setProperty('--wv', clamp((vh * .9 - r.top) / (r.height * .75), 0, 1).toFixed(3));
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
    }, 2300);
    if (fine) cover.addEventListener('pointermove', function (e) { cover.style.setProperty('--gx', (((e.clientX / innerWidth) - .5) * 24).toFixed(1) + 'px'); });
  }

  /* the jobs, one at a time. Scrolling never changes the job, so a hard flick can't skip any. It moves on by itself every
     five seconds while on screen (the bar fills as it waits, paused while you point at it); a name, a bar, an arrow or a sideways swipe moves exactly one.
     Each change pleats the next photo in strip by strip, lights its name and moves the glow and the ghost word */
  var stg = $('[data-stage]'), stImgs = stg ? $$('.stage__img', stg) : [], stOn = -1, stEl = 0;
  var stSegs = stg ? $$('.stage__seg', stg) : [];
  var stLists = stg ? [$$('.stage__item', stg), $$('.stage__glow i', stg), $$('.stage__ghost span', stg), stSegs] : [];
  var stSet = function (k) {
    if (k === stOn) return;
    var was = stOn; stOn = k; stEl = 0;
    stImgs.forEach(function (f, i) { if (i !== k && i !== was) f.classList.remove('is-on', 'is-prev', 'is-back'); });
    if (was > -1 && stImgs[was]) { stImgs[was].classList.remove('is-on', 'is-back'); stImgs[was].classList.add('is-prev'); }
    var nf = stImgs[k];
    if (nf) { nf.classList.remove('is-on', 'is-prev', 'is-back'); void nf.offsetWidth; nf.classList.toggle('is-back', k < was); nf.classList.add('is-on'); }
    stLists.forEach(function (L) { L.forEach(function (el, i) { el.classList.toggle('is-on', i === k); }); });
    stSegs.forEach(function (el, i) { el.classList.toggle('is-done', i < k); });
    stg.style.setProperty('--jk', k);
    stg.style.setProperty('--jt', reduce ? 1 : 0);
    stg.style.setProperty('--jp', ((k + (reduce ? 1 : 0)) / stImgs.length).toFixed(4));
  };
  if (stg && stImgs.length) {
    var stN = stImgs.length, stDur = 5000, stSeen = false, stHold = false, stLoop = 0, stLast = 0;
    var stGo = function (k) { stSet((k + stN) % stN); };
    stSet(0);
    if (reduce || !('IntersectionObserver' in window)) stg.classList.add('is-in');
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { stg.classList.add('is-in'); o.disconnect(); } }, { threshold: .2 }).observe(stg);
    $$('[data-go]', stg).forEach(function (btn) { btn.addEventListener('click', function () { stGo(+btn.getAttribute('data-go')); }); });
    $$('[data-step]', stg).forEach(function (btn) { btn.addEventListener('click', function () { stGo(stOn + +btn.getAttribute('data-step')); }); });
    var stFrame = $('.stage__frame', stg), sx = 0, sy = 0, sOn = false;
    if (stFrame) {
      stFrame.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; sOn = true; stHold = true; }, { passive: true });
      stFrame.addEventListener('touchend', function (e) {
        stHold = false; if (!sOn) return; sOn = false;
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) stGo(stOn + (dx < 0 ? 1 : -1));
      }, { passive: true });
      stFrame.addEventListener('touchcancel', function () { sOn = false; stHold = false; }, { passive: true });
    }
    if (!reduce) {
      var stRun = function (t) {
        var dt = stLast ? Math.min(100, t - stLast) : 0; stLast = t;
        if (!stHold && !document.hidden) stEl += dt;
        var f = clamp(stEl / stDur, 0, 1);
        stg.style.setProperty('--jt', f.toFixed(4));
        stg.style.setProperty('--jp', ((stOn + f) / stN).toFixed(4));
        if (f >= 1) stGo(stOn + 1);
        stLoop = stSeen ? requestAnimationFrame(stRun) : 0;
      };
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
        stSeen = e[0].isIntersecting;
        if (stSeen && !stLoop) { stLast = 0; stLoop = requestAnimationFrame(stRun); }
      }, { threshold: .45 }).observe(stFrame || stg);
      if (fine && stFrame) { stFrame.addEventListener('pointerenter', function () { stHold = true; }); stFrame.addEventListener('pointerleave', function () { stHold = false; }); }
    }
    if (fine && stFrame && !reduce) {
      stFrame.addEventListener('pointermove', function (e) {
        var b = stFrame.getBoundingClientRect();
        stFrame.style.setProperty('--sgx', (((e.clientX - b.left) / b.width - .5) * 7).toFixed(2) + 'deg');
        stFrame.style.setProperty('--sgy', (((e.clientY - b.top) / b.height - .5) * -6).toFixed(2) + 'deg');
      });
      stFrame.addEventListener('pointerleave', function () { stFrame.style.setProperty('--sgx', '0deg'); stFrame.style.setProperty('--sgy', '0deg'); });
    }
  }

  /* v3: scroll-read values for the cover and the bride */
  var storyEl = $('[data-story]');
  var moveV3 = function () {
    if (reduce) return;
    var vh = innerHeight;
    if (cover && scrollY < vh * 1.2) cover.style.setProperty('--hs', clamp(scrollY / vh, 0, 1).toFixed(3));
    if (storyEl) {
      var r = rect(storyEl);
      if (r.bottom > 0 && r.top < vh) storyEl.style.setProperty('--sp', clamp(-r.top / (r.height - vh), 0, 1).toFixed(3));
    }
  };

  var raf = 0;
  var tick = function () { raf = 0; RC.clear(); [branches, say, tapeBox, waysEl, storyEl].forEach(function (el) { if (el) RC.set(el, el.getBoundingClientRect()); }); onScroll(); litWords(); if (typeof drawThread === 'function') drawThread(); moveAll(); moveSvc(); moveV3(); };
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  tick();
})();
