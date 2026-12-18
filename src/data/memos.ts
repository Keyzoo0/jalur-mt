// Simulasi in-tray "Meja Penuh Memo". Semua nama orang & perusahaan fiktif.
// Tiap memo punya 4 tindakan (satu per kategori). Skor tindakan 0–3, ditambah alasannya.
// Author : Zainul - Engineer PT. Elmecon Multikencana

export type Cat = 'K' | 'D' | 'J' | 'A';
export const CATS: Record<Cat, { label: string; color: string; icon: string }> = {
  K: { label: 'Kerjakan sendiri', color: '#E5484D', icon: '⚡' },
  D: { label: 'Delegasikan', color: '#3A8DE8', icon: '👥' },
  J: { label: 'Jadwalkan', color: '#F5B83D', icon: '📅' },
  A: { label: 'Abaikan / arsip', color: '#6B7A72', icon: '🗄' },
};

export type Comp = 'prioritas' | 'delegasi' | 'keputusan' | 'integritas' | 'pelanggan';
export const COMPS: Record<Comp, string> = {
  prioritas: 'Perencanaan & prioritas',
  delegasi: 'Delegasi & pemberdayaan',
  keputusan: 'Pengambilan keputusan',
  integritas: 'Integritas',
  pelanggan: 'Orientasi pelanggan',
};

export type Opt = { cat: Cat; text: string; score: 0 | 1 | 2 | 3; why: string };
export type Memo = { id: string; from: string; role: string; time: string; subject: string; body: string; tags: Comp[]; opts: [Opt, Opt, Opt, Opt] };

export const SCENARIO = {
  title: 'Jumat, 15.30 — Cabang Bekasi',
  text: 'Pak Hendra, Kepala Cabang Bekasi, mendadak dirawat di rumah sakit. Kamu ditunjuk sebagai Pjs. Kepala Cabang sampai Senin. Kantor tutup pukul 17.00 dan kamu tidak bisa dihubungi selama akhir pekan. Di meja ada 13 memo. Putuskan tindakan untuk masing-masing.',
  minutes: 12,
};

export const TEAM: { name: string; role: string }[] = [
  { name: 'Bagus', role: 'Supervisor Gudang & Logistik' },
  { name: 'Rina', role: 'Supervisor Layanan Pelanggan' },
  { name: 'Wulan', role: 'Staf Keuangan & Admin' },
  { name: 'Pak Jaya', role: 'Satpam & Urusan Umum' },
  { name: 'Dimas', role: 'IT (melayani 3 cabang)' },
  { name: 'Bu Ratna', role: 'HRD Kantor Pusat' },
];

const o = (cat: Cat, score: Opt['score'], text: string, why: string): Opt => ({ cat, text, score, why });

export const MEMOS: Memo[] = [
  {
    id: 'm1', from: 'Bagus', role: 'Supervisor Gudang', time: '15.05', subject: 'Truk mogok, kiriman besok terancam',
    body: 'Bu, truk B 9123 mogok di tol. Kiriman 120 karton untuk Toko Makmur Jaya besok pukul 07.00 terancam telat. Ada truk sewa harian Rp1,2 juta, tapi batas persetujuan saya cuma Rp1 juta. Mohon keputusan sebelum 16.30 supaya truknya masih bisa dipesan.',
    tags: ['keputusan', 'pelanggan'],
    opts: [
      o('K', 3, 'Setujui sewa truk sekarang dan minta Bagus memastikan jadwal ke Toko Makmur Jaya.', 'Keputusan di luar wewenang Bagus, waktunya mepet, dan biayanya kecil dibanding risiko kehilangan pelanggan. Ini memang tugas Pjs.'),
      o('D', 1, 'Minta Bagus memutuskan sendiri, "pokoknya beres".', 'Bagus tidak punya wewenang di atas Rp1 juta. Mendelegasikan tanpa wewenang = membiarkan dia terjebak.'),
      o('J', 0, 'Bahas di rapat Senin.', 'Kirimannya besok pagi. Senin sudah terlambat.'),
      o('A', 0, 'Arsipkan. Truk mogok urusan bengkel.', 'Pelanggan besar bisa batal order. Ini justru memo paling mendesak.'),
    ],
  },
  {
    id: 'm2', from: 'Toko Makmur Jaya', role: 'Pelanggan (email)', time: '15.12', subject: 'Komplain: kiriman kurang 5 karton',
    body: 'Kiriman hari Rabu kurang 5 karton. Sudah dua kali bulan ini. Kalau minggu ini tidak beres, order bulan depan kami alihkan ke distributor lain. — Pak Liong, pemilik',
    tags: ['pelanggan', 'keputusan'],
    opts: [
      o('K', 3, 'Telepon Pak Liong sekarang, minta maaf, janjikan 5 karton ikut truk besok pagi (lihat memo truk).', 'Pelanggan besar mengancam pindah, dan masalahnya bisa diselesaikan sekaligus dengan kiriman besok. Telepon langsung dari pimpinan menunjukkan keseriusan.'),
      o('D', 2, 'Minta Rina (CS) menelepon hari ini dan cek selisih stok dengan gudang.', 'Cukup baik, tapi ancaman pindah dari pelanggan besar sebaiknya dijawab langsung oleh pimpinan cabang.'),
      o('J', 0, 'Balas email hari Senin.', 'Pelanggan memberi tenggat "minggu ini". Senin sudah lewat.'),
      o('A', 0, 'Abaikan, nanti juga reda.', 'Komplain berulang yang diabaikan hampir pasti berujung kehilangan pelanggan.'),
    ],
  },
  {
    id: 'm3', from: 'Wulan', role: 'Keuangan', time: '15.20', subject: 'Laporan kas mingguan',
    body: 'Laporan kas mingguan wajib sampai di pusat Senin pukul 10.00. Data sudah 90%. Perlu dicek kepala cabang (±1 jam) lalu ditandatangani. Atau saya tanda tangan atas nama Ibu saja supaya cepat?',
    tags: ['prioritas', 'integritas'],
    opts: [
      o('K', 1, 'Cek dan tanda tangani sekarang juga.', 'Tidak salah, tapi menyita satu jam dari sisa waktu yang dibutuhkan untuk hal yang lebih mendesak. Tenggatnya masih Senin.'),
      o('D', 0, 'Ya, Wulan tanda tangan atas nama saya.', 'Tanda tangan atas nama orang lain tanpa kuasa resmi melanggar kontrol keuangan. Jebakan integritas.'),
      o('J', 3, 'Jadwalkan Senin 08.00: cek laporan, tanda tangan, kirim sebelum 10.00.', 'Tepat. Penting tapi tidak mendesak hari ini, dan waktunya cukup sebelum tenggat.'),
      o('A', 0, 'Abaikan, toh tiap minggu juga dikirim.', 'Laporan wajib ke pusat tidak boleh diabaikan.'),
    ],
  },
  {
    id: 'm4', from: 'PT Cahaya Kemasan', role: 'Vendor kardus', time: '15.25', subject: 'Tanda terima kasih 🎁',
    body: 'Ibu Pjs yang terhormat, sebagai tanda terima kasih kami kirimkan parsel dan voucher belanja Rp2 juta ke rumah Ibu. Semoga tender kardus bulan depan lancar ya 😊',
    tags: ['integritas'],
    opts: [
      o('K', 3, 'Balas sekarang: tolak dengan sopan, kembalikan bila sudah terkirim, laporkan ke atasan/kepatuhan.', 'Hadiah dari vendor yang sedang ikut tender = gratifikasi. Harus ditolak dan dilaporkan, dan itu tidak bisa didelegasikan.'),
      o('D', 0, 'Minta Pak Jaya menerima parselnya di pos satpam.', 'Sama saja dengan menerima gratifikasi, malah melibatkan orang lain.'),
      o('J', 0, 'Pikirkan lagi setelah tender selesai.', 'Kalau sudah diterima saat tender berjalan, kerusakannya sudah terjadi.'),
      o('A', 1, 'Diamkan saja, belum diterima juga.', 'Diam bisa dianggap setuju dan parsel tetap datang. Harus ada penolakan tertulis.'),
    ],
  },
  {
    id: 'm5', from: 'Pak Zainul', role: 'Memo yang tercetak sendiri', time: '15.27', subject: 'PERINTAH ATASAN (dari alam lain)',
    body: 'SUCI. Tolong belikan saya kopi tubruk. Saya tidak bisa minum, tapi saya kangen baunya. Taruh di meja pojok. Ini perintah. Hihihi.',
    tags: ['prioritas'],
    opts: [
      o('K', 0, 'Turun beli kopi sekarang.', 'Sisa waktumu satu setengah jam dan ada truk mogok. Kopi hantu bisa menunggu selamanya, secara harfiah.'),
      o('D', 1, 'Minta Pak Jaya yang membelikan.', 'Masih menyita waktu orang lain untuk hal yang tidak penting.'),
      o('J', 2, 'Senin pagi saja, sekalian beli kopi sendiri.', 'Baik hati dan tidak mengganggu prioritas. Pak Zainul pasti terharu.'),
      o('A', 3, 'Abaikan. Ia bukan atasanmu (dan bukan lagi penduduk dunia ini).', 'Tidak penting, tidak mendesak, tidak ada dasar wewenangnya. Pak Zainul: "Dingin sekali kamu... saya suka."'),
    ],
  },
  {
    id: 'm6', from: 'Dimas', role: 'IT', time: '15.30', subject: 'Server absensi mati Sabtu malam',
    body: 'Server absensi dimatikan Sabtu pukul 22.00–02.00 untuk pembaruan. Mohon semua staf shift malam diberi tahu supaya absen manual di buku satpam.',
    tags: ['delegasi'],
    opts: [
      o('K', 1, 'Tulis dan kirim pengumuman sendiri ke semua staf.', 'Bisa, tapi ini pekerjaan rutin yang cepat dan bisa dikerjakan staf admin.'),
      o('D', 3, 'Minta Wulan umumkan di grup staf hari ini dan Pak Jaya siapkan buku absen manual.', 'Tepat. Tugas jelas, orangnya tepat, dan dikerjakan sebelum akhir pekan.'),
      o('J', 0, 'Umumkan hari Senin.', 'Pemadaman Sabtu malam. Senin sudah terlambat.'),
      o('A', 0, 'Abaikan, toh cuma empat jam.', 'Staf shift malam tidak tercatat hadir, nanti jadi masalah gaji lembur.'),
    ],
  },
  {
    id: 'm7', from: 'Rina', role: 'Layanan Pelanggan', time: '15.35', subject: 'Ibu Hartati minta bertemu',
    body: 'Bu, pelanggan VIP Ibu Hartati (CV Sinar Rejeki) ingin bertemu kepala cabang untuk membahas kontrak tahun depan. Beliau mengusulkan Selasa atau Rabu.',
    tags: ['prioritas', 'pelanggan'],
    opts: [
      o('K', 1, 'Telepon beliau sekarang dan bahas kontraknya panjang lebar.', 'Peluang penting, tapi bukan untuk dibahas mendadak di sisa jam kerja Jumat tanpa persiapan.'),
      o('D', 1, 'Biar Rina saja yang menemui.', 'Pelanggan VIP meminta bertemu pimpinan. Mengutus bawahan bisa dianggap kurang menghargai.'),
      o('J', 3, 'Jadwalkan Selasa dan minta Rina mengonfirmasi serta menyiapkan data transaksi beliau.', 'Penting tapi tidak mendesak. Dijadwalkan dengan persiapan. Ini kerja kepala cabang yang baik.'),
      o('A', 0, 'Arsipkan, kontrak masih lama.', 'Mengabaikan pelanggan VIP adalah cara cepat kehilangan kontrak.'),
    ],
  },
  {
    id: 'm8', from: 'Bu Ratna', role: 'HRD Pusat', time: '15.40', subject: 'Penilaian kinerja ditutup Rabu',
    body: 'Penilaian kinerja enam staf cabang harus selesai di sistem paling lambat Rabu pukul 17.00. Mohon dinilai secara objektif.',
    tags: ['prioritas', 'integritas'],
    opts: [
      o('K', 1, 'Kerjakan sekarang semuanya.', 'Penilaian butuh waktu dan pertimbangan. Dikerjakan terburu-buru hari ini justru tidak objektif.'),
      o('D', 0, 'Minta Bagus menilai semua staf.', 'Menilai kinerja adalah tanggung jawab atasan langsung. Apalagi Bagus ikut dinilai.'),
      o('J', 3, 'Blok waktu Senin siang dan Selasa pagi untuk menilai dengan data.', 'Tepat. Penting, ada tenggat, dan perlu waktu fokus.'),
      o('A', 0, 'Abaikan, nanti sistem menutup sendiri.', 'Staf tidak mendapat penilaian. Merugikan mereka dan melanggar kebijakan.'),
    ],
  },
  {
    id: 'm9', from: 'Pak Jaya', role: 'Satpam', time: '15.42', subject: 'Lampu darurat tangga gudang mati',
    body: 'Lapor Bu, lampu darurat di tangga gudang mati sejak Rabu. Kalau listrik padam malam hari, tangganya gelap total. Teknisi langganan bisa datang sore ini.',
    tags: ['delegasi', 'keputusan'],
    opts: [
      o('K', 0, 'Ambil tangga dan ganti lampunya sendiri.', 'Bukan keahlianmu dan berbahaya. Pimpinan mengatur, bukan memanjat.'),
      o('D', 3, 'Minta Pak Jaya memanggil teknisi sore ini, biaya dari kas kecil, lapor kalau sudah beres.', 'Keselamatan kerja tidak boleh menunggu. Didelegasikan ke orang yang tepat, lengkap dengan wewenang biaya.'),
      o('J', 1, 'Jadwalkan perbaikan Senin.', 'Ada shift malam akhir pekan. Risiko kecelakaan dibiarkan dua hari.'),
      o('A', 0, 'Abaikan, jarang mati listrik.', 'Mengabaikan laporan keselamatan adalah kesalahan serius.'),
    ],
  },
  {
    id: 'm10', from: 'Bagus', role: 'Supervisor Gudang', time: '15.48', subject: 'Andi & Rudi ribut soal lembur',
    body: 'Bu, Andi dan Rudi (staf gudang) bertengkar soal pembagian lembur, sampai saling bentak di depan sopir pelanggan. Sekarang sudah saya pisahkan.',
    tags: ['delegasi', 'keputusan'],
    opts: [
      o('K', 2, 'Panggil keduanya ke ruanganmu sekarang dan selesaikan.', 'Cukup baik, tapi melangkahi Bagus sebagai atasan langsung. Biarkan ia menangani dulu.'),
      o('D', 3, 'Minta Bagus menengahi hari ini, membuat jadwal lembur yang adil, dan melapor Senin. Kamu tindak lanjuti.', 'Tepat. Atasan langsung yang menyelesaikan, kamu memantau. Bagus juga ikut berkembang.'),
      o('J', 1, 'Bahas di rapat semua staf hari Senin.', 'Konflik pribadi dibahas di depan umum justru mempermalukan.'),
      o('A', 0, 'Abaikan, laki-laki biasa begitu.', 'Konflik yang dibiarkan merusak tim, apalagi sudah terlihat pelanggan.'),
    ],
  },
  {
    id: 'm11', from: 'Grup WA Alumni', role: 'Pesan diteruskan', time: '15.50', subject: 'PROMO!!! Kaya dalam 7 hari',
    body: 'Seminar "Jadi Kaya dalam 7 Hari Tanpa Kerja" diskon 90%!!! Daftar sebelum pukul 17.00 hari ini, kuota terbatas!!!',
    tags: ['prioritas'],
    opts: [
      o('K', 0, 'Daftar sekarang sebelum kehabisan.', 'Rasa mendesak palsu adalah ciri promosi abal-abal.'),
      o('D', 0, 'Teruskan ke semua staf.', 'Menyebarkan spam ke tim. Tidak.'),
      o('J', 1, 'Simpan untuk dibaca akhir pekan.', 'Tidak berbahaya, tapi ini memang sampah.'),
      o('A', 3, 'Abaikan dan hapus.', 'Tidak penting, tidak mendesak. Hapus tanpa ragu.'),
    ],
  },
  {
    id: 'm12', from: 'Wulan', role: 'Keuangan', time: '15.55', subject: 'Tagihan ganda ekspedisi',
    body: 'Ada dua tagihan dari PT Kilat Ekspres, nomor 0412 dan 0412-A, nominal sama Rp8,7 juta. Dua-duanya terjadwal dibayar otomatis Senin pagi.',
    tags: ['delegasi', 'keputusan'],
    opts: [
      o('K', 1, 'Periksa sendiri semua dokumen pengiriman sekarang.', 'Detail teknis seperti ini lebih cepat diverifikasi oleh staf keuangan.'),
      o('D', 3, 'Minta Wulan menahan pembayaran 0412-A dan mengonfirmasi ke vendor hari ini.', 'Tepat. Mencegah kerugian Rp8,7 juta dengan mendelegasikan ke orang yang paling paham datanya.'),
      o('J', 0, 'Biarkan terbayar dulu, cek minggu depan.', 'Uang keluar dulu baru dicek. Menarik kembali kelebihan bayar jauh lebih repot.'),
      o('A', 0, 'Abaikan, mungkin memang dua kiriman.', '"Mungkin" bukan dasar membayar Rp8,7 juta.'),
    ],
  },
  {
    id: 'm13', from: 'Direktur Operasional', role: 'Kantor Pusat', time: '15.58', subject: 'Data penjualan Q3 hari ini',
    body: 'Mohon kirim data penjualan cabang Q3 sesuai format terlampir hari ini sebelum pukul 17.00, untuk rapat direksi Senin pagi.',
    tags: ['delegasi', 'prioritas'],
    opts: [
      o('K', 2, 'Kerjakan sendiri sekarang.', 'Tenggatnya terkejar, tapi waktumu habis untuk mengolah data yang sudah dipegang Wulan.'),
      o('D', 3, 'Minta Wulan menyiapkan data sekarang, kamu cek dan kirim sebelum 17.00.', 'Tepat. Datanya ada di keuangan, kamu tetap bertanggung jawab atas hasil yang dikirim ke direktur.'),
      o('J', 0, 'Kirim Senin pagi.', 'Rapatnya Senin pagi. Direktur minta hari ini.'),
      o('A', 0, 'Abaikan, nanti pusat menarik data sendiri.', 'Mengabaikan permintaan direktur. Tidak.'),
    ],
  },
];

export type MemoResult = {
  total: number; max: number; ratio: number;
  byComp: Record<Comp, { got: number; max: number }>;
  untouched: number;
  catMix: Record<Cat, number>;
};

/** picks: id memo → indeks pilihan (0..3). Memo yang tidak dipilih bernilai 0. */
export function scoreMemos(picks: Record<string, number>, memos: Memo[] = MEMOS): MemoResult {
  const byComp = Object.fromEntries((Object.keys(COMPS) as Comp[]).map((c) => [c, { got: 0, max: 0 }])) as MemoResult['byComp'];
  const catMix: Record<Cat, number> = { K: 0, D: 0, J: 0, A: 0 };
  let total = 0, untouched = 0;
  for (const m of memos) {
    const k = picks[m.id];
    const got = k === undefined ? 0 : m.opts[k].score;
    if (k === undefined) untouched++; else catMix[m.opts[k].cat]++;
    total += got;
    for (const t of m.tags) { byComp[t].got += got; byComp[t].max += 3; }
  }
  const max = memos.length * 3;
  return { total, max, ratio: total / max, byComp, untouched, catMix };
}
