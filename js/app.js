// Screens and progress. Routes: #home, #u3-sb, #u3-wb, #u3-ws
const App = (() => {
  const { h, esc } = UI, BOOK = { sb: 'Student’s Book', wb: 'Workbook', ws: 'Worksheet' }, BKS = Object.keys(BOOK), pic = (n, c = '') => `<img class="${c}" src="img/ic/${n}.svg" alt="">`;
  const root = document.getElementById('app'), LS = 'hwe.progress';
  let data, prog = {};
  try { prog = JSON.parse(Vault.store.get(LS)) || {}; } catch {}
  const saved = k => prog[k];
  function save(k, o) {
    const was = isDone(k);
    prog[k] = { ...prog[k], ...o };
    if (o.s != null) prog[k].b = Math.max(prog[k].b || 0, o.s / o.n);
    Vault.store.set(LS, JSON.stringify(prog));
    if (!was && isDone(k)) paint();
  }
  const isDone = k => prog[k]?.b >= .6 || !!prog[k]?.done;   // 60% or better counts as finished
  // Progress keys come from the exercise itself, so moving an exercise does not lose its answers
  const hash = s => { let x = 5381; for (const c of s) x = (x * 33 ^ c.charCodeAt(0)) >>> 0; return x.toString(36); };
  const keyOf = (u, bk, b) => b.key ??= `${u.n}${bk}-${hash(JSON.stringify(b))}`;
  const partKeys = (u, bk, p) => p.b.filter(Ex.counts).map(b => keyOf(u, bk, b));
  const keysOf = (u, bk) => u[bk].flatMap(p => partKeys(u, bk, p));
  const ready = d => { d?.units.forEach(u => BKS.forEach(bk => u[bk].forEach(p => { if (p.st) p.b = [...p.st.flatMap(s => s.b), ...p.more]; }))); return d; };
  const pct = ks => ks.length ? Math.round(ks.filter(isDone).length / ks.length * 100) : 0;
  const unitPct = u => pct(BKS.flatMap(bk => keysOf(u, bk)));
  let repaint = () => {};
  const paint = () => repaint();

  // The cover's red arrow, drawn as a backdrop for the password screen
  const COVER = `<svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Students say hello"><rect width="800" height="900" fill="#b91d2f"/><path d="M0 0H330L640 450 330 900H0Z" fill="#f25a62"/><path d="M0 120H200L430 450 200 780H0Z" fill="#fbdcd3"/>${[['woman-raising-hand', 90, 330, 220], ['man-raising-hand', 480, 350, 210], ['books', 350, 640, 130]].map(([n, x, y, w]) => `<image href="img/ic/${n}.svg" x="${x}" y="${y}" width="${w}" height="${w}"/>`).join('')}<g font-family="'Baloo 2',sans-serif" font-weight="800" font-size="46" text-anchor="middle"><path d="M70 200h230a26 26 0 0 1 26 26v52a26 26 0 0 1-26 26H215l-20 28-10-28H70a26 26 0 0 1-26-26v-52a26 26 0 0 1 26-26Z" fill="#fff"/><text x="185" y="268" fill="#b91d2f">Nice to</text><path d="M480 220h230a26 26 0 0 1 26 26v52a26 26 0 0 1-26 26H610l-10 28-20-28H480a26 26 0 0 1-26-26v-52a26 26 0 0 1 26-26Z" fill="#fff"/><text x="595" y="288" fill="#b91d2f">meet you!</text></g></svg>`;
  function gate(err) {
    root.innerHTML = `<main class="gate"><div class="gart">${COVER}</div>
      <form><h1>Headway Elementary</h1><p>Enter the password to open the classroom.</p><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required><label class="rm"><input id="rm" type="checkbox" checked> Remember on this device</label><button class="btn">Open</button><p class="err" role="alert">${err || ''}</p></form></main>`;
    root.querySelector('form').onsubmit = async e => {
      e.preventDefault(); const b = root.querySelector('.btn'), er = root.querySelector('.err'); b.disabled = true; b.textContent = 'Opening…'; er.textContent = '';
      try { data = ready(await Vault.unlock(root.querySelector('#pw').value.trim(), root.querySelector('#rm').checked)); if (data) return route(); er.textContent = 'Wrong password. Please try again.'; }
      catch { er.textContent = 'Could not load the lessons. Check your connection and try again.'; }
      b.disabled = false; b.textContent = 'Open';
    };
  }

  const top = () => `<header class="top"><a href="#home" class="brand"><i class="chev"></i>Headway Elementary</a><button class="btn ghost lock">Lock</button></header>`;
  const foot = `<footer class="foot"><p>A personal self-study site. The exercises are newly written and follow the order of Headway Elementary, 5th edition. The Student’s Book recordings are the 5th edition audio. For now, the Workbook recordings and the unit videos come from the 4th edition, so some names and details are different from the book. All recordings are copyright Oxford University Press. Every voice on this site is a real voice from those recordings; a line without a speaker sign is there to read and say yourself. Icons: Fluent Emoji by Microsoft, MIT licence.</p></footer>`;

  // Unit list drawn like the Student's Book contents: number column, title bar with page, photo
  const PAGE = [9, 19, 29, 39, 49, 59, 69, 79, 89, 99, 109, 119];
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M5.5 12h11M12 6.5l5.5 5.5-5.5 5.5" fill="none" stroke="var(--g)" stroke-width="3"/></svg>';
  function home() {
    const next = data.units.find(u => unitPct(u) < 100) || data.units[0], started = Object.keys(prog).length > 0;
    root.innerHTML = `${top()}<main><section class="hero"><div class="htext"><h1>Speak English with confidence every day</h1><p>Twelve units. In each unit, study the Student’s Book, then practise with the Workbook and the Worksheet. Listen, do the exercises and speak right here.</p><a class="btn big" href="#u${next.n}-sb">${started ? 'Continue' : 'Start'} Unit ${next.n}</a></div><div class="hart ph1"><img data-pic="${next.hero}" alt=""></div></section>
      <section class="wrap"><h2 class="cont"><i class="chev"></i>Contents</h2><p class="chead"><span>Unit</span><span>Student’s Book, Workbook, Worksheet</span></p><div class="units">${data.units.map(u => { const p = unitPct(u); return `<article class="ucard ${u.n % 2 ? 'od' : 'ev'}"><p class="unum">${u.n}</p><h3><a href="#u${u.n}-sb">${esc(u.en)}<span class="upg">${ARROW}p${PAGE[u.n - 1]}</span></a></h3><a class="uart" href="#u${u.n}-sb" tabindex="-1" aria-hidden="true"><img data-pic="t${u.n}" alt=""></a><div class="ubody"><p>${esc(u.vi)}</p><div class="bar"><i style="width:${p}%"></i></div><p class="pc">${p ? `${p}% done` : 'Not started'}</p><p class="steps">${BKS.map(b => `<a href="#u${u.n}-${b}">${BOOK[b]}</a>`).join('')}</p></div></article>`; }).join('')}</div></section></main>${foot}`;
    showPics();
    repaint = () => {};
  }

  // Pictures are decrypted a little before they scroll into view
  let watch;
  function showPics() {
    watch?.disconnect();
    watch = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; watch.unobserve(e.target); Vault.media(e.target.dataset.pic).then(s => { e.target.src = s; }, () => {}); }), { rootMargin: '900px' });
    root.querySelectorAll('img[data-pic]').forEach(i => watch.observe(i));
  }

  // The Workbook path, in the order the book recommends
  const line = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${d}</svg>`;
  const ICON = {
    acts: line('<path d="M6 2.5v16.2l4.1-3.7 2.6 6 3-1.3-2.6-5.9 5.6-.4z"/>'),
    audio: line('<path d="M3 9v6h4l5 4.5v-15L7 9z"/><path d="M15 8.5a5 5 0 0 1 0 7M17.7 5.8a8.8 8.8 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    video: line('<path d="M6.5 3.5v17l14-8.5z"/>'),
    words: line('<circle cx="4.5" cy="6" r="2"/><circle cx="4.5" cy="12" r="2"/><circle cx="4.5" cy="18" r="2"/><path d="M9.5 6H21M9.5 12H21M9.5 18H21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
  };
  const tracks = (u, k) => { const seen = new Set(); return (k === 'audio' ? ['wb'] : BKS).flatMap(bk => u[bk].flatMap(p => p.b.filter(b => b.k === k && !seen.has(b.id) && seen.add(b.id)).map(b => [bk, b]))); };
  const path = u => [['acts', 'Activities', 'Do the exercises'], ['audio', 'Audio', `${tracks(u, 'audio').length} recordings`], ['video', 'Video', 'Watch the unit video'], ['words', 'Wordlist', `${u.words.reduce((n, g) => n + g[1].length, 0)} new words`]].filter(x => x[0] !== 'video' || tracks(u, 'video').length);
  const goTo = id => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  let target;   // where to scroll once the other book has been drawn
  const visit = (u, bk, id, now) => { if (bk === now) return goTo(id); target = id; location.hash = `#u${u.n}-${bk}`; };
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const wordItems = l => `<ul>${l.map(([en, vi]) => `<li>${Vault.spoken(en) ? `<button><b lang="en">${esc(en)}</b><span lang="vi">${esc(vi)}</span>${SPK}</button>` : `<div><b lang="en">${esc(en)}</b><span lang="vi">${esc(vi)}</span></div>`}</li>`).join('')}</ul>`;
  const wordlist = u => `<section class="wrap words" id="words"><header><h2>Wordlist</h2><p>All the new words of Unit ${u.n}, part by part. Tap a word with a speaker to hear a real voice from the course recordings, then copy it into your notebook.</p></header>${u.words.map(([i, l, b]) => `<div class="wg"><h3>${esc(u[b][i].t)}<small>${b === 'ws' ? 'Worksheet' : `${BOOK[b]} page ${esc(u[b][i].p)}`}</small></h3>${wordItems(l)}</div>`).join('')}</section>`;
  // The Student's Book road follows the columns of the contents page
  const STAGE = { Start: 'waving-hand', Grammar: 'light-bulb', Vocabulary: 'books', Reading: 'open-book', Listening: 'headphone', Speaking: 'speech-balloon', Writing: 'memo' };
  const road = ps => `<section class="wrap road" aria-label="Unit map"><h2>Unit map</h2><ol>${Object.keys(STAGE).filter(s => ps.some(p => p.s === s)).map(s => `<li><h3>${pic(STAGE[s])}${s}</h3>${ps.map((p, i) => p.s === s ? `<button data-i="${i}">${esc(p.t)}<small>p${esc(p.p)}</small></button>` : '').join('')}</li>`).join('')}</ol></section>`;

  function book(u, bk) {
    const parts = u[bk], at = data.units.flatMap(x => BKS.map(b => [x, b])), here = (u.n - 1) * 3 + BKS.indexOf(bk);
    const link = ([x, b]) => [`#u${x.n}-${b}`, x === u ? BOOK[b] : `Unit ${x.n} ${BOOK[b]}`], prev = here && link(at[here - 1]), nxt = at[here + 1] ? link(at[here + 1]) : ['#home', 'Contents'];
    root.innerHTML = `${top()}<main class="${u.n % 2 ? 'od' : 'ev'}"><section class="uhero"><div class="wrap"><div><p class="uno">Unit ${u.n}</p><h1>${esc(u.en)}</h1><p class="uvi">${esc(u.vi)}</p><ul class="goals">${u.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div><div class="hart ph1"><img data-pic="${u.hero}" alt=""></div></div></section>
      <nav class="tabs" aria-label="Books"><div class="wrap">${BKS.map(b => `<a href="#u${u.n}-${b}" ${b === bk ? 'aria-current="page"' : ''}>${pic({ sb: 'open-book', wb: 'pencil', ws: 'memo' }[b])}${BOOK[b]}<small></small></a>`).join('')}</div></nav>
      ${bk === 'sb' ? road(parts) : bk === 'wb' ? `<section class="wrap path" aria-label="Workbook path"><h2>Workbook path</h2><ol>${path(u).map(([k, en, d]) => `<li><button data-go="${k}" ${k === 'audio' || k === 'video' ? 'aria-expanded="false"' : ''}><span class="pi">${ICON[k]}</span><b>${en}</b><small>${d}</small></button></li>`).join('')}</ol><div class="tracks" hidden></div></section>` : ''}
      ${bk === 'sb' ? '' : `<div class="wrap jump">${parts.map((p, i) => `<button data-i="${i}">${pic(p.i[0])}${esc(p.t)}</button>`).join('')}</div>`}
      <div class="wrap parts"></div>${bk === 'wb' ? wordlist(u) : ''}<p class="wrap keep">Your progress is saved only on this device and in this browser.</p><nav class="wrap pn">${prev ? `<a class="btn ghost" href="${prev[0]}">${prev[1]}</a>` : '<span></span>'}<a class="btn big" href="${nxt[0]}">${nxt[1]}</a></nav></main>${foot}`;
    const box = root.querySelector('.parts');
    parts.forEach((p, i) => {
      const el = h(`<article class="part p${i % 4}" id="part${i}"><header><div><p class="tag">${esc(p.s)} · ${bk === 'ws' ? 'Worksheet' : BOOK[bk] + ' page ' + esc(String(p.p))}</p><h2>${esc(p.t)}</h2>${p.d ? `<p>${Ex.md(p.d)}</p>` : ''}</div><div class="stick">${p.i.map(n => pic(n)).join('')}</div></header><div class="pbody"></div></article>`);
      const add = (to, b) => { const x = Ex.build(b, keyOf(u, bk, b)); if (b.id) x.id = 'm-' + b.id; to.append(x); };
      if (p.st) {
        p.st.forEach(s => { const x = h(`<section class="step"><h3>${s.n ? `<i>${esc(s.n)}</i>` : ''}<span>${Ex.md(s.t)}</span></h3></section>`); s.b.forEach(b => add(x, b)); el.lastElementChild.append(x); });
        if (p.more.length) { const x = h(`<section class="extra"><h3>${pic('flexed-biceps')}<span>Extra practice</span></h3></section>`); p.more.forEach(b => add(x, b)); el.lastElementChild.append(x); }
      } else p.b.forEach(b => add(el.lastElementChild, b));
      const nw = bk !== 'wb' && u.words.find(g => g[2] === bk && g[0] === i);
      if (nw) el.lastElementChild.append(h(`<section class="wg words"><h3>${pic('books')}New words</h3>${wordItems(nw[1])}</section>`));
      box.append(el);
    });
    root.querySelectorAll('.jump button, .road button').forEach(b => b.onclick = () => goTo('part' + b.dataset.i));
    root.querySelectorAll('.words button').forEach(b => b.onclick = () => Media.say(b.querySelector('b').textContent));
    const list = root.querySelector('.tracks');
    root.querySelectorAll('.path button').forEach(b => b.onclick = () => {
      const k = b.dataset.go, open = list.dataset.k === k && !list.hidden;
      root.querySelectorAll('.path [aria-expanded]').forEach(x => x.setAttribute('aria-expanded', x === b && !open));
      list.hidden = true;
      if (k === 'acts') return goTo('part0');
      if (k === 'words') return goTo('words');
      if (open) return;
      list.dataset.k = k; list.hidden = false;
      list.replaceChildren();
      if (k === 'video') tracks(u, k).forEach(([, x]) => list.append(Media.video(x.id, x.c)));
      list.insertAdjacentHTML('beforeend', tracks(u, k).map(([b2, x]) => `<button data-b="${b2}" data-id="m-${x.id}">${k === 'video' ? 'Questions about the video' : esc(x.c)}<small>${BOOK[b2]}</small></button>`).join(''));
      list.querySelectorAll('[data-b]').forEach(x => x.onclick = () => visit(u, x.dataset.b, x.dataset.id, bk));
    });
    showPics();
    repaint = () => {
      root.querySelectorAll('.tabs a').forEach((a, i) => { a.lastElementChild.textContent = pct(keysOf(u, BKS[i])) + '%'; });
      parts.forEach((p, i) => { const ks = partKeys(u, bk, p), d = ks.length && ks.every(isDone); root.querySelector(`:is(.jump, .road) [data-i="${i}"]`).classList.toggle('done', !!d); });
    };
    repaint();
  }

  function route() {
    if (!data) return;
    Media.stop();
    const m = /^#u(\d+)-(sb|wb|ws)$/.exec(location.hash), u = m && data.units[m[1] - 1];
    u ? book(u, m[2]) : home();
    document.title = u ? `Unit ${u.n} ${u.en}, ${BOOK[m[2]]}` : 'Headway Elementary';
    root.querySelector('.lock').onclick = Vault.lock;
    scrollTo(0, 0);
    if (target) { document.getElementById(target)?.scrollIntoView(); target = null; }
  }
  addEventListener('hashchange', route);
  Vault.resume().then(d => { data = ready(d); d ? route() : gate(); });
  return { saved, save };
})();
