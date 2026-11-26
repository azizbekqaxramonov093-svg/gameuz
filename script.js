/* =====================================================================
   OyinOlam — script.js
   ===================================================================== */

/* ---------- 1) SOZLAMALAR (SHU YERNI TO'LDIRING) ---------- */
const TELEGRAM_BOT_TOKEN = "9233824272:AAHeg2eG7ROAQ-ToIItXcJiQr0V8SbW7RE4";   // masalan: "123456789:AAH-xxxxxxxxxxxxxxxxxxxxxxxx"
const TELEGRAM_CHAT_ID   = "8792430004";   // masalan: "123456789"  (guruh bo'lsa: "-1001234567890")
const ADMIN_CODE         = "discipline18";   // admin kodi
const TIMEZONE           = "Asia/Tashkent";  // hisobotdagi vaqt mintaqasi

/* Admin o'chirgan / qo'shgan o'yinlarni HAMMA foydalanuvchiga ko'rsatish uchun:
   Admin panelida "Doimiy kodni nusxalash" tugmasini bosing va chiqqan JSON ni
   shu yerga qo'ying. Aks holda o'zgarishlar faqat admin brauzerida saqlanadi. */
const PERMANENT = { deleted: [], custom: [] };
/* ---------------------------------------------------------- */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rnd = (a, b) => Math.random() * (b - a) + a;
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};

/* ---------- 2) O'YINLAR RO'YXATI ---------- */
const THEMES = [["🐱", "Mushuk"], ["🐶", "Kuchukcha"], ["🐼", "Panda"], ["🦊", "Tulki"], ["🐸", "Qurbaqa"], ["🦄", "Yakshoh"],
["🚀", "Kosmos"], ["🏴‍☠️", "Qaroqchi"], ["🤖", "Robot"], ["👽", "Alien"], ["🐉", "Ajdaho"], ["🧙", "Sehrgar"],
["🥷", "Ninja"], ["🦖", "Dinozavr"], ["🍕", "Pitsa"], ["🍉", "Tarvuz"], ["⚽", "Futbol"], ["🏎️", "Poyga"],
["✈️", "Samolyot"], ["🧁", "Shirinlik"], ["🌋", "Vulqon"], ["🏰", "Qal'a"], ["🌊", "Okean"], ["❄️", "Qor"]];

const ENG = {
  snake: { noun: "Ilon", cat: "Arcade", age: 6, fn: snake },
  flappy: { noun: "Parvoz", cat: "Arcade", age: 6, fn: flappy },
  breakout: { noun: "G'isht sindirish", cat: "Arcade", age: 8, fn: breakout },
  catch: { noun: "Tutib ol", cat: "Kichkintoylar", age: 3, fn: catchG },
  memory: { noun: "Xotira kartalari", cat: "Xotira", age: 4, fn: memory },
  simon: { noun: "Simon ketma-ketligi", cat: "Xotira", age: 6, fn: simon },
  whack: { noun: "Urib top", cat: "Tezkorlik", age: 5, fn: whack },
  clicker: { noun: "Tez bos", cat: "Tezkorlik", age: 5, fn: clicker },
  reaction: { noun: "Reaksiya", cat: "Tezkorlik", age: 8, fn: reaction },
  dodge: { noun: "Qochish", cat: "Action", age: 7, fn: dodge },
  shooter: { noun: "Kosmik jang", cat: "Action", age: 10, fn: shooter },
  runner: { noun: "Yugurish", cat: "Yugurish", age: 7, fn: runner },
  math: { noun: "Matematika", cat: "Matematika", age: 7, fn: math },
  pong: { noun: "Pong", cat: "Sport", age: 10, fn: pong },
  ttt: { noun: "Krestik-nolik", cat: "Strategiya", age: 6, fn: ttt },
  stack: { noun: "Minora", cat: "Puzzle", age: 8, fn: stack },
  color: { noun: "Ranglar sinovi", cat: "Puzzle", age: 10, fn: color }
};
const CATS = ["Arcade", "Action", "Yugurish", "Kichkintoylar", "Xotira", "Tezkorlik", "Matematika", "Sport", "Strategiya", "Puzzle"];
const CAT_ICON = { Arcade: "🕹️", Action: "💥", Yugurish: "🏃", Kichkintoylar: "🧸", Xotira: "🧠", Tezkorlik: "⚡", Matematika: "➗", Sport: "🏓", Strategiya: "♟️", Puzzle: "🧩" };
const AGES = [["all", "Hamma yosh"], ["3-5", "🍼 3–5 yosh"], ["6-9", "🧒 6–9 yosh"], ["10-13", "🧑 10–13 yosh"], ["14+", "🧔 14+ yosh"]];
const ageBand = a => a < 6 ? "3-5" : a < 10 ? "6-9" : a < 14 ? "10-13" : "14+";

function buildBase() {
  const list = []; let n = 0;
  Object.keys(ENG).forEach((k, ei) => {
    THEMES.forEach((t, ti) => {
      const diff = (ti % 3) + 1;
      list.push({
        id: `${k}-${ti}`, name: `${t[1]} ${ENG[k].noun}`, emoji: t[0], eng: k, cat: ENG[k].cat, diff,
        age: ENG[k].age + (diff - 1) * 3, hue: (ti * 37 + ei * 53) % 360, ord: (n++ * 7919) % 1009
      });
    });
  });
  return list.sort((a, b) => a.ord - b.ord);
}
const BASE = buildBase();

let deleted = new Set([...(PERMANENT.deleted || []), ...store.get('oo_deleted', [])]);
let custom = [...(PERMANENT.custom || []), ...store.get('oo_custom', [])];
function allGames() { return [...custom.slice().reverse(), ...BASE].filter(g => !deleted.has(g.id)); }
function localCustom() { return store.get('oo_custom', []); }

/* ---------- 3) FOYDALANUVCHI, LOG, TELEGRAM ---------- */
let user = store.get('oo_user', null);
let logs = store.get('oo_logs', []);
let best = store.get('oo_best', {});
let recent = store.get('oo_recent', []);

function fmtDT(ts) {
  try { return new Date(ts).toLocaleString('en-GB', { timeZone: TIMEZONE, hour12: false, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(',', ''); }
  catch (e) { return new Date(ts).toLocaleString(); }
}
function fmtT(ts) { return fmtDT(ts).split(' ')[1] || fmtDT(ts); }
function fmtDur(s) { const m = Math.floor(s / 60); return m ? `${m} daq ${s % 60} son` : `${s} son`; }
function device() {
  const u = navigator.userAgent;
  const os = /Android/i.test(u) ? 'Android' : /iPhone|iPad|iOS/i.test(u) ? 'iOS' : /Windows/i.test(u) ? 'Windows' : /Mac/i.test(u) ? 'macOS' : /Linux/i.test(u) ? 'Linux' : 'Noma\'lum';
  const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Brauzer';
  return `${os} / ${br}`;
}
function tgSend(text) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return Promise.resolve(false);
  return fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true })
  }).then(r => r.ok).catch(() => false);
}
const who = u => `<b>${esc(u.name)}</b>${u.tg ? ' (' + esc(u.tg) + ')' : ''}`;

/* ---------- 4) O'YIN SESSIYASI ---------- */
let cur = null, handle = null, pendingGame = null;

function openGame(g) {
  if (!user) { pendingGame = g; showLogin(); return; }
  $('#gameModal').classList.add('show');
  document.body.classList.add('noscroll');
  $('#gTitle').textContent = g.emoji + ' ' + g.name;
  recent = [g.id, ...recent.filter(x => x !== g.id)].slice(0, 12);
  store.set('oo_recent', recent);
  startRound(g);
}
function startRound(g) {
  if (handle) { try { handle.stop(); } catch (e) { } handle = null; }
  $('#over').classList.remove('show');
  $('#gScore').textContent = 0;
  const api = {
    score(n) { if (cur && cur.api === api) { cur.score = n; $('#gScore').textContent = n; } },
    over() { if (cur && cur.api === api && !cur.done) { cur.done = true; endRound("tugadi"); } }
  };
  cur = { g, api, start: Date.now(), score: 0, done: false, logged: false };
  try { handle = ENG[g.eng].fn($('#stage'), g, api) || { stop() { } }; }
  catch (e) { console.error(e); $('#stage').innerHTML = '<p style="color:#fff;padding:20px">O\'yinni ishga tushirishda xatolik.</p>'; }
}
function logSession(reason) {
  if (!cur || cur.logged || !user) return;
  cur.logged = true;
  const end = Date.now(), dur = Math.max(0, Math.round((end - cur.start) / 1000));
  const rec = { user: user.name, tg: user.tg || '', game: cur.g.name, gid: cur.g.id, start: cur.start, end, dur, score: cur.score, reason };
  logs.unshift(rec); logs = logs.slice(0, 500); store.set('oo_logs', logs);
  tgSend(
    `🎮 <b>O'yin hisoboti</b>\n` +
    `👤 Akaunt: ${who(user)}\n` +
    `🕹 O'yin: <b>${esc(cur.g.name)}</b> (${esc(cur.g.cat)})\n` +
    `🕐 Boshladi: ${fmtDT(rec.start)}\n` +
    `🕑 Tugatdi: ${fmtT(rec.end)}\n` +
    `⏱ Davomiyligi: ${fmtDur(dur)}\n` +
    `🏆 Ball: ${rec.score}\n` +
    `📌 Holat: ${esc(reason)}\n` +
    `📱 Qurilma: ${esc(device())}`
  );
}
function endRound(reason) {
  logSession(reason);
  const key = user.name + '|' + cur.g.id;
  if (!best[key] || cur.score > best[key]) { best[key] = cur.score; store.set('oo_best', best); }
  $('#overScore').textContent = cur.score;
  $('#overBest').textContent = best[key] || 0;
  $('#over').classList.add('show');
}
function closeGame() {
  if (handle) { try { handle.stop(); } catch (e) { } handle = null; }
  if (cur && !cur.done) logSession("o'yin tugamay chiqib ketdi");
  cur = null;
  $('#stage').innerHTML = '';
  $('#over').classList.remove('show');
  $('#gameModal').classList.remove('show');
  document.body.classList.remove('noscroll');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
  render();
}
addEventListener('pagehide', () => { if (cur && !cur.done) logSession("sahifani yopdi"); });

/* ---------- 5) ASOSIY SAHIFA ---------- */
const state = { q: '', age: 'all', cat: 'all', shown: 48 };

function card(g) {
  const b = user ? best[user.name + '|' + g.id] : 0;
  return `<div class="card" data-id="${esc(g.id)}" style="--h:${g.hue}">
    <div class="art"><span class="em">${g.emoji}</span><span class="age">${ageBand(g.age)}</span>${b ? `<span class="bst">🏆 ${b}</span>` : ''}</div>
    <div class="info"><b>${esc(g.name)}</b><small>${CAT_ICON[g.cat] || '🎮'} ${esc(g.cat)} · ${'★'.repeat(g.diff)}${'☆'.repeat(3 - g.diff)}</small></div>
    ${admin ? '<button class="del" data-del="1" title="O\'chirish">✕</button>' : ''}
  </div>`;
}
function renderChips() {
  const all = allGames();
  $('#ages').innerHTML = AGES.map(([k, l]) => `<button class="chip ${state.age === k ? 'on' : ''}" data-age="${k}">${l}</button>`).join('');
  const cats = [...new Set([...CATS, ...all.map(g => g.cat)])];
  $('#cats').innerHTML = `<button class="chip ${state.cat === 'all' ? 'on' : ''}" data-cat="all">🌟 Hammasi <i>${all.length}</i></button>` +
    cats.map(c => { const n = all.filter(g => g.cat === c).length; return n ? `<button class="chip ${state.cat === c ? 'on' : ''}" data-cat="${esc(c)}">${CAT_ICON[c] || '🎮'} ${esc(c)} <i>${n}</i></button>` : ''; }).join('');
}
function row(title, list, cat) {
  if (!list.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>${title}</h2>${cat ? `<button class="link" data-cat="${esc(cat)}">Hammasi →</button>` : ''}</div>
  <div class="row-scroll">${list.map(card).join('')}</div></section>`;
}
function render() {
  renderChips();
  const all = allGames();
  const f = all.filter(g => (state.age === 'all' || ageBand(g.age) === state.age) &&
    (state.cat === 'all' || g.cat === state.cat) &&
    (!state.q || (g.name + ' ' + g.cat).toLowerCase().includes(state.q.toLowerCase())));
  let h = '';
  const filtering = state.q || state.age !== 'all' || state.cat !== 'all';
  if (!filtering) {
    const cats = [...new Set(all.map(g => g.cat))];
    h += `<section class="hero"><div><h1>O'ynang, zerikmang! 🎮</h1>
      <p>${all.length} ta o'yin · ${cats.length} ta bo'lim · har yoshga mos</p>
      <div class="row"><button class="btn big" id="randBtn">🎲 Tasodifiy o'yin</button>
      <button class="btn ghost big" id="kidsBtn">🧸 Kichkintoylar uchun</button></div></div>
      <div class="hero-em">${shuffle(all).slice(0, 6).map(g => `<span>${g.emoji}</span>`).join('')}</div></section>`;
    const rec = recent.map(id => all.find(g => g.id === id)).filter(Boolean);
    h += row('▶️ Davom ettirish', rec);
    h += row('🔥 Mashhur', all.slice(0, 14));
    h += row('🆕 Yangi qo\'shilgan', [...custom.slice().reverse().filter(g => !deleted.has(g.id)), ...all.filter(g => g.diff === 3).slice(0, 14)].slice(0, 14));
    cats.forEach(c => { h += row(`${CAT_ICON[c] || '🎮'} ${esc(c)}`, all.filter(g => g.cat === c).slice(0, 14), c); });
  } else {
    h += `<section class="sec"><div class="sec-h"><h2>Natija: ${f.length} ta o'yin</h2><button class="link" id="clearF">Filtrni tozalash ✕</button></div>`;
    h += f.length ? `<div class="grid">${f.slice(0, state.shown).map(card).join('')}</div>` : `<p class="muted pad">Hech narsa topilmadi 😕</p>`;
    if (f.length > state.shown) h += `<div class="center"><button class="btn" id="moreBtn">Yana ko'rsatish (${f.length - state.shown})</button></div>`;
    h += `</section>`;
  }
  $('#main').innerHTML = h;
  $('#userBtn').textContent = user ? '👤 ' + user.name : '👤 Kirish';
}

$('#main').addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-del]')) { const id = t.closest('.card').dataset.id; if (confirm("Bu o'yin o'chirilsinmi?")) delGame(id); return; }
  const cd = t.closest('.card'); if (cd) { const g = allGames().find(x => x.id === cd.dataset.id); if (g) openGame(g); return; }
  const cb = t.closest('[data-cat]'); if (cb) { state.cat = cb.dataset.cat; state.shown = 48; render(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (t.id === 'randBtn') { openGame(pick(allGames())); }
  if (t.id === 'kidsBtn') { state.cat = 'Kichkintoylar'; render(); }
  if (t.id === 'clearF') { state.q = ''; state.age = 'all'; state.cat = 'all'; $('#search').value = ''; render(); }
  if (t.id === 'moreBtn') { state.shown += 48; render(); }
});
$('#ages').addEventListener('click', e => { const b = e.target.closest('[data-age]'); if (b) { state.age = b.dataset.age; state.shown = 48; render(); } });
$('#cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { state.cat = b.dataset.cat; state.shown = 48; render(); } });
let st; $('#search').addEventListener('input', e => { clearTimeout(st); st = setTimeout(() => { state.q = e.target.value.trim(); state.shown = 48; render(); }, 180); });

/* O'yin oynasi tugmalari */
$('#gClose').onclick = closeGame;
$('#overClose').onclick = closeGame;
$('#replay').onclick = () => { if (cur) startRound(cur.g); };
$('#gFull').onclick = () => { const el = $('.stagewrap'); if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => { }); };

/* ---------- 6) KIRISH ---------- */
function showLogin() { $('#lErr').textContent = ''; if (user) { $('#lName').value = user.name; $('#lTg').value = user.tg || ''; } $('#loginModal').classList.add('show'); setTimeout(() => $('#lName').focus(), 50); }
$('#userBtn').onclick = () => {
  if (user) { if (confirm(`"${user.name}" akauntidan chiqasizmi?`)) { user = null; store.set('oo_user', null); render(); } }
  else showLogin();
};
$('#lCancel').onclick = () => { $('#loginModal').classList.remove('show'); pendingGame = null; };
$('#lOk').onclick = () => {
  const name = $('#lName').value.trim(); let tg = $('#lTg').value.trim();
  if (name.length < 2) { $('#lErr').textContent = "Kamida 2 ta belgi kiriting."; return; }
  if (tg && !tg.startsWith('@')) tg = '@' + tg;
  user = { name, tg, since: Date.now() }; store.set('oo_user', user);
  $('#loginModal').classList.remove('show');
  tgSend(`🔐 <b>Saytga kirdi</b>\n👤 Akaunt: ${who(user)}\n🕐 Vaqt: ${fmtDT(Date.now())}\n📱 Qurilma: ${esc(device())}`);
  render();
  if (pendingGame) { const g = pendingGame; pendingGame = null; openGame(g); }
};
$('#lName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#lOk').click(); });

/* ---------- 7) ADMIN ---------- */
let admin = false, adminTab = 'games', adminQ = '';
const normCode = s => String(s).trim().replace(/\.+$/, '');
$('#adminBtn').onclick = () => { $('#adminModal').classList.add('show'); renderAdmin(); };
$('#aClose').onclick = () => $('#adminModal').classList.remove('show');

function delGame(id) {
  deleted.add(id);
  store.set('oo_deleted', [...new Set([...store.get('oo_deleted', []), id])]);
  const lc = localCustom().filter(g => g.id !== id); store.set('oo_custom', lc);
  custom = custom.filter(g => g.id !== id);
  render(); if ($('#adminModal').classList.contains('show')) renderAdmin();
}
function renderAdmin() {
  const b = $('#adminBody');
  if (!admin) {
    b.innerHTML = `<p class="muted">Admin kodini kiriting:</p><input id="aCode" type="password" placeholder="Admin kodi" autocomplete="off">
    <p class="err" id="aErr"></p><button class="btn" id="aOk">Kirish</button>`;
    const go = () => { if (normCode($('#aCode').value) === normCode(ADMIN_CODE)) { admin = true; render(); renderAdmin(); } else $('#aErr').textContent = "Kod noto'g'ri ❌"; };
    $('#aOk').onclick = go; $('#aCode').onkeydown = e => { if (e.key === 'Enter') go(); }; $('#aCode').focus();
    return;
  }
  const tabs = [['games', "🎮 O'yinlar"], ['add', "➕ Qo'shish"], ['log', "📊 Hisobot"]];
  let h = `<div class="tabs">${tabs.map(([k, l]) => `<button class="tab ${adminTab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}
    <button class="tab out" data-tab="out">🚪 Chiqish</button></div>`;
  if (adminTab === 'games') {
    const all = allGames(); const q = adminQ.toLowerCase();
    const f = all.filter(g => !q || (g.name + g.cat).toLowerCase().includes(q));
    h += `<p class="muted">Jami: <b>${all.length}</b> ta o'yin (o'chirilgan: ${deleted.size}). Bosh sahifada ham har kartada ✕ tugmasi chiqadi.</p>
    <input id="aSearch" placeholder="🔎 O'yin qidirish..." value="${esc(adminQ)}">
    <div class="row wrap"><button class="btn small danger" id="delAllF">Ko'rinayotganlarning hammasini o'chirish (${f.length})</button>
    <button class="btn small ghost" id="restore">♻ Hammasini tiklash</button>
    <button class="btn small ghost" id="copyPerm">📋 Doimiy kodni nusxalash</button></div>
    <div class="alist">${f.slice(0, 120).map(g => `<div class="arow"><span>${g.emoji} <b>${esc(g.name)}</b> <small>${esc(g.cat)} · ${ageBand(g.age)}</small></span><button class="btn small danger" data-d="${esc(g.id)}">O'chirish</button></div>`).join('') || '<p class="muted">Bo\'sh</p>'}
    ${f.length > 120 ? `<p class="muted">...yana ${f.length - 120} ta (qidiruvdan foydalaning)</p>` : ''}</div>`;
  }
  if (adminTab === 'add') {
    const cats = [...new Set([...CATS, ...allGames().map(g => g.cat)])];
    h += `<div class="form"><label>O'yin nomi *</label><input id="nName" maxlength="40" placeholder="Masalan: Super Ilon">
    <label>Emoji *</label><input id="nEmoji" maxlength="4" value="🎮">
    <label>O'yin turi (dvigatel)</label><select id="nEng">${Object.keys(ENG).map(k => `<option value="${k}">${ENG[k].noun}</option>`).join('')}</select>
    <label>Bo'lim</label><select id="nCat">${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select>
    <label>Yoki yangi bo'lim nomi</label><input id="nCat2" maxlength="20" placeholder="(ixtiyoriy)">
    <label>Qiyinlik</label><select id="nDiff"><option value="1">★ Oson</option><option value="2">★★ O'rta</option><option value="3">★★★ Qiyin</option></select>
    <label>Yosh (dan)</label><input id="nAge" type="number" min="3" max="18" value="6">
    <p class="err" id="nErr"></p><button class="btn" id="nAdd">➕ O'yinni qo'shish</button></div>`;
  }
  if (adminTab === 'log') {
    h += `<p class="muted">Oxirgi o'yinlar: <b>${logs.length}</b> ta (bu brauzerda). Telegram: <b>${TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID ? 'ulangan ✅' : 'sozlanmagan ❌ (script.js ning tepasiga token va ID yozing)'}</b></p>
    <div class="row wrap"><button class="btn small" id="tgTest">📨 Telegramni tekshirish</button><button class="btn small danger" id="logClear">Logni tozalash</button></div>
    <div class="tw"><table><tr><th>Akaunt</th><th>O'yin</th><th>Boshladi</th><th>Tugatdi</th><th>Vaqt</th><th>Ball</th></tr>
    ${logs.slice(0, 80).map(l => `<tr><td>${esc(l.user)}</td><td>${esc(l.game)}</td><td>${fmtDT(l.start)}</td><td>${fmtT(l.end)}</td><td>${fmtDur(l.dur)}</td><td>${l.score}</td></tr>`).join('')}</table></div>`;
  }
  b.innerHTML = h;
}
$('#adminBody').addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.tab) { if (t.dataset.tab === 'out') { admin = false; render(); } else adminTab = t.dataset.tab; renderAdmin(); return; }
  if (t.dataset.d) { delGame(t.dataset.d); return; }
  if (t.id === 'delAllF') {
    const q = adminQ.toLowerCase(); const f = allGames().filter(g => !q || (g.name + g.cat).toLowerCase().includes(q));
    if (confirm(`${f.length} ta o'yin o'chirilsinmi?`)) { f.forEach(g => delGame(g.id)); }
    return;
  }
  if (t.id === 'restore') { if (confirm("Barcha o'chirilgan o'yinlar qaytarilsinmi? (Qo'shilganlar ham o'chadi)")) { deleted = new Set(PERMANENT.deleted || []); custom = [...(PERMANENT.custom || [])]; store.set('oo_deleted', []); store.set('oo_custom', []); render(); renderAdmin(); } return; }
  if (t.id === 'copyPerm') {
    const data = JSON.stringify({ deleted: [...deleted], custom }, null, 0);
    (navigator.clipboard ? navigator.clipboard.writeText(data) : Promise.reject()).then(() => alert("Nusxalandi! script.js dagi `const PERMANENT = ...` qatorini shu bilan almashtiring."), () => prompt("Nusxa oling:", data));
    return;
  }
  if (t.id === 'nAdd') {
    const name = $('#nName').value.trim(), emoji = $('#nEmoji').value.trim() || '🎮';
    const cat = $('#nCat2').value.trim() || $('#nCat').value, eng = $('#nEng').value;
    if (name.length < 2) { $('#nErr').textContent = "Nom kiriting."; return; }
    const g = { id: 'c' + Date.now().toString(36), name, emoji, eng, cat, diff: +$('#nDiff').value, age: +$('#nAge').value || 6, hue: ri(0, 359), ord: 0 };
    const lc = localCustom(); lc.push(g); store.set('oo_custom', lc); custom.push(g);
    $('#nErr').style.color = '#4ade80'; $('#nErr').textContent = "Qo'shildi ✅"; render(); $('#nName').value = ''; return;
  }
  if (t.id === 'tgTest') { tgSend('✅ OyinOlam: Telegram ulanishi ishlayapti!').then(ok => alert(ok ? 'Yuborildi ✅' : "Xatolik ❌ Token yoki ID noto'g'ri (yoki botga /start bosmagansiz).")); return; }
  if (t.id === 'logClear') { if (confirm("Log tozalansinmi?")) { logs = []; store.set('oo_logs', []); renderAdmin(); } }
});
$('#adminBody').addEventListener('input', e => { if (e.target.id === 'aSearch') { adminQ = e.target.value; const p = e.target.selectionStart; renderAdmin(); const s = $('#aSearch'); s.focus(); s.setSelectionRange(p, p); } });

/* =====================================================================
   8) O'YIN DVIGATELLARI
   ===================================================================== */
function mk(root) {
  root.innerHTML = '';
  const c = document.createElement('canvas'); c.width = 480; c.height = 640; root.appendChild(c);
  const ctx = c.getContext('2d');
  const P = { x: 240, y: 320, down: false, just: false, moved: false }, K = {};
  const L = []; const on = (t, e, f) => { t.addEventListener(e, f); L.push([t, e, f]); };
  const pos = e => { const r = c.getBoundingClientRect(); P.x = (e.clientX - r.left) * 480 / r.width; P.y = (e.clientY - r.top) * 640 / r.height; P.moved = true; };
  on(c, 'pointermove', pos);
  on(c, 'pointerdown', e => { pos(e); P.down = true; P.just = true; });
  on(window, 'pointerup', () => { P.down = false; });
  on(window, 'keydown', e => { const k = e.key.toLowerCase(); K[k] = true; if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); });
  on(window, 'keyup', e => { K[e.key.toLowerCase()] = false; });
  let raf = 0, last = performance.now(), dead = false;
  const run = fn => { const t = now => { if (dead) return; const dt = Math.min(.05, (now - last) / 1000); last = now; fn(dt); P.just = false; if (!dead) raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); };
  const stop = () => { dead = true; cancelAnimationFrame(raf); L.forEach(([t, e, f]) => t.removeEventListener(e, f)); };
  return { c, ctx, P, K, on, run, stop };
}
function domRoot(root) { root.innerHTML = ''; const w = document.createElement('div'); w.className = 'domgame'; root.appendChild(w); return w; }
function bg(ctx, h) { const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, `hsl(${h} 55% 17%)`); g.addColorStop(1, `hsl(${(h + 40) % 360} 60% 7%)`); ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 640); }
function emo(ctx, e, x, y, s) { ctx.font = `${s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(e, x, y); }
function txt(ctx, t, x, y, s, col = '#fff', al = 'center') { ctx.font = `700 ${s}px system-ui,sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(t, x, y); }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }

/* ---- Ilon ---- */
function snake(root, g, api) {
  const m = mk(root), { ctx, K } = m, C = 20, R = 26, S = 24, oy = 8;
  let body = [{ x: 10, y: 13 }, { x: 9, y: 13 }, { x: 8, y: 13 }], dir = { x: 1, y: 0 }, nd = dir, acc = 0, sc = 0, food;
  const step = [.17, .12, .085][g.diff - 1], walls = g.diff === 3;
  const place = () => { do { food = { x: ri(0, C - 1), y: ri(0, R - 1) }; } while (body.some(b => b.x === food.x && b.y === food.y)); }; place();
  const sd = (x, y) => { if (x === -dir.x && y === -dir.y) return; nd = { x, y }; };
  let sx = 0, sy = 0;
  m.on(m.c, 'pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  m.on(m.c, 'pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return; Math.abs(dx) > Math.abs(dy) ? sd(Math.sign(dx), 0) : sd(0, Math.sign(dy)); });
  function die() { m.stop(); api.over(); }
  m.run(dt => {
    if (K.arrowleft || K.a) sd(-1, 0); else if (K.arrowright || K.d) sd(1, 0); else if (K.arrowup || K.w) sd(0, -1); else if (K.arrowdown || K.s) sd(0, 1);
    acc += dt;
    if (acc >= step) {
      acc = 0; dir = nd; const h = { x: body[0].x + dir.x, y: body[0].y + dir.y };
      if (walls && (h.x < 0 || h.y < 0 || h.x >= C || h.y >= R)) return die();
      h.x = (h.x + C) % C; h.y = (h.y + R) % R;
      if (body.some(b => b.x === h.x && b.y === h.y)) return die();
      body.unshift(h);
      if (h.x === food.x && h.y === food.y) { sc++; api.score(sc * 10); place(); } else body.pop();
    }
    bg(ctx, g.hue);
    if (walls) { ctx.strokeStyle = '#ff5577'; ctx.lineWidth = 4; ctx.strokeRect(2, oy - 2, 476, R * S + 4); }
    emo(ctx, '🍎', food.x * S + S / 2, food.y * S + S / 2 + oy, 22);
    body.forEach((b, i) => { if (i === 0) return; ctx.fillStyle = `hsl(${(g.hue + i * 5) % 360} 80% 55%)`; rr(ctx, b.x * S + 2, b.y * S + 2 + oy, S - 4, S - 4, 7); ctx.fill(); });
    emo(ctx, g.emoji, body[0].x * S + S / 2, body[0].y * S + S / 2 + oy, 26);
  });
  return m;
}

/* ---- Parvoz (flappy) ---- */
function flappy(root, g, api) {
  const m = mk(root), { ctx } = m; const bx = 120, W = 62;
  let y = 300, vy = 0, pipes = [], sc = 0, started = false, t = 0;
  const gap = [210, 175, 150][g.diff - 1], spd = [140, 170, 200][g.diff - 1];
  const flap = () => { started = true; vy = -300; };
  m.on(m.c, 'pointerdown', flap);
  m.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'ArrowUp') flap(); });
  function die() { m.stop(); api.over(); }
  m.run(dt => {
    t += dt;
    if (started) {
      vy += 850 * dt; y += vy * dt;
      if (!pipes.length || pipes[pipes.length - 1].x < 480 - 240) pipes.push({ x: 500, gy: ri(110, 640 - 110 - gap), p: false });
      pipes.forEach(p => p.x -= spd * dt);
      pipes = pipes.filter(p => p.x > -W - 10);
      for (const p of pipes) {
        if (bx + 14 > p.x && bx - 14 < p.x + W && (y - 14 < p.gy || y + 14 > p.gy + gap)) return die();
        if (!p.p && p.x + W < bx) { p.p = true; sc++; api.score(sc); }
      }
      if (y > 625 || y < -10) return die();
    } else y = 300 + Math.sin(t * 4) * 12;
    bg(ctx, g.hue);
    pipes.forEach(p => { ctx.fillStyle = `hsl(${(g.hue + 120) % 360} 60% 42%)`; rr(ctx, p.x, -10, W, p.gy + 10, 10); ctx.fill(); rr(ctx, p.x, p.gy + gap, W, 660 - p.gy - gap, 10); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(p.x + 8, 0, 8, p.gy); ctx.fillRect(p.x + 8, p.gy + gap, 8, 640); });
    ctx.save(); ctx.translate(bx, y); ctx.rotate(clamp(vy / 600, -.5, .9)); emo(ctx, g.emoji, 0, 0, 38); ctx.restore();
    txt(ctx, sc, 240, 60, 52, 'rgba(255,255,255,.85)');
    if (!started) txt(ctx, 'Bosing yoki Space', 240, 400, 24, '#fff');
  });
  return m;
}

/* ---- Tutib ol ---- */
function catchG(root, g, api) {
  const m = mk(root), { ctx, P, K } = m;
  let x = 240, items = [], sp = 0, sc = 0, lives = 3, t = 0;
  const base = [150, 200, 250][g.diff - 1];
  function die() { m.stop(); api.over(); }
  m.run(dt => {
    t += dt;
    if (K.arrowleft || K.a) { x -= 420 * dt; P.moved = false; } if (K.arrowright || K.d) { x += 420 * dt; P.moved = false; }
    if (P.moved) x += (P.x - x) * Math.min(1, dt * 14);
    x = clamp(x, 40, 440);
    sp -= dt;
    if (sp <= 0) { sp = Math.max(.35, [.95, .8, .65][g.diff - 1] - t * .004); const bad = Math.random() < [.12, .2, .28][g.diff - 1]; items.push({ x: rnd(30, 450), y: -30, v: base * rnd(.85, 1.3) * (1 + t / 120), bad, e: bad ? pick(['💣', '🪨', '☠️']) : g.emoji }); }
    for (const it of items) it.y += it.v * dt;
    items = items.filter(it => {
      if (it.y > 575 && it.y < 625 && Math.abs(it.x - x) < 52) { if (it.bad) lives--; else { sc++; api.score(sc * 10); } return false; }
      if (it.y > 670) { if (!it.bad && g.diff > 1) lives--; return false; }
      return true;
    });
    if (lives <= 0) return die();
    bg(ctx, g.hue);
    items.forEach(it => emo(ctx, it.e, it.x, it.y, 40));
    emo(ctx, '🧺', x, 605, 70);
    txt(ctx, '❤️'.repeat(Math.max(0, lives)), 70, 28, 22);
  });
  return m;
}

/* ---- Xotira kartalari (DOM) ---- */
function memory(root, g, api) {
  const w = domRoot(root); const pairs = [6, 8, 10][g.diff - 1];
  const pool = shuffle(THEMES.map(t => t[0]).filter(e => e !== g.emoji)).slice(0, pairs - 1); pool.push(g.emoji);
  const deck = shuffle([...pool, ...pool]);
  let first = null, lock = false, moves = 0, found = 0, secs = 0, tms = [];
  w.innerHTML = `<div class="dhud"><span>⏱ <b id="mt">0</b>s</span><span>Yurish: <b id="mm">0</b></span></div><div class="mgrid">${deck.map((e, i) => `<button class="mcard" data-i="${i}"><span class="f">❓</span><span class="b">${e}</span></button>`).join('')}</div>`;
  const iv = setInterval(() => { secs++; w.querySelector('#mt').textContent = secs; }, 1000); tms.push(iv);
  const btns = [...w.querySelectorAll('.mcard')];
  w.addEventListener('click', e => {
    const b = e.target.closest('.mcard'); if (!b || lock || b.classList.contains('open') || b.classList.contains('done')) return;
    b.classList.add('open'); const i = +b.dataset.i;
    if (first === null) { first = i; return; }
    moves++; w.querySelector('#mm').textContent = moves;
    if (deck[first] === deck[i]) {
      btns[first].classList.add('done'); b.classList.add('done'); found++; first = null; api.score(found * 20);
      if (found === pairs) { clearInterval(iv); api.score(Math.max(50, pairs * 100 - moves * 10 - secs)); tms.push(setTimeout(() => api.over(), 700)); }
    } else { lock = true; const f = first; first = null; tms.push(setTimeout(() => { btns[f].classList.remove('open'); b.classList.remove('open'); lock = false; }, 700)); }
  });
  return { stop() { tms.forEach(t => { clearTimeout(t); clearInterval(t); }); } };
}

/* ---- Urib top ---- */
function whack(root, g, api) {
  const m = mk(root), { ctx, P } = m; const holes = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) holes.push({ x: 100 + c * 140, y: 230 + r * 140, t: 0, bad: false, hit: 0 });
  let time = 30, sc = 0, sp = 0; const up = [1.3, .95, .7][g.diff - 1], iv = [.9, .7, .5][g.diff - 1], pb = [.08, .15, .22][g.diff - 1];
  m.run(dt => {
    time -= dt; if (time <= 0) { m.stop(); return api.over(); }
    sp -= dt;
    if (sp <= 0) { sp = iv * rnd(.6, 1.2); const free = holes.filter(h => h.t <= 0); if (free.length) { const h = pick(free); h.t = up * rnd(.8, 1.2); h.bad = Math.random() < pb; } }
    holes.forEach(h => { if (h.t > 0) h.t -= dt; if (h.hit > 0) h.hit -= dt; });
    if (P.just) for (const h of holes) if (h.t > 0 && Math.hypot(P.x - h.x, P.y - (h.y - 10)) < 62) { if (h.bad) sc = Math.max(0, sc - 20); else sc += 10; api.score(sc); h.t = 0; h.hit = .3; h.hb = h.bad; break; }
    bg(ctx, g.hue);
    holes.forEach(h => {
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 28, 52, 20, 0, 0, 7); ctx.fill();
      if (h.t > 0) emo(ctx, h.bad ? '💣' : g.emoji, h.x, h.y - 6, 72);
      if (h.hit > 0) emo(ctx, h.hb ? '💥' : '✨', h.x, h.y - 10, 60);
    });
    txt(ctx, '⏱ ' + Math.ceil(time), 240, 50, 34); txt(ctx, "💣 ga tegmang!", 240, 100, 18, 'rgba(255,255,255,.7)');
  });
  return m;
}

/* ---- Tez bos ---- */
function clicker(root, g, api) {
  const m = mk(root), { ctx, P } = m; let time = [25, 25, 20][g.diff - 1], sc = 0, combo = 0, tg, fx = [];
  const sz = [46, 36, 28][g.diff - 1], lt = [1.7, 1.2, .85][g.diff - 1];
  const spawn = () => { const star = Math.random() < .15; tg = { x: rnd(sz + 10, 470 - sz), y: rnd(130, 620 - sz), life: lt, max: lt, e: star ? '⭐' : g.emoji, star }; }; spawn();
  m.run(dt => {
    time -= dt; if (time <= 0) { m.stop(); return api.over(); }
    tg.life -= dt; if (tg.life <= 0) { combo = 0; spawn(); }
    if (P.just) {
      if (Math.hypot(P.x - tg.x, P.y - tg.y) < sz * 1.25) { combo++; const pts = 10 * Math.min(combo, 5) * (tg.star ? 3 : 1); sc += pts; api.score(sc); fx.push({ x: tg.x, y: tg.y, t: .7, s: '+' + pts }); spawn(); } else combo = 0;
    }
    fx.forEach(f => f.t -= dt); fx = fx.filter(f => f.t > 0);
    bg(ctx, g.hue);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(tg.x, tg.y, sz * 1.25 * (tg.life / tg.max), 0, 7); ctx.stroke();
    emo(ctx, tg.e, tg.x, tg.y, sz * 1.5);
    fx.forEach(f => txt(ctx, f.s, f.x, f.y - (0.7 - f.t) * 60, 26, '#ffe14d'));
    txt(ctx, '⏱ ' + Math.ceil(time), 100, 40, 28); txt(ctx, 'Kombo x' + Math.min(combo, 5), 370, 40, 26, '#ffe14d');
  });
  return m;
}

/* ---- Reaksiya (DOM) ---- */
function reaction(root, g, api) {
  const w = domRoot(root); const rounds = [5, 7, 10][g.diff - 1]; let r = 0, total = 0, times = [], st = 'idle', timer, t0;
  w.innerHTML = `<div class="dhud"><span>Raund: <b id="rr">0</b>/${rounds}</span><span>⭐ <b id="rs">0</b></span></div><button class="rbtn" id="rb">Boshlash uchun bosing ${g.emoji}</button><p class="sinfo" id="ri">Ekran yashil bo'lganda tezda bosing!</p>`;
  const rb = w.querySelector('#rb'), info = w.querySelector('#ri');
  rb.onclick = () => {
    if (st === 'idle') { st = 'wait'; rb.className = 'rbtn wait'; rb.textContent = 'Kuting... 🔴'; timer = setTimeout(() => { st = 'go'; t0 = performance.now(); rb.className = 'rbtn go'; rb.textContent = 'HOZIR BOSING! ' + g.emoji; }, rnd(1200, 3800)); }
    else if (st === 'wait') { clearTimeout(timer); st = 'idle'; rb.className = 'rbtn early'; rb.textContent = 'Juda erta! 😅 Qayta bosing'; }
    else if (st === 'go') {
      const ms = Math.round(performance.now() - t0); times.push(ms); total += Math.max(0, Math.round((900 - ms) / 9)); r++;
      api.score(total); w.querySelector('#rr').textContent = r; w.querySelector('#rs').textContent = total;
      if (r >= rounds) { st = 'done'; const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length); rb.className = 'rbtn'; rb.textContent = `O'rtacha: ${avg} ms`; info.textContent = 'Natijangiz hisoblanmoqda...'; timer = setTimeout(() => api.over(), 1200); }
      else { st = 'idle'; rb.className = 'rbtn'; rb.textContent = `${ms} ms ⚡ — keyingisi uchun bosing`; }
    }
  };
  return { stop() { clearTimeout(timer); } };
}

/* ---- Qochish ---- */
function dodge(root, g, api) {
  const m = mk(root), { ctx, P, K } = m; let x = 240, obs = [], sp = 0, t = 0, bonus = 0, last = -1;
  const base = [170, 220, 270][g.diff - 1];
  function die() { m.stop(); api.over(); }
  m.run(dt => {
    t += dt; const lvl = 1 + t / 25;
    if (K.arrowleft || K.a) { x -= 400 * dt; P.moved = false; } if (K.arrowright || K.d) { x += 400 * dt; P.moved = false; }
    if (P.moved) x += (P.x - x) * Math.min(1, dt * 14);
    x = clamp(x, 25, 455);
    sp -= dt;
    if (sp <= 0) { sp = rnd(.22, .55) / lvl; const star = Math.random() < .08; obs.push({ x: rnd(20, 460), y: -30, v: base * lvl * rnd(.8, 1.3), r: star ? 16 : rnd(14, 26), star, e: star ? '⭐' : pick(['☄️', '🪨', '💣', '🔥']) }); }
    obs.forEach(o => o.y += o.v * dt);
    obs = obs.filter(o => {
      if (Math.hypot(o.x - x, o.y - 585) < o.r + 14) { if (o.star) { bonus += 50; return false; } die(); return false; }
      return o.y < 680;
    });
    const s = Math.floor(t * 10) + bonus; if (s !== last) { last = s; api.score(s); }
    bg(ctx, g.hue);
    obs.forEach(o => emo(ctx, o.e, o.x, o.y, o.r * 2.2));
    emo(ctx, g.emoji, x, 585, 46);
  });
  return m;
}

/* ---- Kosmik jang ---- */
function shooter(root, g, api) {
  const m = mk(root), { ctx, P, K } = m; let x = 240, bl = [], en = [], fx = [], cd = 0, sp = 0, lives = 3, sc = 0, t = 0;
  const base = [70, 100, 130][g.diff - 1];
  function die() { m.stop(); api.over(); }
  m.run(dt => {
    t += dt;
    if (K.arrowleft || K.a) { x -= 400 * dt; P.moved = false; } if (K.arrowright || K.d) { x += 400 * dt; P.moved = false; }
    if (P.moved) x += (P.x - x) * Math.min(1, dt * 14);
    x = clamp(x, 25, 455);
    cd -= dt; if (cd <= 0) { cd = .22; bl.push({ x, y: 570 }); }
    sp -= dt; if (sp <= 0) { sp = Math.max(.35, 1 - t / 80) * rnd(.7, 1.2); en.push({ x: rnd(30, 450), y: -30, v: base * rnd(.8, 1.2) * (1 + t / 70), hp: g.diff > 2 && Math.random() < .3 ? 2 : 1, ph: rnd(0, 6) }); }
    bl.forEach(b => b.y -= 520 * dt); bl = bl.filter(b => b.y > -20);
    en.forEach(e => { e.y += e.v * dt; e.x += Math.sin(e.y / 40 + e.ph) * 40 * dt * (g.diff > 1 ? 1 : 0); });
    for (const b of bl) for (const e of en) if (e.hp > 0 && Math.hypot(b.x - e.x, b.y - e.y) < 28) { b.y = -99; e.hp--; if (e.hp <= 0) { sc += 10; api.score(sc); fx.push({ x: e.x, y: e.y, t: .3 }); } }
    en = en.filter(e => {
      if (e.hp <= 0) return false;
      if (Math.hypot(e.x - x, e.y - 590) < 36) { lives--; fx.push({ x: e.x, y: e.y, t: .3 }); return false; }
      if (e.y > 670) { if (g.diff > 1) lives--; return false; } return true;
    });
    fx.forEach(f => f.t -= dt); fx = fx.filter(f => f.t > 0);
    if (lives <= 0) return die();
    bg(ctx, g.hue);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect((i * 97) % 480, ((i * 53 + t * 40) % 640), 2, 2); }
    ctx.fillStyle = '#ffe14d'; bl.forEach(b => { rr(ctx, b.x - 2, b.y - 8, 4, 14, 2); ctx.fill(); });
    en.forEach(e => emo(ctx, g.emoji, e.x, e.y, 44));
    fx.forEach(f => emo(ctx, '💥', f.x, f.y, 50));
    emo(ctx, '🚀', x, 590, 50);
    txt(ctx, '❤️'.repeat(Math.max(0, lives)), 70, 28, 22);
  });
  return m;
}

/* ---- Yugurish ---- */
function runner(root, g, api) {
  const m = mk(root), { ctx } = m; const gy = 520, px = 110;
  let y = gy, vy = 0, jumps = 0, obs = [], sp = 0, dist = 0, t = 0, last = -1;
  const maxj = g.diff === 1 ? 2 : 1, base = [240, 300, 360][g.diff - 1];
  const jump = () => { if (jumps < maxj) { vy = -640; jumps++; } };
  m.on(m.c, 'pointerdown', jump);
  m.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') jump(); });
  function die() { m.stop(); api.over(); }
  m.run(dt => {
    t += dt; const speed = base + t * 6; dist += speed * dt;
    vy += 1700 * dt; y += vy * dt; if (y >= gy) { y = gy; vy = 0; jumps = 0; }
    sp -= dt; if (sp <= 0) { sp = rnd(.9, 1.6) * (300 / speed) + .35; obs.push({ x: 500, w: rnd(28, 40), h: rnd(40, 70), e: pick(['🌵', '🪨', '🔥', '🚧']) }); }
    obs.forEach(o => o.x -= speed * dt); obs = obs.filter(o => o.x > -60);
    for (const o of obs) if (px + 16 > o.x + 4 && px - 16 < o.x + o.w - 4 && y > gy - o.h + 10) return die();
    const s = Math.floor(dist / 10); if (s !== last) { last = s; api.score(s); }
    bg(ctx, g.hue);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 5; i++) { const cx = ((i * 190 - dist * .2) % 760 + 760) % 760 - 140; rr(ctx, cx, 90 + (i % 3) * 50, 110, 30, 15); ctx.fill(); }
    ctx.fillStyle = `hsl(${g.hue} 50% 25%)`; ctx.fillRect(0, gy, 480, 120);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 12; i++) ctx.fillRect(((i * 60 - dist) % 720 + 720) % 720 - 30, gy + 20 + (i % 3) * 25, 24, 3);
    obs.forEach(o => emo(ctx, o.e, o.x + o.w / 2, gy - o.h / 2, o.h * 1.15));
    emo(ctx, g.emoji, px, y - 28, 56);
    txt(ctx, s + ' m', 240, 50, 36, 'rgba(255,255,255,.85)');
  });
  return m;
}

/* ---- G'isht sindirish ---- */
function breakout(root, g, api) {
  const m = mk(root), { ctx, P, K } = m;
  const pw = [120, 96, 76][g.diff - 1], spd0 = [300, 360, 420][g.diff - 1];
  let px = 240, ball = { x: 240, y: 575, vx: 0, vy: 0, r: 9, stuck: true }, lives = 3, sc = 0, lvl = 1, bricks = [];
  function build() { bricks = []; const rows = 4 + Math.min(lvl, 3); for (let r = 0; r < rows; r++) for (let c = 0; c < 8; c++) bricks.push({ x: 14 + c * 57, y: 70 + r * 26, w: 53, h: 22, hue: (g.hue + r * 35) % 360, alive: true }); } build();
  const launch = () => { if (ball.stuck) { ball.stuck = false; const a = -Math.PI / 2 + rnd(-.4, .4), s = spd0 * (1 + (lvl - 1) * .1); ball.vx = Math.cos(a) * s; ball.vy = Math.sin(a) * s; } };
  m.on(m.c, 'pointerdown', launch); m.on(window, 'keydown', e => { if (e.key === ' ') launch(); });
  function die() { m.stop(); api.over(); }
  m.run(dt => {
    if (K.arrowleft || K.a) { px -= 450 * dt; P.moved = false; } if (K.arrowright || K.d) { px += 450 * dt; P.moved = false; }
    if (P.moved) px += (P.x - px) * Math.min(1, dt * 18);
    px = clamp(px, pw / 2, 480 - pw / 2);
    if (ball.stuck) { ball.x = px; ball.y = 580; }
    else {
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
      if (ball.x > 480 - ball.r) { ball.x = 480 - ball.r; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
      if (ball.vy > 0 && ball.y + ball.r >= 595 && ball.y < 612 && Math.abs(ball.x - px) < pw / 2 + ball.r) {
        const rel = clamp((ball.x - px) / (pw / 2), -1, 1), s = Math.hypot(ball.vx, ball.vy) * 1.01, a = -Math.PI / 2 + rel * 1.0;
        ball.vx = Math.cos(a) * s; ball.vy = Math.sin(a) * s; ball.y = 594 - ball.r;
      }
      for (const b of bricks) if (b.alive && ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
        b.alive = false; sc += 10; api.score(sc);
        const ox = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r)), oy = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
        if (ox < oy) ball.vx = -ball.vx; else ball.vy = -ball.vy; break;
      }
      if (!bricks.some(b => b.alive)) { lvl++; build(); ball.stuck = true; }
      if (ball.y > 660) { lives--; if (lives <= 0) return die(); ball.stuck = true; ball.vx = ball.vy = 0; }
    }
    bg(ctx, g.hue);
    bricks.forEach(b => { if (!b.alive) return; ctx.fillStyle = `hsl(${b.hue} 80% 55%)`; rr(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill(); });
    ctx.fillStyle = '#fff'; rr(ctx, px - pw / 2, 598, pw, 14, 7); ctx.fill();
    emo(ctx, g.emoji, ball.x, ball.y, 24);
    txt(ctx, '❤️'.repeat(lives), 60, 30, 20); txt(ctx, 'Daraja ' + lvl, 420, 30, 18, 'rgba(255,255,255,.7)');
    if (ball.stuck) txt(ctx, 'Bosing yoki Space', 240, 430, 22);
  });
  return m;
}

/* ---- Matematika (DOM) ---- */
function math(root, g, api) {
  const w = domRoot(root); let time = 60, sc = 0, ans = 0;
  w.innerHTML = `<div class="dhud"><span>⏱ <b id="mT">60</b></span><span>${g.emoji} <b id="mS">0</b></span></div><div class="mq" id="mQ"></div><div class="mopts" id="mO"></div><div class="bar"><i id="mB"></i></div>`;
  const Q = w.querySelector('#mQ'), O = w.querySelector('#mO');
  function q() {
    const d = g.diff; let a, b, op, res;
    if (d === 1) { a = ri(1, 10); b = ri(1, 10); op = Math.random() < .5 ? '+' : '−'; if (op === '−' && b > a) [a, b] = [b, a]; }
    else if (d === 2) { op = pick(['+', '−', '×']); if (op === '×') { a = ri(2, 10); b = ri(2, 10); } else { a = ri(5, 40); b = ri(5, 40); if (op === '−' && b > a) [a, b] = [b, a]; } }
    else { op = pick(['+', '−', '×', '÷']); if (op === '÷') { b = ri(2, 12); res = ri(2, 12); a = b * res; } else if (op === '×') { a = ri(3, 15); b = ri(3, 12); } else { a = ri(20, 99); b = ri(10, 99); if (op === '−' && b > a) [a, b] = [b, a]; } }
    if (res === undefined) res = op === '+' ? a + b : op === '−' ? a - b : a * b;
    ans = res; Q.textContent = `${a} ${op} ${b} = ?`;
    const opts = new Set([res]); while (opts.size < 4) { const v = res + ri(-10, 10); if (v !== res && v >= 0) opts.add(v); }
    O.innerHTML = shuffle([...opts]).map(v => `<button data-v="${v}">${v}</button>`).join('');
  }
  q();
  O.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (+b.dataset.v === ans) { sc += 10; } else { sc = Math.max(0, sc - 5); w.classList.add('shake'); setTimeout(() => w.classList.remove('shake'), 300); }
    api.score(sc); w.querySelector('#mS').textContent = sc; q();
  });
  const iv = setInterval(() => { time--; w.querySelector('#mT').textContent = time; w.querySelector('#mB').style.width = (time / 60 * 100) + '%'; if (time <= 0) { clearInterval(iv); api.over(); } }, 1000);
  w.querySelector('#mB').style.width = '100%';
  return { stop() { clearInterval(iv); } };
}

/* ---- Pong ---- */
function pong(root, g, api) {
  const m = mk(root), { ctx, P, K } = m; const pw = 92;
  const sp0 = [300, 370, 440][g.diff - 1], aiSp = [150, 230, 320][g.diff - 1];
  let px = 240, ax = 240, ps = 0, as = 0, wait = 1, ball;
  const serve = d => { ball = { x: 240, y: 320, vx: rnd(-120, 120), vy: d * sp0, r: 10 }; wait = .9; }; serve(-1);
  function fin() { api.score(ps * 20 + (ps >= 5 ? 50 : 0)); m.stop(); api.over(); }
  m.run(dt => {
    if (K.arrowleft || K.a) { px -= 450 * dt; P.moved = false; } if (K.arrowright || K.d) { px += 450 * dt; P.moved = false; }
    if (P.moved) px += (P.x - px) * Math.min(1, dt * 18);
    px = clamp(px, pw / 2, 480 - pw / 2);
    const tgt = ball.vy < 0 ? ball.x : 240; ax += clamp(tgt - ax, -aiSp * dt, aiSp * dt); ax = clamp(ax, pw / 2, 480 - pw / 2);
    if (wait > 0) wait -= dt; else {
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); } if (ball.x > 480 - ball.r) { ball.x = 480 - ball.r; ball.vx = -Math.abs(ball.vx); }
      if (ball.vy > 0 && ball.y + ball.r >= 594 && ball.y < 614 && Math.abs(ball.x - px) < pw / 2 + ball.r) { ball.vy = -Math.min(700, Math.abs(ball.vy) * 1.06); ball.vx = (ball.x - px) / (pw / 2) * sp0 * .9; ball.y = 593 - ball.r; }
      if (ball.vy < 0 && ball.y - ball.r <= 46 && ball.y > 26 && Math.abs(ball.x - ax) < pw / 2 + ball.r) { ball.vy = Math.min(700, Math.abs(ball.vy) * 1.03); ball.vx = (ball.x - ax) / (pw / 2) * sp0 * .9; ball.y = 47 + ball.r; }
      if (ball.y > 660) { as++; if (as >= 5) return fin(); serve(-1); }
      if (ball.y < -20) { ps++; api.score(ps * 20); if (ps >= 5) return fin(); serve(1); }
    }
    bg(ctx, g.hue);
    ctx.setLineDash([12, 12]); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(480, 320); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ff7a7a'; rr(ctx, ax - pw / 2, 32, pw, 14, 7); ctx.fill();
    ctx.fillStyle = '#7affb0'; rr(ctx, px - pw / 2, 598, pw, 14, 7); ctx.fill();
    emo(ctx, g.emoji, ball.x, ball.y, 26);
    txt(ctx, `Siz ${ps}  :  ${as} Kompyuter`, 240, 320, 22, 'rgba(255,255,255,.8)');
  });
  return m;
}

/* ---- Simon (DOM) ---- */
function simon(root, g, api) {
  const w = domRoot(root); const cols = ['#ef4444', '#22c55e', '#3b82f6', '#eab308']; let seq = [], idx = 0, busy = true, tms = [];
  w.innerHTML = `<div class="dhud"><span>Raund: <b id="sR">0</b></span><span>${g.emoji}</span></div><div class="simon">${cols.map((c, i) => `<button data-i="${i}" style="--c:${c}"></button>`).join('')}</div><p class="sinfo" id="sI">Tayyor bo'ling...</p>`;
  const pads = [...w.querySelectorAll('.simon button')], info = t => w.querySelector('#sI').textContent = t;
  const flash = (i, ms) => { pads[i].classList.add('lit'); tms.push(setTimeout(() => pads[i].classList.remove('lit'), ms)); };
  const gap = [750, 580, 430][g.diff - 1];
  function next() { seq.push(ri(0, 3)); idx = 0; busy = true; info('Qarang... 👀'); seq.forEach((s, k) => tms.push(setTimeout(() => flash(s, gap * .6), 600 + k * gap))); tms.push(setTimeout(() => { busy = false; info('Sizning navbatingiz! 👆'); }, 600 + seq.length * gap)); }
  w.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || busy) return; const i = +b.dataset.i; flash(i, 200);
    if (i !== seq[idx]) { busy = true; info('Xato! ❌'); tms.push(setTimeout(() => api.over(), 700)); return; }
    idx++; if (idx === seq.length) { api.score(seq.length * 10); w.querySelector('#sR').textContent = seq.length; busy = true; info('Barakalla! ✅'); tms.push(setTimeout(next, 900)); }
  });
  tms.push(setTimeout(next, 700));
  return { stop() { tms.forEach(clearTimeout); } };
}

/* ---- Krestik-nolik (DOM) ---- */
function ttt(root, g, api) {
  const w = domRoot(root); let b = Array(9).fill(''), fin = false, tm = [];
  const ME = g.emoji, AI = '🤖';
  w.innerHTML = `<p class="sinfo" id="tI">Sizning navbat: ${ME}</p><div class="ttt">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}"></button>`).join('')}</div>`;
  const btns = [...w.querySelectorAll('.ttt button')], info = t => w.querySelector('#tI').textContent = t;
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const win = (bd, p) => L.some(l => l.every(i => bd[i] === p)), empty = bd => bd.map((v, i) => v ? null : i).filter(v => v !== null);
  function mm(bd, turn) { if (win(bd, 'A')) return 10; if (win(bd, 'M')) return -10; const e = empty(bd); if (!e.length) return 0; let best = turn === 'A' ? -99 : 99; for (const i of e) { bd[i] = turn; const s = mm(bd, turn === 'A' ? 'M' : 'A'); bd[i] = ''; best = turn === 'A' ? Math.max(best, s) : Math.min(best, s); } return best; }
  function ai() {
    const e = empty(b); if (g.diff === 1) return pick(e);
    for (const i of e) { b[i] = 'A'; const x = win(b, 'A'); b[i] = ''; if (x) return i; }
    for (const i of e) { b[i] = 'M'; const x = win(b, 'M'); b[i] = ''; if (x) return i; }
    if (g.diff === 2 || Math.random() < .12) return pick(e);
    let best = -99, bi = e[0]; for (const i of e) { b[i] = 'A'; const s = mm(b, 'M'); b[i] = ''; if (s > best) { best = s; bi = i; } } return bi;
  }
  const draw = () => btns.forEach((x, i) => x.textContent = b[i] === 'M' ? ME : b[i] === 'A' ? AI : '');
  function check() {
    if (win(b, 'M')) { fin = true; info('Siz yutdingiz! 🎉'); api.score(100); } else if (win(b, 'A')) { fin = true; info('Kompyuter yutdi 🤖'); api.score(0); }
    else if (!empty(b).length) { fin = true; info('Durang 🤝'); api.score(40); }
    if (fin) tm.push(setTimeout(() => api.over(), 1000)); return fin;
  }
  w.addEventListener('click', e => {
    const x = e.target.closest('button'); if (!x || fin) return; const i = +x.dataset.i; if (b[i]) return;
    b[i] = 'M'; draw(); if (check()) return; info('Kompyuter o\'ylayapti...'); fin = false;
    const lock = true; tm.push(setTimeout(() => { b[ai()] = 'A'; draw(); if (!check()) info('Sizning navbat: ' + ME); }, 450));
  });
  return { stop() { tm.forEach(clearTimeout); } };
}

/* ---- Minora ---- */
function stack(root, g, api) {
  const m = mk(root), { ctx } = m; const H = 30;
  let blocks = [{ x: 140, w: 200 }], cur = { x: 0, w: 200, dir: 1 }, sp = [170, 220, 280][g.diff - 1], sc = 0, fall = [], over = false, msg = '', mt = 0;
  const yOf = i => 560 - (i - Math.max(0, blocks.length - 9)) * H;
  function place() {
    const top = blocks[blocks.length - 1], l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), ov = r - l;
    if (ov <= 0) { over = true; fall.push({ x: cur.x, w: cur.w, i: blocks.length, dy: 0, v: 0 }); setTimeout(() => { m.stop(); api.over(); }, 700); return; }
    if (Math.abs(cur.x - top.x) < 5) { cur.x = top.x; cur.w = top.w; msg = 'Mukammal! ✨'; mt = .8; }
    else { if (cur.x < l) fall.push({ x: cur.x, w: l - cur.x, i: blocks.length, dy: 0, v: 0 }); if (cur.x + cur.w > r) fall.push({ x: r, w: cur.x + cur.w - r, i: blocks.length, dy: 0, v: 0 }); cur.x = l; cur.w = ov; }
    blocks.push({ x: cur.x, w: cur.w }); sc++; api.score(sc); sp *= 1.025;
    const dir = sc % 2 ? -1 : 1; cur = { x: dir > 0 ? 0 : 480 - cur.w, w: cur.w, dir };
  }
  m.on(m.c, 'pointerdown', () => { if (!over) place(); }); m.on(window, 'keydown', e => { if (e.key === ' ' && !over) place(); });
  m.run(dt => {
    if (!over) { cur.x += cur.dir * sp * dt; if (cur.x < 0) { cur.x = 0; cur.dir = 1; } if (cur.x + cur.w > 480) { cur.x = 480 - cur.w; cur.dir = -1; } }
    fall.forEach(f => { f.v += 1400 * dt; f.dy += f.v * dt; }); fall = fall.filter(f => f.dy < 700); mt -= dt;
    bg(ctx, g.hue);
    blocks.forEach((b, i) => { ctx.fillStyle = `hsl(${(g.hue + i * 14) % 360} 75% 55%)`; rr(ctx, b.x, yOf(i), b.w, H - 2, 6); ctx.fill(); });
    fall.forEach(f => { ctx.fillStyle = `hsl(${(g.hue + f.i * 14) % 360} 75% 45%)`; rr(ctx, f.x, yOf(f.i) + f.dy, f.w, H - 2, 6); ctx.fill(); });
    if (!over) { ctx.fillStyle = `hsl(${(g.hue + blocks.length * 14) % 360} 75% 60%)`; rr(ctx, cur.x, yOf(blocks.length), cur.w, H - 2, 6); ctx.fill(); }
    txt(ctx, sc, 240, 60, 56, 'rgba(255,255,255,.85)'); emo(ctx, g.emoji, 440, 50, 34);
    if (mt > 0) txt(ctx, msg, 240, 130, 26, '#ffe14d');
    if (!sc && !over) txt(ctx, 'Bosing yoki Space', 240, 620, 20, 'rgba(255,255,255,.8)');
  });
  return m;
}

/* ---- Ranglar sinovi (DOM) ---- */
function color(root, g, api) {
  const w = domRoot(root);
  const C = [['Qizil', '#ef4444'], ["Ko'k", '#3b82f6'], ['Yashil', '#22c55e'], ['Sariq', '#eab308'], ['Binafsha', '#a855f7'], ['Pushti', '#ec4899']].slice(0, [4, 5, 6][g.diff - 1]);
  let time = [40, 35, 30][g.diff - 1], sc = 0, ink = C[0];
  w.innerHTML = `<div class="dhud"><span>⏱ <b id="cT">${time}</b></span><span>${g.emoji} <b id="cS">0</b></span></div><div class="cword" id="cw"></div><p class="sinfo">So'zni emas — <b>RANGNI</b> tanlang!</p><div class="copts" id="co"></div>`;
  const cw = w.querySelector('#cw'), co = w.querySelector('#co');
  function q() { const word = pick(C); ink = Math.random() < .3 ? word : pick(C); cw.textContent = word[0]; cw.style.color = ink[1]; co.innerHTML = shuffle(C).map(c => `<button data-n="${c[0]}">${c[0]}</button>`).join(''); }
  q();
  co.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n === ink[0]) sc += 10; else { sc = Math.max(0, sc - 5); w.classList.add('shake'); setTimeout(() => w.classList.remove('shake'), 300); }
    api.score(sc); w.querySelector('#cS').textContent = sc; q();
  });
  const iv = setInterval(() => { time--; w.querySelector('#cT').textContent = time; if (time <= 0) { clearInterval(iv); api.over(); } }, 1000);
  return { stop() { clearInterval(iv); } };
}

/* ---------- Ishga tushirish ---------- */
render();
