/* วาดเนื้อหาจาก data.js แบ่งเป็นหน้าให้พอดีจอ แล้วสลับหน้าด้วย Swarm (swarm.js) */
(async () => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ใช้ค่าในหน่วยความจำแทน */ } }
  };
  const R = RESUME;
  const stage = $('#stage');
  let lang = store.get('lang') === 'th' ? 'th' : 'en';
  let pages = [], index = 0, repos; // repos: undefined = กำลังโหลด, null = โหลดไม่ได้

  const ext = url => url.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
  const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = d => d.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  function duration(start, end, t) {
    const a = date(start), b = end ? date(end) : new Date();
    if (end) b.setDate(b.getDate() + 1); // นับรวมวันสุดท้าย
    let months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
    if (b.getDate() < a.getDate()) months--;
    if (months < 1) return Math.max(1, Math.round((b - a) / 864e5)) + t.d;
    return [months >= 12 ? Math.floor(months / 12) + t.y : '', months % 12 ? months % 12 + t.mo : ''].filter(Boolean).join(' ');
  }

  /* ── เนื้อหาแต่ละส่วน: block ละหนึ่ง element, group เดียวกันจะอยู่ใน grid เดียวกัน ── */
  const block = (html, group = '') => ({ html, group });
  const icon = (key, size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${ICONS[key]}"/></svg>`;
  const chips = list => list.map(s => `<span class="chip" data-b="pop" data-knock>${esc(s)}</span>`).join('');

  const SECTIONS = {
    home(t) {
      const nowAt = R.works.findIndex(w => !w.end), now = R.works[nowAt];
      const stats = [...R.stats, { value: String(R.works.length), en: R.ui.en.workStat, th: R.ui.th.workStat }];
      return [
        block(`<div class="hero">
          <div class="photo" data-b="scan"><img src="${R.photo}" alt="${esc(t.name)}" width="220" height="220"></div>
          <div class="intro">
            <p class="eyebrow"><span data-b="pop">vibe coder</span></p>
            <h1><span data-b="type">${esc(t.name)}</span></h1>
            <p class="role" data-b="slide"><span id="role">${esc(R.roles[0])}</span><i></i></p>
            ${now
              ? `<a class="status" data-b="slide" data-warp="work:${nowAt}" href="${now.url}"${ext(now.url)}><b></b>${esc(t.working + now[lang])}</a>`
              : `<p class="status" data-b="slide"><b></b>${esc(t.open)}</p>`}
          </div></div>`),
        block(`<div class="pitch"><p class="lead" data-b="slide">${esc(t.desc)}</p>
          <div class="logos" role="group" aria-label="${esc(t.socials)}">${R.contacts.map(c =>
            `<a class="logo-btn" data-b="pop" data-warp="contact:${c.key}" href="${esc(c.url)}"${ext(c.url)} aria-label="${esc(c.label)}">${icon(c.key, 18)}<span>${esc(c.label)}</span><small>${esc(c.text)}</small></a>`).join('')}</div></div>`),
        block(`<div class="row">${chips(R.skills)}</div>`),
        block(`<div class="grid stats">${stats.map(s => `<div class="card stat" data-b="drag" data-knock><strong>${esc(s.value)}</strong>${esc(s[lang])}</div>`).join('')}</div>`)
      ];
    },
    works(t) {
      return R.works.map((w, i) => block(`<article class="card job" data-b="slide">
        <p class="when">${fmt(date(w.start))} → ${w.end ? fmt(date(w.end)) : t.present} · <strong>${duration(w.start, w.end, t)}</strong></p>
        <h3><a data-warp="work:${i}" href="${w.url}"${ext(w.url)}>${esc(w[lang])} ↗</a></h3>
        <p class="sub">${esc(w.role[lang])}</p>
        <p class="desc">${esc(w.desc[lang])}</p>
        <div class="row">${[w.tag, ...w.skills.filter(s => s !== w.tag)].map(s => `<span class="chip">${esc(s)}</span>`).join('')}
          ${w.intern ? `<span class="chip hot">${t.intern}</span>` : ''}
          ${R.showSalary && w.salary ? `<span class="chip">${esc(w.salary)}</span>` : ''}</div>
      </article>`, 'jobs'));
    },
    source(t) {
      const head = block(`<p class="bio" data-b="slide">${esc(t.sourceDesc)}</p>`);
      if (repos === undefined) return [head, block(`<p class="card">${esc(t.loading)}</p>`)];
      const mine = (repos || []).filter(r => !r.fork && r.name !== 'my-portfolio');
      if (!mine.length) return [head, block(`<a class="card" data-b="drag" href="https://github.com/${R.github}?tab=repositories" target="_blank" rel="noopener">${esc(t.sourceFail)} ↗</a>`)];
      return [head, ...mine.map(r => block(`<article class="card repo" data-b="drag">
        <h3><a href="${esc(r.html_url)}" target="_blank" rel="noopener">${esc(r.name)} ↗</a></h3>
        <p class="desc">${esc(r.description || t.noDesc)}</p>
        <p class="sub">${esc(r.language || 'Code')} · ★ ${Number(r.stargazers_count)} · <a href="${esc(r.html_url)}/archive/refs/heads/${esc(r.default_branch || 'main')}.zip">ZIP ↓</a></p>
      </article>`, 'repos'))];
    },
    about(t) {
      return [
        ...t.info.map(([k, v]) => block(`<dl class="card" data-b="drag"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></dl>`, 'info')),
        block(`<div><h3 class="label"><span data-b="type">${esc(t.tools)}</span></h3><div class="row">${chips(R.tools)}</div></div>`),
        block(`<div><h3 class="label"><span data-b="type">${esc(t.bio)}</span></h3><p class="bio" data-b="slide">${esc(t.bioText)}</p></div>`)
      ];
    }
  };

  /* ── แบ่งหน้า: ใส่ทีละ block จนล้นจอ แล้วขึ้นหน้าใหม่ ── */
  function paginate(id) {
    const t = R.ui[lang], made = [];
    let inner, count;
    const open = () => {
      const page = document.createElement('div');
      page.className = 'page measure';
      page.innerHTML = `<div class="page-in wrap">${id === 'home' ? '' : `<h2><span data-b="type">${esc(t[id])}</span></h2>`}</div>`;
      stage.append(page); made.push(page);
      inner = page.firstElementChild; count = 0;
    };
    const put = b => {
      let box = null;
      if (b.group) {
        box = inner.lastElementChild;
        if (!box || box.dataset.group !== b.group) {
          box = document.createElement('div');
          box.className = `grid ${b.group}`; box.dataset.group = b.group;
          inner.append(box);
        }
      }
      const tpl = document.createElement('template');
      tpl.innerHTML = b.html.trim();
      const node = tpl.content.firstElementChild;
      (box || inner).append(node);
      return { node, box };
    };
    open();
    for (const b of SECTIONS[id](t)) {
      const { node, box } = put(b);
      const page = made[made.length - 1];
      if (count && page.scrollHeight > page.clientHeight + 1) {
        node.remove();
        if (box && !box.children.length) box.remove();
        open(); put(b);
      }
      count++;
    }
    return made.map((el, i) => {
      el.remove(); el.classList.remove('measure');
      // หัวข้อที่ยาวเกินหนึ่งจอ (จอเล็ก) มีจุดเล็กๆ บอกว่ายังมีต่อ
      if (made.length > 1) el.insertAdjacentHTML('beforeend', `<nav class="dots" aria-label="${esc(t.nav[id])}">${made.map((_, n) =>
        `<a href="#${n ? `${id}-${n + 1}` : id}" aria-label="${n + 1}/${made.length}"${n === i ? ' aria-current="page"' : ''}></a>`).join('')}</nav>`);
      return { section: id, n: i + 1, of: made.length, el };
    });
  }

  const ORDER = ['home', 'works', 'source', 'about'];
  const keyOf = p => p.n > 1 ? `${p.section}-${p.n}` : p.section;
  function find(key) {
    const [id, n = '1'] = String(key).split('-');
    const list = pages.map((p, i) => [p, i]).filter(([p]) => p.section === id);
    return list.length ? list[Math.min(list.length, Number(n) || 1) - 1][1] : -1;
  }
  function menu(current) {
    $('#links').innerHTML = ORDER.map(id => `<a href="#${id}"${id === current ? ' aria-current="page"' : ''}>${esc(R.ui[lang].nav[id])}</a>`).join('');
  }
  function build() {
    const here = pages[index] ? keyOf(pages[index]) : location.hash.slice(1);
    menu(); // ต้องวาดเมนูก่อนวัดความสูง ไม่งั้นบนมือถือเนื้อหาจะล้นจอเท่าแถวเมนู
    pages = ORDER.flatMap(paginate);
    index = Math.max(0, find(here));
  }

  /* ── แสดงหน้า ── */
  function chrome() {
    const t = R.ui[lang], p = pages[index];
    document.documentElement.lang = lang;
    menu(p.section);
    $('#links [aria-current]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('#lang').textContent = lang === 'en' ? 'ไทย' : 'EN';
  }
  function show(i, { animate = true, dir } = {}) {
    Swarm.finish();
    const from = stage.querySelector('.page:not(.measure)');
    dir ??= i < index ? -1 : 1;
    index = Math.max(0, Math.min(pages.length - 1, i));
    const to = pages[index].el;
    const mount = () => { Swarm.restore(to); stage.replaceChildren(to); to.scrollTop = 0; return to; };
    chrome();
    if (animate) Swarm.transition(from, mount, dir); else mount();
    const key = keyOf(pages[index]);
    if (location.hash.slice(1) !== key && !(index === 0 && !location.hash)) location.hash = key;
  }
  const go = step => { const i = index + step; if (i >= 0 && i < pages.length) show(i, { dir: step }); };

  /* ── ธีม: สว่าง 06:00–17:59 มืดนอกนั้น จนกว่าผู้ชมจะกดเลือกเอง (เหมือนเว็บเดิม) ── */
  let picked = store.get('theme');
  function theme(name) {
    document.documentElement.dataset.theme = name;
    $('#theme').textContent = name === 'dark' ? '☾ Dark' : '☀ Light';
  }
  const byTime = () => { const h = new Date().getHours(); return h >= 6 && h < 18 ? 'light' : 'dark'; };
  theme(picked || byTime());
  setInterval(() => { if (!picked) theme(byTime()); }, 60000);
  $('#theme').onclick = () => {
    picked = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', picked); theme(picked);
  };

  /* ── ความเร็วแอนิเมชัน: ตรึงที่ 0.5× (ปิดเฉพาะเครื่องที่ตั้งค่าลดการเคลื่อนไหว) ── */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Swarm.setSpeed(reduce ? 0 : .5);

  /* ── การสลับหน้า: เมนู, คีย์บอร์ด, ล้อเมาส์, ปัดนิ้ว ── */
  $('#lang').onclick = () => { lang = lang === 'en' ? 'th' : 'en'; store.set('lang', lang); build(); show(index, { dir: 1 }); };
  addEventListener('hashchange', () => {
    const i = find(location.hash.slice(1) || 'home');
    if (i >= 0 && i !== index) show(i);
  });
  const scrolls = () => { const p = stage.firstElementChild; return p && p.scrollHeight > p.clientHeight + 1; };
  addEventListener('keydown', e => {
    if (overlay.classList.contains('open')) { if (e.key === 'Escape') closeWarp(); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (scrolls() && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); go(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(pages.length - 1);
  });
  let lock = 0;
  stage.addEventListener('wheel', e => {
    if (scrolls() || e.ctrlKey) return; // หน้าที่เนื้อหายาวเกินจอจริงๆ ให้เลื่อนได้ตามปกติ
    e.preventDefault();
    const now = performance.now();
    if (now < lock) { lock = Math.max(lock, now + 180); return; }
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 12) return;
    lock = now + 650;
    go(Math.sign(d));
  }, { passive: false });
  let touch = null;
  stage.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (!scrolls() && Math.abs(dy) > 60) go(dy < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener('click', e => {
    const warp = e.target.closest('[data-warp]');
    if (warp && e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
      const target = warpTarget(warp.dataset.warp);
      if (target) { e.preventDefault(); openWarp(target, warp); return; }
    }
    const link = e.target.closest('a[href^="#"]');
    if (link) {
      e.preventDefault();
      const i = find(link.getAttribute('href').slice(1));
      if (i >= 0 && i !== index) show(i);
      return;
    }
    const knock = e.target.closest('[data-knock]');
    if (knock) Swarm.knock(knock);
  });

  /* ── ประตูวาร์ป: กดโลโก้หรือชื่อบริษัท → เปลี่ยนฉาก นับ 3-2-1 แล้วค่อยเปิดเว็บจริง
     Tel / Email ไม่มีเว็บให้ไป จึงแสดงเบอร์/อีเมลพร้อมปุ่มคัดลอกและเปิดแทน ── */
  const overlay = $('#contact-overlay'), co = id => $('#co-' + id);
  let timers = [], opener = null;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  function warpTarget(key) {
    const [kind, id] = key.split(':');
    if (kind === 'contact') {
      const c = R.contacts.find(c => c.key === id);
      return c && { name: c.label, color: c.color, logo: icon(c.key, 52), detail: c.text, url: c.url, manual: c.key === 'tel' || c.key === 'email', call: c.key === 'tel' };
    }
    const w = R.works[Number(id)];
    return w && { name: w[lang], color: '#38b6ff', logo: '🏢', detail: w.url.replace(/^https?:\/\//, ''), url: w.url };
  }

  function openWarp(t, from) {
    const ui = R.ui[lang];
    closeTimers();
    opener = from;
    Object.assign(co('logo').style, { color: t.color, borderColor: t.color + '55', boxShadow: `0 8px 40px ${t.color}44` });
    co('logo').innerHTML = t.logo;
    co('name').textContent = t.name; co('name').style.color = t.color;
    co('detail').textContent = t.detail;
    co('close').textContent = ui.close;
    const wait = co('waiting');
    if (t.manual) {
      wait.innerHTML = `<button type="button" id="co-copy">📋 ${esc(ui.copy)}</button><a class="btn solid" id="co-go" href="${esc(t.url)}">${esc(t.call ? ui.call : ui.mail)}</a>`;
      co('copy').onclick = () => {
        const done = () => { co('copy').textContent = `✅ ${ui.copied}`; later(1500, () => { co('copy').textContent = `📋 ${ui.copy}`; }); };
        try { navigator.clipboard.writeText(t.detail).then(done, () => getSelection().selectAllChildren(co('detail'))); }
        catch { getSelection().selectAllChildren(co('detail')); }
      };
      co('go').onclick = () => later(400, closeWarp);
    } else {
      wait.innerHTML = `<span>${esc(ui.opening)}</span><strong style="color:${t.color}">${esc(t.name)}</strong><span>${esc(ui.inWord)}</span><span class="co-count" id="co-count">3</span><span class="co-dots"><span></span><span></span><span></span></span><a class="btn solid" id="co-go" href="${esc(t.url)}" target="_blank" rel="noopener" hidden>${esc(ui.tap)}</a>`;
      const num = co('count');
      const tick = text => {
        num.style.transform = 'scale(1.6)'; num.style.opacity = '.2';
        later(130, () => { num.textContent = text; num.style.transform = ''; num.style.opacity = ''; });
      };
      later(1500, () => tick('2'));
      later(2400, () => tick('1'));
      later(3300, () => tick('🚀'));
      later(3700, () => {
        const win = window.open(t.url, '_blank');
        if (win) { win.opener = null; later(400, closeWarp); }
        else { co('go').hidden = false; co('go').focus(); } // เบราว์เซอร์กันป๊อปอัป: ให้แตะเปิดเอง
      });
    }
    history.pushState({ warp: 1 }, '');
    overlay.inert = false;
    overlay.classList.add('open');
    $('.nav').inert = true; stage.inert = true;
    co('close').focus({ preventScroll: true });
  }
  function closeTimers() { timers.forEach(clearTimeout); timers = []; }
  function closeWarp(fromPop) {
    if (!overlay.classList.contains('open')) return;
    closeTimers();
    overlay.classList.remove('open');
    overlay.inert = true;
    $('.nav').inert = false; stage.inert = false;
    if (fromPop !== true && history.state && history.state.warp) history.back();
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }
  co('close').onclick = () => closeWarp();
  addEventListener('popstate', () => closeWarp(true));

  /* ── ตัวหนังสือตำแหน่งงานหมุนวน ── */
  (function roles() {
    let w = 0, n = R.roles[0].length, del = true;
    const tick = () => {
      const el = stage.querySelector('#role'), word = R.roles[w];
      n += del ? -1 : 1;
      if (el) el.textContent = word.slice(0, n) || '​';
      let wait = del ? 55 : 100;
      if (!del && n === word.length) { del = true; wait = 1600; }
      else if (del && n === 0) { del = false; w = (w + 1) % R.roles.length; }
      setTimeout(tick, wait);
    };
    if (!reduce) setTimeout(tick, 3000);
  })();

  /* พิมพ์: เรียงทุกหน้าต่อกัน */
  addEventListener('beforeprint', () => { Swarm.finish(); pages.forEach(p => Swarm.restore(p.el)); stage.replaceChildren(...pages.map(p => p.el)); });
  addEventListener('afterprint', () => show(index, { animate: false }));

  /* ── เริ่มทำงาน: รอฟอนต์ (ไม่เกิน 1.2 วิ) เพื่อให้วัดความสูงได้ตรง ── */
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]);
  build();
  show(index);

  let resizeTimer = 0, size = `${stage.clientWidth}x${stage.clientHeight}`;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const now = `${stage.clientWidth}x${stage.clientHeight}`;
      if (now === size) return;
      size = now;
      Swarm.finish(); build(); show(index, { animate: false });
    }, 150);
  }).observe(stage);

  repos = await fetch(`https://api.github.com/users/${R.github}/repos?sort=updated&per_page=100`)
    .then(r => r.ok ? r.json() : null)
    .catch(() => null);
  const viewing = pages[index].section === 'source';
  Swarm.finish();
  const here = keyOf(pages[index]);
  const fresh = paginate('source'), at = pages.findIndex(p => p.section === 'source');
  pages.splice(at, pages.filter(p => p.section === 'source').length, ...fresh);
  index = Math.max(0, find(here));
  if (viewing) show(index); else chrome();
})();
