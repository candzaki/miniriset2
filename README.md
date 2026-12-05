# Miniriset 2 — Ekstraksi Pewarna Alami Kayu Secang

Dua artefak utama dalam satu folder: **proposal penelitian** (LaTeX sesuai Panduan Tugas Akhir UNNES 2024) dan **Secanglab E-LKPD** (media pembelajaran & E-LKPD Kimia berbasis etnosains dalam bentuk aplikasi web statis/PWA).

## Struktur Folder

```
miniriset2/
├── main.tex              dokumen induk proposal (Cover s.d. Lampiran aktif penuh)
├── main.pdf              hasil kompilasi lengkap proposal
├── proposal.sty          gaya Panduan Tugas Akhir UNNES 2024
├── references.bib        daftar pustaka utama yang dibaca oleh BibLaTeX/biber
├── pembuka/              cover, persetujuan, pengesahan, pernyataan,
│                         moto_persembahan, abstrak, abstract
├── bab/                  bab1.tex, bab2.tex, bab3.tex (semua aktif)
├── lampiran/             biodata, skpembimbing, instrumen, validasi,
│                         analisis, data (semua aktif)
├── gambar/               logo UNNES + gambar Bab 1–3
├── pustaka/              arsip bahan daftar pustaka (di luar alur build)
├── Secanglab E-LKPD/     aplikasi web E-LKPD Kimia Etnosains (HTML/CSS/JS/PWA)
└── .vscode/              konfigurasi LaTeX Workshop, tasks, dan launch Chrome
```

## Menyusun Proposal (`main.pdf`)

Otomatis lewat VS Code (**LaTeX Workshop** sudah dikonfigurasi di `.vscode/settings.json`).
Resep bawaan adalah **xelatex murni** untuk pratinjau cepat. Bila ada perubahan pada `references.bib`, daftar isi, daftar tabel/gambar, atau sitasi baru, jalankan resep lengkap (`Cmd+Shift+B` atau lewat terminal):

```sh
/Library/TeX/texbin/xelatex -synctex=1 -interaction=nonstopmode main.tex && \
/Library/TeX/texbin/biber main && \
/Library/TeX/texbin/xelatex -synctex=1 -interaction=nonstopmode main.tex && \
/Library/TeX/texbin/xelatex -synctex=1 -interaction=nonstopmode main.tex
```

## Menjalankan Secanglab E-LKPD

`Secanglab E-LKPD/` adalah aplikasi web statis (HTML, CSS, JavaScript ES6+, SVG, PWA) tanpa *build tool* atau `npm`.

- Langsung buka `Secanglab E-LKPD/index.html` di browser, **atau**
- Tekan **F5** di VS Code (atau jalankan task `serve: Secanglab E-LKPD (:5173)`) untuk membukanya via server lokal `http://localhost:5173/` agar fitur PWA dan *service worker* dapat diuji:

```sh
python3 -m http.server 5173 --bind 0.0.0.0 --directory "Secanglab E-LKPD"
```

Lihat detail penggunaan, pengaturan YouTube/Google Apps Script, dan deploy Netlify pada `Secanglab E-LKPD/README.md`.
