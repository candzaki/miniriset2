# Secang Lab V2 — E-LKPD Kimia Berbasis Etnosains

Kelompok 3 · Pendidikan Kimia · FMIPA · Universitas Negeri Semarang

## Membuka aplikasi
Buka index.html di Chrome, Edge, Firefox, atau Safari. Semua file di folder ini perlu berada di lokasi yang sama. Aplikasi menggunakan HTML, CSS lokal, JavaScript ES6+, dan SVG tanpa build tool, npm, atau database. Google Fonts bersifat opsional; font sistem akan tampil bila internet tidak tersedia. Video membutuhkan internet.

## Deploy ke Netlify
1. Ekstrak ZIP.
2. Pastikan index.html dan SEMUA file lain (termasuk extension.js, manifest, service worker dan ikon) berada langsung di folder yang sama.
3. Buka https://app.netlify.com/drop dan masuk menggunakan akun Netlify.
4. Seret folder hasil ekstrak (bukan folder induk tambahan) ke area unggah.
5. Buka URL Netlify yang diberikan. Uji di HP. Untuk memperbarui, unggah ulang folder pada halaman Deploys situs yang sama.

Tidak diperlukan build command, dependensi, atau environment variable.

## Pengaturan
Ubah dua konstanta pada bagian teratas data.js:
- YOUTUBE_VIDEO_ID: ID YouTube. Saat ini video pengantar pewarna alam dari Habits of Culture.
- GOOGLE_SCRIPT_URL: URL endpoint HTTPS Google Apps Script milik guru. Kosong secara default.

Aplikasi tetap dapat digunakan sepenuhnya tanpa endpoint. Identitas, jawaban, tabel, progres, checklist, skor dan refleksi tersimpan pada localStorage per browser/per origin, tidak otomatis tersinkron antarperangkat. Jangan menghapus data situs sebelum mengekspor laporan.

## Pengiriman laporan
Tombol Cetak/Simpan PDF membuka dialog print browser. Pilih Save as PDF. Tombol Salin Ringkasan Hasil menyalin ringkasan dan Unduh Data JSON mengunduh data lengkap.
Tombol Kirim Data ke Guru membutuhkan endpoint yang sudah diatur dan hanya mengirim setelah siswa mengonfirmasi. Endpoint harus dapat menerima POST JSON via Content-Type text/plain dan mengembalikan JSON seperti {"ok":true} (serta mengizinkan CORS bila diperlukan). Kegagalan atau respons yang tidak dapat dibaca tidak dianggap berhasil. Google Apps Script dapat memiliki batasan CORS/akses; uji dari URL Netlify. Jika tidak berhasil, gunakan PDF atau JSON. Template di bawah tidak memerlukan credential dalam frontend.

## Contoh Google Apps Script (opsional, milik guru)
Buat Spreadsheet milik guru. Buka Extensions > Apps Script. Buat sheet bernama Data LKPD, dengan header waktu, nama, kelas, absen, sekolah, progres, evaluasi, data_json. Masukkan kode di bawah; ganti ID spreadsheet (dari URL Spreadsheet). Deploy sebagai Web app sesuai kebijakan akses sekolah. Jangan membuka spreadsheet kepada publik; kumpulkan hanya data yang dibutuhkan, dengan persetujuan sekolah/siswa. Endpoint publik tidak memiliki autentikasi kuat; untuk kelas sungguhan gunakan layanan dengan autentikasi, pembatasan pengiriman, dan izin akses yang sesuai.

```js
function doPost(e) {
  const output = (obj) => ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
  try {
    const raw = e.postData.contents;
    if (raw.length > 100000) return output({ok:false});
    const data = JSON.parse(raw);
    if (data.project !== "Secang Lab" || !data.identity ||
        !["name","class","number","school"].every(k =>
          typeof data.identity[k] === "string" && data.identity[k].trim()))
      return output({ok:false});
    const safe = v => String(v).replace(/^[=+@-]/, "'$&");
    const sheet = SpreadsheetApp.openById("GANTI_ID_SPREADSHEET").getSheetByName("Data LKPD");
    sheet.appendRow([new Date(),safe(data.identity.name),safe(data.identity.class),
      safe(data.identity.number),safe(data.identity.school),Number(data.progress)||0,
      data.evaluation===null?"":Number(data.evaluation)||0,safe(raw)]);
    return output({ok:true});
  } catch (err) {
    return output({ok:false});
  }
}
```

Setelah deployment, masukkan URL /exec ke data.js. Uji menggunakan identitas uji terlebih dahulu. Pengiriman tidak aktif sampai guru menyelesaikan konfigurasi dan uji koneksi.

## Catatan pembelajaran dan keselamatan
Warna simulasi secang dan fiksasi merupakan representasi kualitatif, bukan alat ukur, bukan data empiris, dan tidak selalu identik dengan warna bahan nyata. Praktikum nyata wajib dibimbing guru dengan APD, terutama ketika menggunakan air panas atau bahan fiksasi. Tidak ada prosedur penggunaan langsung kapur tohor. Referensi ilmiah tersedia di bagian Penutup & Pustaka.

## Fitur V2 (tetap berfokus pada E-LKPD dan lima sintaks PBL)
- Kegiatan 3: penyelidikan terkontrol enam sampel pH; tulis prediksi sebelum menguji, rekam warna kualitatif, bandingkan prediksi dan hasil model, lalu analisis.
- Kegiatan 4: rancangan fiksasi batik dengan tiga kasus pengrajin, motif ilustratif, kontrol tanpa fiksator, pertimbangan variabel, dan rencana uji luntur.
- Lembar Claim–Evidence–Reasoning (CER) beserta evaluasi kendala dan rancangan perbaikan.
- Rapor menyertakan status tugas baru, tabel pengamatan pengayaan, rancangan fiksasi, dan rubrik guru 6 aspek × skala 1–4. Rubrik bukan skor otomatis dan tidak diklaim sebagai hasil validasi.
- Cadangan sesi JSON dapat diunduh lalu dipulihkan pada browser/perangkat lain; data sebelumnya hanya diganti setelah persetujuan. Cadangan mengandung identitas siswa, simpan secara aman. File Laporan-Secang-Lab.json adalah untuk pelaporan, bukan untuk pemulihan.
- Progressive Web App: setelah deploy HTTPS dan kunjungan online pertama berhasil, file inti disimpan oleh service worker agar lembar kerja dapat dibuka offline. Video YouTube dan pengiriman ke Google Sheets tetap memerlukan internet. Instal dari menu browser atau tombol Pasang aplikasi jika browser mendukung. Penyimpanan jawaban tetap terpisah per perangkat; gunakan cadangan jika berpindah perangkat.

## Struktur
- index.html — kerangka aplikasi
- style.css — desain responsif dan media cetak
- data.js — materi, konfigurasi, soal, kunci, glosarium dan referensi
- app.js — state, navigasi, lab, permainan, penilaian dan laporan
- extension.js — lembar penyelidikan pH, penerapan fiksasi, CER, rubrik dan pemulihan cadangan
- pwa.js, sw.js, manifest.webmanifest, icon-*.png, icon.svg — instalasi serta akses materi inti offline
- _headers — aturan cache dan header hosting Netlify
- netlify.toml — konfigurasi hosting statis

## Pemeriksaan sebelum pengiriman
Kode JavaScript lolos pemeriksaan sintaks. Pengujian otomatis logika melalui Node VM meliputi render 13 halaman, keenam mini game, evaluasi 15 soal, progres 100%, event prediksi/pengujian pH dan perlakuan kain, CER, rubrik, data laporan, cadangan dengan pemeriksaan format, serta penyimpanan state. Tidak ada ID elemen ganda. Pengujian visual penuh pada Chrome/HP, dialog PDF, dan mode offline nyata tidak dapat dijalankan di lingkungan pengembangan ini karena biner browser tidak tersedia. Lakukan uji tampilan singkat setelah unggah ke Netlify.
