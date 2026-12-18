# 👻 Jalur MT — Seleksi Terakhir

**Game web latihan seleksi Management Trainee (MT).** Psikotes kilat, tes Kraepelin, dan simulasi in-tray, ditemani asesor tamu yang sudah meninggal tapi masih rajin masuk kerja.

▶️ **Main sekarang: https://jalur-mt.expo.app** · gratis, tanpa daftar, jalan di browser HP

Author : Zainul - Engineer PT. Elmecon Multikencana

<p align="center">
  <img src="docs/hero-zainul-asesor.png" width="420" alt="Pak Zainul muncul sebagai asesor tamu, Suci ketakutan" />
</p>

<p align="center">
  <img src="docs/banner.png" alt="Cuplikan layar Jalur MT" />
</p>

> Lanjutan dari [Sel Rahasia](https://github.com/Keyzoo0/sel-rahasia), game belajar Excel. Tokoh, perusahaan, dan semua nama di dalam game ini fiktif.

## Daftar isi

- [Ceritanya](#ceritanya)
- [Modul latihan](#modul-latihan)
- [Psikotes Kilat](#psikotes-kilat)
- [Tes Kraepelin](#tes-kraepelin)
- [Meja Penuh Memo (in-tray)](#meja-penuh-memo-in-tray)
- [Tangkapan layar](#tangkapan-layar)
- [Menjalankan di komputer](#menjalankan-di-komputer)
- [Struktur proyek](#struktur-proyek)
- [Pengujian](#pengujian)
- [Build & deploy](#build--deploy)

## Ceritanya

Enam bulan setelah closing terakhir, **Suci Maharani** sudah jadi Kepala Data di PT Sentosa Abadi. Lalu Sentosa Abadi Group membuka program Management Trainee, dan Suci mendaftar.

Masalahnya, printer di pojok tiba-tiba menyala sendiri dan mencetak *Formulir Penilaian Peserta*. Asesor tamunya ternyata **Pak Zainul**, mantan bos yang sudah "cuti tahunan abadi". Di alam sana tidak ada Excel, jadi ia bosan dan mendaftar jadi asesor.

| Tokoh | Peran |
|---|---|
| Suci Maharani | Peserta MT (kamu) |
| Pak Zainul 👻 | Asesor tamu dari alam lain. Menilai "secara objektif, dengan mata merah yang tidak pernah berkedip" |
| Bu Ratna | Kepala HRD, pemegang seleksi |
| Dimas | Pengawas tes komputer |

## Modul latihan

| Modul | Isi | Status |
|---|---|---|
| 1. Psikotes Kilat | Deret angka, hitungan, logika, verbal, simulasi campuran, dan tes Kraepelin | ✅ |
| 2. Meja Penuh Memo | Simulasi in-tray: 13 memo dalam 12 menit sebagai Pjs. Kepala Cabang | ✅ |
| 3. Diskusi Kelompok (LGD) | | segera |
| 4. Wawancara STAR | | segera |

Fitur umum:

- Skor terbaik, riwayat 40 percobaan terakhir, dan rantai latihan harian tersimpan di perangkat (tanpa akun, tanpa internet setelah dimuat).
- Suara dan getar bisa dimatikan. Getar memakai `navigator.vibrate` di browser HP.
- Dirancang untuk layar 360 dp (Samsung A32) dan bisa dipasang sebagai PWA.

## Psikotes Kilat

Soal **dibuat otomatis setiap kali dimainkan**, jadi tidak akan habis. Setiap soal punya 5 pilihan (A–E) dan pembahasan.

| Tes | Jumlah | Waktu | Contoh |
|---|---|---|---|
| Deret Angka | 10 | 7,5 menit | aritmetika, geometri, selisih bertingkat, dua deret berselang, kuadrat, Fibonacci, operasi bergantian |
| Hitungan | 10 | 10 menit | diskon, kenaikan gaji, kecepatan, kerja bersama, perbandingan, rata-rata, untung-rugi |
| Logika | 10 | 8 menit | silogisme kategoris dan jika–maka (modus ponens, modus tollens, dan dua jebakan klasiknya) |
| Verbal | 10 | 4 menit | sinonim, antonim, analogi |
| Simulasi Psikotes | 20 | 15 menit | campuran semua jenis |

Soal bisa dilompati dan dikerjakan dalam urutan bebas. Kalau waktu habis, jawaban dikumpulkan otomatis. Saat waktu tinggal 20%, Pak Zainul mulai muncul.

**Kunci jawaban logika dibuktikan, bukan ditebak.** Pengujian memeriksa setiap soal logika dengan *model checking*: semua kemungkinan diagram Venn untuk tiga kelompok dan semua nilai benar/salah untuk dua pernyataan. Hasilnya, tepat satu pilihan harus pasti benar, atau tidak ada sama sekali bila kuncinya "Tidak dapat ditarik kesimpulan". Pemeriksaan ini sempat menemukan bug: pengecoh "jika Q maka P" ternyata ikut benar pada soal modus tollens.

## Tes Kraepelin

Versi singkat tes koran: **10 lajur × 15 detik**. Jumlahkan dua angka yang disorot dan ketik angka satuannya (7 + 8 = 15 → ketik 5). Tiap 15 detik muncul aba-aba **PINDAH!**. Seperti tes aslinya, selama tes tidak ada tanda benar/salah.

Hasilnya dinilai dari empat aspek klasik, lengkap dengan grafik kerja per lajur:

| Aspek | Cara hitung |
|---|---|
| Kecepatan | rata-rata jawaban per lajur |
| Ketelitian | persentase jawaban benar |
| Keajegan | seberapa rata jumlah jawaban antarlajur |
| Ketahanan | rata-rata separuh akhir dibanding separuh awal |

## Meja Penuh Memo (in-tray)

> *Jumat, 15.30. Pak Hendra, Kepala Cabang Bekasi, mendadak dirawat. Kamu ditunjuk sebagai Pjs. Kepala Cabang sampai Senin. Kantor tutup pukul 17.00 dan kamu tidak bisa dihubungi selama akhir pekan.*

Ada 13 memo dan waktunya 12 menit. Untuk setiap memo, pilih satu dari empat tindakan spesifik:

| Kategori | Kapan tepat |
|---|---|
| ⚡ Kerjakan sendiri | mendesak dan hanya pimpinan yang berwenang (persetujuan biaya, gratifikasi, pelanggan besar yang mengancam pindah) |
| 👥 Delegasikan | ada orang yang lebih tepat, lengkap dengan wewenangnya |
| 📅 Jadwalkan | penting tapi tidak mendesak hari ini |
| 🗄 Abaikan / arsip | tidak penting dan tidak mendesak |

Ada jebakan juga: tanda tangan atas nama atasan, parsel dari vendor yang sedang ikut tender, spam berhadiah, dan memo dari Pak Zainul yang minta dibelikan kopi tubruk.

Setiap tindakan diberi skor 0–3 beserta alasannya. Skor akhir dirinci per kompetensi *assessment center*:

- Perencanaan & prioritas
- Delegasi & pemberdayaan
- Pengambilan keputusan
- Integritas
- Orientasi pelanggan

Kamu juga mendapat analisis pola keputusan, misalnya apakah kamu cenderung mengerjakan semuanya sendiri.

## Tangkapan layar

| | | |
|---|---|---|
| <img src="docs/screenshots/01-beranda.png" width="240" /> | <img src="docs/screenshots/04-soal-logika.png" width="240" /> | <img src="docs/screenshots/05-pembahasan.png" width="240" /> |
| Beranda | Soal logika | Pembahasan |
| <img src="docs/screenshots/06-kraepelin.png" width="240" /> | <img src="docs/screenshots/07-kraepelin-hasil.png" width="240" /> | <img src="docs/screenshots/09-memo-vendor.png" width="240" /> |
| Tes Kraepelin | Hasil Kraepelin | Memo jebakan gratifikasi |
| <img src="docs/screenshots/10-memo-meja.png" width="240" /> | <img src="docs/screenshots/11-memo-hasil.png" width="240" /> | <img src="docs/screenshots/03-menu-psikotes.png" width="240" /> |
| Meja memo | Hasil per kompetensi | Menu psikotes |

## Menjalankan di komputer

Butuh Node.js 20+.

```bash
git clone https://github.com/Keyzoo0/jalur-mt.git
cd jalur-mt
npm install
npx expo start --web
```

## Struktur proyek

```
App.tsx                 alur layar (prolog → beranda → modul)
src/engine/psikotes.ts  generator soal deret, hitungan, logika, verbal
src/engine/kraepelin.ts lajur angka + penilaian 4 aspek
src/engine/rng.ts       pengacak dengan seed (hasil bisa diulang)
src/data/memos.ts       13 memo in-tray, skor, kompetensi
src/data/verbal.ts      bank kata sinonim, antonim, analogi
src/data/cast.ts        tokoh, naskah dialog, komentar Zainul
src/screens/            Story, Home, Quiz, Kraepelin, Memo
src/ui/                 Avatar (digambar dari View), kit, parts
tests/engine.test.ts    pengujian mesin soal & penilaian
Program/                skrip Python: efek suara, pelengkap PWA
```

## Pengujian

```bash
npm test          # 6 pengujian
npx tsc --noEmit  # cek tipe
npx expo lint
```

Yang diuji:

- **4.000+ soal acak:** selalu 5 pilihan berbeda, kunci A–E, dan tidak ada teks `NaN`/`undefined`.
- **Soal logika:** kunci jawaban dibuktikan lewat model checking.
- **Deret angka:** pembahasan selalu menyebut angka jawaban.
- **Seed:** seed sama menghasilkan soal sama, dan posisi kunci tersebar merata di A–E.
- **Kraepelin:** kunci jawaban dan penilaian empat aspek.
- **Memo:** tepat satu tindakan terbaik per memo, dan kategori terbaiknya beragam.
- **Penyimpanan:** skor terbaik dan rantai latihan harian.

Selain itu, game dimainkan otomatis dengan Edge headless di 360×780:

- prolog;
- satu tes psikotes penuh;
- Kraepelin 10 lajur penuh (140 jawaban, 13 sengaja salah, tercatat tepat 13);
- 13 memo (2 sengaja tidak optimal, skor tepat 36/39).

Tidak ada error konsol.

## Build & deploy

```bash
npm run build:web                 # expo export + manifest PWA & ikon
eas deploy --prod                 # EAS Hosting (gratis)
```

---

Author : Zainul - Engineer PT. Elmecon Multikencana
