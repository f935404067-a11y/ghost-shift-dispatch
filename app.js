// Ghost Shift — 修色派工调度台 (offline PWA, no build step)
// Pure calc functions are exported for node --test tests/calc.test.mjs.
// NOTE: Khmer translations in I18N below are draft only — NOT checked by a
// native speaker. 高棉语翻译未经母语者核对，仅供参考。

export const DEFAULT_RATES = { rmb: 7.1, khr: 4000 };
export const STORE_KEY = 'ghost-shift-v1';

// ---------- pure math (tested) ----------
export function round2(n) {
  return Math.round(n * 100) / 100;
}

/** Piece-rate pay: pieces x rate (USD). */
export function calcPay(pieces, rate) {
  return round2(Math.max(0, pieces) * Math.max(0, rate));
}

/** Quote: total / deposit / balance, deposit+balance == total (to the cent). */
export function calcQuote(pieces, unitPrice, depositRate) {
  const total = round2(Math.max(0, pieces) * Math.max(0, unitPrice));
  const deposit = round2(total * Math.min(1, Math.max(0, depositRate)));
  return { total, deposit, balance: round2(total - deposit) };
}

/** Scale raw pigment parts so the five shares sum to exactly 100. */
export function normalizeRatios(p) {
  const keys = ['r', 'y', 'b', 'white', 'black'];
  const raw = keys.map((k) => Math.max(0, Number(p[k]) || 0));
  const sum = raw.reduce((a, b) => a + b, 0);
  if (sum === 0) return { r: 0, y: 0, b: 0, white: 100, black: 0 };
  const scaled = raw.map((v) => (v / sum) * 100);
  // round to 2dp, then fix the largest share so the sum is exactly 100
  const rounded = scaled.map((v) => Math.round(v * 100) / 100);
  const diff = Math.round((100 - rounded.reduce((a, b) => a + b, 0)) * 100) / 100;
  const biggest = scaled.indexOf(Math.max(...scaled));
  rounded[biggest] = Math.round((rounded[biggest] + diff) * 100) / 100;
  const out = {};
  keys.forEach((k, i) => (out[k] = rounded[i]));
  return out;
}

// Pigment base colours (RYB-ish): red / yellow / blue / white / black.
const PIGMENTS = {
  r: [200, 30, 30],
  y: [240, 200, 30],
  b: [30, 80, 200],
  white: [245, 245, 240],
  black: [20, 20, 20],
};

/** Weighted pigment mix -> #rrggbb swatch colour. */
export function mixColor(p) {
  const n = normalizeRatios(p);
  const rgb = [0, 0, 0];
  for (const k of ['r', 'y', 'b', 'white', 'black']) {
    const w = n[k] / 100;
    for (let i = 0; i < 3; i++) rgb[i] += PIGMENTS[k][i] * w;
  }
  const hex = rgb
    .map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0'))
    .join('');
  return '#' + hex;
}

/** USD -> { usd, rmb, khr } with given rates. */
export function convertMoney(usd, rates = DEFAULT_RATES) {
  return {
    usd: round2(usd),
    rmb: round2(usd * rates.rmb),
    khr: Math.round(usd * rates.khr),
  };
}

/** Estimated drive time in minutes at ~40 km/h on national roads. */
export function driveMinutes(km) {
  return Math.round((km / 40) * 60);
}

// ---------- i18n ----------
export const I18N = {
  zh: {
    appTitle: '鬼班 · 修色派工',
    subtitle: '示例数据 · 离线可用',
    tabDispatch: '派工板', tabMap: '地图路线', tabColour: '调色配方本',
    tabPayroll: '计件工资', tabQuote: '报价单',
    offline: '离线', online: '在线',
    tomorrow: '明日派工', tomorrowDate: '派工日期',
    factories: '工厂', unassigned: '未分配工人', assigned: '已分配',
    assign: '派去', remove: '移除', workers: '工人',
    road: '国道', km: '公里', driveTime: '约车程', min: '分钟',
    vehicle: '车辆', vehicleHint: '建议车辆',
    car: '汽车', tricycle: '三轮车', ebike: '电动车',
    pieces: '件数', piecesPerDay: '日均件数',
    mapFallback: '离线：显示预置国道清单（无实时地图）',
    colourMixer: '调色台', red: '红', yellow: '黄', blue: '蓝',
    white: '白', black: '黑', pressNote: '压色备注', pressNotePh: '如：压色两遍，干后复核',
    recipeName: '配方名', saveRecipe: '保存配方', savedRecipes: '已存配方',
    base: '底色', load: '调入', del: '删除',
    payroll: '计件工资', pieceRate: '计件单价 ($/件)',
    rateRmb: '汇率 RMB/ USD', rateKhr: '汇率 KHR / USD',
    total: '合计', pay: '工资',
    quote: '报价单', unitPrice: '单价 ($/件)', depositRate: '定金比例',
    deposit: '定金', balance: '尾款', print: '打印报价单',
    sampleNote: '全部为示例数据，无真实姓名、工厂与电话。',
    kmNote: '高棉语翻译未经母语者核对，仅供参考。',
    logPieces: '登记件数', piecesDone: '完成件数',
    contact: '联系方式', skill: '技能',
  },
  en: {
    appTitle: 'Ghost Shift · Dispatch',
    subtitle: 'Sample data · Works offline',
    tabDispatch: 'Dispatch', tabMap: 'Map & Routes', tabColour: 'Colour Book',
    tabPayroll: 'Payroll', tabQuote: 'Quote',
    offline: 'Offline', online: 'Online',
    tomorrow: "Tomorrow's dispatch", tomorrowDate: 'Dispatch date',
    factories: 'Factories', unassigned: 'Unassigned workers', assigned: 'Assigned',
    assign: 'Assign', remove: 'Remove', workers: 'Workers',
    road: 'Road', km: 'km', driveTime: 'Est. drive', min: 'min',
    vehicle: 'Vehicle', vehicleHint: 'Suggested vehicle',
    car: 'Car', tricycle: 'Tricycle', ebike: 'E-bike',
    pieces: 'Pieces', piecesPerDay: 'Pieces/day',
    mapFallback: 'Offline: showing preset national-road list (no live map)',
    colourMixer: 'Colour mixer', red: 'Red', yellow: 'Yellow', blue: 'Blue',
    white: 'White', black: 'Black', pressNote: 'Press-colour note', pressNotePh: 'e.g. press twice, check when dry',
    recipeName: 'Recipe name', saveRecipe: 'Save recipe', savedRecipes: 'Saved recipes',
    base: 'Base fabric', load: 'Load', del: 'Delete',
    payroll: 'Piece-rate payroll', pieceRate: 'Piece rate ($/pc)',
    rateRmb: 'Rate RMB / USD', rateKhr: 'Rate KHR / USD',
    total: 'Total', pay: 'Pay',
    quote: 'Quotation', unitPrice: 'Unit price ($/pc)', depositRate: 'Deposit %',
    deposit: 'Deposit', balance: 'Balance', print: 'Print quote',
    sampleNote: 'All data is sample only — no real names, factories or phones.',
    kmNote: 'Khmer translations are drafts, not checked by a native speaker.',
    logPieces: 'Log pieces', piecesDone: 'Pieces done',
    contact: 'Contact', skill: 'Skill',
  },
  km: {
    appTitle: 'Ghost Shift · បញ្ជូនការងារ',
    subtitle: 'ទិន្នន័យគំរូ · ប្រើបានពេលគ្មានអ៊ីនធឺណិត',
    tabDispatch: 'បញ្ជូនការងារ', tabMap: 'ផែនទី', tabColour: 'សៀវភៅលាយពណ៌',
    tabPayroll: 'ប្រាក់ឈ្នួល', tabQuote: 'សម្រង់តម្លៃ',
    offline: 'គ្មានអ៊ីនធឺណិត', online: 'មានអ៊ីនធឺណិត',
    tomorrow: 'ផែនការបញ្ជូនថ្ងៃស្អែក', tomorrowDate: 'កាលបរិច្ឆេទ',
    factories: 'រោងចក្រ', unassigned: 'កម្មករមិនទាន់ចាត់', assigned: 'បានចាត់ហើយ',
    assign: 'ចាត់', remove: 'ដកចេញ', workers: 'កម្មករ',
    road: 'ផ្លូវជាតិ', km: 'គម', driveTime: 'ពេលបើកបរ', min: 'នាទី',
    vehicle: 'យានជំនិះ', vehicleHint: 'យានជំនិះដែលណែនាំ',
    car: 'រថយន្ត', tricycle: 'ម៉ូតូកង់បី', ebike: 'ម៉ូតូអគ្គិសនី',
    pieces: 'ចំនួន', piecesPerDay: 'ចំនួន/ថ្ងៃ',
    mapFallback: 'គ្មានអ៊ីនធឺណិត៖ បង្ហាញបញ្ជីផ្លូវជាតិដែលបានត្រៀម',
    colourMixer: 'លាយពណ៌', red: 'ក្រហម', yellow: 'លឿង', blue: 'ខៀវ',
    white: 'ស', black: 'ខ្មៅ', pressNote: 'កំណត់សម្គាល់ចុចពណ៌', pressNotePh: 'ឧ. ចុចពីរដង ពិនិត្យពេលស្ងួត',
    recipeName: 'ឈ្មោះរូបមន្ត', saveRecipe: 'រក្សាទុករូបមន្ត', savedRecipes: 'រូបមន្តដែលបានរក្សា',
    base: 'ក្រណាត់មូលដ្ឋាន', load: 'ផ្ទុក', del: 'លុប',
    payroll: 'ប្រាក់ឈ្នួលតាមចំនួន', pieceRate: 'តម្លៃ/មួយ ($)',
    rateRmb: 'អត្រា RMB / USD', rateKhr: 'អត្រា KHR / USD',
    total: 'សរុប', pay: 'ប្រាក់ឈ្នួល',
    quote: 'សម្រង់តម្លៃ', unitPrice: 'តម្លៃឯកតា ($/មួយ)', depositRate: 'ភាគរយប្រាក់កក់',
    deposit: 'ប្រាក់កក់', balance: 'ប្រាក់នៅសល់', print: 'បោះពុម្ព',
    sampleNote: 'ទិន្នន័យទាំងអស់ជាគំរូ — គ្មានឈ្មោះពិត រោងចក្រពិត ឬលេខទូរស័ព្ទពិត។',
    kmNote: 'ការបកប្រែភាសាខ្មែរជាសេចក្តីព្រាង មិនទាន់បានផ្ទៀងផ្ទាត់ដោយអ្នកនិយាយដើម។',
    logPieces: 'កត់ត្រាចំនួន', piecesDone: 'ចំនួនដែលបានធ្វើ',
    contact: 'ទំនាក់ទំនង', skill: 'ជំនាញ',
  },
};

// ---------- app state (browser only) ----------
const isBrowser = typeof document !== 'undefined' && typeof window !== 'undefined';

let state = null; // { lang, rates, pieceRate, assignments, logs, recipes, seed }
let seedCache = null;

async function loadSeed() {
  if (seedCache) return seedCache;
  if (!isBrowser) return null;
  try {
    const res = await fetch('data/seed.json');
    seedCache = await res.json();
  } catch {
    seedCache = { factories: [], workers: [], recipes: [] };
  }
  return seedCache;
}

function defaultState(seed) {
  return {
    lang: 'zh',
    rates: { ...DEFAULT_RATES },
    pieceRate: 0.08,
    assignments: {}, // factoryId -> [workerId]
    logs: {}, // workerId -> pieces
    recipes: seed ? [...seed.recipes] : [],
    quote: { pieces: 1000, unitPrice: 0.08, depositRate: 0.3 },
    mixer: { r: 30, y: 30, b: 30, white: 5, black: 5, base: '', pressNote: '', name: '' },
  };
}

function loadState(seed) {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      return { ...defaultState(seed), ...s, rates: { ...DEFAULT_RATES, ...(s.rates || {}) } };
    }
  } catch { /* corrupted storage -> reseed */ }
  return defaultState(seed);
}

function saveState() {
  if (!isBrowser) return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    // QuotaExceededError or similar — keep in-memory state, skip persistence.
    console.warn('Ghost Shift: localStorage write failed, state kept in memory only.', err);
  }
}

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
}

function money(usd) {
  const m = convertMoney(usd, state.rates);
  return `$${m.usd.toFixed(2)} · ¥${m.rmb.toFixed(2)} · ៛${m.khr.toLocaleString('en-US')}`;
}

function el(id) {
  return document.getElementById(id);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- rendering ----------
function renderAll() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : state.lang === 'km' ? 'km' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((n) => {
    n.textContent = t(n.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((n) => {
    n.placeholder = t(n.dataset.i18nPh);
  });
  el('offlineBadge').textContent = navigator.onLine ? t('online') : t('offline');
  el('offlineBadge').classList.toggle('off', !navigator.onLine);
  renderDispatch();
  renderMapList();
  renderColour();
  renderPayroll();
  renderQuote();
}

export function tomorrowStr(now = new Date()) {
  const d = new Date(now);
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function renderDispatch() {
  const seed = seedCache;
  el('dispatchDate').textContent = tomorrowStr();
  const assignedIds = new Set(Object.values(state.assignments).flat());
  const unassigned = seed.workers.filter((w) => !assignedIds.has(w.id));
  el('factoryList').innerHTML = seed.factories.map((f) => {
    const team = (state.assignments[f.id] || [])
      .map((id) => seed.workers.find((w) => w.id === id))
      .filter(Boolean);
    const vehicles = [...new Set(team.map((w) => w.vehicle))];
    return `<div class="card">
      <div class="card-head"><b>${esc(f.name)}</b><span class="tag">${esc(f.road)} · ${f.km} ${t('km')}</span></div>
      <div class="muted">${t('driveTime')} ${driveMinutes(f.km)} ${t('min')} · ${t('piecesPerDay')} ${f.piecesPerDay}</div>
      <div class="muted">${t('contact')}: ${esc(f.contact)}</div>
      <div class="muted">${t('assigned')} (${team.length}): ${team.map((w) => esc(w.name)).join('、') || '—'}</div>
      <div class="muted">${t('vehicleHint')}: ${vehicles.map((v) => t(v)).join(' + ') || '—'}</div>
      <div class="row">
        <select id="sel-${f.id}" aria-label="${esc(f.name)}">
          ${unassigned.map((w) => `<option value="${w.id}">${esc(w.name)} · ${esc(w.skill)} · ${t(w.vehicle)}</option>`).join('')}
        </select>
        <button class="btn" data-assign="${f.id}">${t('assign')}</button>
      </div>
      <div class="row">${team.map((w) => `<button class="btn ghost" data-unassign="${f.id}:${w.id}">${t('remove')} ${esc(w.name)}</button>`).join('')}</div>
    </div>`;
  }).join('');
  el('unassignedList').innerHTML = unassigned.length
    ? unassigned.map((w) => `<span class="chip">${esc(w.name)} · ${esc(w.skill)}</span>`).join('')
    : `<span class="muted">${t('assigned')} ✓</span>`;
}

function renderMapList() {
  const seed = seedCache;
  el('roadList').innerHTML = seed.factories.map((f) =>
    `<li><b>${esc(f.road)}</b> — ${esc(f.name)} · ${f.km} ${t('km')} · ${t('driveTime')} ${driveMinutes(f.km)} ${t('min')}</li>`,
  ).join('');
  el('mapFallback').hidden = navigator.onLine && typeof L !== 'undefined';
  if (navigator.onLine && typeof L !== 'undefined') {
    el('mapNote').textContent = '';
  } else {
    el('mapNote').textContent = t('mapFallback');
  }
  if (navigator.onLine && typeof L !== 'undefined' && !window._map) {
    window._map = L.map('map').setView([11.55, 104.92], 10);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(window._map);
    seed.factories.forEach((f) => {
      L.marker([f.lat, f.lng]).addTo(window._map)
        .bindPopup(`<b>${esc(f.name)}</b><br>${esc(f.road)} · ${f.km} km`);
    });
  }
}

function currentMix() {
  return { r: +el('mixR').value, y: +el('mixY').value, b: +el('mixB').value, white: +el('mixW').value, black: +el('mixK').value };
}

function renderColour() {
  const m = currentMix();
  const n = normalizeRatios(m);
  const hex = mixColor(m);
  const canvas = el('swatch');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  el('swatchHex').textContent = hex.toUpperCase();
  el('ratioText').textContent = `R ${n.r}% · Y ${n.y}% · B ${n.b}% · W ${n.white}% · K ${n.black}%`;
  el('recipeList').innerHTML = state.recipes.map((r) => {
    const rh = mixColor(r);
    return `<div class="card recipe">
      <span class="sw" style="background:${rh}"></span>
      <div><b>${esc(r.name)}</b> <span class="muted">(${esc(r.base)})</span>
      <div class="muted">R ${r.r} · Y ${r.y} · B ${r.b} · W ${r.white} · K ${r.black}</div>
      <div class="muted">${t('pressNote')}: ${esc(r.pressNote || '—')}</div></div>
      <button class="btn ghost" data-load-recipe="${r.id}">${t('load')}</button>
      <button class="btn ghost danger" data-del-recipe="${r.id}">${t('del')}</button>
    </div>`;
  }).join('');
}

function renderPayroll() {
  const seed = seedCache;
  let totalPieces = 0;
  let totalPay = 0;
  el('payrollRows').innerHTML = seed.workers.map((w) => {
    const pieces = state.logs[w.id] || 0;
    const pay = calcPay(pieces, state.pieceRate);
    totalPieces += pieces;
    totalPay += pay;
    return `<tr>
      <td>${esc(w.name)}</td><td>${esc(w.skill)}</td>
      <td><input type="number" min="0" step="1" value="${pieces}" data-log="${w.id}" aria-label="${esc(w.name)} ${t('pieces')}"></td>
      <td>${money(pay)}</td>
    </tr>`;
  }).join('');
  el('payrollTotal').textContent = `${t('total')}: ${totalPieces} ${t('pieces')} · ${money(totalPay)}`;
}

function renderQuote() {
  const q = calcQuote(state.quote.pieces, state.quote.unitPrice, state.quote.depositRate);
  el('qTotal').textContent = money(q.total);
  el('qDepositVal').textContent = money(q.deposit);
  el('qBalance').textContent = money(q.balance);
  el('qSummary').textContent = `${state.quote.pieces} ${t('pieces')} × $${state.quote.unitPrice.toFixed(2)}`;
}

// ---------- events ----------
function bindEvents() {
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      el('panel-' + btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'map') renderMapList();
    });
  });
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      saveState();
      renderAll();
    });
  });
  window.addEventListener('online', renderAll);
  window.addEventListener('offline', renderAll);

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-assign]');
    if (a) {
      const sel = el('sel-' + a.dataset.assign);
      if (sel && sel.value) {
        (state.assignments[a.dataset.assign] ||= []).push(sel.value);
        saveState(); renderAll();
      }
      return;
    }
    const u = e.target.closest('[data-unassign]');
    if (u) {
      const [fid, wid] = u.dataset.unassign.split(':');
      state.assignments[fid] = (state.assignments[fid] || []).filter((id) => id !== wid);
      saveState(); renderAll();
      return;
    }
    const lr = e.target.closest('[data-load-recipe]');
    if (lr) {
      const r = state.recipes.find((x) => x.id === lr.dataset.loadRecipe);
      if (r) {
        el('mixR').value = r.r; el('mixY').value = r.y; el('mixB').value = r.b;
        el('mixW').value = r.white; el('mixK').value = r.black;
        el('mixBase').value = r.base || ''; el('mixPress').value = r.pressNote || '';
        el('mixName').value = r.name || '';
        renderColour();
      }
      return;
    }
    const dr = e.target.closest('[data-del-recipe]');
    if (dr) {
      state.recipes = state.recipes.filter((x) => x.id !== dr.dataset.delRecipe);
      saveState(); renderColour();
    }
  });

  document.addEventListener('input', (e) => {
    const log = e.target.closest('[data-log]');
    if (log) {
      state.logs[log.dataset.log] = Math.max(0, parseInt(log.value, 10) || 0);
      saveState();
      // update totals without rebuilding inputs (keeps focus)
      const seed = seedCache;
      let tp = 0; let pay = 0;
      seed.workers.forEach((w) => {
        const p = state.logs[w.id] || 0;
        tp += p; pay += calcPay(p, state.pieceRate);
      });
      el('payrollTotal').textContent = `${t('total')}: ${tp} ${t('pieces')} · ${money(pay)}`;
      const row = log.closest('tr');
      if (row) row.cells[3].textContent = money(calcPay(state.logs[log.dataset.log], state.pieceRate));
      return;
    }
    if (e.target.id === 'rateRmb') { state.rates.rmb = Math.max(0.01, parseFloat(e.target.value) || DEFAULT_RATES.rmb); saveState(); renderPayroll(); renderQuote(); return; }
    if (e.target.id === 'rateKhr') { state.rates.khr = Math.max(1, parseFloat(e.target.value) || DEFAULT_RATES.khr); saveState(); renderPayroll(); renderQuote(); return; }
    if (e.target.id === 'pieceRate') { state.pieceRate = Math.max(0, parseFloat(e.target.value) || 0); saveState(); renderPayroll(); return; }
    if (['mixR', 'mixY', 'mixB', 'mixW', 'mixK'].includes(e.target.id)) {
      const keyMap = { mixR: 'r', mixY: 'y', mixB: 'b', mixW: 'white', mixK: 'black' };
      state.mixer[keyMap[e.target.id]] = Math.max(0, Math.min(100, +e.target.value || 0));
      saveState(); renderColour(); return;
    }
    if (e.target.id === 'mixBase') { state.mixer.base = e.target.value; saveState(); return; }
    if (e.target.id === 'mixPress') { state.mixer.pressNote = e.target.value; saveState(); return; }
    if (e.target.id === 'mixName') { state.mixer.name = e.target.value; saveState(); return; }
    if (e.target.id === 'qPieces') { state.quote.pieces = Math.max(0, parseInt(e.target.value, 10) || 0); saveState(); renderQuote(); return; }
    if (e.target.id === 'qUnit') { state.quote.unitPrice = Math.max(0, parseFloat(e.target.value) || 0); saveState(); renderQuote(); return; }
    if (e.target.id === 'qDepositPct') { state.quote.depositRate = Math.min(1, Math.max(0, (parseFloat(e.target.value) || 0) / 100)); saveState(); renderQuote(); }
  });

  el('saveRecipe').addEventListener('click', () => {
    const m = currentMix();
    const name = el('mixName').value.trim() || `Recipe ${state.recipes.length + 1}`;
    state.recipes.push({
      id: 'R' + Date.now().toString(36),
      name,
      base: el('mixBase').value.trim(),
      ...m,
      pressNote: el('mixPress').value.trim(),
    });
    saveState(); renderColour();
  });
  el('printQuote').addEventListener('click', () => window.print());
}

async function init() {
  const seed = await loadSeed();
  state = loadState(seed);
  // restore saved inputs
  el('rateRmb').value = state.rates.rmb;
  el('rateKhr').value = state.rates.khr;
  el('pieceRate').value = state.pieceRate;
  el('qPieces').value = state.quote.pieces;
  el('qUnit').value = state.quote.unitPrice;
  el('qDepositPct').value = Math.round(state.quote.depositRate * 100);
  el('mixR').value = state.mixer.r; el('mixY').value = state.mixer.y;
  el('mixB').value = state.mixer.b; el('mixW').value = state.mixer.white;
  el('mixK').value = state.mixer.black;
  el('mixBase').value = state.mixer.base || '';
  el('mixPress').value = state.mixer.pressNote || '';
  el('mixName').value = state.mixer.name || '';
  bindEvents();
  renderAll();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

if (isBrowser) {
  document.addEventListener('DOMContentLoaded', init);
}
