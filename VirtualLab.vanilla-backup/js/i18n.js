/* =========================================================
   i18n.js — Kamus dwibahasa (Indonesia / English) + fungsi terjemahan
   ========================================================= */
"use strict";

const I18N = {
  id: {
    "app.title": "Virtual Lab Ekstraksi Kayu Secang",
    "app.subtitle": "Pengaruh Suhu Ekstraksi terhadap Intensitas Warna Pewarna Alami",
    "app.kicker": "Laboratorium Kimia Virtual",
    "nav.home": "Beranda",
    "nav.theory": "Teori",
    "nav.lab": "Virtual Lab",
    "nav.indikator": "Indikator",
    "nav.video": "Video",
    "nav.data": "Data & Grafik",
    "nav.quiz": "Kuis",
    "nav.lkpd": "LKPD",

    "ui.themeToggle": "Ganti tema",
    "ui.langToggle": "Ganti bahasa",
    "ui.mainNav": "Navigasi utama",

    "eyebrow.theory": "Modul 01 · Konsep Dasar",
    "eyebrow.lab": "Modul 02 · Praktikum",
    "eyebrow.ind": "Modul 03 · Eksplorasi",
    "eyebrow.video": "Modul 04 · Media",
    "eyebrow.data": "Modul 05 · Analisis",
    "eyebrow.quiz": "Modul 06 · Evaluasi",
    "eyebrow.lkpd": "Modul 07 · Lembar Kerja",

    "home.heroTitle": "Ekstraksi Pewarna Alami dari Kayu Secang",
    "home.heroLead": "Pelajari bagaimana suhu ekstraksi memengaruhi intensitas warna ekstrak kayu secang (Caesalpinia sappan L.) — dari kearifan perajin batik hingga sains kimia modern.",
    "home.kicker": "Etnosains Batik × Kimia Modern",
    "home.ctaStart": "Mulai Eksperimen",
    "home.ctaTheory": "Baca Teori",
    "home.statTemp": "Variasi suhu",
    "home.statTime": "Waktu ekstraksi",
    "home.statRpm": "Pengadukan",
    "home.goalTitle": "Tujuan Pembelajaran",
    "home.goals": [
      "Merekonstruksi pengetahuan perajin batik (indigenous science) menjadi konsep sains kimia (scientific science).",
      "Menganalisis pengaruh suhu ekstraksi terhadap intensitas warna (CIE L*a*b*, K/S), rendemen, dan spektrum UV-Vis.",
      "Merumuskan prosedur ekstraksi aman dan murah untuk praktikum kimia berbasis etnosains."
    ],
    "home.varTitle": "Variabel Percobaan",
    "home.variables": [
      "Variabel bebas: suhu ekstraksi (40, 50, 60, 70, 80 °C).",
      "Variabel terikat: intensitas warna (L*, a*, b*, K/S), absorbansi, rendemen.",
      "Variabel kontrol: waktu 30 menit, pengadukan 150 rpm, ukuran 40 mesh, jenis pelarut."
    ],
    "home.keyTitle": "Kata Kunci",
    "home.noteTitle": "Catatan:",
    "home.note": "Data pada simulasi ini merupakan model/tren yang diharapkan berdasarkan proposal penelitian (belum data eksperimen final). Nilai disajikan sebagai ilustrasi ilmiah untuk pembelajaran.",

    "theory.title": "Materi Teori",
    "theory.lead": "Pahami konsep dasar sebelum masuk ke laboratorium virtual.",

    "lab.title": "Laboratorium Virtual",
    "lab.lead": "Atur parameter ekstraksi, jalankan percobaan, lalu amati hasilnya.",
    "lab.controls": "Parameter Ekstraksi",
    "lab.tempLabel": "Suhu Ekstraksi (°C)",
    "lab.solventLabel": "Pelarut",
    "lab.solventWater": "Akuades",
    "lab.solventEtanol": "Bio-etanol 50%",
    "lab.ratioLabel": "Rasio bahan : pelarut (g/mL)",
    "lab.ratioDense": "Lebih pekat",
    "lab.ratioStd": "Standar",
    "lab.ratioDilute": "Lebih encer",
    "lab.fixed": "Parameter tetap: waktu 30 menit, pengadukan 150 rpm, ukuran partikel 40 mesh.",
    "lab.run": "Mulai Ekstraksi",
    "lab.save": "Simpan ke Tabel Data",
    "lab.reset": "Reset",
    "lab.statusIdle": "Atur parameter, lalu klik \"Mulai Ekstraksi\".",
    "lab.statusRunning": "Mengekstraksi pada suhu {T} °C … memanaskan, mengaduk, mengamati warna…",
    "lab.statusDone": "Selesai! Ekstrak diperoleh pada suhu {T} °C. Warna, absorbansi, dan rendemen telah terukur.",
    "lab.statusSaved": "Data tersimpan ke tabel. ✅ (suhu {T} °C)",
    "lab.statusDup": "Data dengan suhu & kondisi yang sama sudah ada di tabel.",
    "lab.beakerCaption": "Warna ekstrak hasil simulasi",
    "lab.spectrumTitle": "Spektrum Serapan UV-Vis",
    "lab.beakerIdle": "Tunggu…",
    "lab.beakerEmpty": "Pelarut",

    "metric.A": "Absorbansi (A)",
    "metric.lamda": "λ maks (nm)",
    "metric.L": "L*",
    "metric.a": "a*",
    "metric.b": "b*",
    "metric.KS": "K/S",
    "metric.yield": "Rendemen (%)",

    "metric.A.tip": "Absorbansi pada λ maks",
    "metric.lamda.tip": "Panjang gelombang serapan maksimum",
    "metric.L.tip": "Kecerahan (CIE L*)",
    "metric.a.tip": "Sumbu warna merah–hijau (CIE a*)",
    "metric.b.tip": "Sumbu warna kuning–biru (CIE b*)",
    "metric.KS.tip": "Kekuatan warna (Kubelka-Munk)",
    "metric.yield.tip": "Rendemen gravimetri",

    "data.title": "Data & Grafik Hasil",
    "data.lead": "Tabel dan grafik hasil ekstraksi yang sudah Anda jalankan serta perbandingan antar-suhu.",
    "data.loadDemo": "Muat Data Contoh (5 suhu)",
    "data.clear": "Bersihkan",
    "data.empty": "Belum ada data. Jalankan ekstraksi di tab Virtual Lab, atau muat data contoh.",
    "data.del": "Hapus baris",

    "tbl.temp": "Suhu (°C)",
    "tbl.solvent": "Pelarut",
    "tbl.ratio": "Rasio",
    "tbl.A": "A",
    "tbl.lamda": "λ maks (nm)",
    "tbl.L": "L*",
    "tbl.a": "a*",
    "tbl.b": "b*",
    "tbl.KS": "K/S",
    "tbl.yield": "Rendemen (%)",
    "tbl.color": "Warna",

    "chart.aStar": "Intensitas Warna (a*) vs Suhu",
    "chart.yield": "Rendemen (%) vs Suhu",
    "chart.ks": "Kekuatan Warna (K/S) vs Suhu",
    "chart.spectrum": "Spektrum UV-Vis pada Berbagai Suhu (akuades, 1:15)",
    "chart.tempAxis": "Suhu (°C)",
    "chart.yieldAxis": "Rendemen (%)",
    "chart.spectrumWl": "Panjang Gelombang (nm)",
    "chart.lammax": "λmaks",
    "chart.Aaxis": "Absorbansi (A)",
    "chart.noData": "— belum ada data —",

    "quiz.title": "Kuis Pemahaman",
    "quiz.lead": "Uji pemahaman Anda setelah melakukan simulasi dan membaca materi.",
    "quiz.notAll": "Masih ada soal yang belum dijawab. Lanjutkan memeriksa?",
    "quiz.submit": "Periksa Jawaban",
    "quiz.retry": "Ulangi Kuis",
    "quiz.score": "Skor Anda: {n} / {total}",
    "quiz.perfect": "Sempurna! Anda menguasai materi. 🎉",
    "quiz.good": "Bagus! Sedikit lagi menuju sempurna.",
    "quiz.ok": "Lumayan. Coba baca kembali materi teori.",
    "quiz.low": "Perlu belajar lagi. Kembalilah ke materi teori dan simulasi.",

    "lkpd.title": "Lembar Kerja Peserta Didik (LKPD)",
    "lkpd.lead": "Panduan kegiatan praktikum mandiri yang dapat Anda isi, lalu cetak atau unduh.",
    "lkpd.print": "Cetak / Simpan PDF",

    "ind.title": "Indikator Asam–Basa Kayu Secang",
    "ind.lead": "Ekstrak kayu secang juga berfungsi sebagai indikator pH alami — warnanya berubah sesuai keasaman/kebasaan larutan.",
    "ind.controlTitle": "Uji Warna terhadap pH",
    "ind.phLabel": "pH Larutan",
    "ind.neutral": "Larutan netral — ekstrak berwarna merah-oranye.",
    "ind.acidStrong": "Asam kuat — ekstrak berwarna kuning-oranye.",
    "ind.acidWeak": "Asam lemah — ekstrak berwarna oranye-merah.",
    "ind.baseWeak": "Basa lemah — ekstrak berwarna merah muda/keunguan.",
    "ind.baseStrong": "Basa kuat — ekstrak berwarna ungu-violet.",
    "ind.beakerCaption": "Warna ekstrak pada pH terpilih",
    "ind.mechanismTitle": "Mengapa warnanya berubah?",
    "ind.mechanism": "Brazilein bersifat indikator karena struktur kuinoidnya dapat menerima/melepas proton (H⁺) pada gugus hidroksilnya. Perubahan bentuk molekul menggeser serapan cahaya, sehingga warna tampak berbeda pada kondisi asam (oranye-merah) dan basa (ungu-merah muda).",

    "vid.title": "Video Penjelasan",
    "vid.lead": "Tonton penjelasan visual tentang ekstraksi kayu secang, lalu telusuri video referensi dari YouTube.",
    "vid.caption": "Video penjelasan (78 detik) dibuat khusus untuk media pembelajaran ini — narasi Bahasa Indonesia, animasi 2D.",
    "vid.noSupport": "Browser Anda tidak mendukung pemutaran video.",
    "vid.molTitle": "Model 3D Molekul (ilustrasi)",
    "vid.molHint": "Gerakkan kursor di atasnya untuk memutar molekul.",
    "vid.ytTitle": "Video referensi dari YouTube",
    "vid.offlineNote": "Tautan YouTube memerlukan koneksi internet.",
    "vid.watch": "Tonton di YouTube",

    "footer.line1": "Virtual Lab Ekstraksi Kayu Secang — Media pembelajaran berbasis etnosains.",
    "footer.line2": "Disusun berdasarkan proposal: \"Pengaruh Suhu Ekstraksi terhadap Intensitas Warna Ekstrak Kayu Secang sebagai Pewarna Alami\"."
  },

  en: {
    "app.title": "Sappanwood Extraction Virtual Lab",
    "app.subtitle": "The Effect of Extraction Temperature on the Color Intensity of a Natural Dye",
    "app.kicker": "Virtual Chemistry Lab",
    "nav.home": "Home",
    "nav.theory": "Theory",
    "nav.lab": "Virtual Lab",
    "nav.indikator": "Indicator",
    "nav.video": "Video",
    "nav.data": "Data & Graphs",
    "nav.quiz": "Quiz",
    "nav.lkpd": "Worksheet",

    "ui.themeToggle": "Toggle theme",
    "ui.langToggle": "Switch language",
    "ui.mainNav": "Main navigation",

    "eyebrow.theory": "Module 01 · Foundations",
    "eyebrow.lab": "Module 02 · Practicum",
    "eyebrow.ind": "Module 03 · Exploration",
    "eyebrow.video": "Module 04 · Media",
    "eyebrow.data": "Module 05 · Analysis",
    "eyebrow.quiz": "Module 06 · Evaluation",
    "eyebrow.lkpd": "Module 07 · Worksheet",

    "home.heroTitle": "Extracting Natural Dye from Sappanwood",
    "home.heroLead": "Learn how extraction temperature affects the color intensity of sappanwood (Caesalpinia sappan L.) extract — from batik artisans' wisdom to modern chemistry.",
    "home.kicker": "Batik Ethnoscience × Modern Chemistry",
    "home.ctaStart": "Start Experiment",
    "home.ctaTheory": "Read Theory",
    "home.statTemp": "Temperature levels",
    "home.statTime": "Extraction time",
    "home.statRpm": "Stirring",
    "home.goalTitle": "Learning Objectives",
    "home.goals": [
      "Reconstruct batik artisans' knowledge (indigenous science) into scientific chemistry concepts.",
      "Analyze the effect of extraction temperature on color intensity (CIE L*a*b*, K/S), yield, and UV-Vis spectra.",
      "Formulate a safe, low-cost extraction procedure for ethnoscience-based chemistry practicum."
    ],
    "home.varTitle": "Experimental Variables",
    "home.variables": [
      "Independent: extraction temperature (40, 50, 60, 70, 80 °C).",
      "Dependent: color intensity (L*, a*, b*, K/S), absorbance, yield.",
      "Controlled: 30 min duration, 150 rpm stirring, 40 mesh particle size, solvent type."
    ],
    "home.keyTitle": "Keywords",
    "home.noteTitle": "Note:",
    "home.note": "Data in this simulation is a model/expected trend based on the research proposal (not final experimental data). Values are presented as scientific illustration for learning.",

    "theory.title": "Theory",
    "theory.lead": "Understand the basic concepts before entering the virtual lab.",

    "lab.title": "Virtual Laboratory",
    "lab.lead": "Set extraction parameters, run the experiment, and observe the results.",
    "lab.controls": "Extraction Parameters",
    "lab.tempLabel": "Extraction Temperature (°C)",
    "lab.solventLabel": "Solvent",
    "lab.solventWater": "Distilled water",
    "lab.solventEtanol": "Bio-ethanol 50%",
    "lab.ratioLabel": "Material : solvent ratio (g/mL)",
    "lab.ratioDense": "More concentrated",
    "lab.ratioStd": "Standard",
    "lab.ratioDilute": "More dilute",
    "lab.fixed": "Fixed parameters: 30 min duration, 150 rpm stirring, 40 mesh particle size.",
    "lab.run": "Start Extraction",
    "lab.save": "Save to Data Table",
    "lab.reset": "Reset",
    "lab.statusIdle": "Set parameters, then click \"Start Extraction\".",
    "lab.statusRunning": "Extracting at {T} °C … heating, stirring, observing color…",
    "lab.statusDone": "Done! Extract obtained at {T} °C. Color, absorbance, and yield measured.",
    "lab.statusSaved": "Data saved to the table. ✅ ({T} °C)",
    "lab.statusDup": "Data with the same temperature & conditions already exists in the table.",
    "lab.beakerCaption": "Simulated extract color",
    "lab.spectrumTitle": "UV-Vis Absorption Spectrum",
    "lab.beakerIdle": "Waiting…",
    "lab.beakerEmpty": "Solvent",

    "metric.A": "Absorbance (A)",
    "metric.lamda": "λ max (nm)",
    "metric.L": "L*",
    "metric.a": "a*",
    "metric.b": "b*",
    "metric.KS": "K/S",
    "metric.yield": "Yield (%)",

    "metric.A.tip": "Absorbance at λ max",
    "metric.lamda.tip": "Maximum absorption wavelength",
    "metric.L.tip": "Lightness (CIE L*)",
    "metric.a.tip": "Red–green axis (CIE a*)",
    "metric.b.tip": "Yellow–blue axis (CIE b*)",
    "metric.KS.tip": "Color strength (Kubelka-Munk)",
    "metric.yield.tip": "Gravimetric yield",

    "data.title": "Data & Graphs",
    "data.lead": "Table and graphs of your extraction runs plus cross-temperature comparison.",
    "data.loadDemo": "Load Sample Data (5 temperatures)",
    "data.clear": "Clear",
    "data.empty": "No data yet. Run an extraction in the Virtual Lab tab, or load sample data.",
    "data.del": "Delete row",

    "tbl.temp": "Temp (°C)",
    "tbl.solvent": "Solvent",
    "tbl.ratio": "Ratio",
    "tbl.A": "A",
    "tbl.lamda": "λ max (nm)",
    "tbl.L": "L*",
    "tbl.a": "a*",
    "tbl.b": "b*",
    "tbl.KS": "K/S",
    "tbl.yield": "Yield (%)",
    "tbl.color": "Color",

    "chart.aStar": "Color Intensity (a*) vs Temperature",
    "chart.yield": "Yield (%) vs Temperature",
    "chart.ks": "Color Strength (K/S) vs Temperature",
    "chart.spectrum": "UV-Vis Spectra at Various Temperatures (water, 1:15)",
    "chart.tempAxis": "Temperature (°C)",
    "chart.yieldAxis": "Yield (%)",
    "chart.spectrumWl": "Wavelength (nm)",
    "chart.lammax": "λmax",
    "chart.Aaxis": "Absorbance (A)",
    "chart.noData": "— no data —",

    "quiz.title": "Comprehension Quiz",
    "quiz.lead": "Test your understanding after running the simulation and reading the theory.",
    "quiz.notAll": "Some questions are still unanswered. Continue checking?",
    "quiz.submit": "Check Answers",
    "quiz.retry": "Retry Quiz",
    "quiz.score": "Your score: {n} / {total}",
    "quiz.perfect": "Perfect! You have mastered the material. 🎉",
    "quiz.good": "Great! Just one step from perfect.",
    "quiz.ok": "Not bad. Try reviewing the theory again.",
    "quiz.low": "More study needed. Return to the theory and simulation.",

    "lkpd.title": "Student Worksheet (LKPD)",
    "lkpd.lead": "A guided self-practicum you can fill in, then print or save.",
    "lkpd.print": "Print / Save as PDF",

    "ind.title": "Sappanwood Acid–Base Indicator",
    "ind.lead": "Sappanwood extract also works as a natural pH indicator — its color changes with the acidity/basicity of the solution.",
    "ind.controlTitle": "Test Color vs pH",
    "ind.phLabel": "Solution pH",
    "ind.neutral": "Neutral solution — extract is red-orange.",
    "ind.acidStrong": "Strong acid — extract is yellow-orange.",
    "ind.acidWeak": "Weak acid — extract is orange-red.",
    "ind.baseWeak": "Weak base — extract is pink/purplish.",
    "ind.baseStrong": "Strong base — extract is purple-violet.",
    "ind.beakerCaption": "Extract color at the selected pH",
    "ind.mechanismTitle": "Why does the color change?",
    "ind.mechanism": "Brazilein acts as an indicator because its quinoid structure can accept/release protons (H⁺) on its hydroxyl groups. This molecular change shifts its light absorption, so the color differs in acidic (orange-red) and basic (purple-pink) conditions.",

    "vid.title": "Explanation Video",
    "vid.lead": "Watch a visual explanation of sappanwood extraction, then explore reference videos from YouTube.",
    "vid.caption": "A 78-second explanation video made specifically for this learning media — Indonesian narration, 2D animation.",
    "vid.noSupport": "Your browser does not support video playback.",
    "vid.molTitle": "3D Molecule Model (illustration)",
    "vid.molHint": "Move your cursor over it to rotate the molecule.",
    "vid.ytTitle": "Reference videos from YouTube",
    "vid.offlineNote": "YouTube links require an internet connection.",
    "vid.watch": "Watch on YouTube",

    "footer.line1": "Sappanwood Extraction Virtual Lab — Ethnoscience-based learning media.",
    "footer.line2": "Based on the proposal: \"The Effect of Extraction Temperature on the Color Intensity of Sappanwood Extract as a Natural Dye\"."
  }
};

/* ---------- v3 additions (konten & fitur baru) ---------- */
Object.assign(I18N.id, {
  "home.whyTitle": "Mengapa Kayu Secang?",
  "home.whyLead": "Satu bahan lokal, tiga lapis makna: warisan budaya, bukti ilmiah, dan pilihan berkelanjutan.",
  "home.why1Title": "Kearifan Lokal",
  "home.why1Body": "Perajin batik telah memakai rebusan secang turun-temurun. Pengetahuan ini menjadi titik awal pembelajaran yang kontekstual.",
  "home.why2Title": "Bukti Ilmiah",
  "home.why2Body": "Kandungan brazilin–brazilein dapat diukur melalui absorbansi, CIE L*a*b*, dan K/S, sehingga warna tidak lagi dinilai hanya secara subjektif.",
  "home.why3Title": "Pilihan Berkelanjutan",
  "home.why3Body": "Pewarna alami dari teras kayu menawarkan alternatif yang lebih ramah lingkungan dibanding pewarna sintetis.",
  "home.flowTitle": "Alur Belajar",
  "home.flowLead": "Empat langkah singkat dari konsep menuju kesimpulan.",
  "home.flow1Title": "Pahami Teori",
  "home.flow1Body": "Mulai dari etnosains, pigmen, dan parameter warna.",
  "home.flow2Title": "Atur Parameter",
  "home.flow2Body": "Pilih suhu, pelarut, dan rasio bahan–pelarut.",
  "home.flow3Title": "Jalankan Simulasi",
  "home.flow3Body": "Amati warna ekstrak beserta spektrum serapannya.",
  "home.flow4Title": "Simpulkan",
  "home.flow4Body": "Bandingkan data, kerjakan kuis, lalu isi LKPD.",
  "home.specTitle": "Kurva Serapan Brazilein",
  "home.specNote": "Model edukasi · akuades 1:15 · puncak ≈ 540 nm",
  "home.specHint": "Pilih suhu untuk langsung mencoba di lab",
  "home.presetTip": "Atur lab ke {T} °C",

  "theory.tocTitle": "Daftar Topik",
  "theory.tocAria": "Daftar topik teori",
  "theory.glossaryTitle": "Glosarium",
  "theory.glossaryHint": "Klik istilah untuk membuka definisinya.",
  "theory.refsTitle": "Referensi & Bacaan Lanjutan",
  "theory.refsNote": "Daftar ini adalah pintu masuk literatur dan bukan kutipan resmi proposal penelitian.",

  "lab.presets": "Preset suhu cepat",
  "lab.deltaTitle": "Dibandingkan run sebelumnya",
  "lab.deltaA": "Δa*",
  "lab.deltaKS": "ΔK/S",
  "lab.deltaYield": "Δrendemen",
  "lab.deltaVs": "vs {T} °C",

  "data.statsTitle": "Ringkasan Data",
  "data.statCount": "Jumlah data",
  "data.statMeanA": "Rata-rata A",
  "data.statBestA": "A tertinggi",
  "data.statMeanYield": "Rata-rata rendemen",
  "data.subSaved": "Kombinasi tersimpan",
  "data.subAll": "Semua data",
  "data.optTitle": "Rekomendasi Suhu Optimum",
  "data.optBody": "Data Anda menunjukkan absorbansi tertinggi pada {T} °C (A = {A}). Jadikan suhu ini titik awal optimasi, lalu uji variasi di sekitarnya.",
  "data.optNote": "Dihitung dari data tersimpan, bukan dari kurva model.",
  "data.export": "Ekspor CSV",
  "data.confirmClear": "Hapus semua data dari tabel? Tindakan ini tidak dapat dibatalkan.",
  "data.emptyTitle": "Tabel masih kosong",
  "data.emptyAction": "Muat data contoh",

  "quiz.progressLabel": "Progres jawaban",
  "quiz.progress": "{n} / {total} terjawab",

  "lkpd.fill": "Isi dari Data",
  "lkpd.autoNote": "Baris terisi otomatis dari data yang Anda simpan di Virtual Lab.",
  "lkpd.filled": "Tabel pengamatan diisi dari data tersimpan.",
  "lkpd.fillEmpty": "Belum ada data tersimpan untuk diisi.",

  "ind.houseTitle": "pH Larutan Sehari-hari",
  "ind.houseHint": "Klik larutan untuk menguji warnanya pada skala di atas.",
  "ind.housePh": "pH {pH}",
  "ind.stepsTitle": "Cara Kerja Indikator Alami",
  "ind.step1Title": "Siapkan ekstrak",
  "ind.step1Body": "Rebus serutan kayu secang hingga pekat, lalu saring.",
  "ind.step2Title": "Teteskan ke larutan uji",
  "ind.step2Body": "Tambahkan beberapa tetes ekstrak ke sampel yang akan diuji.",
  "ind.step3Title": "Bandingkan warna",
  "ind.step3Body": "Cocokkan warna dengan skala pH untuk memperkirakan sifat larutan.",

  "vid.keyPointsTitle": "Poin Utama Video",
  "vid.keyPointsHint": "Klik untuk melompat ke bagian video.",
  "vid.atTime": "Lompat ke menit {t}",

  "footer.sitemap": "Peta Situs",
  "footer.creditsTitle": "Kredit & Lisensi",
  "footer.license": "Dibuat untuk pembelajaran kimia berbasis etnosains. Data simulasi bersifat ilustratif.",
  "footer.version": "Versi 3.0 · 2026",
  "footer.top": "Kembali ke atas",

  "toast.saved": "Data tersimpan ke tabel.",
  "toast.duplicate": "Data dengan kondisi yang sama sudah ada.",
  "toast.deleted": "Baris data dihapus.",
  "toast.cleared": "Semua data telah dibersihkan.",
  "toast.exported": "CSV berhasil diunduh.",
  "toast.lkpdFilled": "Tabel pengamatan diisi dari data.",
  "toast.lkpdEmpty": "Belum ada data tersimpan."
});

Object.assign(I18N.en, {
  "home.whyTitle": "Why Sappanwood?",
  "home.whyLead": "One local material, three layers of meaning: cultural heritage, scientific evidence, and a sustainable choice.",
  "home.why1Title": "Local Wisdom",
  "home.why1Body": "Batik artisans have used sappanwood decoction for generations. This knowledge is the starting point for contextual learning.",
  "home.why2Title": "Scientific Evidence",
  "home.why2Body": "Brazilin–brazilein content can be measured through absorbance, CIE L*a*b*, and K/S, so color is no longer judged only subjectively.",
  "home.why3Title": "Sustainable Choice",
  "home.why3Body": "Natural dye from heartwood offers a more eco-friendly alternative to synthetic dyes.",
  "home.flowTitle": "Learning Flow",
  "home.flowLead": "Four short steps from concept to conclusion.",
  "home.flow1Title": "Understand the Theory",
  "home.flow1Body": "Start with ethnoscience, pigments, and color parameters.",
  "home.flow2Title": "Set Parameters",
  "home.flow2Body": "Choose temperature, solvent, and material–solvent ratio.",
  "home.flow3Title": "Run the Simulation",
  "home.flow3Body": "Observe the extract color and its absorption spectrum.",
  "home.flow4Title": "Conclude",
  "home.flow4Body": "Compare data, take the quiz, and complete the worksheet.",
  "home.specTitle": "Brazilein Absorption Curve",
  "home.specNote": "Educational model · water 1:15 · peak ≈ 540 nm",
  "home.specHint": "Pick a temperature to try it in the lab",
  "home.presetTip": "Set the lab to {T} °C",

  "theory.tocTitle": "Topic List",
  "theory.tocAria": "Theory topic list",
  "theory.glossaryTitle": "Glossary",
  "theory.glossaryHint": "Click a term to reveal its definition.",
  "theory.refsTitle": "References & Further Reading",
  "theory.refsNote": "This list is an entry point to the literature, not an official citation of the research proposal.",

  "lab.presets": "Quick temperature presets",
  "lab.deltaTitle": "Compared with the previous run",
  "lab.deltaA": "Δa*",
  "lab.deltaKS": "ΔK/S",
  "lab.deltaYield": "Δyield",
  "lab.deltaVs": "vs {T} °C",

  "data.statsTitle": "Data Summary",
  "data.statCount": "Data points",
  "data.statMeanA": "Mean A",
  "data.statBestA": "Highest A",
  "data.statMeanYield": "Mean yield",
  "data.subSaved": "Saved combinations",
  "data.subAll": "All data",
  "data.optTitle": "Optimum Temperature Recommendation",
  "data.optBody": "Your data shows the highest absorbance at {T} °C (A = {A}). Use this temperature as an optimization starting point, then test variations around it.",
  "data.optNote": "Calculated from saved data, not from the model curve.",
  "data.export": "Export CSV",
  "data.confirmClear": "Delete all data from the table? This action cannot be undone.",
  "data.emptyTitle": "The table is still empty",
  "data.emptyAction": "Load sample data",

  "quiz.progressLabel": "Answer progress",
  "quiz.progress": "{n} / {total} answered",

  "lkpd.fill": "Fill from Data",
  "lkpd.autoNote": "Rows are filled automatically from the data you saved in the Virtual Lab.",
  "lkpd.filled": "The observation table was filled from saved data.",
  "lkpd.fillEmpty": "No saved data to fill in yet.",

  "ind.houseTitle": "Everyday Solution pH",
  "ind.houseHint": "Click a solution to test its color on the scale above.",
  "ind.housePh": "pH {pH}",
  "ind.stepsTitle": "How a Natural Indicator Works",
  "ind.step1Title": "Prepare the extract",
  "ind.step1Body": "Boil sappanwood shavings until concentrated, then filter.",
  "ind.step2Title": "Add to the test solution",
  "ind.step2Body": "Add a few drops of extract to the sample being tested.",
  "ind.step3Title": "Compare the color",
  "ind.step3Body": "Match the color against the pH scale to estimate the solution's nature.",

  "vid.keyPointsTitle": "Video Key Points",
  "vid.keyPointsHint": "Click to jump to that part of the video.",
  "vid.atTime": "Jump to minute {t}",

  "footer.sitemap": "Sitemap",
  "footer.creditsTitle": "Credits & License",
  "footer.license": "Made for ethnoscience-based chemistry learning. Simulation data is illustrative.",
  "footer.version": "Version 3.0 · 2026",
  "footer.top": "Back to top",

  "toast.saved": "Data saved to the table.",
  "toast.duplicate": "Data with the same conditions already exists.",
  "toast.deleted": "Data row deleted.",
  "toast.cleared": "All data has been cleared.",
  "toast.exported": "CSV downloaded.",
  "toast.lkpdFilled": "The observation table was filled from data.",
  "toast.lkpdEmpty": "No saved data yet."
});

let currentLang = "id";

/** Terjemahkan kunci dari kamus aktif. */
function t(key) {
  const dict = I18N[currentLang] || I18N.id;
  return dict[key] != null ? dict[key] : key;
}

/** Pilih string sesuai bahasa aktif dari objek {id, en}. */
function tl(obj) {
  if (obj == null) return "";
  if (typeof obj === "string") return obj;
  return obj[currentLang] != null ? obj[currentLang] : (obj.id != null ? obj.id : "");
}

/** Isi placeholder {token} dengan nilai dari map. */
function fill(str, map) {
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (map[k] != null ? map[k] : m));
}

function setLang(lang) {
  currentLang = (lang === "en" || lang === "id") ? lang : "id";
  applyStaticTranslations();
  window.dispatchEvent(new CustomEvent("langchange", { detail: { lang: currentLang } }));
}

/** Terapkan terjemahan ke elemen [data-i18n] dan daftar [data-i18n-list]. */
function applyStaticTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-list]").forEach((ul) => {
    const key = ul.getAttribute("data-i18n-list");
    const items = t(key);
    ul.innerHTML = "";
    (Array.isArray(items) ? items : []).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
  });
}
