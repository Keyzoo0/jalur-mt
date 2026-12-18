// Simpan progres di perangkat (tanpa internet, tanpa akun).
// Author : Zainul - Engineer PT. Elmecon Multikencana
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Run = { k: string; score: number; at: string };
export type Save = {
  sound: boolean; vibrate: boolean; prolog: boolean;
  seen: Record<string, boolean>; // intro tiap modul sudah ditonton
  best: Record<string, number>; // skor terbaik 0..1 per tes
  runs: Run[]; // 40 percobaan terakhir
  days: string[]; // tanggal latihan (YYYY-MM-DD), untuk rantai harian
};
const KEY = 'jalurmt.v1';
export const EMPTY: Save = { sound: true, vibrate: true, prolog: false, seen: {}, best: {}, runs: [], days: [] };

export async function load(): Promise<Save> {
  try { const raw = await AsyncStorage.getItem(KEY); return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY; }
  catch { return EMPTY; }
}
export function persist(s: Save) { AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {}); }

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Catat hasil satu tes: skor terbaik, riwayat, dan hari latihan. */
export function record(s: Save, k: string, score: number, now = new Date()): Save {
  const d = today(now);
  return {
    ...s,
    best: { ...s.best, [k]: Math.max(s.best[k] ?? 0, score) },
    runs: [...s.runs, { k, score, at: d }].slice(-40),
    days: s.days.includes(d) ? s.days : [...s.days, d].slice(-60),
  };
}

/** Berapa hari berturut-turut sampai hari ini (atau kemarin) ada latihan. */
export function streak(days: string[], now = new Date()): number {
  const set = new Set(days);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
