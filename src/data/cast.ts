// Tokoh, parser dialog ringkas, dan naskah cerita Jalur MT. Semua tokoh & perusahaan fiktif.
// Author : Zainul - Engineer PT. Elmecon Multikencana

export type Who = 'zainul' | 'ratna' | 'dimas' | 'jaya' | 'suci' | 'narasi';
export type Fx = 'scare' | 'flicker';
export type Line =
  | { who: Who; text: string; fx?: Fx }
  | { who: 'suci'; options: [string, string]; replies: [Line, Line] };

/** 'z:teks' Zainul, 'Z:' Zainul + kejutan, r Ratna, d Dimas, j Jaya, s Suci, n narasi, N narasi + lampu berkedip.
 *  Pilihan: ['pilihan A', 'pilihan B', 'r:balasan A', 'r:balasan B']. */
export type Src = string | [string, string, string, string];
const WHO: Record<string, Who> = { z: 'zainul', Z: 'zainul', r: 'ratna', d: 'dimas', j: 'jaya', s: 'suci', n: 'narasi', N: 'narasi' };

export function line(src: string): Line {
  const m = /^([zZrdjsnN]):\s?([\s\S]*)$/.exec(src);
  if (!m) return { who: 'narasi', text: src };
  const fx: Fx | undefined = m[1] === 'Z' ? 'scare' : m[1] === 'N' ? 'flicker' : undefined;
  return fx ? { who: WHO[m[1]], text: m[2], fx } : { who: WHO[m[1]], text: m[2] };
}
export const lines = (xs: Src[]): Line[] =>
  xs.map((x) => (typeof x === 'string' ? line(x) : { who: 'suci', options: [x[0], x[1]], replies: [line(x[2]), line(x[3])] }));

export const PLAYER = 'Suci Maharani';

export const CAST: Record<Who, { name: string; color: string; role: string }> = {
  zainul: { name: 'Pak Zainul', color: '#7FE3D4', role: 'Asesor tamu (dari alam lain)' },
  ratna: { name: 'Bu Ratna', color: '#E8833A', role: 'Kepala HRD' },
  dimas: { name: 'Dimas', color: '#3A8DE8', role: 'Pengawas tes komputer' },
  jaya: { name: 'Pak Jaya', color: '#B08A5C', role: 'Penjaga ruang ujian' },
  suci: { name: 'Suci', color: '#2BC37A', role: 'Peserta MT (kamu)' },
  narasi: { name: '', color: '#777', role: '' },
};

export const PROLOG: Line[] = lines([
  'N:Enam bulan setelah closing terakhir. Gudang PT Sentosa Abadi sudah rapi. Lampunya tidak kedip lagi. Kebanyakan.',
  'n:Suci Maharani kini Kepala Data. Pagi ini ada pengumuman: Sentosa Abadi Group membuka program Management Trainee.',
  'r:Suci, kamu daftar MT, ya. Saya yang pegang seleksinya. Tahapannya: psikotes, in-tray, diskusi kelompok, wawancara.',
  ['Siap, Bu. Saya daftar!', 'Bu, psikotes itu yang disuruh gambar pohon?', 'r:Bagus. Persiapkan dirimu. Asesor tamunya... agak istimewa.', 'r:Itu salah satunya. Tapi yang lebih berat: asesor tamunya.'],
  'N:Lampu berkedip. Printer di pojok menyala sendiri. Kali ini yang tercetak: FORMULIR PENILAIAN PESERTA.',
  'Z:SUCI... MAHARANI...',
  's:PAK ZAINUL?! Bapak kan sudah cuti tahunan abadi!',
  'z:Cuti abadi itu membosankan. Di alam sana tidak ada Excel. Jadi saya mendaftar jadi asesor tamu.',
  'z:Saya akan menilai kamu. Secara objektif. Dengan mata merah saya yang tidak pernah berkedip.',
  'd:(dari balik monitor) Saya Dimas, pengawas tes komputer. Kalau layarnya tiba-tiba ada wajah... itu bukan bug.',
  'z:Latihan dulu. Psikotes untuk otak. Meja memo untuk mental. Mulai.',
]);

export const PSI_INTRO: Line[] = lines([
  'd:Ruang tes komputer. AC terlalu dingin, kursi berderit. Standar psikotes nasional.',
  'z:Psikotes bukan soal pintar, Suci. Ini soal TEPAT dan CEPAT. Persis seperti dulu saya lupa save. Cepat, tapi tidak tepat.',
  'd:Tips: jangan terpaku di satu soal. Lewati, nanti kembali. Waktu itu musuh, bukan Pak Zainul. Pak Zainul cuma... teman musuh.',
]);

export const KRAEP_INTRO: Line[] = lines([
  'r:Ini tes Kraepelin, orang sering menyebutnya tes koran. Jumlahkan dua angka bertetangga, tulis angka satuannya saja.',
  'r:Contoh: 7 dan 8 jumlahnya 15, jadi jawabanmu 5. Tiap 15 detik ada aba-aba PINDAH, langsung ke lajur berikutnya.',
  'z:Yang dinilai: kecepatan, ketelitian, keajegan, dan ketahanan. Seperti hantu yang baik: konsisten menghantui sampai subuh.',
]);

export const MEMO_INTRO: Line[] = lines([
  'r:Ini simulasi in-tray, salah satu alat assessment center. Kamu jadi pejabat sementara dan mejamu penuh memo.',
  'r:Untuk setiap memo pilih: tangani sendiri sekarang, delegasikan ke orang yang tepat, jadwalkan, atau arsipkan.',
  'z:Saya dulu memutuskan semuanya sendiri. Hasilnya? Saya meninggal di meja kerja. Belajarlah mendelegasikan, Suci.',
  'r:Waktumu terbatas. Memo yang belum disentuh saat waktu habis dianggap terlewat. Baca dengan teliti, ada jebakan.',
]);

/** Komentar Zainul sesuai nilai (0..1). */
export function zainulSays(r: number): string {
  if (r >= 0.9) return 'Sempurna. Saya sampai lupa menakut-nakutimu. Ini pujian langka dari alam baka.';
  if (r >= 0.75) return 'Bagus. Asesor manusia pasti meloloskanmu. Asesor hantu juga, tapi sambil cemberut.';
  if (r >= 0.6) return 'Lumayan. Lolos tipis. Seperti saya dulu lolos dari tilang: tipis dan penuh doa.';
  if (r >= 0.4) return 'Belum aman. Ulangi lagi. Saya punya waktu. Selamanya.';
  return 'Hihihi... ini lebih seram dari wajah saya. Baca pembahasannya, lalu coba lagi.';
}
