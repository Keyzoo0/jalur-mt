// Generator soal psikotes: deret angka, hitungan, logika (silogisme & implikasi), verbal.
// Setiap soal: 5 pilihan (A–E), satu jawaban, dan pembahasan.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import type { Rng } from './rng';
import { int, pick, rng, sample, shuffle } from './rng';
import { ANALOGI, ANTONIM, SINONIM } from '../data/verbal';

export type Kind = 'deret' | 'hitung' | 'logika' | 'verbal';
export const KINDS: Kind[] = ['deret', 'hitung', 'logika', 'verbal'];
export const KIND_INFO: Record<Kind, { title: string; desc: string; sec: number }> = {
  deret: { title: 'Deret Angka', desc: 'Tebak angka berikutnya dari pola', sec: 45 },
  hitung: { title: 'Hitungan', desc: 'Persen, kecepatan, perbandingan, soal cerita', sec: 60 },
  logika: { title: 'Logika', desc: 'Silogisme & jika–maka: mana kesimpulan yang pasti benar', sec: 50 },
  verbal: { title: 'Verbal', desc: 'Sinonim, antonim, dan analogi kata', sec: 25 },
};

/** Pernyataan formal untuk soal logika (dipakai pengujian untuk membuktikan kunci jawaban). */
export type Stmt =
  | { t: 'all' | 'no' | 'some' | 'somenot'; a: number; b: number }
  | { t: 'is' | 'isnot'; a: number }
  | { t: 'if'; p: number; q: number; pv?: boolean; qv?: boolean } // jika (p = pv) maka (q = qv); bawaan true
  | { t: 'fact'; p: number; v: boolean };

export type Q = {
  kind: Kind;
  sub: string;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
  /** khusus deret: angka yang ditampilkan */
  seq?: number[];
  /** khusus logika: premis & tiap pilihan dalam bentuk formal; null = "tidak dapat disimpulkan" */
  logic?: { premises: Stmt[]; options: (Stmt | null)[] };
};

const fmt = (n: number) => {
  const neg = n < 0;
  const [i, d] = Math.abs(n).toString().split('.');
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '−' : '') + g + (d ? ',' + d : '');
};
const rp = (n: number) => 'Rp' + fmt(n);
const sign = (d: number) => (d >= 0 ? `+${d}` : `−${-d}`);

/** Susun 5 pilihan dari jawaban + pengecoh, acak urutannya. */
function choices(r: Rng, answer: string, distract: string[]): { options: string[]; answer: number } {
  const pool = [...new Set(distract.filter((d) => d !== answer))];
  if (pool.length < 4) throw new Error('pengecoh kurang: ' + answer);
  const opts = shuffle(r, [answer, ...sample(r, pool, 4)]);
  return { options: opts, answer: opts.indexOf(answer) };
}
function numChoices(r: Rng, ans: number, near: number[], fmtF: (n: number) => string = fmt) {
  const ds = new Set<number>();
  for (const n of near) if (n !== ans && Number.isFinite(n)) ds.add(n);
  let k = 1;
  while (ds.size < 6) { ds.add(ans + k * (k % 2 ? 1 : -1) * Math.max(1, Math.round(Math.abs(ans) * 0.05) || 1)); k++; }
  const fmtd = [...ds].filter((n) => n !== ans).map(fmtF);
  return choices(r, fmtF(ans), fmtd);
}

// ---------------- DERET ----------------
type Series = { seq: number[]; next: number; why: string };
const SERIES: ((r: Rng) => Series)[] = [
  (r) => { // aritmetika
    const a = int(r, 2, 40), d = pick(r, [-9, -7, -6, -4, -3, 3, 4, 5, 6, 7, 8, 9, 11, 12, 15]);
    const s = Array.from({ length: 6 }, (_, i) => a + (d < 0 ? 60 : 0) + i * d);
    return { seq: s, next: s[5] + d, why: `Setiap suku ${sign(d)}. ${s[5]} ${sign(d)} = ${s[5] + d}.` };
  },
  (r) => { // geometri
    const a = int(r, 1, 4), q = pick(r, [2, 3]);
    const s = Array.from({ length: 5 }, (_, i) => a * q ** i);
    return { seq: s, next: s[4] * q, why: `Setiap suku dikali ${q}. ${fmt(s[4])} × ${q} = ${fmt(s[4] * q)}.` };
  },
  (r) => { // selisih bertambah
    const a = int(r, 1, 20), d0 = int(r, 1, 4), st = pick(r, [1, 2, 3]);
    const s = [a];
    for (let i = 0; i < 5; i++) s.push(s[i] + d0 + i * st);
    const dn = d0 + 5 * st;
    return { seq: s, next: s[5] + dn, why: `Selisihnya bertambah ${st}: ${Array.from({ length: 5 }, (_, i) => '+' + (d0 + i * st)).join(', ')}, lalu +${dn}. ${s[5]} + ${dn} = ${s[5] + dn}.` };
  },
  (r) => { // dua deret berselang-seling
    const a = int(r, 1, 15), b = int(r, 20, 40), d1 = pick(r, [2, 3, 4, 5]), d2 = pick(r, [-1, -2, -3, -4]);
    const s = Array.from({ length: 7 }, (_, i) => (i % 2 === 0 ? a + (i / 2) * d1 : b + ((i - 1) / 2) * d2));
    const next = b + 3 * d2;
    return { seq: s, next, why: `Dua deret berselang-seling. Suku ganjil ${sign(d1)}: ${s.filter((_, i) => i % 2 === 0).join(', ')}. Suku genap ${sign(d2)}: ${s.filter((_, i) => i % 2 === 1).join(', ')}, berikutnya ${next}.` };
  },
  (r) => { // kuadrat + c
    const k = int(r, 1, 5), c = pick(r, [-1, 0, 1, 2, 3]);
    const s = Array.from({ length: 6 }, (_, i) => (k + i) ** 2 + c);
    const n = k + 6;
    return { seq: s, next: n * n + c, why: `Polanya bilangan kuadrat${c ? ` ${sign(c)}` : ''}: ${k}², ${k + 1}², … ${c ? sign(c) : ''}. Berikutnya ${n}²${c ? ` ${sign(c)}` : ''} = ${n * n + c}.` };
  },
  (r) => { // fibonacci
    const a = int(r, 1, 5), b = int(r, a, a + 5);
    const s = [a, b];
    while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2]);
    return { seq: s, next: s[5] + s[6], why: `Setiap suku = jumlah dua suku sebelumnya. ${s[5]} + ${s[6]} = ${s[5] + s[6]}.` };
  },
  (r) => { // kali lalu tambah
    const a = int(r, 1, 5), m = 2, c = pick(r, [-1, 1, 2, 3]);
    const s = [a];
    for (let i = 0; i < 5; i++) s.push(s[i] * m + c);
    return { seq: s, next: s[5] * m + c, why: `Setiap suku dikali ${m} lalu ${sign(c)}. ${s[5]} × ${m} ${sign(c)} = ${s[5] * m + c}.` };
  },
  (r) => { // operasi bergantian
    const a = int(r, 2, 10), p = pick(r, [3, 4, 5, 6]), m = 2;
    const s = [a];
    for (let i = 0; i < 6; i++) s.push(i % 2 === 0 ? s[i] + p : s[i] * m);
    return { seq: s, next: s[6] + p, why: `Operasinya bergantian: +${p}, ×${m}, +${p}, ×${m}, … Langkah berikutnya +${p}: ${s[6]} + ${p} = ${s[6] + p}.` };
  },
];

export function deret(r: Rng): Q {
  const { seq, next, why } = pick(r, SERIES)(r);
  const last = seq[seq.length - 1], prev = seq[seq.length - 2];
  const c = numChoices(r, next, [next + 1, next - 1, next + 2, next - 2, last + (last - prev), last * 2, next + (last - prev), next + 10]);
  return { kind: 'deret', sub: 'Deret angka', prompt: seq.map(fmt).join(',  ') + ',  …', options: c.options, answer: c.answer, explain: why, seq };
}

// ---------------- HITUNG ----------------
const HITUNG: ((r: Rng) => Omit<Q, 'kind'>)[] = [
  (r) => {
    const h = int(r, 4, 40) * 25000, d = pick(r, [10, 15, 20, 25, 30, 40]);
    const ans = h * (100 - d) / 100;
    const c = numChoices(r, ans, [h * d / 100, h - d * 1000, ans + h * 0.05, ans - h * 0.05, h, ans + 10000], rp);
    return { sub: 'Diskon', prompt: `Harga sepatu ${rp(h)} mendapat diskon ${d}%. Berapa yang harus dibayar?`, ...c, explain: `Diskon = ${d}% × ${rp(h)} = ${rp(h * d / 100)}. Bayar = ${rp(h)} − ${rp(h * d / 100)} = ${rp(ans)}.` };
  },
  (r) => {
    const g = int(r, 30, 90) * 100000, p = pick(r, [5, 8, 10, 12, 15, 20]);
    const ans = g + g * p / 100;
    const c = numChoices(r, ans, [g * p / 100, g + p * 100000, ans + 100000, ans - 100000, g + p * 10000], rp);
    return { sub: 'Persentase', prompt: `Gaji Dimas ${rp(g)} naik ${p}%. Berapa gaji barunya?`, ...c, explain: `Kenaikan = ${p}% × ${rp(g)} = ${rp(g * p / 100)}. Gaji baru = ${rp(ans)}.` };
  },
  (r) => {
    const v = pick(r, [40, 45, 50, 60, 72, 80]), t = pick(r, [1.5, 2, 2.5, 3, 4]);
    const jarak = v * t;
    if (r() < 0.5) {
      const c = numChoices(r, t * 60, [t * 60 + 30, t * 60 - 30, jarak / 10 * 60 / 10, v, t * 100]);
      return { sub: 'Kecepatan', prompt: `Truk ekspedisi menempuh ${fmt(jarak)} km dengan kecepatan rata-rata ${v} km/jam. Berapa MENIT waktu tempuhnya?`, ...c, explain: `Waktu = jarak ÷ kecepatan = ${fmt(jarak)} ÷ ${v} = ${fmt(t)} jam = ${fmt(t * 60)} menit.` };
    }
    const c = numChoices(r, jarak, [v + t, jarak + v, jarak - v / 2, v * (t + 1), v * t * 2]);
    return { sub: 'Kecepatan', prompt: `Pak Jaya bermotor ${fmt(t)} jam dengan kecepatan rata-rata ${v} km/jam. Berapa km jarak yang ditempuh?`, ...c, explain: `Jarak = kecepatan × waktu = ${v} × ${fmt(t)} = ${fmt(jarak)} km.` };
  },
  (r) => {
    const [a, b] = pick(r, [[6, 3], [12, 6], [10, 15], [20, 30], [12, 4], [6, 12], [15, 10], [30, 20], [12, 24], [18, 9], [4, 12], [8, 24]] as [number, number][]);
    const ans = (a * b) / (a + b);
    const c = numChoices(r, ans, [(a + b) / 2, Math.abs(a - b), Math.min(a, b), ans + 1, ans + 2, ans - 1]);
    return { sub: 'Kerja bersama', prompt: `Rudi menyelesaikan stok opname dalam ${a} hari, Sinta dalam ${b} hari. Jika bekerja bersama, berapa hari selesai?`, ...c, explain: `Per hari: 1/${a} + 1/${b} = ${a + b}/${a * b}. Waktu bersama = ${a * b}/${a + b} = ${fmt(ans)} hari.` };
  },
  (r) => {
    const x = int(r, 1, 5), y = int(r, 2, 7), k = int(r, 2, 20) * 50000;
    if (x === y) return HITUNG[4](r);
    const tot = (x + y) * k, ans = x * k;
    const c = numChoices(r, ans, [y * k, tot / 2, ans + k, ans - k, tot - ans + k], rp);
    return { sub: 'Perbandingan', prompt: `Bonus ${rp(tot)} dibagi untuk Suci dan Dimas dengan perbandingan ${x} : ${y}. Berapa bagian Suci?`, ...c, explain: `Jumlah perbandingan ${x} + ${y} = ${x + y}. Bagian Suci = ${x}/${x + y} × ${rp(tot)} = ${rp(ans)}.` };
  },
  (r) => {
    const n = pick(r, [4, 5, 6]), avg = int(r, 60, 80), x = int(r, 60, 100);
    const sum = n * avg, avgNew = (sum + x) / (n + 1);
    if (!Number.isInteger(avgNew)) return HITUNG[5](r);
    const c = numChoices(r, avgNew, [(avg + x) / 2, avg, avgNew + 1, avgNew - 1, avgNew + 2]);
    return { sub: 'Rata-rata', prompt: `Rata-rata nilai ${n} peserta MT adalah ${avg}. Satu peserta lagi masuk dengan nilai ${x}. Berapa rata-rata sekarang?`, ...c, explain: `Total awal ${n} × ${avg} = ${sum}. Total baru ${sum} + ${x} = ${sum + x}. Rata-rata = ${sum + x} ÷ ${n + 1} = ${avgNew}.` };
  },
  (r) => {
    const p = pick(r, [12.5, 15, 20, 25, 35, 40, 60, 75]), b = pick(r, [40, 80, 120, 160, 240, 320, 480, 640]);
    const ans = (p * b) / 100;
    if (!Number.isInteger(ans)) return HITUNG[6](r);
    const c = numChoices(r, ans, [ans * 2, ans / 2, b - ans, ans + 10, ans - 5, p]);
    return { sub: 'Hitung cepat', prompt: `${fmt(p)}% dari ${b} adalah …`, ...c, explain: `${fmt(p)}% × ${b} = ${fmt(p)}/100 × ${b} = ${fmt(ans)}.` };
  },
  (r) => {
    const beli = int(r, 4, 30) * 10000, p = pick(r, [10, 20, 25, 40, 50]);
    const jual = beli + beli * p / 100;
    const c = numChoices(r, p, [p + 5, p - 5, Math.round((jual - beli) / jual * 100), p * 2, p / 2]);
    return { sub: 'Untung rugi', prompt: `Barang dibeli ${rp(beli)} dan dijual ${rp(jual)}. Berapa persen keuntungannya?`, ...c, options: c.options.map((o) => o + '%'), explain: `Untung = ${rp(jual - beli)}. Persentase = untung ÷ harga beli = ${rp(jual - beli)} ÷ ${rp(beli)} = ${p}%. (Pembaginya harga BELI.)` };
  },
  (r) => {
    const a = int(r, 12, 49), b = int(r, 11, 29), c0 = int(r, 50, 400);
    const ans = a * b - c0;
    const c = numChoices(r, ans, [a * b + c0, a * (b - c0 / 100), ans + 10, ans - 10, ans + 100]);
    return { sub: 'Hitung cepat', prompt: `${a} × ${b} − ${c0} = …`, ...c, explain: `Kerjakan perkalian dulu: ${a} × ${b} = ${a * b}. Lalu ${a * b} − ${c0} = ${ans}.` };
  },
];
export function hitung(r: Rng): Q {
  return { kind: 'hitung', ...pick(r, HITUNG)(r) };
}

// ---------------- LOGIKA ----------------
const KELOMPOK = ['peserta MT', 'lulusan S1', 'orang teliti', 'pekerja keras', 'staf gudang', 'anggota tim audit', 'penggemar bakso', 'pegawai tetap', 'pengguna Excel', 'pemimpin tim', 'penghuni lantai 3', 'pelari pagi', 'pemberani', 'pencinta kucing'];
const ORANG = ['Dimas', 'Rudi', 'Sinta', 'Bayu', 'Lina', 'Wati', 'Tono'];
const KLAUSA: [string, string][][] = [
  [['Pak Zainul muncul', 'Pak Zainul tidak muncul'], ['printer menyala sendiri', 'printer tidak menyala sendiri']],
  [['laporan dikirim tepat waktu', 'laporan tidak dikirim tepat waktu'], ['Bu Ratna tersenyum', 'Bu Ratna tidak tersenyum']],
  [['Suci lolos psikotes', 'Suci tidak lolos psikotes'], ['Suci mengikuti LGD', 'Suci tidak mengikuti LGD']],
  [['stok habis', 'stok tidak habis'], ['barang dipesan ulang', 'barang tidak dipesan ulang']],
  [['listrik padam', 'listrik tidak padam'], ['genset menyala', 'genset tidak menyala']],
  [['Dimas lembur', 'Dimas tidak lembur'], ['Dimas makan bakso', 'Dimas tidak makan bakso']],
  [['hujan deras', 'tidak hujan deras'], ['gudang belakang tergenang', 'gudang belakang tidak tergenang']],
];
const TDK = 'Tidak dapat ditarik kesimpulan';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Kalimat untuk pernyataan kategoris. */
function say(s: Stmt, N: string[], x: string): string {
  switch (s.t) {
    case 'all': return `Semua ${N[s.a]} adalah ${N[s.b]}.`;
    case 'no': return `Tidak ada ${N[s.a]} yang merupakan ${N[s.b]}.`;
    case 'some': return `Sebagian ${N[s.a]} adalah ${N[s.b]}.`;
    case 'somenot': return `Sebagian ${N[s.a]} bukan ${N[s.b]}.`;
    case 'is': return `${x} adalah ${N[s.a]}.`;
    case 'isnot': return `${x} bukan ${N[s.a]}.`;
    default: return '';
  }
}

type Form = { premises: Stmt[]; correct: Stmt | null; wrong: Stmt[]; why: string };
const A = 0, B = 1, C = 2;
const FORMS: Form[] = [
  { premises: [{ t: 'all', a: A, b: B }, { t: 'all', a: B, b: C }], correct: { t: 'all', a: A, b: C }, wrong: [{ t: 'all', a: C, b: A }, { t: 'no', a: A, b: C }, { t: 'somenot', a: A, b: C }],
    why: 'A ⊂ B dan B ⊂ C, maka A pasti di dalam C: Semua A adalah C. Kebalikannya (semua C adalah A) belum tentu.' },
  { premises: [{ t: 'all', a: A, b: B }, { t: 'is', a: A }], correct: { t: 'is', a: B }, wrong: [{ t: 'isnot', a: B }, { t: 'isnot', a: A }, { t: 'all', a: B, b: A }],
    why: 'x termasuk A, dan semua A termasuk B, jadi x pasti termasuk B.' },
  { premises: [{ t: 'all', a: A, b: B }, { t: 'isnot', a: B }], correct: { t: 'isnot', a: A }, wrong: [{ t: 'is', a: A }, { t: 'is', a: B }, { t: 'all', a: B, b: A }],
    why: 'Kalau x termasuk A, ia pasti termasuk B. Karena x bukan B, x pasti bukan A.' },
  { premises: [{ t: 'all', a: A, b: B }, { t: 'is', a: B }], correct: null, wrong: [{ t: 'is', a: A }, { t: 'isnot', a: A }, { t: 'all', a: B, b: A }, { t: 'somenot', a: A, b: B }],
    why: 'x termasuk B, tetapi B lebih luas dari A. x bisa termasuk A, bisa juga tidak. Jadi tidak dapat disimpulkan. Ini jebakan paling sering!' },
  { premises: [{ t: 'no', a: A, b: B }, { t: 'is', a: A }], correct: { t: 'isnot', a: B }, wrong: [{ t: 'is', a: B }, { t: 'isnot', a: A }, { t: 'all', a: B, b: A }],
    why: 'A dan B tidak beririsan sama sekali. x termasuk A, maka x pasti bukan B.' },
  { premises: [{ t: 'some', a: A, b: B }, { t: 'all', a: B, b: C }], correct: { t: 'some', a: A, b: C }, wrong: [{ t: 'all', a: A, b: C }, { t: 'no', a: A, b: C }, { t: 'all', a: C, b: A }],
    why: 'Ada A yang termasuk B, dan semua B termasuk C, jadi A yang itu pasti juga C: Sebagian A adalah C.' },
  { premises: [{ t: 'all', a: A, b: B }, { t: 'no', a: B, b: C }], correct: { t: 'no', a: A, b: C }, wrong: [{ t: 'some', a: A, b: C }, { t: 'all', a: A, b: C }, { t: 'all', a: C, b: B }],
    why: 'A di dalam B, sedangkan B tidak beririsan dengan C. Maka A juga tidak beririsan dengan C.' },
  { premises: [{ t: 'some', a: A, b: B }, { t: 'some', a: B, b: C }], correct: null, wrong: [{ t: 'some', a: A, b: C }, { t: 'all', a: A, b: C }, { t: 'no', a: A, b: C }, { t: 'some', a: C, b: A }],
    why: 'Dua kalimat "sebagian" tidak mengikat A dengan C. Bisa beririsan, bisa tidak. Tidak dapat disimpulkan.' },
  { premises: [{ t: 'no', a: A, b: B }, { t: 'all', a: C, b: A }], correct: { t: 'no', a: C, b: B }, wrong: [{ t: 'some', a: C, b: B }, { t: 'all', a: B, b: C }, { t: 'all', a: A, b: C }],
    why: 'C di dalam A, dan A tidak beririsan dengan B. Maka C juga tidak beririsan dengan B.' },
];

export function logika(r: Rng): Q {
  if (r() < 0.4) {
    // jika–maka
    const [[p, np], [q, nq]] = pick(r, KLAUSA);
    const kind = int(r, 0, 3); // 0 MP, 1 MT, 2 menegaskan konsekuen, 3 menyangkal anteseden
    const fact = [p, nq, q, np][kind];
    const ans = [q, np, TDK, TDK][kind];
    const why = [
      `Jika P maka Q; P terjadi → Q pasti terjadi (modus ponens). Jadi: ${cap(q)}.`,
      `Jika P maka Q; Q tidak terjadi → P pasti tidak terjadi (modus tollens). Jadi: ${cap(np)}.`,
      `Q terjadi belum tentu karena P; bisa ada sebab lain. Tidak dapat disimpulkan (jebakan "menegaskan akibat").`,
      `P tidak terjadi belum tentu Q tidak terjadi; Q bisa terjadi karena sebab lain. Tidak dapat disimpulkan.`,
    ][kind];
    const factF = ([{ t: 'fact', p: 0, v: true }, { t: 'fact', p: 1, v: false }, { t: 'fact', p: 1, v: true }, { t: 'fact', p: 0, v: false }] as Stmt[])[kind];
    // tiga fakta lain (yang sudah disebut di soal dibuang) + satu pengecoh jika–maka + "tidak dapat disimpulkan"
    const facts: [string, Stmt][] = [
      [cap(q), { t: 'fact', p: 1, v: true }], [cap(nq), { t: 'fact', p: 1, v: false }],
      [cap(p), { t: 'fact', p: 0, v: true }], [cap(np), { t: 'fact', p: 0, v: false }],
    ];
    const items: [string, Stmt | null][] = [
      ...facts.filter(([t]) => t !== cap(fact)),
      // pengecoh berbentuk "jika–maka" yang tidak pernah pasti benar untuk jenis soal ini
      ([
        [`Jika ${p}, maka ${nq}`, { t: 'if', p: 0, q: 1, qv: false }],
        [`Jika ${np}, maka ${q}`, { t: 'if', p: 0, q: 1, pv: false }],
        [`Jika ${q}, maka ${p}`, { t: 'if', p: 1, q: 0 }],
        [`Jika ${q}, maka ${p}`, { t: 'if', p: 1, q: 0 }],
      ] as [string, Stmt][])[kind],
      [TDK, null],
    ];
    const mixed = shuffle(r, items);
    return {
      kind: 'logika', sub: 'Jika–maka', prompt: `Jika ${p}, maka ${q}.\n${cap(fact)}.\n\nKesimpulan yang pasti benar:`,
      options: mixed.map((x) => x[0]), answer: mixed.findIndex((x) => x[0] === (ans === TDK ? TDK : cap(ans))), explain: why,
      logic: { premises: [{ t: 'if', p: 0, q: 1 }, factF], options: mixed.map((x) => x[1]) },
    };
  }
  const f = pick(r, FORMS);
  const N = sample(r, KELOMPOK, 3), x = pick(r, ORANG);
  const all: (Stmt | null)[] = shuffle(r, f.correct ? [f.correct, ...sample(r, f.wrong, 3), null] : [...sample(r, f.wrong, 4), null]);
  const text = (s: Stmt | null) => (s ? say(s, N, x).replace(/\.$/, '') : TDK);
  const why = cap(f.why.replace(/\bx\b/g, x).replace(/\bA\b/g, N[0]).replace(/\bB\b/g, N[1]).replace(/\bC\b/g, N[2]));
  return {
    kind: 'logika', sub: 'Silogisme',
    prompt: f.premises.map((s) => say(s, N, x)).join('\n') + '\n\nKesimpulan yang pasti benar:',
    options: all.map(text), answer: all.indexOf(f.correct), explain: why,
    logic: { premises: f.premises, options: all },
  };
}

// ---------------- VERBAL ----------------
export function verbal(r: Rng): Q {
  const t = int(r, 0, 2);
  if (t === 0) {
    const [w, s] = pick(r, SINONIM);
    const c = choices(r, s, SINONIM.map((x) => x[1]).filter((x) => x !== s));
    return { kind: 'verbal', sub: 'Sinonim', prompt: `Padanan kata (sinonim) dari\n${w.toUpperCase()}`, ...c, explain: `${cap(w)} = ${s}.` };
  }
  if (t === 1) {
    const [w, a] = pick(r, ANTONIM);
    const c = choices(r, a, ANTONIM.flat().filter((x) => x !== a && x !== w));
    return { kind: 'verbal', sub: 'Antonim', prompt: `Lawan kata (antonim) dari\n${w.toUpperCase()}`, ...c, explain: `${cap(w)} lawannya ${a}.` };
  }
  const [a, b, cc, d] = pick(r, ANALOGI);
  const c = choices(r, d, ANALOGI.map((x) => x[3]).filter((x) => x !== d));
  return { kind: 'verbal', sub: 'Analogi', prompt: `${a.toUpperCase()} : ${b.toUpperCase()} = ${cc.toUpperCase()} : …`, ...c, explain: `Hubungan ${a} dengan ${b} sama dengan hubungan ${cc} dengan ${d}.` };
}

const GEN: Record<Kind, (r: Rng) => Q> = { deret, hitung, logika, verbal };

/** Satu set soal tanpa duplikat. kinds kosong = campuran semua jenis. */
export function makeSet(seed: number, kind: Kind | 'campur', n: number): Q[] {
  const r = rng(seed);
  const out: Q[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < n && guard++ < n * 40) {
    const k = kind === 'campur' ? KINDS[out.length % KINDS.length] : kind;
    const q = GEN[k](r);
    if (seen.has(q.prompt)) continue;
    seen.add(q.prompt);
    out.push(q);
  }
  return kind === 'campur' ? shuffle(r, out) : out;
}

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];
