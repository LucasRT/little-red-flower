'use strict';
/* Little red flower: save flowers for things you're proud of, spend them on treats.
   Everything is stored on this device in localStorage. */

const STORE_KEY = 'lrf.v1';
const DAY = 86400000;

const ICONS = {
  gym: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',
  build: 'M4 20l9-9M14 4l6 6-3 3-6-6z',
  cook: 'M3 11h14v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 12h4',
  read: 'M4 5h7v14H4zM13 5h7v14h-7z',
  sun: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8',
  run: 'M13 4a1.5 1.5 0 1 0 0.01 0M7 21l3-6 3 2v4M10 15l1-5 4 3 3-1M8 11l3-1',
  leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l8-8',
  clean: 'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z',
  work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  study: 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  drink: 'M7 4h10l-1 8a4 4 0 0 1-8 0zM12 16v4M9 20h6',
  smoke: 'M3 14h14v3H3zM19 14v3M17 5c0 2 2 2 2 4M20 5c0 2 1 2 1 4',
  game: 'M6 9h12a3 3 0 0 1 3 3v2a3 3 0 0 1-5 2l-1-1H9l-1 1a3 3 0 0 1-5-2v-2a3 3 0 0 1 3-3zM8 11v3M6.5 12.5h3',
  junk: 'M4 10a8 5 0 0 1 16 0zM4 13h16M5 16h14v2H5z',
  cake: 'M4 12h16v8H4zM4 16c2 1 4 1 6 0s4-1 6 0 3 1 4 0M12 12V8M12 5v.5',
  coffee: 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3',
  tv: 'M3 6h18v12H3zM8 21h8M9 3l3 3 3-3',
  phone: 'M8 3h8v18H8zM11 18h2',
  cart: 'M3 4h2l2 11h11l2-8H6M9 20a1 1 0 1 0 .01 0M17 20a1 1 0 1 0 .01 0',
  moon: 'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  fire: 'M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7a6 6 0 0 0 6 6z'
};

const DEFAULTS = {
  earn: [
    { id: 'e1', label: 'Went to the gym', icon: 'gym', n: 3 },
    { id: 'e2', label: 'Built furniture myself', icon: 'build', n: 5 },
    { id: 'e3', label: 'Cooked at home', icon: 'cook', n: 1 },
    { id: 'e4', label: 'Read for 30 minutes', icon: 'read', n: 1 },
    { id: 'e5', label: 'Woke up early', icon: 'sun', n: 1 }
  ],
  spend: [
    { id: 's1', label: 'A drink', icon: 'drink', n: 3 },
    { id: 's2', label: 'A cigarette', icon: 'smoke', n: 2 },
    { id: 's3', label: 'Late-night gaming', icon: 'game', n: 2 },
    { id: 's4', label: 'Junk food', icon: 'junk', n: 2 },
    { id: 's5', label: 'Private', icon: 'lock', n: 5 }
  ]
};

/* ---------- state ---------- */
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && Array.isArray(s.entries) && Array.isArray(s.earn) && Array.isArray(s.spend)) return s;
  } catch (e) { /* fall through to a fresh start */ }
  return { entries: [], earn: DEFAULTS.earn.slice(), spend: DEFAULTS.spend.slice(), created: Date.now() };
}
let S = load();
const ui = { screen: 'home', range: '1M', editing: false };
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const balance = () => S.entries.reduce((a, e) => a + e.n, 0);

/* ---------- helpers ---------- */
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k] || ICONS.star}"/></svg>`;
const flowerSvg = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><g fill="var(--accent)"><circle cx="12" cy="6.5" r="4"/><circle cx="17.2" cy="10.3" r="4"/><circle cx="15.2" cy="16.4" r="4"/><circle cx="8.8" cy="16.4" r="4"/><circle cx="6.8" cy="10.3" r="4"/></g><circle cx="12" cy="12" r="2.6" fill="#F6C343"/></svg>`;
const signed = (n) => (n > 0 ? '+' : '−') + Math.abs(n);
const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
function when(t) {
  const d0 = startOfDay(Date.now()), d = startOfDay(t);
  const time = new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (d === d0) return 'Today, ' + time;
  if (d === d0 - DAY) return 'Yesterday, ' + time;
  return new Date(t).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + time;
}

/* Daily closing balance, from the first entry (or a week ago) up to today. */
function dailySeries(days) {
  const today = startOfDay(Date.now());
  const sorted = S.entries.slice().sort((a, b) => a.t - b.t);
  const first = sorted.length ? startOfDay(sorted[0].t) : today - 6 * DAY;
  let from = Math.min(first, today - 6 * DAY);
  if (days) from = Math.max(from, today - (days - 1) * DAY);
  let i = 0, bal = 0;
  while (i < sorted.length && sorted[i].t < from) bal += sorted[i++].n;
  const out = [];
  for (let d = from; d <= today; d += DAY) {
    while (i < sorted.length && sorted[i].t < d + DAY) bal += sorted[i++].n;
    out.push(bal);
  }
  return out;
}

function chartSvg(pts) {
  const W = 340, H = 150, pad = 10;
  let lo = Math.min(...pts), hi = Math.max(...pts);
  if (hi - lo < 4) { hi += 2; lo -= 2; }
  const step = W / Math.max(pts.length - 1, 1);
  const xy = pts.map((v, i) => [+(i * step).toFixed(1), +(H - pad - (v - lo) / (hi - lo) * (H - 2 * pad)).toFixed(1)]);
  if (xy.length === 1) xy.unshift([0, xy[0][1]]);
  const line = 'M' + xy.map((p) => p.join(' ')).join('L');
  const [lx, ly] = xy[xy.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Flower balance over time">
    <path d="${line}L${W} ${H}L0 ${H}Z" fill="var(--accent)" fill-opacity="0.08"/>
    <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${lx}" cy="${ly}" r="4.5" fill="var(--accent)" stroke="var(--ground)" stroke-width="2" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

function entryRow(e, withDelete) {
  return `<div class="row">
    <div class="badge">${icon(e.icon)}</div>
    <div class="text"><span class="title">${esc(e.label)}</span><span class="sub">${when(e.t)}</span></div>
    <span class="amt ${e.n > 0 ? 'plus' : ''}">${signed(e.n)}</span>
    ${withDelete ? `<button class="del" data-del-entry="${e.id}" aria-label="Delete ${esc(e.label)}">Delete</button>` : ''}
  </div>`;
}

/* ---------- screens ---------- */
const RANGES = { '1W': 7, '1M': 30, '3M': 90, '1Y': 365, 'All': 0 };

function homeView() {
  const bal = balance();
  const week = dailySeries(8);
  const wd = bal - week[0];
  const recent = S.entries.slice().sort((a, b) => b.t - a.t).slice(0, 5);
  return `
    <div class="top">${flowerSvg(28)}<span class="name">Little red flower</span>
      <button class="icon-btn" data-go="settings" aria-label="Settings"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3A3A40" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg></button>
    </div>
    <div style="display:flex;flex-direction:column;gap:4px">
      <span class="label">Flowers saved</span>
      <span class="balance">${bal}</span>
      <span class="delta ${wd < 0 ? 'down' : ''}">${wd >= 0 ? '+' : '−'}${Math.abs(wd)} this week</span>
    </div>
    ${chartSvg(dailySeries(RANGES[ui.range]))}
    <div class="ranges" role="group" aria-label="Chart range">
      ${Object.keys(RANGES).map((r) => `<button data-range="${r}" aria-pressed="${r === ui.range}">${r}</button>`).join('')}
    </div>
    <div class="actions">
      <button class="btn primary" data-go="earn">Earn</button>
      <button class="btn" data-go="spend">Spend</button>
    </div>
    <p class="section-title">Recent</p>
    <div class="list">${recent.length ? recent.map((e) => entryRow(e, false)).join('') : '<p class="empty">Nothing yet. Tap Earn when you do something you’re proud of.</p>'}</div>`;
}

function pickerView(kind) {
  const earn = kind === 'earn';
  const bal = balance();
  const items = S[kind];
  return `
    <div class="top"><h1 style="flex:1">${earn ? 'I’m proud that I…' : 'Treat myself to…'}</h1>
      <button class="link" data-toggle-edit>${ui.editing ? 'Done' : 'Edit'}</button></div>
    <p class="lead">${earn ? 'Tap what you did to save flowers.' : `You have ${bal} flower${bal === 1 ? '' : 's'} to spend.`}</p>
    <div class="opts">
      ${items.map((it) => {
        const short = !earn && !ui.editing && bal < it.n;
        return `<button class="opt" data-item="${it.id}" ${short ? 'aria-disabled="true"' : ''}>
          <span class="badge">${icon(it.icon)}</span><span class="title">${esc(it.label)}</span>
          <span class="amt ${earn ? 'plus' : ''}" style="${earn ? '' : 'color:var(--accent)'}">${ui.editing ? 'Edit' : (earn ? '+' : '−') + it.n}</span>
        </button>`;
      }).join('')}
      <button class="opt add" data-add="${kind}">+ Add your own</button>
    </div>
    <p class="note">${earn ? 'Set how many flowers each one is worth with Edit.' : 'For things you’d rather not name, pick any icon and a vague name.'}</p>`;
}

function historyView() {
  const all = S.entries.slice().sort((a, b) => b.t - a.t);
  const earned = S.entries.filter((e) => e.n > 0).reduce((a, e) => a + e.n, 0);
  const spent = -S.entries.filter((e) => e.n < 0).reduce((a, e) => a + e.n, 0);
  return `<h1>History</h1>
    <p class="lead">Earned ${earned} · Spent ${spent} · Balance ${balance()}</p>
    <div class="list">${all.length ? all.map((e) => entryRow(e, true)).join('') : '<p class="empty">No entries yet.</p>'}</div>`;
}

function settingsView() {
  return `<div class="top"><button class="icon-btn" data-go="home" aria-label="Back"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#17171A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button></div>
    <h1>Settings</h1>
    <div class="settings" style="display:flex;flex-direction:column;gap:12px">
      <p class="note" style="margin:0">Your flowers are stored only on this phone. Save a backup now and then, especially before deleting the app.</p>
      <button class="btn" data-export>Save a backup file</button>
      <label class="btn" style="display:flex;align-items:center;justify-content:center">Restore from a backup<input type="file" accept="application/json,.json" data-import hidden></label>
      <button class="btn" data-reset style="color:var(--accent)">Start over</button>
    </div>`;
}

/* ---------- render ---------- */
const app = document.getElementById('app');
function render() {
  const v = { home: homeView, earn: () => pickerView('earn'), spend: () => pickerView('spend'), history: historyView, settings: settingsView }[ui.screen];
  app.innerHTML = v();
  document.querySelectorAll('.tabs button').forEach((b) => {
    if (b.dataset.go === ui.screen) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}
function go(screen) { ui.screen = screen; ui.editing = false; render(); window.scrollTo(0, 0); }

/* ---------- toast with undo ---------- */
const toastEl = document.getElementById('toast');
let toastTimer;
function toast(msg, undo) {
  toastEl.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-undo>Undo</button>' : ''}`;
  toastEl.hidden = false;
  toastEl.onclick = (ev) => { if (ev.target.closest('[data-undo]')) { undo(); toastEl.hidden = true; } };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 4000);
}

/* ---------- actions ---------- */
function logItem(kind, it) {
  const n = kind === 'earn' ? it.n : -it.n;
  if (balance() + n < 0) { toast(`Not enough flowers yet. You need ${it.n}.`); return; }
  const e = { id: uid(), itemId: it.id, label: it.label, icon: it.icon, n, t: Date.now() };
  S.entries.push(e); save();
  if (kind === 'earn') render(); else go('home');
  toast(kind === 'earn' ? `+${it.n} flower${it.n === 1 ? '' : 's'} saved` : `Spent ${it.n} flower${it.n === 1 ? '' : 's'}. Enjoy.`, () => {
    S.entries = S.entries.filter((x) => x.id !== e.id); save(); render();
  });
}

function deleteEntry(id) {
  const e = S.entries.find((x) => x.id === id);
  if (!e) return;
  if (balance() - e.n < 0) { toast('Can’t delete this: your balance would go below zero.'); return; }
  S.entries = S.entries.filter((x) => x.id !== id); save(); render();
  toast('Entry deleted', () => { S.entries.push(e); save(); render(); });
}

/* ---------- add / edit sheet ---------- */
const sheet = document.getElementById('sheet');
function openSheet(kind, item) {
  const draft = item ? { ...item } : { id: uid(), label: '', icon: kind === 'earn' ? 'star' : 'heart', n: kind === 'earn' ? 1 : 2 };
  const draw = () => {
    sheet.innerHTML = `<form class="sheet" role="dialog" aria-modal="true" aria-label="${item ? 'Edit' : 'Add'}">
      <h2>${item ? 'Edit' : 'Add'} ${kind === 'earn' ? 'something to be proud of' : 'a treat'}</h2>
      <label class="field">Name<input name="label" maxlength="40" required value="${esc(draft.label)}" placeholder="${kind === 'earn' ? 'e.g. Went for a run' : 'e.g. Dessert'}"></label>
      <div class="field">Flowers
        <div class="stepper"><button type="button" data-step="-1" aria-label="Fewer">−</button><output>${draft.n}</output><button type="button" data-step="1" aria-label="More">+</button></div>
      </div>
      <div class="field">Icon
        <div class="icon-grid">${Object.keys(ICONS).map((k) => `<button type="button" data-icon="${k}" aria-pressed="${k === draft.icon}" aria-label="${k}">${icon(k)}</button>`).join('')}</div>
      </div>
      <div class="row-btns">
        ${item ? '<button type="button" class="btn" data-remove style="color:var(--accent)">Remove</button>' : '<button type="button" class="btn" data-cancel>Cancel</button>'}
        <button type="submit" class="btn primary">Save</button>
      </div>
    </form>`;
  };
  draw();
  sheet.hidden = false;
  const input = () => sheet.querySelector('input[name=label]');
  sheet.onclick = (ev) => {
    if (ev.target === sheet || ev.target.closest('[data-cancel]')) { sheet.hidden = true; return; }
    const st = ev.target.closest('[data-step]');
    if (st) { draft.label = input().value; draft.n = Math.min(99, Math.max(1, draft.n + +st.dataset.step)); draw(); return; }
    const ic = ev.target.closest('[data-icon]');
    if (ic) { draft.label = input().value; draft.icon = ic.dataset.icon; draw(); return; }
    if (ev.target.closest('[data-remove]')) {
      S[kind] = S[kind].filter((x) => x.id !== item.id); save(); sheet.hidden = true; render();
    }
  };
  sheet.onsubmit = (ev) => {
    ev.preventDefault();
    draft.label = input().value.trim();
    if (!draft.label) return;
    const list = S[kind];
    const i = list.findIndex((x) => x.id === draft.id);
    if (i >= 0) list[i] = draft; else list.push(draft);
    save(); sheet.hidden = true; render();
  };
}

/* ---------- backup ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const name = 'little-red-flower-' + new Date().toISOString().slice(0, 10) + '.json';
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: name }).catch(() => {});
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
}
function importData(file) {
  file.text().then((t) => {
    const s = JSON.parse(t);
    if (!s || !Array.isArray(s.entries) || !Array.isArray(s.earn) || !Array.isArray(s.spend)) throw new Error('bad');
    if (!confirm(`Replace what's on this phone with this backup (${s.entries.length} entries)?`)) return;
    S = s; save(); go('home'); toast('Backup restored');
  }).catch(() => toast('That file isn’t a Little red flower backup.'));
}

/* ---------- events ---------- */
document.addEventListener('click', (ev) => {
  const t = ev.target;
  const goBtn = t.closest('[data-go]');
  if (goBtn) return go(goBtn.dataset.go);
  const r = t.closest('[data-range]');
  if (r) { ui.range = r.dataset.range; return render(); }
  if (t.closest('[data-toggle-edit]')) { ui.editing = !ui.editing; return render(); }
  const add = t.closest('[data-add]');
  if (add) return openSheet(add.dataset.add);
  const opt = t.closest('[data-item]');
  if (opt) {
    const kind = ui.screen;
    const it = S[kind].find((x) => x.id === opt.dataset.item);
    if (!it) return;
    return ui.editing ? openSheet(kind, it) : logItem(kind, it);
  }
  const del = t.closest('[data-del-entry]');
  if (del) return deleteEntry(del.dataset.delEntry);
  if (t.closest('[data-export]')) return exportData();
  if (t.closest('[data-reset]')) {
    if (confirm('Delete all your flowers and history on this phone? This can’t be undone.')) {
      localStorage.removeItem(STORE_KEY); S = load(); go('home');
    }
  }
});
document.addEventListener('change', (ev) => {
  if (ev.target.matches('[data-import]') && ev.target.files[0]) importData(ev.target.files[0]);
});

render();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
