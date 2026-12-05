# Naskah Dubbing Manusia — Video Penjelasan Virtual Lab Kayu Secang

- **Total durasi video:** `01:50` (`110 detik`)
- **Kecepatan baca ideal:** santai, jelas, natural (~125–140 kata/menit)
- **Format rekaman yang didukung:** `.m4a` (Voice Memos Mac/iPhone), `.mp3`, atau `.wav`

---

## Bab 01 · Etnosains Batik & Kayu Secang (`00:00 – 00:18`)
> "Halo! Selamat datang di Virtual Lab Ekstraksi Pewarna Alami Kayu Secang, atau *Caesalpinia sappan*. Selama berabad-abad, perajin batik Nusantara merebus serutan kayu secang untuk menghasilkan warna merah delima alami. Dalam praktikum ini, kita mengukurnya secara kuantitatif dengan dua gram simplisia 40 mesh, rasio pelarut satu banding lima belas, selama tiga puluh menit pada seratus lima puluh rpm."

## Bab 02 · Transformasi Kimia: Brazilin ke Brazilein (`00:18 – 00:38`)
> "Mengapa rebusan kayu secang berubah menjadi merah pekat? Di dalam kayu kering, senyawa prekursor utamanya adalah brazilin yang tidak berwarna dan hanya menyerap di wilayah UV, sekitar 285 nanometer. Saat diekstraksi dengan panas dan oksigen, brazilin teroksidasi menjadi brazilein yang memiliki gugus kuinoid terkonjugasi. Hasilnya, puncak serapan bergeser ke 540 nanometer, menyerap cahaya hijau dan memantulkan warna merah cerah."

## Bab 03 · Pengaruh Suhu Ekstraksi 40 – 80 °C (`00:38 – 00:58`)
> "Sekarang perhatikan lima variasi suhu ekstraksi dari empat puluh hingga delapan puluh derajat Celsius. Saat suhu dinaikkan dari empat puluh ke tujuh puluh derajat, energi kinetik pelarut meningkat sehingga difusi pigmen makin cepat dan warna makin pekat, mencapai titik optimum di tujuh puluh derajat dengan absorbansi 0,892. Namun pada delapan puluh derajat, degradasi termal mulai memecah brazilein sehingga intensitas warnanya kembali turun."

## Bab 04 · Spektrofotometri UV-Vis, CIE L*a*b* & K/S (`00:58 – 01:18`)
> "Untuk menilai kualitas warna secara objektif, kita memakai tiga metrik. Pertama, spektrum UV-Vis pada panjang gelombang maksimum 540 nanometer mengikuti hukum Lambert-Beer: semakin tinggi absorbansi, semakin pekat konsentrasi brazilein. Kedua, koordinat CIE a-bintang yang mengukur tingkat kemerahan hingga plus 45,2. Ketiga, nilai Kubelka-Munk K per S sebesar 9,68 untuk kekuatan warna pada kain."

## Bab 05 · Indikator pH Alami (`01:18 – 01:35`)
> "Uniknya lagi, ekstrak brazilein sangat sensitif terhadap pH sehingga bisa menjadi indikator asam-basa alami. Pada kondisi asam pH satu sampai empat, warnanya kuning hingga oranye. Pada pH netral enam sampai tujuh, warnanya merah cerah. Sedangkan pada suasana basa pH sembilan hingga empat belas, deprotonasi gugus fenolik mengubahnya menjadi ungu hingga violet."

## Bab 06 · Green Chemistry, K3LH & Kesimpulan (`01:35 – 01:50`)
> "Seluruh proses ini menerapkan prinsip Green Chemistry: menggunakan pelarut aman seperti akuades dan bio-etanol 50 persen, memilih suhu optimum tujuh puluh derajat agar hemat energi, serta menetralkan limbah ke pH tujuh. Sekarang, silakan buka tab Virtual Lab untuk menjalankan simulasi dan mencatat hasil Anda di LKPD!"

---

## Cara Menggabungkan Rekaman Suara Anda ke Video
1. Rekam naskah di atas menggunakan **Voice Memos** (Mac/HP) atau aplikasi perekam suara apa saja.
2. Unggah file audionya (`.m4a`, `.mp3`, atau `.wav`) langsung ke chat ini — atau jalankan perintah berikut di terminal:
   ```bash
   bash scripts/mux_human_dubbing.sh /path/ke/rekaman-suara-anda.m4a
   ```
   Skrip akan otomatis menyinkronkan suara manusia Anda dengan latar musik lembut (`-26 dB`) dan memperbarui `public/assets/video/explainer.mp4`.
