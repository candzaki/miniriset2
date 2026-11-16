# Pengaruh Suhu Ekstraksi terhadap Intensitas Warna Ekstrak Kayu Secang sebagai Pewarna Alami

> **Folder ini adalah oracle beku, bukan aplikasi yang dipakai.** Sejak M8
> deliverable-nya adalah React di `../VirtualLab/`; isi folder ini tidak boleh
> disunting (dibekukan sejak tag `vanilla-oracle-v3`) dan hanya disajikan di
> :8080 saat `npm run gate` dijalankan. Aturan "tanpa server, tanpa build,
> buka dari file://" di bawah menggambarkan versi vanilla ini — tidak berlaku
> lagi untuk deliverable, dan komentar "tanpa glassmorphism/aurora/glow" di
> `css/style.css` juga tidak: lapisan efek itu memang ditambahkan di sisi
> React, dan tidak mengubah satu pun angka yang dibandingkan.

**Virtual Lab interaktif** — media pembelajaran berbasis web statis untuk
praktikum kimia SMA berbasis etnosains batik.

Aplikasi berjalan sepenuhnya di peramban: tanpa server aplikasi, tanpa proses
build, dan tanpa dependensi eksternal. Seluruh grafik digambar dengan
`<canvas>` vanilla, data praktikum disimpan di `localStorage`, antarmuka
tersedia dwibahasa (Indonesia / Inggris), dan seluruh aplikasi dapat dipakai
offline.

## Cara Menjalankan

### Opsi 1 — Buka langsung

Klik dua kali `index.html`, atau buka file tersebut dari peramban.
Semua fitur inti berjalan tanpa server.

### Opsi 2 — Server lokal

```bash
cd VirtualLab
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Tidak ada instalasi paket atau proses build — proyek ini adalah satu
halaman statis yang siap dijalankan.

> **Catatan video:** tombol lompat ke timestamp membutuhkan server yang
> mendukung HTTP Range. `python3 -m http.server` belum mendukung Range,
> sehingga seek video tidak bekerja di server tersebut. Membuka
> `index.html` langsung dari disk (protokol `file://`) atau memakai server
> yang mendukung Range akan membuat tombol timestamp berfungsi.

## Struktur Proyek

```text
VirtualLab/
├── index.html              # Struktur halaman (single-page, 8 tab)
├── css/
│   └── style.css           # Tema, komponen, animasi, responsif, print
├── js/
│   ├── i18n.js             # Kamus ID/EN + t() / tl() / fill() / setLang()
│   ├── content.js          # Materi teori, bank soal, data LKPD (dwibahasa)
│   ├── model.js            # Model matematika simulasi + konversi Lab → RGB
│   ├── charts.js           # Penggambar grafik <canvas> (garis & spektrum)
│   ├── icons.js            # Ikon SVG inline (pengganti emoji)
│   ├── toast.js            # Notifikasi ringan berbasis aria-live
│   ├── effects.js          # Indikator nav, progres gulir, tema, count-up
│   ├── simulation.js       # Virtual Lab + LabStore (localStorage)
│   ├── indicator.js        # Simulasi indikator asam–basa
│   ├── molecule3d.js       # Model molekul 3D berputar pada <canvas>
│   ├── quiz.js             # Logika kuis, progress, penilaian
│   └── main.js             # Bootstrap, navigasi, render teori/data/LKPD
├── assets/
│   ├── batik_secang.jpg    # Gambar proses pewarnaan batik
│   └── video/
│       ├── explainer.mp4   # Video penjelasan (±78 detik, 720p)
│       └── poster.jpg      # Poster/thumbnail video
└── README.md
```

## Fitur

- **Beranda** — hero dengan pelat instrumen (kurva serapan + swatch suhu),
  kartu “mengapa secang”, alur belajar empat langkah, tujuan, variabel,
  dan kata kunci.
- **Teori** — tujuh topik dwibahasa, daftar isi sticky, glosarium 10 istilah,
  empat referensi, serta gambar proses batik dan penjelasan kimia
  brazilin → brazilein.
- **Virtual Lab** — slider suhu 40–80 °C dengan lima preset, pilihan pelarut
  dan rasio bahan, animasi gelembung/uap, metrik berjalan (A, λ maks,
  L\*, a\*, b\*, K/S, rendemen), spektrum UV-Vis, dan chip delta terhadap
  percobaan sebelumnya.
- **Indikator** — warna ekstrak terhadap pH 1–14, panel pH larutan
  sehari-hari, dan tiga langkah cara kerja indikator alami.
- **Video** — video penjelasan, poin utama bertimestamp, model molekul 3D,
  dan kartu video referensi.
- **Data & Grafik** — statistik ringkas, rekomendasi suhu optimum, tabel
  hasil dari `localStorage`, ekspor CSV, grafik a\*/rendemen/K/S vs suhu,
  serta tumpukan spektrum.
- **Kuis** — 10 soal pilihan ganda dengan progress bar, penilaian, dan
  pembahasan.
- **LKPD** — lembar kerja terisi otomatis dari data tersimpan, dapat
  dicetak atau disimpan sebagai PDF melalui `window.print()`.
- **Dwibahasa & tema** — toggle Indonesia/Inggris dan mode terang/gelap.
- **Motion** — indikator nav bergeser, garis progres gulir, transisi tab,
  sapuan lingkaran saat ganti tema, dissolve saat ganti bahasa, reveal
  grafik, dan count-up; semuanya menghormati
  `prefers-reduced-motion`.
- **Aksesibilitas & standar web** — HTML semantik, skip-link, atribut ARIA,
  teks dwibahasa, fokus yang terlihat, dan layout responsif.

## Data dan Penyimpanan

- Hasil percobaan disimpan di `localStorage` dengan kunci `vl-secang-data`.
- Kombinasi suhu + pelarut + rasio yang sama tidak dapat disimpan dua kali.
- Data diurutkan berdasarkan suhu dan dipakai untuk statistik, grafik,
  ekspor CSV, serta pengisian LKPD.
- Menghapus data atau membersihkan riwayat tidak memengaruhi fungsi simulasi.

## Catatan Ilmiah

Nilai pada simulasi adalah **model/tren edukasi** yang diturunkan dari
proposal penelitian, bukan data eksperimen final. Tren kualitatif mengikuti
proposal:

- intensitas warna dan rendemen meningkat seiring suhu hingga kisaran
  optimum 60–80 °C;
- suhu berlebih mendegradasi kromofor brazilein sehingga warna memudar dan
  bergeser kecokelatan.

Model ini ditujukan untuk membantu pemahaman konsep suhu, absorbansi,
koordinat warna, dan rendemen — bukan untuk menggantikan pengukuran
laboratorium.

## Titik Pengembangan

- **Data eksperimen nyata** — ganti fungsi `compute()` di `js/model.js`
  bila data laboratorium tersedia. Konstanta `TEMPS`, `SOLVENTS`, dan
  `RATIOS` mudah diubah.
- **Materi dan soal** — edit `js/content.js` (`CONTENT.theory`,
  `CONTENT.quiz`, dan data LKPD).
- **Bahasa dan teks** — tambahkan kunci baru di `js/i18n.js` untuk
  `I18N.id` dan `I18N.en`, lalu gunakan atribut `data-i18n="key"` atau
  `t("key")`. Jaga jumlah kunci tetap seimbang antar bahasa.
- **Variabel percobaan baru** (mis. waktu atau pH) — perluas `js/model.js`
  serta panel kontrol di `index.html` dan `js/simulation.js`.
- **Grafik baru** — gunakan `Charts.lineChart()` atau
  `Charts.multiSpectrum()` di `js/charts.js`; keduanya sudah sadar tema
  dan mendukung reveal progresif.

## Batasan

- Tidak ada autentikasi, sinkronisasi cloud, atau API server.
- Data tersimpan hanya di peramban yang dipakai; menghapus data situs akan
  menghapus riwayat percobaan.
- Video membutuhkan dukungan codec H.264 pada peramban.
- Peramban modern (Chrome, Edge, Firefox, Safari) diperlukan untuk fitur
  seperti View Transitions; fitur inti tetap berjalan tanpa fitur opsional
  tersebut.
  