# Miniriset 2 — Ekstraksi Pewarna Alami Kayu Secang

Dua hasil dalam satu folder: **proposal skripsi** (LaTeX) dan **VirtualLab** (media
pembelajaran berbasis web). Keduanya berdiri sendiri — tidak ada dependensi di antara
keduanya, tidak ada `node_modules`, dan VirtualLab berjalan tanpa server maupun build step.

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
└── VirtualLab/               media pembelajaran — lihat VirtualLab/README.md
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

Tiga cara, semuanya tanpa build step:

1. **VS Code: tekan F5** — konfigurasi di `.vscode/launch.json` menjalankan task
   `serve: VirtualLab` lebih dulu, jadi tidak perlu terminal terpisah.
2. **Tanpa server** — langsung buka `VirtualLab/index.html` (`file://`).
3. **Manual:**

```sh
python3 -m http.server 8080 --bind 0.0.0.0 --directory VirtualLab
```

Buka <http://localhost:8080/> di browser mana pun. Karena `--bind 0.0.0.0`, alamat LAN
(cetak lewat task `alamat: URL untuk HP/tablet`) ikut jalan, sehingga HP/tablet di jaringan
yang sama bisa membukanya. Catatan eksperimen tersimpan di `localStorage` per origin, jadi
`localhost`, alamat IP, dan `file://` masing-masing punya datanya sendiri.
