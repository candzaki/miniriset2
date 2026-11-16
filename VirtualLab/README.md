# Pengaruh Suhu Ekstraksi terhadap Intensitas Warna Ekstrak Kayu Secang sebagai Pewarna Alami

**Virtual Lab interaktif** — media pembelajaran kimia SMA berbasis etnosains
batik, dibangun dengan React 19 + Vite + Tailwind v4 + shadcn.

Aplikasi berjalan sepenuhnya di peramban setelah satu proses build: tidak ada
server aplikasi, tidak ada API, tidak ada akun. Seluruh grafik digambar pada
`<canvas>`, molekul brazilein pada WebGL, data praktikum disimpan di
`localStorage`, antarmuka dwibahasa (Indonesia / Inggris), dan hasil build
dapat dipakai offline.

## Syarat dan cara menjalankan

Perlu **Node 22+** (Vite 6 sudah jalan di Node 20, tetapi gerbang tesnya
memakai `WebSocket` global yang baru ada di Node 22). Proyek ini **punya build
step** — membuka `index.html` langsung dari disk tidak lagi menghasilkan apa
pun, karena sumbernya `.tsx` dan asetnya di-hash oleh Vite.

```bash
npm install                # sekali, ±55 MB node_modules
npm run dev                # http://localhost:5173  (HMR)
npm run build              # hasil produksi ke dist/ (base './', bisa dari subfolder)
npm run preview            # sajikan dist/ di http://localhost:4173
```

VS Code: `F5` menjalankan dev server lewat task `dev: VirtualLab (vite)`
(lihat `.vscode/tasks.json` di folder induk repo). Untuk dipakai dari
HP/tablet di jaringan yang sama, jalankan dev/preview dengan `--host`
(task `alamat: URL untuk HP/tablet` mencetak alamatnya).

> **Cetak dan PDF** dilakukan dari hasil build/preview, bukan dari `file://`:
> `Ctrl/Cmd-P` pada tab mana pun selalu mencetak lembar LKPD, dan video
> membutuhkan dukungan HTTP Range yang tidak diberikan `python3 -m http.server`
> (Vite dev maupun preview sudah mendukungnya, sehingga lompat timestamp
> berfungsi).

## Verifikasi paritas

Aplikasi ini adalah hasil konversi dari versi vanilla, dan versi vanilla
dibekukan sebagai oracle di `../VirtualLab.vanilla-backup/`. Angka, kurva,
lembar LKPD, output cetak, dan perilaku harus sama persis; gaya 21st.dev
(efek M7) bersifat aditif dan tidak boleh mengubah yang terukur.

```bash
# terminal 1 — oracle
cd ../VirtualLab.vanilla-backup && python3 -m http.server 8080
# terminal 2 — React
npm run dev                    # :5173
# terminal 3 — gerbang penuh (±25 menit, tahap cetak yang lambat)
npm run parity                 # 103 nilai model vs fixture vanilla
npm run behavior               # 9 gerbang: dom, lab, data, indikator, kuis, teori, video, beranda, nav
npm run visual                 # chart 30 kanvas, geometri 32 kasus, cetak 8 tab
npm run gate                   # ketiganya berantai (&&)
```

`compare-dom` membandingkan tag + kelas + id + teks setiap elemen **dan**
`innerText` per section, jadi lapisan efek sengaja tidak menambah kelas atau
elemen di dalam `section.section`. Deviasi yang diizinkan terdaftar eksplisit
di kepala `tests/compare-dom.cjs` (label model 3D), dan gerbang gagal kalau
sebuah deviasi tidak terpakai dua arah — supaya daftar itu tidak bisa
menjadi tempat sembunyi.

### Sisa M8(3/3) — titik lanjut untuk yang mengerjakan berikutnya

M8(1/3) `f66e438` (pertukaran folder) dan M8(2/3) `ffd3554` (dokumen + `.vscode`
+ jalur oracle di skrip migrasi) sudah ter-commit dan tree bersih sejak itu,
jadi tidak ada yang perlu di-rekonstruksi sebelum lanjut. Yang tersisa tiga
langkah, berurutan:

1. **Jalankan gate dari path baru sampai selesai.** Percobaan terakhir berhenti
   di etape geometri (126 langkah hijau: parity 103/0, sembilan gerbang perilaku,
   30 kanvas chart, geometri beranda + teori) karena servernya dimatikan —
   **tahap cetak belum pernah dijalankan sekali pun dari susunan folder sekarang**.
   Nyalakan dua origin lebih dulu, lalu `npm run gate`; tunggu sampai baris
   `Teks cetak identik dari semua tab … F-A terjaga`.
2. **Cek cetak pada mode produksi.** Selama ini `compare-print` hanya memotret
   dev server; hasil build-lah yang dipakai guru. Setelah `npm run build`:

   ```bash
   npm run preview                                   # :4173
   REACT_URL=http://localhost:4173/ node tests/compare-print.cjs
   ```

   Perhatian: `compare-print` memakai port debug Chrome 9451/9452, jadi dua
   instance-nya (atau gate + run manual) tidak boleh jalan paralel — yang
   kedua diam-diam bertanya ke browser yang salah.
3. **Commit M8(3/3)** — isinya membuat langkah 2 bisa diulang, bukan commit
   kosong: skrip `"print:prod": "REACT_URL=http://localhost:4173/ node tests/compare-print.cjs"`
   di `package.json`, task VS Code dengan nama yang sama di
   `.vscode/tasks.json` folder induk, dan satu baris di bagian ini yang
   mencatat hasilnya.

Fakta yang sudah terverifikasi dan tidak perlu diulang: `main.pdf` masih build
(15 halaman, 0 referensi tak terdefinisi; satu-satunya selisih dengan
`main.pdf` yang di-commit adalah tag subset font acak), dan tidak ada
`.tex`/`.sty`/`.bib` yang menyebut `VirtualLab`, jadi pertukaran folder tidak
punya jalan merusak dokumen.

## Struktur

```text
VirtualLab/
├── index.html                  # cangkang Vite (satu #root)
├── src/
│   ├── main.tsx · App.tsx      # mount + shell (header, nav, toast, BackgroundFX)
│   ├── index.css               # Tailwind v4 @layer + token hex "Paper & Instrument"
│   ├── styles/lab.css          # gaya hasil port; blok M7 di ujung file
│   ├── sections/               # 8 section, SELALU ter-mount (lihat F-A di bawah)
│   ├── components/             # shell, ChartCanvas, Molecule3D, BackgroundFX, ui/ (shadcn)
│   ├── lib/
│   │   ├── model.ts            # matematika — disalin verbatim dari js/model.js vanilla
│   │   ├── charts.ts           # penggambar canvas — port verbatim dari js/charts.js
│   │   ├── i18n.ts             # kamus 218 kunci + t()/tl()/tList()/fill()
│   │   ├── content.ts          # materi teori, bank soal, data LKPD (dwibahasa)
│   │   └── store.ts            # zustand: useUi / useLabRun / useLabData / useToasts
│   └── data/brazilein.ts       # 33 atom / 36 ikatan, koordinat dari PubChem
├── public/assets/              # video, poster, gambar batik (URL stabil, tidak di-hash)
├── scripts/                    # html-to-jsx.mjs, extract-data.cjs (alat migrasi, bukan runtime)
├── tests/                      # cdp-eval.cjs + compare-*.cjs + fixture numerik
└── dist/                       # hasil build (dibuat, tidak dilacak git)
```

## Fitur

- **Beranda** — hero dengan pelat instrumen (kurva serapan + swatch suhu),
  kartu "mengapa secang", alur belajar empat langkah, tujuan, variabel,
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
- **Video** — video penjelasan, poin utama bertimestamp, **model 3D molekul
  brazilein sungguhan** (bukan ilustrasi), dan kartu video referensi.
- **Data & Grafik** — statistik ringkas, rekomendasi suhu optimum, tabel
  hasil dari `localStorage`, ekspor CSV, grafik a\*/rendemen/K/S vs suhu,
  serta tumpukan spektrum.
- **Kuis** — 10 soal pilihan ganda dengan progress bar, penilaian, dan
  pembahasan.
- **LKPD** — lembar kerja terisi otomatis dari data tersimpan, dapat
  dicetak atau disimpan sebagai PDF melalui `window.print()`.
- **Dwibahasa & tema** — toggle Indonesia/Inggris dan mode terang/gelap
  dengan sapuan lingkaran View Transition.
- **Aksesibilitas** — HTML semantik, skip-link, ARIA, `role`/label pada setiap
  canvas, fokus terlihat, `prefers-reduced-motion` dan
  `prefers-reduced-transparency` dihormati, dan lift kontras 3:1 pada teks
  grafik dijaga oleh `legible()` seperti di vanilla.

## Model 3D brazilein

Tab Video menampilkan molekul **brazilein (C₁₆H₁₂O₅)** dengan koordinat atom
asli dari **PubChem CID 6453902** (`record_type=3d`, 33 atom / 36 ikatan,
284,26 g/mol) — bukan sebelas titik stylized seperti versi vanilla. Datanya
dibundel di `src/data/brazilein.ts`, jadi runtime tetap offline; label di
layar menyebut sumbernya secara jujur. three.js dimuat **malas** (chunk
terpisah ±690 kB) supaya beranda tidak ikut menanggungnya, dan hanya molekul
yang memakai three — latar `BackgroundFX` memakai WebGL2 telanjang.

## Efek (M7)

Tiga lapisan, semuanya aditif dan di belakang `print:hidden`:

- `BackgroundFX` — shader "medan sinyal" WebGL2 pada satu lapisan `fixed`
  `z-index:-1` di shell saja. Amplitudo per tema (0,22 terang / 0,07 gelap)
  sehingga margin bergeser 5–12 satuan luminansi sementara kolom teks 0,0.
  `prefers-contrast: more` atau RAM < 4 GB → gradien CSS saja.
- Kaca (`backdrop-filter`) hanya di nav, kartu metrik, dan toast, di dalam
  `@supports (backdrop-filter: …)` dan `prefers-reduced-transparency:
  no-preference` — fallbacknya tetap solid, bukan transparan kusam.
- `--glow` hanya pada cairan tabung dan indikator tab aktif; **tidak pernah**
  pada teks data, karena halo di belakang angka merusak kontras yang dijaga
  `legible()`. Teks bergradient: tidak di mana pun.

## Data dan penyimpanan

- Hasil percobaan disimpan di `localStorage` dengan kunci `vl-secang-data` —
  bentuknya identik dengan versi vanilla (array objek hasil `compute()`,
  termasuk pasangan terjemahan `{id,en}`), jadi data lama guru tetap terbaca.
- **Yang berubah sejak konversi:** bahasa kini ikut dipersist
  (`vl-secang-lang`); vanilla tidak menyimpannya. Tema memakai
  `vl-secang-theme` dengan `data-theme` pada `<html>`.
- Kombinasi suhu + pelarut + rasio yang sama tidak dapat disimpan dua kali.
- Data diurutkan berdasarkan suhu dan dipakai untuk statistik, grafik,
  ekspor CSV, serta pengisian LKPD.

## Catatan ilmiah

Nilai pada simulasi adalah **model/tren edukasi** yang diturunkan dari
proposal penelitian, bukan data eksperimen final. Tren kualitatif mengikuti
proposal: intensitas warna dan rendemen meningkat hingga kisaran optimum
60–80 °C, lalu suhu berlebih mendegradasi kromofor brazilein sehingga warna
memudar dan bergeser kecokelatan. Model ini membantu memahami konsep suhu,
absorbansi, koordinat warna, dan rendemen — bukan menggantikan pengukuran
laboratorium.

## Tiga hal yang mudah salah saat menyunting

1. **F-A — semua section harus tetap ter-mount.** Aturan cetak
   (`styles/lab.css`, blok `@media print`) menyembunyikan `.section` dan hanya
   menampilkan `#section-lkpd`. Kalau satu section ikut di-unmount saat tidak
   aktif, Cmd-P dari tab lain menghasilkan lembar **kosong**.
2. **F-B — `charts.ts` hanya mengerti hex dan `rgb()`.** Empat token yang
   dibacanya (`--grid`, `--axis`, `--chart-text`, `--surface-solid`) wajib
   tetap hex dan tetap nama aslinya; palet `oklch` bawaan Tailwind/shadcn
   membuat `legible()` mati diam-diam dan warna kurva jatuh ke fallback.
3. **Preflight sengaja tidak diimpor** (`src/index.css`). Reset `*{margin:0}`
   tanpa layer menimpa margin bawaan yang diandalkan lembar LKPD, dan
   cetaknya bergeser ratusan piksel dari oracle.

## Titik pengembangan

- **Data eksperimen nyata** — ganti `compute()` di `src/lib/model.ts`;
  `TEMPS`, `SOLVENTS`, `RATIOS` mudah diubah, lalu jalankan `npm run parity`
  untuk melihat berapa fixture lama yang perlu diperbarui.
- **Materi dan soal** — `src/lib/content.ts`.
- **Teks antarmuka** — `src/lib/dict.ts`; jumlah kunci kedua bahasa harus
  seimbang, dan `tests/compare-dom.cjs` menangkap kunci yang bocor sebagai
  teks.
- **Variabel percobaan baru** (waktu, pH) — `src/lib/model.ts` +
  `src/sections/lab.tsx` + `src/lib/store.ts`.
- **Grafik baru** — `ChartCanvas` / `src/lib/charts.ts` sudah sadar tema dan
  mendukung reveal progresif; jangan menambah recharts (kurva harus tetap
  identik dengan vanilla).

## Batasan

- Tidak ada autentikasi, sinkronisasi awan, atau API server.
- Data hanya di peramban yang dipakai; menghapus data situs menghapus riwayat.
- Video membutuhkan codec H.264 di peramban.
- WebGL2 dibutuhkan untuk molekul 3D dan latar; tanpa itu molekul tampil
  statis/terlewat dan latar memakai gradien CSS.
- View Transitions butuh peramban modern; fitur inti tetap berjalan tanpanya.
