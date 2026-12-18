// Uji mesin soal: setiap soal harus punya tepat satu jawaban yang benar secara logika.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, makeSet, type Q, type Stmt } from '../src/engine/psikotes';
import { keyAt, makeColumns, scoreKraepelin } from '../src/engine/kraepelin';
import { CATS, MEMOS, scoreMemos } from '../src/data/memos';
import { EMPTY, record, streak } from '../src/store';

// ---------- pemeriksa logika (model checking) ----------
type Model = { regions: boolean[]; x: number; v: boolean[] };
const has = (reg: number, set: number) => ((reg >> set) & 1) === 1;
function holds(s: Stmt, m: Model): boolean {
  const any = (f: (r: number) => boolean) => m.regions.some((on, r) => on && f(r));
  switch (s.t) {
    case 'all': return !any((r) => has(r, s.a) && !has(r, s.b));
    case 'no': return !any((r) => has(r, s.a) && has(r, s.b));
    case 'some': return any((r) => has(r, s.a) && has(r, s.b));
    case 'somenot': return any((r) => has(r, s.a) && !has(r, s.b));
    case 'is': return has(m.x, s.a);
    case 'isnot': return !has(m.x, s.a);
    case 'if': return m.v[s.p] !== (s.pv ?? true) || m.v[s.q] === (s.qv ?? true);
    case 'fact': return m.v[s.p] === s.v;
  }
}
const MODELS: Model[] = (() => {
  const out: Model[] = [];
  for (let mask = 0; mask < 256; mask++) {
    const regions = Array.from({ length: 8 }, (_, r) => ((mask >> r) & 1) === 1);
    // praanggapan psikotes: setiap kelompok yang disebut tidak kosong
    if (![0, 1, 2].every((set) => regions.some((on, r) => on && has(r, set)))) continue;
    for (let x = 0; x < 8; x++) {
      if (!regions[x]) continue;
      for (let vv = 0; vv < 4; vv++) out.push({ regions, x, v: [(vv & 1) === 1, (vv & 2) === 2] });
    }
  }
  return out;
})();
const entails = (prem: Stmt[], s: Stmt) => MODELS.filter((m) => prem.every((p) => holds(p, m))).every((m) => holds(s, m));

function checkLogic(q: Q) {
  const L = q.logic!;
  assert.ok(MODELS.some((m) => L.premises.every((p) => holds(p, m))), 'premis saling bertentangan: ' + q.prompt);
  const ent = L.options.map((s) => (s ? entails(L.premises, s) : false));
  const nEnt = ent.filter(Boolean).length;
  const correct = L.options[q.answer];
  if (correct === null) assert.equal(nEnt, 0, `"tidak dapat disimpulkan" tapi ada pilihan yang pasti benar:\n${q.prompt}\n${q.options.join(' | ')}`);
  else {
    assert.ok(ent[q.answer], `kunci tidak terbukti:\n${q.prompt}\n→ ${q.options[q.answer]}`);
    assert.equal(nEnt, 1, `lebih dari satu jawaban benar:\n${q.prompt}\n${q.options.join(' | ')}`);
  }
}

test('psikotes: 4000 soal acak, struktur benar dan logika terbukti', () => {
  let logic = 0;
  for (let seed = 1; seed <= 200; seed++) {
    for (const k of [...KINDS, 'campur'] as const) {
      const set = makeSet(seed * 7 + k.length, k, k === 'campur' ? 20 : 10);
      assert.equal(set.length, k === 'campur' ? 20 : 10, `jumlah soal ${k}`);
      for (const q of set) {
        assert.equal(q.options.length, 5, 'harus 5 pilihan: ' + q.prompt);
        assert.equal(new Set(q.options).size, 5, 'pilihan kembar: ' + q.options.join(' | '));
        assert.ok(q.answer >= 0 && q.answer < 5, 'kunci di luar A–E: ' + q.prompt);
        assert.ok(q.explain.length > 10 && q.prompt.length > 3);
        assert.ok(!/NaN|undefined|Infinity/.test(q.prompt + q.options.join() + q.explain), 'teks rusak: ' + q.prompt + q.options.join());
        if (q.kind === 'logika') { checkLogic(q); logic++; }
      }
    }
  }
  assert.ok(logic > 500);
});

test('psikotes: deret angka konsisten dengan pembahasan', () => {
  for (let seed = 1; seed <= 300; seed++) {
    for (const q of makeSet(seed, 'deret', 10)) {
      const ansText = q.options[q.answer];
      assert.ok(q.explain.includes(ansText.replace(/\./g, '')) || q.explain.includes(ansText), `pembahasan tidak menyebut jawaban ${ansText}: ${q.explain}`);
    }
  }
});

test('psikotes: seed sama = soal sama, jawaban tersebar di A–E', () => {
  assert.deepEqual(makeSet(42, 'campur', 20), makeSet(42, 'campur', 20));
  const pos = [0, 0, 0, 0, 0];
  for (let s = 1; s < 100; s++) for (const q of makeSet(s, 'campur', 20)) pos[q.answer]++;
  for (const p of pos) assert.ok(p > 250, 'sebaran kunci timpang: ' + pos.join(','));
});

test('kraepelin: kunci dan penilaian', () => {
  const cols = makeColumns(7);
  assert.equal(cols.length, 10);
  assert.ok(cols.every((c) => c.every((d) => d >= 1 && d <= 9)));
  assert.equal(keyAt([7, 8], 0), 5);
  assert.equal(keyAt([4, 5], 0), 9);
  const steady = scoreKraepelin(Array.from({ length: 10 }, () => ({ done: 11, wrong: 0 })));
  const messy = scoreKraepelin(Array.from({ length: 10 }, (_, i) => ({ done: i < 5 ? 12 : 4, wrong: 3 })));
  assert.equal(steady.total, 110);
  assert.equal(steady.accuracy, 1);
  assert.ok(steady.score > 0.85, String(steady.score));
  assert.ok(messy.score < steady.score);
  assert.ok(messy.endurance < 0);
  assert.equal(scoreKraepelin([]).score, 0);
});

test('memo: tiap memo punya 4 kategori, satu jawaban terbaik', () => {
  assert.equal(MEMOS.length, 13);
  const best: Record<string, number> = {};
  const bestCat: Record<string, number> = { K: 0, D: 0, J: 0, A: 0 };
  for (const m of MEMOS) {
    assert.deepEqual(m.opts.map((x) => x.cat), ['K', 'D', 'J', 'A'], m.id);
    const top = Math.max(...m.opts.map((x) => x.score));
    assert.equal(top, 3, m.id);
    assert.equal(m.opts.filter((x) => x.score === 3).length, 1, 'jawaban terbaik ganda ' + m.id);
    best[m.id] = m.opts.findIndex((x) => x.score === 3);
    bestCat[m.opts[best[m.id]].cat]++;
    assert.ok(m.tags.length >= 1);
  }
  for (const c of Object.keys(CATS)) assert.ok(bestCat[c] >= 2, 'kategori terbaik kurang beragam: ' + c);
  const full = scoreMemos(best);
  assert.equal(full.ratio, 1);
  assert.equal(full.untouched, 0);
  for (const v of Object.values(full.byComp)) assert.equal(v.got, v.max);
  const none = scoreMemos({});
  assert.equal(none.total, 0);
  assert.equal(none.untouched, 13);
});

test('store: rekor terbaik dan rantai hari', () => {
  let s = record(EMPTY, 'memo', 0.5, new Date(2026, 11, 16));
  s = record(s, 'memo', 0.3, new Date(2026, 11, 17));
  s = record(s, 'deret', 0.8, new Date(2026, 11, 18));
  assert.equal(s.best.memo, 0.5);
  assert.equal(s.runs.length, 3);
  assert.equal(streak(s.days, new Date(2026, 11, 18)), 3);
  assert.equal(streak(s.days, new Date(2026, 11, 19)), 3);
  assert.equal(streak(s.days, new Date(2026, 11, 21)), 0);
});
