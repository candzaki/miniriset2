# Miniriset 2 — Ekstraksi Pewarna Alami Kayu Secang

Dua hasil dalam satu folder: **proposal skripsi** (LaTeX) dan **VirtualLab** (media
pembelajaran berbasis web). Keduanya berdiri sendiri — tidak ada dependensi di antara
keduanya — tetapi VirtualLab kini proyek Node: ia perlu `npm install` dan satu proses
build sebelum bisa dibuka.

## Struktur

```
miniriset2/
├── main.tex                  dokumen induk (hanya Bab 1 yang aktif)
├── main.pdf                  hasil kompilasi
├── proposal.sty              gaya Panduan Tugas Akhir UNNES 2024
├── references.bib            satu-satunya .bib yang dibaca proposal.sty
├── pembuka/                  cover, persetujuan, pengesahan, pernyataan,
│                             moto_persembahan, abstrak, abstract
├── bab/                      bab1.tex (aktif), bab2.tex & bab3.tex (disimpan)
├── lampiran/                 biodata, skpembimbing, instrumen, validasi,
│                             analisis, data (semua masih disimpan)
├── gambar/                   logo UNNES + gambar per bab
├── pustaka/                  bahan daftar pustaka (di luar alur build)
├── VirtualLab/               media pembelajaran React — lihat VirtualLab/README.md
└── VirtualLab.vanilla-backup/  versi vanilla yang dibekukan; hanya oracle untuk
                                gerbang paritas, bukan untuk dipakai
```

File yang di-comment di `main.tex` (Bab 2, Bab 3, lampiran, daftar tabel/gambar) sengaja
belum diaktifkan karena penelitian belum berjalan. Isinya tetap lengkap di folder masing-masing.

## Menyusun dokumen

Otomatis lewat VS Code (LaTeX Workshop sudah dikonfigurasi di `.vscode/settings.json`).
Resep bawaan adalah **xelatex murni** — resep ini memakai `main.bbl` yang sudah ada, jadi
jangan hapus berkas bantu (`main.bbl`, `main.aux`, `main.run.xml`) kalau ingin auto-build
tetap menampilkan daftar pustaka.

Perubahan isi `references.bib` butuh resep lengkap:

```sh
xelatex main.tex && biber main && xelatex main.tex && xelatex main.tex
```

## Menjalankan VirtualLab

Butuh Node 22+. Sejak konversi ke React ada build step, jadi membuka
`VirtualLab/index.html` dari disk (`file://`) tidak lagi menghasilkan apa pun —
yang dibuka adalah hasil dev server atau hasil build.

```sh
cd VirtualLab
npm install            # sekali
npm run dev            # http://localhost:5173
```

Atau tekan **F5** di VS Code: task `dev: VirtualLab (vite)` menjalankan dev
server lebih dulu, jadi tidak perlu terminal terpisah. Untuk kelas dengan
HP/tablet, dev dan preview sudah berjalan dengan `--host`; task
`alamat: URL untuk HP/tablet` mencetak alamatnya. Catatan eksperimen tersimpan
di `localStorage` per origin, jadi `localhost`, alamat IP, dan port preview
masing-masing punya datanya sendiri.

Hasil produksi (inilah yang dipakai menguji cetak/PDF):

```sh
cd VirtualLab && npm run build && npm run preview   # http://localhost:4173
```

Versi vanilla tidak lagi berada di jalur pemakaian. Ia dibiarkan utuh sebagai
**oracle** — angka, kurva, LKPD, dan perilaku hasil konversi dibandingkan
kepadanya:

```sh
cd VirtualLab.vanilla-backup && python3 -m http.server 8080   # terminal 1
cd VirtualLab && npm run dev                                  # terminal 2
cd VirtualLab && npm run gate                                 # terminal 3, ±25 menit
```

`npm run gate` menjalankan tiga gerbang berantai: numerik (103 nilai model),
perilaku (9 gerbang DOM/interaksi), dan visual (30 kanvas chart, 32 kasus
geometri, cetak 8 tab). Tag `vanilla-oracle-v3` dan arsip
`~/backups-miniriset2/VirtualLab-vanilla-*.tar.gz` menyimpan versi vanilla apa
adanya kalau-kalau folder cadangan itu tersentuh.

**Pekerjaan yang masih terbuka** dicatat di `VirtualLab/README.md` bagian
"Sisa M8(3/3)" — sampai commit `ffd3554` tahap cetak gate belum pernah
dijalankan dari susunan folder baru, dan cek cetak pada hasil build
(`:4173`) belum diotomasi.
