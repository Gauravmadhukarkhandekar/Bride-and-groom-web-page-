/* Dr. Akshay & Dr. Prutha — Wedding Invitation · interactions */
(() => {
  'use strict';

  const W = window.WEDDING || {};
  const P = window.PHOTOS || {};
  const G = window.GALLERY || [];
  const R = window.REEL || [];
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isNarrow = () => innerWidth <= 900;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const params = new URLSearchParams(location.search);
  const TZ = 'Asia/Kolkata';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = n => String(n).padStart(2, '0');

  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ------------------------------------------------------------------ dates */
  const istFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric',
    weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  });
  function ist(d) {
    const o = {};
    istFmt.formatToParts(d).forEach(p => { o[p.type] = p.value; });
    return {
      y: +o.year, mo: +o.month, d: +o.day,
      wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday),
      h: +o.hour % 24, mi: +o.minute,
    };
  }
  const fmt = (o, l = 'en-GB') => new Intl.DateTimeFormat(l, { timeZone: TZ, ...o });
  const enDate = d => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d).replace(/^(\w+),?\s/, '$1, ');
  const enDay = d => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d).replace(/^(\w+),?\s/, '$1 · ');
  const enPlain = d => fmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  const enTime = d => fmt({ hour: 'numeric', minute: '2-digit', hour12: true }, 'en-US').format(d);
  const muhurt = new Date(W.muhurt);
  const atNoon = s => new Date(`${s}T12:00:00+05:30`);

  /* ---------------------------------------------------------------- toast */
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    toast(msg);
  }

  /* --------------------------------------------------------------- fill-ins */
  function fill() {
    const map = {
      'date-en': enDate(muhurt),
      'date-short': enPlain(muhurt),
      'date-day': fmt({ weekday: 'long' }).format(muhurt),
      'time-en': enTime(muhurt),
      engagement: W.engagement ? enPlain(atNoon(W.engagement)) : '',
      'venue-name': W.venue?.name,
      'venue-city': W.venue?.city,
      'venue-address': W.venue?.address,
      hashtag: W.hashtag,
      hosts: W.hosts,
    };
    ['groom', 'bride'].forEach(k => {
      const p = W[k] || {};
      map[`${k}-rel`] = p.relation;
      map[`${k}-parents`] = p.parents;
      map[`${k}-intro`] = p.intro;
    });
    $$('[data-fill]').forEach(el => {
      const v = map[el.dataset.fill];
      if (v) el.textContent = v;
    });
    const to = params.get('to');
    if (to) {
      const d = $('#gateDear');
      d.textContent = `Dear ${to.slice(0, 60)},`;
      d.hidden = false;
    }
  }

  /* ---------------------------------------------------------------- photos */
  function mountPhotos(scope = document) {
    $$('[data-photo]', scope).forEach(el => {
      if (el.dataset.mounted) return;
      const k = el.dataset.photo, p = P[k];
      if (!p || !p.src) return;
      el.dataset.mounted = '1';
      el.classList.add('ph');
      const img = new Image();
      img.decoding = 'async';
      img.loading = el.dataset.eager ? 'eager' : 'lazy';
      if (el.dataset.eager) img.fetchPriority = 'high';
      img.alt = el.dataset.alt ?? p.alt ?? '';
      img.src = p.src;
      const done = () => el.classList.add('is-loaded');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      el.appendChild(img);
      if (img.complete && img.naturalWidth) done();
    });
  }

  /* --------------------------------------------------------------- mandala */
  function polar(r, a) { const t = (a - 90) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; }
  const pt = (r, a) => polar(r, a).map(v => v.toFixed(2)).join(' ');
  function ringA() {
    let s = '<circle r="6" fill="currentColor" stroke="none"/><circle r="14"/>';
    for (let i = 0; i < 8; i++) s += `<path transform="rotate(${i * 45})" d="M0 -16C11 -26 11 -40 0 -50C-11 -40 -11 -26 0 -16Z"/><path transform="rotate(${i * 45 + 22.5})" d="M0 -18C5 -26 5 -34 0 -40C-5 -34 -5 -26 0 -18Z" opacity=".6"/>`;
    s += '<circle r="56"/>';
    for (let i = 0; i < 16; i++) s += `<path transform="rotate(${i * 22.5})" d="M0 -58C13 -70 13 -88 0 -100C-13 -88 -13 -70 0 -58Z"/><path transform="rotate(${i * 22.5})" d="M0 -64V-92" opacity=".5"/>`;
    return s;
  }
  function ringB() {
    let s = '<circle r="106"/>';
    for (let i = 0; i < 48; i++) { const [x, y] = polar(112, i * 7.5); s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.6" fill="currentColor" stroke="none"/>`; }
    s += '<circle r="118"/>';
    for (let i = 0; i < 24; i++) {
      const a = i * 15, [x, y] = polar(161, a + 7.5);
      s += `<path d="M${pt(118, a)}Q${pt(141, a + 1.5)} ${pt(155, a + 7.5)}Q${pt(141, a + 13.5)} ${pt(118, a + 15)}"/><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="2.6"/>`;
    }
    return s;
  }
  function ringC() {
    let s = '<circle r="168" stroke-dasharray="2 5"/><circle r="174"/>';
    for (let i = 0; i < 32; i++) s += `<path transform="rotate(${i * 11.25})" d="M0 -176C16 -190 14 -212 0 -226C-14 -212 -16 -190 0 -176Z"/><path transform="rotate(${i * 11.25})" d="M0 -184C7 -194 6 -206 0 -214C-6 -206 -7 -194 0 -184Z" opacity=".55"/>`;
    s += '<circle r="232"/>';
    for (let i = 0; i < 72; i++) { const a = i * 5; s += `<path d="M${pt(232, a)}A10.2 10.2 0 0 1 ${pt(232, a + 5)}"/>`; }
    return s;
  }
  const svgWrap = (cls, inner) => `<svg class="${cls}" viewBox="-250 -250 500 500" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true">${inner}</svg>`;
  function mandalas() {
    const A = ringA(), B = ringB(), C = ringC();
    const html = isNarrow()
      ? `<div class="mandala">${svgWrap('m-a', A + B + C)}</div>`
      : `<div class="mandala">${svgWrap('m-c', C)}${svgWrap('m-b', B)}${svgWrap('m-a', A)}</div>`;
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-spinning', e.isIntersecting)));
    $$('[data-mandala]').forEach(el => { el.innerHTML = html; io.observe(el); });
  }

  /* ----------------------------------------------------------------- toran */
  function toran() {
    const w = 150, beads = [];
    for (let i = 1; i < 16; i++) {
      const t = i / 16, x = 2 * (1 - t) * t * 75 + t * t * w, y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 64 + t * t * 6;
      beads.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 2 ? 2.6 : 1.7}"/>`);
    }
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='118' viewBox='0 0 ${w} 118'>
      <g fill='none' stroke='#c9a24d' stroke-width='1.1'>
        <path d='M0 4.5H${w}'/><path d='M0 6Q75 64 ${w} 6' opacity='.55'/>
        <path d='M75 35V56'/><path d='M75 56C84 66 84 84 75 100C66 84 66 66 75 56Z'/><path d='M75 60V96' opacity='.5'/>
        <path d='M0 5V24M${w} 5V24'/><circle cx='0' cy='30' r='6'/><circle cx='${w}' cy='30' r='6'/>
        <path d='M0 36V48M${w} 36V48' opacity='.7'/>
      </g>
      <g fill='#c9a24d'>${beads.join('')}<circle cx='75' cy='106' r='3'/><circle cx='0' cy='30' r='2.4'/><circle cx='${w}' cy='30' r='2.4'/><circle cx='0' cy='52' r='2.2'/><circle cx='${w}' cy='52' r='2.2'/></g>
    </svg>`;
    $$('.toran').forEach(el => { el.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' '))}")`; });
  }

  /* -------------------------------------------------------- petals + akshata */
  const fx = (() => {
    const cv = $('#fx'), ctx = cv.getContext('2d');
    let w = 0, h = 0, raf = 0, last = 0, ambientOn = false;
    const parts = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const pick = a => a[(Math.random() * a.length) | 0];
    const PAL = { rose: ['#5e0a1f', '#a3172f', '#e0607a'], marigold: ['#a8430a', '#e8820f', '#ffcb55'], blush: ['#b56575', '#efb0bd', '#fff0f2'] };
    const sprites = {};
    Object.entries(PAL).forEach(([k, pal]) => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'); x.translate(32, 32);
      const g = x.createLinearGradient(0, 28, 0, -28);
      g.addColorStop(0, pal[0]); g.addColorStop(.55, pal[1]); g.addColorStop(1, pal[2]);
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 28);
      x.bezierCurveTo(23, 14, 21, -20, 5, -28); x.quadraticCurveTo(0, -22, -5, -28); x.bezierCurveTo(-21, -20, -23, 14, 0, 28); x.fill();
      x.globalAlpha = .28; x.strokeStyle = '#fff'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, 24); x.quadraticCurveTo(3, 0, 0, -20); x.stroke();
      sprites[k] = c;
    });
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    addEventListener('resize', resize);
    const petal = (x, y, vx, vy, amb) => ({ t: 0, x, y, vx, vy, s: rnd(10, 18) * (amb ? .85 : 1), r: rnd(0, 6.28), vr: rnd(-.03, .03), f: rnd(0, 6.28), vf: rnd(.02, .06), sp: pick(['rose', 'rose', 'marigold', 'blush']), amb, sw: rnd(0, 6.28) });
    const grain = (x, y, vx, vy) => ({ t: 1, x, y, vx, vy, s: rnd(2.3, 3.4), r: rnd(0, 6.28), vr: rnd(-.25, .25), c: pick(['#f3c34f', '#e9b23c', '#f6d77a', '#fff1c4', '#c8202e', '#b31b2a']) });
    function step(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.t === 0) {
          const drag = Math.pow(.965, dt);
          p.vx *= drag; p.vy = p.vy * drag + .035 * dt;
          if (p.vy > (p.amb ? .9 : 1.7)) p.vy = p.amb ? .9 : 1.7;
          p.sw += .022 * dt;
          p.x += (p.vx + Math.sin(p.sw) * .5) * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.f += p.vf * dt;
        } else {
          p.vx *= Math.pow(.99, dt); p.vy = Math.min(p.vy + .17 * dt, 9);
          p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        }
        if (p.y > h + 40 || p.x < -80 || p.x > w + 80) parts.splice(i, 1);
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        if (p.t === 0) {
          ctx.scale(.25 + .75 * Math.abs(Math.cos(p.f)), 1);
          ctx.globalAlpha = p.amb ? .78 : .95;
          ctx.drawImage(sprites[p.sp], -p.s / 2, -p.s / 2, p.s, p.s);
        } else {
          ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s * .42, p.s, 0, 0, 6.283); ctx.fill();
        }
        ctx.restore();
      }
    }
    function maintain() {
      const target = innerWidth < 700 ? 6 : 11;
      let n = 0;
      for (const p of parts) if (p.amb) n++;
      if (n < target && Math.random() < .025) parts.push(petal(rnd(0, w), -20, rnd(-.3, .3), rnd(.3, .7), true));
    }
    function loop(ts) {
      const dt = Math.min(3, (ts - (last || ts)) / 16.67);
      last = ts;
      if (ambientOn && !document.hidden) maintain();
      step(dt); draw();
      if (parts.length || ambientOn) raf = requestAnimationFrame(loop);
      else { raf = 0; last = 0; ctx.clearRect(0, 0, w, h); }
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    return {
      burst(x, y, n = 80, petalShare = .45) {
        if (reduce) return;
        for (let i = 0; i < n; i++) {
          const a = rnd(-Math.PI * .92, -Math.PI * .08), sp = rnd(4, 13);
          parts.push(Math.random() < petalShare ? petal(x, y, Math.cos(a) * sp * .7, Math.sin(a) * sp * .7, false) : grain(x, y, Math.cos(a) * sp, Math.sin(a) * sp));
        }
        kick();
      },
      rain(n = 140) {
        if (reduce) return;
        for (let i = 0; i < n; i++) {
          const x = rnd(0, w), y = rnd(-h * .7, -10);
          parts.push(Math.random() < .35 ? petal(x, y, rnd(-.5, .5), rnd(.8, 1.6), false) : grain(x, y, rnd(-.6, .6), rnd(1, 4)));
        }
        kick();
      },
      ambient(on) { ambientOn = on && !reduce; kick(); },
    };
  })();

  /* ----------------------------------------------------------------- audio */
  const audio = (() => {
    let ctx, master, bus, playing = false, timer, next = 0, beat = 0, wave, el, fadeT;
    const SA = 138.59; // C#3
    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
      bus = ctx.createGain();
      const verb = ctx.createConvolver();
      const len = ctx.sampleRate * 3.4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      verb.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = .55;
      bus.connect(master); bus.connect(verb); verb.connect(wet); wet.connect(master);
      const amps = [0, 1, .62, .48, .52, .38, .44, .3, .32, .22, .2, .15, .12, .1, .08, .06, .05, .04];
      wave = ctx.createPeriodicWave(new Float32Array(amps.length), new Float32Array(amps));
      return ctx;
    }
    function pluck(f, t, dur, vol) {
      [0, .6].forEach((det, j) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
        o.setPeriodicWave(wave); o.frequency.value = f + det;
        lp.type = 'lowpass'; lp.Q.value = .5;
        lp.frequency.setValueAtTime(f * 16, t); lp.frequency.exponentialRampToValueAtTime(f * 3, t + dur);
        const v = vol * (j ? .45 : 1);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.connect(lp); lp.connect(g); g.connect(bus);
        o.start(t); o.stop(t + dur + .1);
      });
    }
    function schedule() {
      while (next < ctx.currentTime + 1.5) {
        const i = beat % 4;
        pluck([SA * .75, SA, SA, SA / 2][i], next, i === 3 ? 6.5 : 4.8, i === 3 ? .2 : .14);
        next += i === 3 ? 1.6 : 1.05;
        beat++;
      }
    }
    function bell() {
      if (!ensure()) return;
      ctx.resume();
      const t = ctx.currentTime + .03, f0 = 587;
      [[1, 1, 3.4], [2.02, .42, 2.3], [2.76, .5, 2.5], [5.4, .2, 1.3], [8.93, .1, .8]].forEach(([r, a, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f0 * r;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13 * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(ctx.destination); g.connect(bus);
        o.start(t); o.stop(t + d + .05);
      });
    }
    const btn = $('#sound');
    function ui() { btn.classList.toggle('is-on', playing); btn.setAttribute('aria-pressed', String(playing)); btn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music'); }
    function start() {
      if (playing) return;
      playing = true; ui();
      if (W.music) {
        el = el || Object.assign(new Audio(W.music), { loop: true, preload: 'auto' });
        el.volume = 0;
        el.play().catch(() => { playing = false; ui(); });
        let v = 0;
        clearInterval(fadeT);
        fadeT = setInterval(() => { v = Math.min(.7, v + .012); el.volume = v; if (v >= .7) clearInterval(fadeT); }, 80);
        return;
      }
      if (!ensure()) { playing = false; ui(); return; }
      ctx.resume();
      next = ctx.currentTime + .15;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(.55, ctx.currentTime, .9);
      schedule();
      timer = setInterval(schedule, 250);
    }
    function stop() {
      if (!playing) return;
      playing = false; ui();
      if (W.music && el) { clearInterval(fadeT); el.pause(); return; }
      clearInterval(timer);
      if (master && ctx) master.gain.setTargetAtTime(0, ctx.currentTime, .25);
    }
    btn.addEventListener('click', () => (playing ? stop() : start()));
    let wasPlaying = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { wasPlaying = playing; stop(); } else if (wasPlaying) start();
    });
    return { bell, start, stop };
  })();

  /* ----------------------------------------------------------------- lenis */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollTo = (target, opts = {}) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.5, ...opts });
    else if (typeof target === 'number') window.scrollTo({ top: target });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ------------------------------------------------------------ gate + hero */
  const gate = $('#gate');
  let opened = false;
  function liveHero() {
    const hero = $('.hero');
    $$('[data-hero]', hero).forEach((el, i) => el.style.setProperty('--d', `${[.15, .3, 1.2, 1.35, 1.5, 1.68][i] ?? 1.7}s`));
    requestAnimationFrame(() => hero.classList.add('is-live'));
  }
  function unlock() {
    document.body.classList.remove('is-locked');
    window.scrollTo(0, 0);
    lenis?.start();
    if (hasGSAP) ScrollTrigger.refresh();
    fx.ambient(true);
  }
  function openGate() {
    if (opened) return;
    opened = true;
    try { sessionStorage.setItem('ap-open', '1'); } catch { /* private mode */ }
    audio.bell();
    if (W.music) audio.start(); else setTimeout(() => audio.start(), 900);
    gate.classList.add('is-opening');
    const r = $('#openInvite').getBoundingClientRect();
    fx.burst(r.left + r.width / 2, r.top + r.height / 2, 110, .5);
    setTimeout(() => gate.classList.add('is-open'), reduce ? 0 : 420);
    setTimeout(() => { unlock(); liveHero(); }, reduce ? 0 : 1250);
    setTimeout(() => gate.classList.add('is-gone'), reduce ? 10 : 2700);
  }
  function initGate() {
    let skip = params.has('open');
    try { skip = skip || sessionStorage.getItem('ap-open') === '1'; } catch { /* ignore */ }
    if (skip) {
      opened = true;
      gate.classList.add('is-gone');
      unlock(); liveHero();
      if (location.hash && $(location.hash)) setTimeout(() => scrollTo($(location.hash), { immediate: true }), 300);
      return;
    }
    lenis?.stop();
    $('#openInvite').addEventListener('click', openGate);
    $('#openInvite').focus({ preventScroll: true });
  }

  /* -------------------------------------------------------------- countdown */
  function countdown() {
    const el = $('#countdown'), target = muhurt.getTime();
    const U = ['days', 'hours', 'minutes', 'seconds'];
    el.innerHTML = U.map(k => `<div class="cd__u"><span class="cd__n" data-k="${k}">00</span><span class="cd__l">${k}</span></div>`).join('');
    const nodes = Object.fromEntries($$('.cd__n', el).map(n => [n.dataset.k, n]));
    const set = (k, v) => {
      const n = nodes[k], s = k === 'days' ? String(v) : pad2(v);
      if (n.textContent === s) return;
      n.textContent = s; n.classList.remove('tick'); void n.offsetWidth; n.classList.add('tick');
    };
    let iv;
    const tick = () => {
      const d = target - Date.now();
      if (d <= 0) { clearInterval(iv); el.innerHTML = '<p class="cd__done">Happily married — thank you for your blessings</p>'; return; }
      set('days', Math.floor(d / 864e5)); set('hours', Math.floor(d / 36e5) % 24);
      set('minutes', Math.floor(d / 6e4) % 60); set('seconds', Math.floor(d / 1e3) % 60);
    };
    tick();
    iv = setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------------- reveals */
  function reveals() {
    const io = new IntersectionObserver(entries => {
      let i = 0;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', `${Math.min(i++ * .09, .6)}s`);
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('[data-reveal]').forEach(el => io.observe(el));
    return io;
  }

  /* ------------------------------------------------------------------- nav */
  function nav() {
    const navEl = $('#nav'), burger = $('#burger'), menu = $('#menu');
    const toggleMenu = open => {
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', String(!open));
      if (open) lenis?.stop(); else lenis?.start();
    };
    burger.addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const t = a.getAttribute('href').length > 1 && $(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      if (document.body.classList.contains('menu-open')) toggleMenu(false);
      scrollTo(t);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) toggleMenu(false); });

    const hero = $('.hero');
    new IntersectionObserver(([e]) => navEl.classList.toggle('is-visible', !e.isIntersecting && opened), { rootMargin: '-35% 0px 0px 0px' }).observe(hero);
    const links = $$('.nav__links a');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === `#${e.target.id}`));
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(l => { const s = $(l.getAttribute('href')); if (s) io.observe(s); });
  }

  /* ---------------------------------------------------------------- cursor */
  function cursor() {
    if (!finePointer || reduce) return;
    root.classList.add('has-cursor');
    const c = $('.cursor'), ring = $('.cursor__ring'), dot = $('.cursor__dot'), label = $('.cursor__label');
    let mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px)`; }, { passive: true });
    (function loop() { rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = `translate(${rx}px, ${ry}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor], a, button, label, input, textarea, select');
      const lab = t?.closest('[data-cursor]')?.dataset.cursor;
      c.classList.toggle('is-hover', !!lab);
      c.classList.toggle('is-link', !!t && !lab);
      label.textContent = lab || '';
    });
    addEventListener('pointerdown', () => c.classList.add('is-down'));
    addEventListener('pointerup', () => c.classList.remove('is-down'));
    document.addEventListener('pointerleave', () => { mx = my = -100; });
  }

  /* ---------------------------------------------------------------- couple */
  function couple() {
    $$('[data-flip]').forEach(card => {
      const flip = () => {
        const on = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', String(on));
        if (on) { const r = card.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height * .35, 26, .7); }
      };
      card.addEventListener('click', flip);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      if (!finePointer || reduce) return;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
        card.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - .5) * 8}deg`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ----------------------------------------------------------------- story */
  function story() {
    const layers = $$('.story__layer'), steps = $$('.step'), num = $('#storyNum');
    const set = i => {
      layers.forEach((l, j) => l.classList.toggle('is-active', i === j));
      steps.forEach((s, j) => s.classList.toggle('is-active', i === j));
      num.textContent = pad2(i + 1);
    };
    set(0);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(+e.target.dataset.step); }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => io.observe(s));
  }

  /* -------------------------------------------------------------- antarpat */
  function antarpat() {
    const sec = $('#antarpat'), cloth = $('#cloth'), photo = $('.antarpat__photo .arch-photo'), stage = $('.antarpat__stage');
    let revealed = false;
    const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const shower = () => {
      fx.rain(innerWidth < 700 ? 110 : 170);
      const r = stage.getBoundingClientRect();
      fx.burst(r.left + r.width / 2, r.top + r.height * .2, 60, .3);
    };
    const update = p => {
      const k = clamp((p - .16) / .5, 0, 1), e = ease(k);
      cloth.style.transform = `translateY(${(e * 135).toFixed(2)}%) scaleY(${(1 - e * .22).toFixed(3)})`;
      cloth.style.opacity = String(1 - clamp((k - .7) / .3, 0, 1));
      photo.style.setProperty('--b', (.55 + .45 * e).toFixed(3));
      photo.style.setProperty('--s', (.7 + .35 * e).toFixed(3));
      photo.style.setProperty('--ps', (.94 + .06 * e).toFixed(3));
      if (k >= .97 && !revealed) { revealed = true; sec.classList.add('is-revealed'); shower(); }
      else if (k < .55 && revealed) { revealed = false; sec.classList.remove('is-revealed'); }
    };
    if (hasGSAP) ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => update(s.progress) });
    else addEventListener('scroll', () => { const r = sec.getBoundingClientRect(); update(clamp(-r.top / (r.height - innerHeight), 0, 1)); }, { passive: true });
    update(0);
    stage.addEventListener('click', e => fx.burst(e.clientX, e.clientY, 40, .25));
    $('#akshataBtn').addEventListener('click', shower);
  }

  /* --------------------------------------------------------------- events */
  const venueOf = e => e.venue || W.venue?.name || '';
  const addrOf = e => e.address || W.venue?.address || '';
  const mapsOf = e => e.maps || W.venue?.maps || '#';
  const utc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const titleOf = e => `${e.en} · Dr. Akshay & Dr. Prutha`;
  const gcal = e => {
    const q = new URLSearchParams({
      action: 'TEMPLATE', text: titleOf(e), dates: `${utc(e.s)}/${utc(e.e)}`,
      details: e.note || '', location: `${venueOf(e)}, ${addrOf(e)}`, ctz: TZ,
    });
    return `https://calendar.google.com/calendar/render?${q}`;
  };
  const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, m => `\\${m}`);
  function ics(list, name) {
    const now = utc(new Date());
    const body = list.map(e => [
      'BEGIN:VEVENT', `UID:${e.id}-${utc(e.s)}@akshay-prutha-wedding`, `DTSTAMP:${now}`, `DTSTART:${utc(e.s)}`, `DTEND:${utc(e.e)}`,
      `SUMMARY:${icsEsc(titleOf(e))}`, `LOCATION:${icsEsc(`${venueOf(e)}, ${addrOf(e)}`)}`, `DESCRIPTION:${icsEsc(e.note || '')}`, 'END:VEVENT',
    ].join('\r\n')).join('\r\n');
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dr. Akshay & Dr. Prutha//Wedding//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', body, 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' })), download: name });
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  let EVENTS = [];
  function events() {
    EVENTS = (W.events || []).map(e => ({ ...e, s: new Date(e.start), e: new Date(e.end || e.start) })).sort((a, b) => a.s - b.s);
    const days = new Map();
    EVENTS.forEach(e => { const t = ist(e.s), k = `${t.y}-${t.mo}-${t.d}`; if (!days.has(k)) days.set(k, []); days.get(k).push(e); });
    const card = e => {
      const meta = `<ul class="ev__meta">
          <li><svg aria-hidden="true"><use href="#i-cal"/></svg><span>${esc(enDate(e.s))}</span></li>
          <li><svg aria-hidden="true"><use href="#i-clock"/></svg><span>${e.main ? 'Muhurt at ' : ''}<strong>${esc(enTime(e.s))}</strong></span></li>
          <li><svg aria-hidden="true"><use href="#i-pin"/></svg><span>${esc(venueOf(e))}${e.main ? `<br><small>${esc(addrOf(e))}</small>` : ''}</span></li>
        </ul>`;
      const actions = `<div class="ev__actions">
          <button class="btn btn--sm" type="button" data-cal="${esc(e.id)}" aria-haspopup="true"><svg aria-hidden="true"><use href="#i-cal"/></svg>Add to calendar</button>
          <a class="btn btn--sm" href="${esc(mapsOf(e))}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-pin"/></svg>Directions</a>
          <div class="cal-pop" data-pop="${esc(e.id)}"><a href="${esc(gcal(e))}" target="_blank" rel="noopener">Google Calendar</a><button type="button" data-ics="${esc(e.id)}">Apple / Outlook (.ics)</button></div>
        </div>`;
      if (e.main) {
        return `<article class="ev ev--main" data-reveal><svg class="ev__icon" aria-hidden="true"><use href="#i-${esc(e.icon || 'kalash')}"/></svg>
          <div><span class="ev__badge">Shubh Muhurt</span><h3 class="ev__title">${esc(e.en)}</h3><p class="ev__en">${esc(e.sub || '')}</p>${meta}<p class="ev__note">${esc(e.note)}</p></div>${actions}</article>`;
      }
      return `<article class="ev" style="--sw:${esc(e.swatch || '#c9a24d')}" data-reveal><svg class="ev__icon" aria-hidden="true"><use href="#i-${esc(e.icon || 'star')}"/></svg>
        <h3 class="ev__title">${esc(e.en)}</h3><p class="ev__en">${esc(e.sub || '')}</p>${meta}<p class="ev__note">${esc(e.note)}</p>${actions}</article>`;
    };
    $('#calAll').addEventListener('click', () => ics(EVENTS, 'akshay-prutha-wedding.ics'));
    $('#eventsList').innerHTML = [...days.values()].map(list => {
      const nonMain = list.filter(x => !x.main).length;
      const gridCls = nonMain === 3 ? 'ev-grid ev-grid--3' : 'ev-grid';
      return `<div class="ev-day">${days.size > 1 ? `<div class="ev-day__head" data-reveal><span class="ev-day__en">${esc(enDay(list[0].s))}</span></div>` : ''}
      <div class="${gridCls}">${list.map(card).join('')}</div></div>`;
    }).join('');

    document.addEventListener('click', e => {
      const calBtn = e.target.closest('[data-cal]');
      const icsBtn = e.target.closest('[data-ics]');
      if (icsBtn) { const ev = EVENTS.find(x => x.id === icsBtn.dataset.ics); if (ev) ics([ev], `${ev.id}-akshay-prutha.ics`); }
      $$('.cal-pop.is-open').forEach(p => { if (!calBtn || p.dataset.pop !== calBtn.dataset.cal) p.classList.remove('is-open'); });
      if (calBtn) $(`.cal-pop[data-pop="${calBtn.dataset.cal}"]`)?.classList.toggle('is-open');
    });
  }

  /* ------------------------------------------------------------------ reel */
  function reel() {
    const track = $('#reelTrack');
    track.innerHTML = R.filter(k => P[k]).map((k, i) => `<figure class="reel__item" style="aspect-ratio:${P[k].r}"><div class="reel__img"><div data-photo="${k}"></div></div><figcaption>${pad2(i + 1)}</figcaption></figure>`).join('')
      + '<div class="reel__end"><p class="script gold-text">&amp; forever</p><small>Two hearts, one lifetime of love and laughter.</small></div>';
    if (!hasGSAP || reduce) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#golden', pin: true, start: 'top top', end: () => `+=${dist()}`, scrub: 1, invalidateOnRefresh: true } });
      $$('.reel__img > div', track).forEach(img => gsap.fromTo(img, { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: img.closest('.reel__item'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } }));
      gsap.fromTo('.reel__head', { opacity: 1 }, { opacity: .25, ease: 'none', scrollTrigger: { trigger: '#golden', start: 'top top', end: () => `+=${innerWidth * .5}`, scrub: true } });
    });
  }

  /* --------------------------------------------------------------- gallery */
  function gallery() {
    const grid = $('#masonry');
    grid.innerHTML = G.filter(k => P[k]).map((k, i) => `
      <figure class="m-item" data-cat="${esc(P[k].c)}" data-key="${esc(k)}" tabindex="0" role="button" aria-label="Open photo ${i + 1}" data-cursor="View" data-reveal>
        <div data-photo="${esc(k)}" style="aspect-ratio:${esc(P[k].r)}"></div>
        ${P[k].caption ? `<figcaption class="m-item__cap">${esc(P[k].caption)}</figcaption>` : ''}
      </figure>`).join('');
    const items = $$('.m-item', grid);
    const visible = () => items.filter(i => !i.classList.contains('is-hidden')).map(i => i.dataset.key);
    $$('.chip').forEach(chip => chip.addEventListener('click', () => {
      $$('.chip').forEach(c => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-selected', String(c === chip)); });
      const f = chip.dataset.filter;
      items.forEach(i => {
        const show = f === 'all' || i.dataset.cat === f;
        i.classList.toggle('is-hidden', !show);
        if (show) { i.classList.remove('is-in'); requestAnimationFrame(() => requestAnimationFrame(() => i.classList.add('is-in'))); }
      });
      if (hasGSAP) ScrollTrigger.refresh();
    }));
    const open = item => { const list = visible(); lightbox.open(list, list.indexOf(item.dataset.key)); };
    grid.addEventListener('click', e => { const it = e.target.closest('.m-item'); if (it) open(it); });
    grid.addEventListener('keydown', e => { const it = e.target.closest('.m-item'); if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(it); } });
  }

  /* -------------------------------------------------------------- lightbox */
  const lightbox = (() => {
    const el = $('#lightbox'), img = $('.lb__img', el), count = $('.lb__count', el);
    let list = [], i = 0, lastFocus = null;
    function show(n) {
      i = (n + list.length) % list.length;
      const k = list[i], url = P[k].src;
      img.classList.add('is-swapping');
      const pre = new Image();
      pre.src = url;
      (pre.decode ? pre.decode() : Promise.resolve()).catch(() => {}).then(() => {
        if (list[i] !== k) return;
        img.src = url; img.alt = P[k].alt || '';
        img.classList.remove('is-swapping');
      });
      count.textContent = `${pad2(i + 1)} / ${pad2(list.length)}${P[k].caption ? ` · ${P[k].caption}` : ''}`;
    }
    function open(l, n) {
      list = l; lastFocus = document.activeElement;
      show(n);
      el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
      lenis?.stop();
      $('.lb__close', el).focus({ preventScroll: true });
    }
    function close() {
      el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
      lenis?.start();
      lastFocus?.focus?.({ preventScroll: true });
    }
    $('.lb__close', el).addEventListener('click', close);
    $('.lb__prev', el).addEventListener('click', () => show(i - 1));
    $('.lb__next', el).addEventListener('click', () => show(i + 1));
    document.addEventListener('keydown', e => {
      if (!el.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(i + 1);
      if (e.key === 'ArrowLeft') show(i - 1);
    });
    const stage = $('.lb__stage', el);
    let sx = 0, sy = 0, moved = false;
    stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; moved = false; });
    stage.addEventListener('pointerup', e => {
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { moved = true; show(i + (dx < 0 ? 1 : -1)); }
      else if (dy > 90) { moved = true; close(); }
    });
    stage.addEventListener('click', e => { if (!moved && e.target === stage) close(); });
    return { open };
  })();

  /* ----------------------------------------------------------------- venue */
  function venue() {
    const v = W.venue || {};
    $('#mapsLink').href = v.maps || '#';
    $('#copyAddr').addEventListener('click', () => copy(v.address, 'Address copied'));
    const frame = $('#mapFrame');
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { frame.src = v.embed || ''; o.disconnect(); } }, { rootMargin: '600px' }).observe(frame);
  }

  /* ------------------------------------------------------------------ rsvp */
  function rsvp() {
    const form = $('#rsvpForm'), thanks = $('#rsvpThanks'), attendBox = $('#rsvpAttendFields');
    const evWrap = $('#rsvpEvents'), err = $('#rsvpError');
    if (!form) return;

    // Populate event checkboxes dynamically from config
    evWrap.innerHTML = (W.events || []).map(ev => `
      <label class="ev-check">
        <input type="checkbox" name="events" value="${esc(ev.en)}" checked>
        <span>${esc(ev.en)}</span>
      </label>`).join('');

    const syncAttend = () => {
      const yes = form.elements.attending.value === 'yes';
      attendBox.hidden = !yes;
    };
    $$('input[name="attending"]', form).forEach(r => r.addEventListener('change', syncAttend));
    syncAttend();

    function buildWhatsAppLink(data) {
      const lines = [
        `Wedding RSVP — Dr. Akshay & Dr. Prutha`,
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        `Attending: ${data.attending === 'yes' ? 'Joyfully Accepts' : 'Regretfully Declines'}`,
      ];
      if (data.attending === 'yes') {
        lines.push(`Guests: ${data.guests}`);
        if (data.city) lines.push(`Travelling from: ${data.city}`);
        if (data.events.length) lines.push(`Events: ${data.events.join(', ')}`);
      }
      if (data.message) lines.push(`Wishes: ${data.message}`);
      const num = (W.rsvp?.whatsappNumber || '').replace(/\D/g, '');
      const base = num ? `https://wa.me/${num}` : 'https://wa.me/';
      return `${base}?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    function showThanks(data) {
      form.hidden = true;
      thanks.hidden = false;
      $('#rsvpThanksMsg').textContent = data.attending === 'yes'
        ? `Thank you, ${data.name}! We are thrilled to welcome you (${data.guests} ${data.guests === '1' ? 'guest' : 'guests'}) to Aamrai Resort for the celebrations.`
        : `Thank you for letting us know, ${data.name}. We will miss having you there, and we truly cherish your warm wishes and blessings.`;
      $('#rsvpWaBtn').href = buildWhatsAppLink(data);
    }

    // Restore previous RSVP if already submitted in this browser
    try {
      const saved = JSON.parse(localStorage.getItem('ap-rsvp') || 'null');
      if (saved && saved.name) {
        $('#rsvpName').value = saved.name || '';
        $('#rsvpPhone').value = saved.phone || '';
        $('#rsvpCity').value = saved.city || '';
        $('#rsvpMessage').value = saved.message || '';
        if (saved.guests) $('#rsvpGuests').value = saved.guests;
        showThanks(saved);
      }
    } catch { /* ignore */ }

    $('#rsvpEditBtn').addEventListener('click', () => {
      thanks.hidden = true;
      form.hidden = false;
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      err.hidden = true;
      const name = $('#rsvpName').value.trim();
      const phone = $('#rsvpPhone').value.trim();
      if (!name || !phone) {
        err.textContent = 'Please enter both your full name and phone number.';
        err.hidden = false;
        (!name ? $('#rsvpName') : $('#rsvpPhone')).focus();
        return;
      }
      const attending = form.elements.attending.value;
      const data = {
        name,
        phone,
        attending,
        guests: attending === 'yes' ? $('#rsvpGuests').value : '0',
        city: attending === 'yes' ? $('#rsvpCity').value.trim() : '',
        events: attending === 'yes' ? $$('input[name="events"]:checked', form).map(c => c.value) : [],
        message: $('#rsvpMessage').value.trim(),
        submittedAt: new Date().toISOString(),
      };

      const btn = $('#rsvpSubmitBtn');
      btn.disabled = true;

      // Optional remote endpoint (Formspree / Google Apps Script)
      if (W.rsvp?.endpoint) {
        try {
          await fetch(W.rsvp.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(data),
          });
        } catch { /* still show local confirmation + WhatsApp option */ }
      }

      try { localStorage.setItem('ap-rsvp', JSON.stringify(data)); } catch { /* ignore */ }
      btn.disabled = false;
      showThanks(data);
      const r = thanks.getBoundingClientRect();
      fx.burst(r.left + r.width / 2, Math.max(120, r.top + 80), 90, .55);
      toast('RSVP confirmed — thank you!');
    });
  }

  /* ---------------------------------------------------------------- footer */
  function footer() {
    $('#hashtag').addEventListener('click', () => copy(W.hashtag || '', `Copied ${W.hashtag}`));
    $('#shareBtn').addEventListener('click', async () => {
      const url = location.href.split('#')[0].replace(/[?&]open=1/, '');
      const data = {
        title: 'Dr. Akshay & Dr. Prutha · Wedding Invitation',
        text: `You are warmly invited to the wedding of Dr. Akshay & Dr. Prutha — ${enDate(muhurt)} at ${W.venue?.name}.`,
        url,
      };
      if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e.name === 'AbortError') return; } }
      copy(url, 'Invitation link copied');
    });
  }

  /* -------------------------------------------------------------- parallax */
  function parallax() {
    if (!hasGSAP || reduce) return;
    const st = (trigger, start = 'top bottom', end = 'bottom top') => ({ trigger, start, end, scrub: true });
    gsap.to('.hero__arch', { yPercent: -7, ease: 'none', scrollTrigger: st('.hero', 'top top') });
    gsap.to('.hero__name--1', { xPercent: -12, ease: 'none', scrollTrigger: st('.hero', 'top top') });
    gsap.to('.hero__name--2', { xPercent: 12, ease: 'none', scrollTrigger: st('.hero', 'top top') });
    gsap.to('.hero__mandala', { scale: 1.15, opacity: .08, ease: 'none', scrollTrigger: st('.hero', 'top top') });
    gsap.fromTo('.couple__amp', { rotate: -12 }, { rotate: 12, ease: 'none', scrollTrigger: st('.couple') });
    gsap.fromTo('.footer__mandala', { rotate: -20 }, { rotate: 20, ease: 'none', scrollTrigger: st('.footer') });
  }

  /* ------------------------------------------------------------------ boot */
  fill();
  mandalas();
  toran();
  mountPhotos();
  countdown();
  nav();
  cursor();
  couple();
  story();
  antarpat();
  events();
  reel();
  gallery();
  mountPhotos();
  venue();
  rsvp();
  footer();
  reveals();
  parallax();
  initGate();
  (document.fonts?.ready || Promise.resolve()).then(() => { if (hasGSAP) ScrollTrigger.refresh(); });
  addEventListener('load', () => hasGSAP && ScrollTrigger.refresh());
})();
