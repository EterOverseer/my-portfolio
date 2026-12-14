/* Swarm rebuild v4 — สลับหน้าโดยให้เมาส์หลายตัวลากของเก่าออก แล้วลากของใหม่เข้า
   ใช้ timeline แทนคิวงาน: หน้าจะมีกี่ชิ้น การสลับก็ใช้เวลาใกล้เคียงกัน (ประมาณ 1.3 วินาที)
   ชิ้นงานระบุด้วย data-b="type | slide | drag | scan | pop" */
const Swarm = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAMES = ['Layout', 'Type', 'Media', 'IoT', 'Linux', 'n8n'];
  const COLORS = ['#38b6ff', '#2ee59d', '#ff8585', '#ffd93d', '#c99bff', '#ff9f43'];
  const DUR = { type: .45, slide: .38, drag: .4, scan: .65, pop: .28 };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const back = k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
  const chars = t => window.Intl && Intl.Segmenter
    ? Array.from(new Intl.Segmenter().segment(t), s => s.segment) : Array.from(t);

  const layer = document.createElement('div');
  layer.id = 'swarm-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const cursors = Array.from({ length: innerWidth < 640 ? 4 : 6 }, (_, i) => {
    const el = document.createElement('div'), sel = document.createElement('div');
    el.className = 'sw-cur'; sel.className = 'sw-sel'; sel.hidden = true;
    el.style.setProperty('--c', COLORS[i]); sel.style.setProperty('--c', COLORS[i]);
    el.innerHTML = '<svg width="16" height="22" viewBox="0 0 16 22"><path d="M1 1v17l4.5-4 3 7 3.2-1.4-3-6.8H15z" fill="var(--c)" stroke="#06121f" stroke-width="1.2"/></svg><span></span>';
    el.querySelector('span').textContent = NAMES[i];
    layer.append(sel, el);
    return { el, sel, color: COLORS[i], x: rand(0, innerWidth), y: rand(0, innerHeight), idle: 9 };
  });

  let speed = reduce ? 0 : 1, clock = 0, last = 0, raf = 0, tweens = [], pending = null;

  function prepare(el) {
    if (el._ready || el.dataset.b !== 'type') { el._ready = true; return; }
    el._ready = true;
    el._g = chars(el.textContent);
    el._a = document.createElement('span'); el._c = document.createElement('i'); el._r = document.createElement('span');
    el._r.style.visibility = 'hidden';
    el._a.textContent = el.textContent;
    el.textContent = '';
    el.append(el._a, el._c, el._r);
  }
  function type(el, k) {
    const n = Math.round(el._g.length * k);
    el._a.textContent = el._g.slice(0, n).join('');
    el._r.textContent = el._g.slice(n).join('');
  }
  /* คืนสภาพชิ้นงานให้แสดงครบตามปกติ */
  function clear(el) {
    Object.assign(el.style, { translate: '', scale: '', opacity: '', clipPath: '' });
    if (el._g) { type(el, 1); el._c.className = ''; }
  }

  function apply(tw, k) {
    const { el, kind, dir } = tw, s = el.style, e = ease(k);
    if (kind === 'out') {
      s.translate = `${-dir * 150 * k * k}px ${tw.dy * k * k}px`;
      s.opacity = 1 - k * k;
    } else if (kind === 'type') {
      type(el, k);
      el._c.className = k > 0 && k < 1 ? 'sw-caret' : '';
      el._c.style.setProperty('--c', tw.c.color);
    } else if (kind === 'slide') {
      s.translate = `${dir * 110 * Math.pow(1 - k, 3)}px 0`;
      s.opacity = Math.min(1, k * 1.8);
    } else if (kind === 'drag' || kind === 'scan') {
      s.opacity = k > 0 ? 1 : 0;
      s.clipPath = k > 0 && k < 1 ? `inset(0 ${kind === 'drag' ? (1 - e) * 100 : 0}% ${(1 - e) * 100}% 0)` : '';
    } else if (kind === 'pop') {
      s.opacity = Math.min(1, k * 2);
      s.scale = k > 0 && k < 1 ? .5 + .5 * back(k) : '';
    } else if (kind === 'fix') {
      s.translate = `${tw.fx * (1 - e)}px ${tw.fy * (1 - e)}px`;
    }
  }
  /* จุดที่ปลายเมาส์ควรอยู่ (พิกัดหน้าจอ) */
  function anchor(tw, k) {
    const { el, kind } = tw, r = el.getBoundingClientRect(), e = ease(k);
    if (kind === 'type') { const c = el._c.getBoundingClientRect(); return [c.right + 2, c.bottom - 4]; }
    if (kind === 'drag') return [r.left + r.width * e, r.top + r.height * e];
    if (kind === 'scan') return [r.left + r.width * (.5 + .45 * Math.sin(k * Math.PI * 4)), r.top + r.height * e];
    return [r.left + r.width * .7, r.top + r.height * .6];
  }

  function add(el, kind, t0, dur, i, more) {
    const tw = { el, kind, t0, dur, c: cursors[i % cursors.length], dir: 1, ...more };
    tweens.push(tw);
    if (kind !== 'out') apply(tw, 0);
  }

  function enter(page, dir) {
    const list = [...page.querySelectorAll('[data-b]')];
    list.forEach(el => { prepare(el); clear(el); });
    if (!speed) return;
    const gap = Math.min(.07, .6 / (list.length || 1));
    list.forEach((el, i) => add(el, el.dataset.b, clock + i * gap, DUR[el.dataset.b] || .4, i, { dir }));
    wake();
  }

  function frame(now) {
    const real = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    const dt = real * (speed || 1);
    clock += dt;
    if (pending && clock >= pending.at) {
      const run = pending.run;
      pending = null; tweens = []; run();
    }
    for (const tw of tweens) if (clock >= tw.t0) apply(tw, clamp((clock - tw.t0) / tw.dur));

    for (const c of cursors) {
      let cur = null, next = null;
      for (const tw of tweens) {
        if (tw.c !== c) continue;
        if (clock >= tw.t0 && clock < tw.t0 + tw.dur) cur = tw;
        else if (clock < tw.t0 && (!next || tw.t0 < next.t0)) next = tw;
      }
      const tw = cur || next;
      c.sel.hidden = true;
      if (tw) {
        const [x, y] = anchor(tw, cur ? clamp((clock - tw.t0) / tw.dur) : 0);
        const f = 1 - Math.exp(-(cur ? 28 : 14) * dt);
        c.x += (x - c.x) * f; c.y += (y - c.y) * f; c.idle = 0;
        if (cur && tw.kind === 'drag') {
          const r = tw.el.getBoundingClientRect(), e = ease(clamp((clock - tw.t0) / tw.dur));
          c.sel.hidden = false;
          c.sel.style.cssText = `--c:${c.color};transform:translate(${r.left}px,${r.top}px);width:${r.width * e}px;height:${r.height * e}px`;
        }
      } else c.idle += real;
      c.el.style.transform = `translate(${c.x - 1}px, ${c.y - 1}px)`;
      c.el.style.opacity = tw ? 1 : c.idle < .5 ? .6 : 0;
    }

    tweens = tweens.filter(tw => {
      if (clock < tw.t0 + tw.dur) return true;
      if (tw.kind !== 'out') clear(tw.el);
      return false;
    });
    raf = tweens.length || pending || cursors.some(c => c.idle < .8) ? requestAnimationFrame(frame) : 0;
  }
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

  /* จบแอนิเมชันที่ค้างอยู่ทันที */
  function finish() {
    if (pending) { const run = pending.run; pending = null; tweens = []; run(); }
    tweens.forEach(tw => { if (tw.kind !== 'out') clear(tw.el); });
    tweens = [];
    cursors.forEach(c => { c.sel.hidden = true; });
  }

  return {
    finish,
    /* from = หน้าที่แสดงอยู่, mount = ฟังก์ชันที่วางหน้าใหม่แล้วคืน element, dir = 1 ไปหน้า, -1 ย้อน */
    transition(from, mount, dir) {
      finish();
      if (!speed || !from) { enter(mount(), dir); return; }
      const old = [...from.querySelectorAll('[data-b]')];
      const gap = Math.min(.012, .1 / (old.length || 1));
      old.forEach((el, i) => add(el, 'out', clock + i * gap, .22, i, { dir, dy: rand(-25, 25) }));
      pending = { at: clock + .3, run: () => enter(mount(), dir) };
      wake();
    },
    knock(el) {
      if (!speed || tweens.length || pending) return;
      const i = Math.floor(rand(0, cursors.length));
      const more = { fx: rand(-50, 50), fy: rand(22, 45) };
      el.style.translate = `${more.fx}px ${more.fy}px`;
      add(el, 'fix', clock + .25, .5, i, more);
      wake();
    },
    restore(page) { page.querySelectorAll('[data-b]').forEach(el => { prepare(el); clear(el); }); },
    setSpeed(v) { if (!v) finish(); speed = v; if (!v) cursors.forEach(c => { c.el.style.opacity = 0; c.idle = 9; }); }
  };
})();
