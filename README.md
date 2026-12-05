# Miniriset 2 — Ekstraksi Pewarna Alami Kayu Secang

Tiga artefak utama dalam satu folder:
1. **Proposal Penelitian** (LaTeX sesuai Panduan Tugas Akhir UNNES 2024 — `main.tex` → `main.pdf`)
2. **VirtualLab** (aplikasi web simulasi laboratorium interaktif berbasis React + Vite — live di https://sappanwood.vercel.app)
3. **Secanglab E-LKPD** (E-LKPD Kimia berbasis etnosains dalam bentuk aplikasi web statis/PWA)

## Struktur Folder

```
miniriset2/
├── main.tex              dokumen induk proposal (Cover s.d. Lampiran aktif penuh)
├── main.pdf              hasil kompilasi lengkap proposal (51 halaman)
├── proposal.sty          gaya Panduan Tugas Akhir UNNES 2024
├── references.bib        daftar pustaka utama yang dibaca oleh BibLaTeX/biber
├── pembuka/              cover, persetujuan, pengesahan, pernyataan,
│                         moto_persembahan, abstrak, abstract
├── bab/                  bab1.tex, bab2.tex, bab3.tex (semua aktif)
├── lampiran/             biodata, skpembimbing, validasi, instrumen,
│                         analisis, data (semua aktif)
├── gambar/               logo UNNES + gambar Bab 1–3
├── pustaka/              arsip bahan daftar pustaka (di luar alur build)
├── VirtualLab/           media pembelajaran Virtual Lab (React + Vite + Three.js)
├── Secanglab E-LKPD/     aplikasi web E-LKPD Kimia Etnosains (HTML/CSS/JS/PWA)
└── .vscode/              konfigurasi LaTeX Workshop, tasks, dan launch Chrome
```

## 1. Menyusun Proposal (`main.pdf`)

Otomatis lewat VS Code (**LaTeX Workshop** sudah dikonfigurasi di `.vscode/settings.json`).
Untuk kompilasi penuh (`xelatex` → `biber` → `xelatex` × 2), jalankan task `build: Proposal PDF (xelatex + biber)` atau lewat terminal:

```sh
/Library/TeX/texbin/xelatex -synctex=1 -interaction=nonstopmode main.tex && \
/Library/TeX/texbin/biber main && \
/Library/TeX/texbin/xelatex -synctex=1 -interaction=nonstopmode main.tex && \
/Library/TeX/texbin/xelatex -synctex=1 -interaction=nonstopmode main.tex
```

## 2. Menjalankan VirtualLab (React + Vite)

Butuh Node 22+. Gunakan task `dev: VirtualLab (vite)` atau tekan **F5** pilih `VirtualLab — Chrome (dev :5173)`:

```sh
cd VirtualLab
npm install            # sekali
npm run dev            # http://localhost:5173
```

Build produksi & pratinjau lokal:

```sh
cd VirtualLab && npm run build && npm run preview   # http://localhost:4173
```

## 3. Menjalankan Secanglab E-LKPD (HTML/CSS/JS/PWA)

`Secanglab E-LKPD/` adalah aplikasi web statis tanpa *build tool* atau `npm`.
- Langsung buka `Secanglab E-LKPD/index.html` di browser, **atau**
- Jalankan task `serve: Secanglab E-LKPD (:5174)` / **F5** pilih `Secanglab E-LKPD — Chrome (:5174)`:

```sh
python3 -m http.server 5174 --bind 0.0.0.0 --directory "Secanglab E-LKPD"
```
