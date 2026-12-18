// Tes Kraepelin (tes koran) versi singkat: jumlahkan dua angka bertetangga, tulis satuannya.
// Penilaian mengikuti 4 aspek klasik: kecepatan, ketelitian, keajegan, ketahanan.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { int, rng } from './rng';

export const LAJUR = 10;
export const DETIK_PER_LAJUR = 15;
export const DIGIT_PER_LAJUR = 60; // lebih banyak dari yang mungkin dikerjakan dalam 15 detik

export function makeColumns(seed: number, n = LAJUR, len = DIGIT_PER_LAJUR): number[][] {
  const r = rng(seed);
  return Array.from({ length: n }, () => Array.from({ length: len }, () => int(r, 1, 9)));
}
/** Jawaban benar untuk pasangan ke-i (angka i dan i+1). */
export const keyAt = (col: number[], i: number) => (col[i] + col[i + 1]) % 10;

export type Lajur = { done: number; wrong: number };
export type KraepScore = {
  total: number; wrong: number;
  speed: number; // rata-rata jawaban per lajur
  accuracy: number; // 0..1
  steadiness: number; // 0..1, makin rata makin tinggi
  endurance: number; // selisih rata-rata separuh akhir − separuh awal
  score: number; // 0..1 gabungan
  verdict: { speed: string; accuracy: string; steadiness: string; endurance: string };
};

export function scoreKraepelin(lajur: Lajur[]): KraepScore {
  const n = Math.max(1, lajur.length);
  const counts = lajur.map((l) => l.done);
  const total = counts.reduce((a, b) => a + b, 0);
  const wrong = lajur.reduce((a, l) => a + l.wrong, 0);
  const speed = total / n;
  const accuracy = total ? (total - wrong) / total : 0;
  const range = counts.length ? Math.max(...counts) - Math.min(...counts) : 0;
  const steadiness = speed > 0 ? Math.max(0, 1 - range / Math.max(speed, 1)) : 0;
  const half = Math.floor(counts.length / 2);
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const endurance = avg(counts.slice(half)) - avg(counts.slice(0, half));
  // 15 detik: ±12 jawaban per lajur sudah tergolong cepat di HP
  const speedN = Math.min(1, speed / 12);
  const endN = Math.max(0, Math.min(1, 0.6 + endurance / 6));
  const score = total ? 0.35 * speedN + 0.35 * accuracy + 0.15 * steadiness + 0.15 * endN : 0;
  return {
    total, wrong, speed, accuracy, steadiness, endurance, score,
    verdict: {
      speed: speed >= 10 ? 'Cepat' : speed >= 7 ? 'Sedang' : 'Perlu dilatih',
      accuracy: accuracy >= 0.95 ? 'Sangat teliti' : accuracy >= 0.88 ? 'Teliti' : 'Banyak salah',
      steadiness: steadiness >= 0.6 ? 'Stabil' : steadiness >= 0.35 ? 'Cukup stabil' : 'Naik-turun',
      endurance: endurance >= 0 ? 'Bertahan / meningkat' : endurance > -2 ? 'Sedikit menurun' : 'Cepat lelah',
    },
  };
}
