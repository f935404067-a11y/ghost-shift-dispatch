import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcPay,
  calcQuote,
  normalizeRatios,
  mixColor,
  driveMinutes,
  convertMoney,
  DEFAULT_RATES,
  tomorrowStr,
} from '../app.js';

// --- Payroll: pay = pieces x rate ---------------------------------------
test('pay: pieces x rate, exact values', () => {
  assert.equal(calcPay(400, 0.08), 32);
  assert.equal(calcPay(0, 0.08), 0);
  assert.equal(calcPay(125, 0.1), 12.5);
});

// Property: pay is monotonically increasing in pieces (rate > 0)
test('property: pay monotonic in pieces', () => {
  for (let pieces = 0; pieces < 5000; pieces += 37) {
    assert.ok(
      calcPay(pieces + 1, 0.08) >= calcPay(pieces, 0.08),
      `pay fell at pieces=${pieces}`,
    );
    assert.ok(calcPay(pieces + 1, 0.08) > calcPay(pieces, 0.08));
  }
  // holds for any positive rate
  for (const rate of [0.05, 0.08, 0.12, 0.2]) {
    for (let pieces = 0; pieces < 1000; pieces += 13) {
      assert.ok(calcPay(pieces + 1, rate) > calcPay(pieces, rate));
    }
  }
});

// --- Quote: deposit + balance == total -----------------------------------
test('quote: deposit + balance == total, exact values', () => {
  const q = calcQuote(1000, 0.08, 0.3);
  assert.equal(q.total, 80);
  assert.equal(q.deposit, 24);
  assert.equal(q.balance, 56);
  assert.equal(q.deposit + q.balance, q.total);
});

// Property: deposit + balance == total for a range of inputs
test('property: quote deposit + balance == total', () => {
  for (let pieces = 0; pieces <= 10000; pieces += 137) {
    for (const unit of [0.05, 0.08, 0.1, 0.15]) {
      for (const dep of [0, 0.2, 0.3, 0.5, 1]) {
        const q = calcQuote(pieces, unit, dep);
        assert.equal(
          Math.round((q.deposit + q.balance) * 100) / 100,
          q.total,
          `pieces=${pieces} unit=${unit} dep=${dep}`,
        );
        assert.ok(q.deposit >= 0 && q.balance >= 0);
      }
    }
  }
});

// --- Colour mixer: ratios sum to 100% ------------------------------------
test('mixer: normalizeRatios sums to 100', () => {
  const n = normalizeRatios({ r: 30, y: 20, b: 10, white: 25, black: 15 });
  const sum = n.r + n.y + n.b + n.white + n.black;
  assert.ok(Math.abs(sum - 100) < 1e-9, `sum=${sum}`);
});

// Property: ratios sum to 100% for arbitrary inputs (incl. zeros)
test('property: mixer ratios sum to 100%', () => {
  const cases = [
    { r: 0, y: 0, b: 0, white: 0, black: 0 },
    { r: 100, y: 0, b: 0, white: 0, black: 0 },
    { r: 1, y: 2, b: 3, white: 4, black: 5 },
    { r: 33, y: 33, b: 34, white: 0, black: 0 },
    { r: 7, y: 13, b: 29, white: 41, black: 3 },
  ];
  for (const c of cases) {
    const n = normalizeRatios(c);
    const sum = n.r + n.y + n.b + n.white + n.black;
    assert.ok(Math.abs(sum - 100) < 1e-9, `sum=${sum} for ${JSON.stringify(c)}`);
    for (const k of ['r', 'y', 'b', 'white', 'black']) {
      assert.ok(n[k] >= 0 && n[k] <= 100);
    }
  }
  // random fuzz
  for (let i = 0; i < 200; i++) {
    const c = {
      r: Math.floor(Math.random() * 100),
      y: Math.floor(Math.random() * 100),
      b: Math.floor(Math.random() * 100),
      white: Math.floor(Math.random() * 100),
      black: Math.floor(Math.random() * 100),
    };
    const n = normalizeRatios(c);
    const sum = n.r + n.y + n.b + n.white + n.black;
    assert.ok(Math.abs(sum - 100) < 1e-9, `sum=${sum}`);
  }
});

test('mixer: mixColor returns a valid hex colour', () => {
  const hex = mixColor({ r: 50, y: 30, b: 10, white: 5, black: 5 });
  assert.match(hex, /^#[0-9a-f]{6}$/);
  // pure white / pure black extremes
  assert.equal(mixColor({ r: 0, y: 0, b: 0, white: 100, black: 0 }), '#f5f5f0');
  assert.equal(mixColor({ r: 0, y: 0, b: 0, white: 0, black: 100 }), '#141414');
});

// --- Money conversion -----------------------------------------------------
test('money: USD base converts to RMB and KHR with default rates', () => {
  const m = convertMoney(10, DEFAULT_RATES);
  assert.equal(m.usd, 10);
  assert.equal(m.rmb, 71);
  assert.equal(m.khr, 40000);
});

// --- Drive time ------------------------------------------------------------
test('drive time: 60 km at 40 km/h = 90 min', () => {
  assert.equal(driveMinutes(60), 90);
  assert.equal(driveMinutes(20), 30);
});

// --- tomorrowStr: local-timezone date, not UTC ------------------------------
test('tomorrowStr: returns YYYY-MM-DD one day ahead of given date', () => {
  // Basic arithmetic — a known Wednesday should return Thursday.
  assert.equal(tomorrowStr(new Date('2025-01-14T12:00:00')), '2025-01-15');
  assert.equal(tomorrowStr(new Date('2025-01-31T12:00:00')), '2025-02-01');
  assert.equal(tomorrowStr(new Date('2024-02-28T12:00:00')), '2024-02-29'); // leap year
  assert.equal(tomorrowStr(new Date('2024-12-31T12:00:00')), '2025-01-01');
});

test('tomorrowStr: format is always YYYY-MM-DD (10 chars)', () => {
  for (let m = 0; m < 12; m++) {
    const d = new Date(2025, m, 1, 12, 0, 0);
    const s = tomorrowStr(d);
    assert.match(s, /^\d{4}-\d{2}-\d{2}$/, `Bad format for month ${m}: ${s}`);
  }
});

// Regression: UTC midnight bias must not bleed into local date.
// At 2025-07-01T00:30:00 UTC+7 (= 2025-06-30T17:30:00Z),
// tomorrowStr should still return 2025-07-02 (local next day),
// NOT 2025-07-01 (UTC next day).
test('tomorrowStr: UTC midnight bias does not corrupt local-tz date', () => {
  // Simulate a Date whose UTC representation is "yesterday" vs local.
  // We pass a Date constructed from a local midnight-ish timestamp.
  // 2025-06-30T00:00:00 local → tomorrow local = 2025-07-01
  const local = new Date(2025, 5, 30, 0, 30, 0); // June 30, 00:30 local
  const result = tomorrowStr(local);
  assert.equal(result, '2025-07-01');
});
