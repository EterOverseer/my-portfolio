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
  const chips = list => list.map(s => `<span class="chip" data-b="pop" data-knock>${esc(s)}</span>`).join('');

  const SECTIONS = {
    home(t) {
      const now = R.works.find(w => !w.end);
      const stats = [...R.stats, { value: String(R.works.length), en: R.ui.en.workStat, th: R.ui.th.workStat }];
      return [
        block(`<div class="hero">
          <div class="photo" data-b="scan"><img src="${R.photo}" alt="${esc(t.name)}" width="220" height="220"></div>
          <div class="intro">
            <p class="eyebrow"><span data-b="pop">vibe coder</span></p>
            <h1><span data-b="type">${esc(t.name)}</span></h1>
            <p class="role" data-b="slide"><span id="role">${esc(R.roles[0])}</span><i></i></p>
            ${now
              ? `<a class="status" data-b="slide" href="${now.url}"${ext(now.url)}><b></b>${esc(t.working + now[lang])}</a>`
              : `<p class="status" data-b="slide"><b></b>${esc(t.open)}</p>`}
          </div></div>`),
        block(`<div class="pitch"><p class="lead" data-b="slide">${esc(t.desc)}</p>
          <div class="row">${R.contacts.map((c, i) => `<a class="btn${i === 4 ? ' solid' : ''}" data-b="pop" href="${c.url}"${ext(c.url)}>${esc(c.label)}</a>`).join('')}</div></div>`),
        block(`<div class="row">${chips(R.skills)}</div>`),
        ...stats.map(s => block(`<div class="card stat" data-b="drag" data-knock><strong>${esc(s.value)}</strong>${esc(s[lang])}</div>`, 'stats'))
      ];
    },
    works(t) {
      return R.works.map(w => block(`<article class="card job" data-b="slide">
        <p class="when">${fmt(date(w.start))} → ${w.end ? fmt(date(w.end)) : t.present} · <strong>${duration(w.start, w.end, t)}</strong></p>
        <h3><a href="${w.url}"${ext(w.url)}>${esc(w[lang])} ↗</a></h3>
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
    },
    contact(t) {
      return R.contacts.map(c => block(`<div class="card contact" data-b="slide"><b>${esc(c.label)}</b><span>${esc(c.text)}</span>
        <button type="button" data-copy="${esc(c.url.startsWith('http') ? c.url : c.text)}">${t.copy}</button>
        <a class="btn" href="${c.url}"${ext(c.url)}>${t.visit}</a></div>`, 'contacts'));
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
    return made.map((el, i) => { el.remove(); el.classList.remove('measure'); return { section: id, n: i + 1, of: made.length, el }; });
  }

  const ORDER = ['home', 'works', 'source', 'about', 'contact'];
  const keyOf = p => p.n > 1 ? `${p.section}-${p.n}` : p.section;
  function find(key) {
    const [id, n = '1'] = String(key).split('-');
    const list = pages.map((p, i) => [p, i]).filter(([p]) => p.section === id);
    return list.length ? list[Math.min(list.length, Number(n) || 1) - 1][1] : -1;
  }
  function build() {
    const here = pages[index] ? keyOf(pages[index]) : location.hash.slice(1);
    pages = ORDER.flatMap(paginate);
    index = Math.max(0, find(here));
  }

  /* ── แสดงหน้า ── */
  function chrome() {
    const t = R.ui[lang], p = pages[index];
    document.documentElement.lang = lang;
    $('#links').innerHTML = ORDER.map(id => `<a href="#${id}"${id === p.section ? ' aria-current="page"' : ''}>${esc(t.nav[id])}</a>`).join('');
    $('#links [aria-current]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('#where').textContent = `${t.nav[p.section]}${p.of > 1 ? ` ${p.n}/${p.of}` : ''} · ${index + 1}/${pages.length}`;
    $('#bar').style.width = `${(index + 1) / pages.length * 100}%`;
    $('#prev').disabled = index === 0;
    $('#next').disabled = index === pages.length - 1;
    $('#lang').textContent = lang === 'en' ? 'ไทย' : 'EN';
    $('#speed').textContent = `✦ ${speed ? speed + '×' : t.off}`;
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

  /* ── ความเร็วแอนิเมชัน: 1× → 2× → ปิด → 0.5× ── */
  const SPEEDS = [1, 2, 0, .5];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let speed = reduce ? 0 : SPEEDS.includes(Number(store.get('speed') ?? 1)) ? Number(store.get('speed') ?? 1) : 1;
  Swarm.setSpeed(speed);
  const setSpeed = v => { speed = v; Swarm.setSpeed(v); store.set('speed', v); chrome(); };
  $('#speed').onclick = () => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]);
  $('#rebuild').onclick = () => { if (!speed) setSpeed(1); show(index, { dir: 1 }); };

  /* ── การสลับหน้า: ปุ่ม, เมนู, คีย์บอร์ด, ล้อเมาส์, ปัดนิ้ว ── */
  $('#prev').onclick = () => go(-1);
  $('#next').onclick = () => go(1);
  $('#lang').onclick = () => { lang = lang === 'en' ? 'th' : 'en'; store.set('lang', lang); build(); show(index, { dir: 1 }); };
  addEventListener('hashchange', () => {
    const i = find(location.hash.slice(1) || 'home');
    if (i >= 0 && i !== index) show(i);
  });
  const scrolls = () => { const p = stage.firstElementChild; return p && p.scrollHeight > p.clientHeight + 1; };
  addEventListener('keydown', e => {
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
    const link = e.target.closest('a[href^="#"]');
    if (link) {
      e.preventDefault();
      const i = find(link.getAttribute('href').slice(1));
      if (i >= 0 && i !== index) show(i);
      return;
    }
    const knock = e.target.closest('[data-knock]');
    if (knock) Swarm.knock(knock);
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const fail = () => getSelection().selectAllChildren(btn.parentNode.querySelector('span'));
    try {
      navigator.clipboard.writeText(btn.dataset.copy).then(() => {
        btn.textContent = R.ui[lang].copied;
        setTimeout(() => { btn.textContent = R.ui[lang].copy; }, 1500);
      }, fail);
    } catch { fail(); }
  });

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
