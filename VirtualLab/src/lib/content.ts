/* =========================================================
   Otomatis dihasilkan dari js/content.js (const CONTENT) — jangan disunting di sini;
   ubah sumber vanilla lalu jalankan ulang scripts/extract-data.cjs.
   Materi teori, kuis, video, dan LKPD dalam pasangan {id, en}.
   ========================================================= */

export const CONTENT = {

  keywords: {
    id: "Suhu Ekstraksi · Intensitas Warna · Kayu Secang · Brazilin · Brazilein · Pewarna Alami · Etnosains Batik · Spektrofotometri UV-Vis · CIE L*a*b* · K/S",
    en: "Extraction Temperature · Color Intensity · Sappanwood · Brazilin · Brazilein · Natural Dye · Batik Ethnoscience · UV-Vis Spectrophotometry · CIE L*a*b* · K/S"
  },

  youtube: [
    { id: "lYf5wnWPNAk",
      tag: { id: "Etnosains", en: "Ethnoscience" },
      title: { id: "Eksplorasi Pewarna Kayu Secang pada Tekstil Ecoprint", en: "Exploring Sappanwood Dye on Ecoprint Textiles" },
      channel: "Balai Besar Kerajinan dan Batik" },
    { id: "T6AgyuUGfi4",
      tag: { id: "Kimia Pigmen", en: "Pigment Chemistry" },
      title: { id: "Senyawa Isolat Brazilin dalam Tanaman Kayu Secang", en: "Brazilin Isolate Compound in Sappanwood" },
      channel: "STFI Bandung" },
    { id: "QOElygNgAm8",
      tag: { id: "Praktikum", en: "Practicum" },
      title: { id: "Praktikum Ekstraksi Kayu Secang (Soxhletasi)", en: "Sappanwood Extraction Practicum (Soxhlet)" },
      channel: "Praktikum Farmasi" },
    { id: "ffp6-R09pIg",
      tag: { id: "Pewarnaan", en: "Dyeing" },
      title: { id: "How to Dye with Sappanwood (Eastern Brazilwood)", en: "How to Dye with Sappanwood (Eastern Brazilwood)" },
      channel: "Wildcraft Dyeing" }
  ],

  /* ---------- TEORI ---------- */
  theory: [
    {
      id: "secang",
      icon: "wood",
      title: { id: "Kayu Secang dan Etnosains Batik", en: "Sappanwood and Batik Ethnoscience" },
      blocks: [
        { type: "p",
          id: "Kayu secang (Caesalpinia sappan L., sinonim Biancaea sappan) adalah tumbuhan berkayu yang bagian terasnya menghasilkan pewarna merah alami. Sejak dahulu, perajin batik nusantara merebus serutan kayu secang untuk menghasilkan gradasi warna merah yang khas, elegan, dan ramah lingkungan.",
          en: "Sappanwood (Caesalpinia sappan L., synonym Biancaea sappan) is a woody plant whose heartwood yields a red natural dye. For centuries, batik artisans across the archipelago have boiled sappanwood shavings to produce distinctive, elegant, and eco-friendly red tones." },
        { type: "p",
          id: "Tradisi ini merupakan pengetahuan asli masyarakat (indigenous science) yang bersifat intuitif: merebus tanpa kontrol suhu, perbandingan pelarut, maupun waktu yang terukur. Dalam pembelajaran kimia, praktik ini dapat direkonstruksi menjadi pengetahuan sains ilmiah (scientific science).",
          en: "This tradition is indigenous science (intuitive): boiling without controlled temperature, solvent ratio, or measured time. In chemistry education, this practice can be reconstructed into formal scientific knowledge." },
        { type: "p",
          id: "Etnosains menjembatani fenomena bahan alam lokal dengan konsep kimia modern, sehingga pembelajaran menjadi kontekstual dan bermakna (meaningful learning).",
          en: "Ethnoscience bridges local natural-material phenomena with modern chemistry concepts, making learning contextual and meaningful." },
        { type: "image",
          src: "assets/batik_secang.jpg",
          alt: { id: "Proses pewarnaan tradisional kain batik menggunakan rebusan kayu secang", en: "Traditional batik dyeing using sappanwood decoction" },
          caption: { id: "Gambar 1.1: Proses pewarnaan tradisional kain batik menggunakan rebusan kayu secang (Caesalpinia sappan L.).", en: "Figure 1.1: Traditional batik dyeing using sappanwood (Caesalpinia sappan L.) decoction." } }
      ]
    },
    {
      id: "pigmen",
      icon: "molecule",
      title: { id: "Kimia Pigmen: Brazilin → Brazilein", en: "Pigment Chemistry: Brazilin → Brazilein" },
      blocks: [
        { type: "p",
          id: "Zat warna utama kayu secang adalah golongan homoisoflavonoid. Brazilin (C₁₆H₁₄O₅) adalah senyawa utama yang hampir tidak berwarna dan bersifat termolabil (mudah rusak oleh panas). Melalui oksidasi (udara/panas), brazilin berubah menjadi brazilein (C₁₆H₁₂O₅) yang berwarna merah.",
          en: "The main colorant of sappanwood is a homoisoflavonoid. Brazilin (C₁₆H₁₄O₅) is the main, nearly colorless compound and is thermolabile (easily damaged by heat). Through oxidation (air/heat), brazilin converts into brazilein (C₁₆H₁₂O₅), which is red." },
        { type: "chem",
          id: "brazilin (tak berwarna)  ──[O₂ / panas]──▶  brazilein (merah, kromofor kuinoid)\n\nC₁₆H₁₄O₅                    C₁₆H₁₂O₅\nλ maks ≈ 285 nm              λ maks ≈ 540 nm",
          en: "brazilin (colorless)  ──[O₂ / heat]──▶  brazilein (red, quinoid chromophore)\n\nC₁₆H₁₄O₅                    C₁₆H₁₂O₅\nλ max ≈ 285 nm              λ max ≈ 540 nm" },
        { type: "p",
          id: "Pemanasan yang tepat mempercepat pelepasan dan oksidasi brazilin menjadi brazilein sehingga warna merah semakin kuat. Namun, paparan suhu berlebih (overheating) memicu degradasi termal kromofor brazilein menjadi polimer fenolik inaktif yang menurunkan mutu warna.",
          en: "Proper heating accelerates the release and oxidation of brazilin into brazilein, intensifying the red color. However, excessive heat triggers thermal degradation of the brazilein chromophore into inactive phenolic polymers, reducing color quality." },
        { type: "p",
          id: "Ekstrak secang juga bersifat indikator asam–basa: warnanya berubah bila pH lingkungan berubah, sehingga cocok sebagai indikator alami dalam praktikum kimia.",
          en: "Sappanwood extract is also an acid–base indicator: its color changes with pH, making it suitable as a natural indicator in chemistry practicum." }
      ]
    },
    {
      id: "green",
      icon: "leaf",
      title: { id: "Ekstraksi Ramah Lingkungan (Green Extraction)", en: "Green Extraction" },
      blocks: [
        { type: "p",
          id: "Ekstraksi padat–cair memisahkan zat warna dari simplisia menggunakan pelarut. Prinsipnya: pelarut masuk ke dalam sel, melarutkan pigmen (kelarutan & kepolaran), lalu pigmen berdifusi keluar (kinetika difusi Fick).",
          en: "Solid–liquid extraction separates the colorant from the plant material using a solvent. Principle: the solvent enters the cells, dissolves the pigment (solubility & polarity), and the pigment diffuses out (Fick's diffusion kinetics)." },
        { type: "list",
          items: [
            { id: "Pelarut hijau (green solvent): akuades dan bio-etanol 50% (aman, murah, tidak beracun).", en: "Green solvents: distilled water and 50% bio-ethanol (safe, cheap, non-toxic)." },
            { id: "Suhu naik → energi kinetik molekul naik → laju transfer massa dan kelarutan meningkat.", en: "Higher temperature → higher molecular kinetic energy → faster mass transfer and higher solubility." },
            { id: "Namun suhu berlebih → degradasi termal senyawa aktif (termolabilitas).", en: "But excessive temperature → thermal degradation of active compounds (thermolability)." },
            { id: "Rasio bahan:pelarut memengaruhi kepekatan dan perolehan total rendemen.", en: "The material:solvent ratio affects concentration and total yield." }
          ]
        },
        { type: "p",
          id: "Parameter dalam proposal: variasi suhu 40–80 °C, waktu 30 menit, pengadukan 150 rpm, ukuran partikel 40 mesh, rasio 1:10–1:20 g/mL.",
          en: "Parameters in the proposal: temperature variation 40–80 °C, 30 min, 150 rpm stirring, 40 mesh particle size, 1:10–1:20 g/mL ratio." }
      ]
    },
    {
      id: "representasi",
      icon: "layers",
      title: { id: "Tiga Level Representasi Kimia", en: "Three Levels of Chemical Representation" },
      blocks: [
        { type: "p",
          id: "Fenomena kimia dipahami melalui tiga level representasi yang saling terhubung:",
          en: "Chemical phenomena are understood through three interconnected levels of representation:" },
        { type: "triple",
          macro: { title: { id: "Makroskopik", en: "Macroscopic" }, body: { id: "Warna larutan ekstrak semakin merah pekat seiring kenaikan suhu, lalu berubah kecokelatan bila terlalu panas.", en: "The extract solution turns deeper red as temperature rises, then brownish when overheated." } },
          submicro: { title: { id: "Submikroskopik", en: "Submicroscopic" }, body: { id: "Molekul brazilin terlarut, berdifusi keluar sel, dan teroksidasi menjadi brazilein; ikatan kromofor putus pada panas berlebih.", en: "Brazilin molecules dissolve, diffuse out of cells, and oxidize into brazilein; chromophore bonds break under excess heat." } },
          symbolic: { title: { id: "Simbolik", en: "Symbolic" }, body: { id: "Persamaan reaksi, rumus molekul (C₁₆H₁₄O₅ → C₁₆H₁₂O₅), dan nilai L*a*b*/K/S sebagai lambang kuantitatif.", en: "Reaction equations, molecular formulas (C₁₆H₁₄O₅ → C₁₆H₁₂O₅), and L*a*b*/K/S values as quantitative symbols." } }
        }
      ]
    },
    {
      id: "kualitas",
      icon: "chart",
      title: { id: "Parameter Kualitas Warna", en: "Color Quality Parameters" },
      blocks: [
        { type: "p",
          id: "Intensitas warna diukur secara objektif melalui tiga pendekatan:",
          en: "Color intensity is measured objectively through three approaches:" },
        { type: "list",
          items: [
            { id: "Kolorimetri CIE L*a*b*: L* kecerahan (0 hitam – 100 putih), a* sumbu merah(+)/hijau(−), b* sumbu kuning(+)/biru(−).", en: "CIE L*a*b* colorimetry: L* lightness (0 black – 100 white), a* red(+)/green(−) axis, b* yellow(+)/blue(−) axis." },
            { id: "Kekuatan warna K/S (Kubelka–Munk): K/S = (1−R)² / 2R, semakin besar R kecil (gelap) semakin besar K/S.", en: "Color strength K/S (Kubelka–Munk): K/S = (1−R)² / 2R, the darker (smaller R), the higher K/S." },
            { id: "Spektrofotometri UV-Vis: nilai absorbansi (A) dan λ maks (≈ 540 nm untuk brazilein).", en: "UV-Vis spectrophotometry: absorbance (A) and λ max (≈ 540 nm for brazilein)." },
            { id: "Rendemen gravimetri: persen massa ekstrak kering terhadap massa simplisia awal.", en: "Gravimetric yield: percentage of dry extract mass relative to initial material mass." }
          ]
        },
        { type: "p",
          id: "Hasil yang diharapkan: peningkatan suhu hingga 60–80 °C meningkatkan intensitas warna merah dan rendemen, tetapi suhu berlebih mendegradasi brazilein. Terdapat suhu optimum yang mempertahankan stabilitas kromofor.",
          en: "Expected results: increasing temperature up to 60–80 °C raises red intensity and yield, but excess heat degrades brazilein. There is an optimal temperature that preserves chromophore stability." }
      ]
    },
    {
      id: "suhu-kurva",
      icon: "chart",
      title: { id: "Suhu, Kinetika, dan Titik Optimum", en: "Temperature, Kinetics, and the Optimum Point" },
      blocks: [
        { type: "p",
          id: "Kenaikan suhu menambah energi kinetik molekul pelarut dan pigmen. Akibatnya, pelarut lebih mudah menembus dinding sel, kelarutan meningkat, dan difusi brazilin ke luar bahan berlangsung lebih cepat. Laju ekstraksi naik tajam pada rentang awal pemanasan.",
          en: "Rising temperature increases the kinetic energy of solvent and pigment molecules. The solvent penetrates cell walls more easily, solubility rises, and brazilin diffuses out of the material faster. The extraction rate climbs sharply in the early heating range." },
        { type: "p",
          id: "Namun brazilein memiliki batas stabilitas. Di atas sekitar 65 °C, degradasi termal mulai menyaingi laju ekstraksi. Kedua proses yang berlawanan ini membentuk kurva respons berbentuk puncak: intensitas warna naik, mencapai maksimum, lalu menurun bila suhu terus dinaikkan.",
          en: "However, brazilein has a stability limit. Above about 65 °C, thermal degradation begins to compete with the extraction rate. These two opposing processes form a peak-shaped response curve: color intensity rises, reaches a maximum, then falls if temperature keeps increasing." },
        { type: "list",
          items: [
            { id: "40–55 °C: ekstraksi berjalan lambat; warna lebih muda dan rendemen belum maksimal.", en: "40–55 °C: extraction is slow; the color is lighter and yield is not yet maximal." },
            { id: "60–70 °C: laju ekstraksi tinggi sementara kromofor masih relatif stabil (daerah optimum).", en: "60–70 °C: high extraction rate while the chromophore remains relatively stable (the optimum region)." },
            { id: "≥ 80 °C: degradasi termal mendominasi; warna cenderung kecokelatan meski rendemen tetap tinggi.", en: "≥ 80 °C: thermal degradation dominates; the color tends brownish even though yield stays high." }
          ]
        },
        { type: "p",
          id: "Suhu optimum bukan angka universal. Nilainya bergantung pada jenis bahan, ukuran partikel, pelarut, waktu, dan kondisi pengadukan. Karena itu, data percobaan perlu dibandingkan pada kondisi kontrol yang sama.",
          en: "The optimum temperature is not a universal number. It depends on the material, particle size, solvent, time, and stirring conditions. Experimental data must therefore be compared under the same controlled conditions." }
      ]
    },
    {
      id: "konteks",
      icon: "leaf",
      title: { id: "Aplikasi, Keamanan, dan Keterbatasan Model", en: "Applications, Safety, and Model Limitations" },
      blocks: [
        { type: "p",
          id: "Ekstrak secang dipakai pada pewarnaan batik dan ecoprint, sebagai indikator pH alami, serta sebagai objek pembelajaran kimia berbasis bahan lokal. Ketiga penggunaan tersebut berakar pada sifat kromofor brazilein yang peka terhadap panas dan pH.",
          en: "Sappanwood extract is used in batik and ecoprint dyeing, as a natural pH indicator, and as a local-material chemistry learning object. All three uses stem from brazilein's chromophore, which is sensitive to heat and pH." },
        { type: "list",
          items: [
            { id: "Keselamatan: gunakan akuades atau bio-etanol 50%, hindari api terbuka, dan panaskan melalui penangas air.", en: "Safety: use distilled water or 50% bio-ethanol, avoid open flames, and heat via a water bath." },
            { id: "Reproduksibilitas: catat suhu, rasio bahan–pelarut, waktu, ukuran partikel, dan kondisi pengadukan.", en: "Reproducibility: record temperature, material–solvent ratio, time, particle size, and stirring conditions." },
            { id: "Keterbatasan model: nilai pada simulasi adalah tren edukatif, bukan data eksperimen final.", en: "Model limitation: simulation values are educational trends, not final experimental data." },
            { id: "Pengembangan: uji stabilitas cahaya, ketahanan luntur pada kain, dan pengaruh pH pencucian.", en: "Further work: test light stability, wash fastness on fabric, and the effect of washing pH." }
          ]
        },
        { type: "p",
          id: "Gunakan laboratorium virtual untuk menjelajahi tren, lalu verifikasi dengan kuis dan LKPD. Kesimpulan yang baik selalu menyebut kondisi percobaan dan batas ketidakpastiannya.",
          en: "Use the virtual lab to explore trends, then verify with the quiz and worksheet. A good conclusion always states the experimental conditions and the limits of its uncertainty." }
      ]
    }
  ],

  /* ---------- GLOSARIUM ---------- */
  glossary: [
    { term: { id: "Brazilin", en: "Brazilin" },
      def: { id: "Senyawa homoisoflavonoid utama pada kayu secang; hampir tidak berwarna dan termolabil.", en: "The main homoisoflavonoid in sappanwood; nearly colorless and thermolabile." } },
    { term: { id: "Brazilein", en: "Brazilein" },
      def: { id: "Produk oksidasi brazilin berwarna merah dengan kromofor kuinoid; λ maks ≈ 540 nm.", en: "The red oxidation product of brazilin with a quinoid chromophore; λ max ≈ 540 nm." } },
    { term: { id: "Termolabil", en: "Thermolabile" },
      def: { id: "Sifat senyawa yang mudah rusak atau terdegradasi oleh panas.", en: "A property of compounds that are easily damaged or degraded by heat." } },
    { term: { id: "Absorbansi (A)", en: "Absorbance (A)" },
      def: { id: "Ukuran banyaknya cahaya yang diserap larutan pada panjang gelombang tertentu.", en: "A measure of how much light a solution absorbs at a given wavelength." } },
    { term: { id: "λ maks", en: "λ max" },
      def: { id: "Panjang gelombang dengan serapan tertinggi; untuk brazilein sekitar 540 nm.", en: "The wavelength of maximum absorption; about 540 nm for brazilein." } },
    { term: { id: "K/S", en: "K/S" },
      def: { id: "Rasio koefisien absorpsi dan hamburan (Kubelka–Munk); makin besar, warna makin kuat.", en: "The absorption-to-scattering ratio (Kubelka–Munk); the larger it is, the stronger the color." } },
    { term: { id: "CIE L*a*b*", en: "CIE L*a*b*" },
      def: { id: "Ruang warna standar: L* kecerahan, a* merah–hijau, b* kuning–biru.", en: "A standard color space: L* lightness, a* red–green, b* yellow–blue." } },
    { term: { id: "Rendemen", en: "Yield" },
      def: { id: "Persentase massa ekstrak kering terhadap massa bahan awal.", en: "The percentage of dry extract mass relative to the initial material mass." } },
    { term: { id: "Ekstraksi padat–cair", en: "Solid–liquid extraction" },
      def: { id: "Pemisahan senyawa dari bahan padat menggunakan pelarut.", en: "Separation of compounds from a solid material using a solvent." } },
    { term: { id: "Etnosains", en: "Ethnoscience" },
      def: { id: "Praktik dan pengetahuan masyarakat lokal yang dapat direkonstruksi menjadi sains ilmiah.", en: "Local community practices and knowledge that can be reconstructed into formal science." } }
  ],

  /* ---------- REFERENSI ---------- */
  theoryRefs: [
    { id: "Kubelka, P., & Munk, F. (1931). Ein Beitrag zur Optik der Farbanstriche. Zeitschrift für technische Physik, 12, 593–601.", en: "Kubelka, P., & Munk, F. (1931). Ein Beitrag zur Optik der Farbanstriche. Zeitschrift für technische Physik, 12, 593–601." },
    { id: "Berns, R. S. (2000). Billmeyer and Saltzman's Principles of Color Technology (3rd ed.). Wiley.", en: "Berns, R. S. (2000). Billmeyer and Saltzman's Principles of Color Technology (3rd ed.). Wiley." },
    { id: "Harborne, J. B. (1987). Metode Fitokimia: Penuntun Cara Modern Menganalisis Tumbuhan. Penerbit ITB.", en: "Harborne, J. B. (1987). Phytochemical Methods: A Guide to Modern Techniques of Plant Analysis. Chapman & Hall." },
    { id: "Chemat, F., Vian, M. A., & Cravotto, G. (2012). Green Extraction of Natural Products: Concept and Principles. International Journal of Molecular Sciences, 13(7), 8615–8627.", en: "Chemat, F., Vian, M. A., & Cravotto, G. (2012). Green Extraction of Natural Products: Concept and Principles. International Journal of Molecular Sciences, 13(7), 8615–8627." }
  ],

  /* ---------- pH larutan sehari-hari ---------- */
  household: [
    { name: { id: "Air lemon", en: "Lemon juice" }, ph: 2, note: { id: "Asam sitrat", en: "Citric acid" } },
    { name: { id: "Cuka dapur", en: "Vinegar" }, ph: 3, note: { id: "Asam asetat", en: "Acetic acid" } },
    { name: { id: "Susu", en: "Milk" }, ph: 6.6, note: { id: "Hampir netral", en: "Nearly neutral" } },
    { name: { id: "Air suling", en: "Distilled water" }, ph: 7, note: { id: "Netral", en: "Neutral" } },
    { name: { id: "Air sabun", en: "Soapy water" }, ph: 9.5, note: { id: "Basa lemah", en: "Weak base" } },
    { name: { id: "Pemutih", en: "Bleach" }, ph: 12.5, note: { id: "Basa kuat", en: "Strong base" } }
  ],

  /* ---------- Poin video (detik) ---------- */
  videoKeyPoints: [
    { t: 0,
      label: { id: "Etnosains Batik & Kayu Secang", en: "Batik Ethnoscience & Sappanwood" } },
    { t: 20,
      label: { id: "Transformasi Brazilin ke Brazilein", en: "Brazilin to Brazilein Transformation" } },
    { t: 46,
      label: { id: "Pengaruh Suhu Ekstraksi (40–80 °C)", en: "Extraction Temperature Effect (40–80 °C)" } },
    { t: 72,
      label: { id: "Spektrum UV-Vis 540 nm, CIE L*a*b* & K/S", en: "UV-Vis 540 nm, CIE L*a*b* & K/S" } },
    { t: 100,
      label: { id: "Indikator pH Alami (pH 1–14)", en: "Natural pH Indicator (pH 1–14)" } },
    { t: 121,
      label: { id: "Green Chemistry, K3LH & Kesimpulan", en: "Green Chemistry, Safety & Conclusions" } }
  ],

  /* ---------- KUIS ---------- */
  quiz: [
    {
      q: { id: "Senyawa pewarna merah utama pada ekstrak kayu secang adalah …", en: "The main red coloring compound in sappanwood extract is …" },
      options: [
        { id: "Brazilein", en: "Brazilein" },
        { id: "Brazilin", en: "Brazilin" },
        { id: "Klorofil", en: "Chlorophyll" },
        { id: "Karoten", en: "Carotene" }
      ],
      answer: 0,
      explain: { id: "Brazilein (C₁₆H₁₂O₅) adalah produk oksidasi brazilin yang berwarna merah (λ maks ≈ 540 nm).", en: "Brazilein (C₁₆H₁₂O₅) is the red oxidation product of brazilin (λ max ≈ 540 nm)." }
    },
    {
      q: { id: "Brazilin sebelum teroksidasi bersifat …", en: "Before oxidation, brazilin is …" },
      options: [
        { id: "Merah pekat dan stabil terhadap panas", en: "Deep red and heat-stable" },
        { id: "Hampir tidak berwarna dan termolabil", en: "Nearly colorless and thermolabile" },
        { id: "Biru dan sangat larut dalam minyak", en: "Blue and highly oil-soluble" },
        { id: "Hijau dan mudah menguap", en: "Green and volatile" }
      ],
      answer: 1,
      explain: { id: "Brazilin hampir tak berwarna dan mudah rusak oleh panas (termolabil); oksidasi mengubahnya menjadi brazilein yang merah.", en: "Brazilin is nearly colorless and easily damaged by heat (thermolabile); oxidation turns it into red brazilein." }
    },
    {
      q: { id: "Pada spektrum UV-Vis, brazilein menyerap kuat pada panjang gelombang sekitar …", en: "In the UV-Vis spectrum, brazilein absorbs strongly around …" },
      options: [
        { id: "285 nm", en: "285 nm" },
        { id: "450 nm", en: "450 nm" },
        { id: "540 nm", en: "540 nm" },
        { id: "700 nm", en: "700 nm" }
      ],
      answer: 2,
      explain: { id: "Brazilein memiliki λ maks ≈ 540 nm (daerah hijau-kuning yang diserap, sehingga tampak merah).", en: "Brazilein has λ max ≈ 540 nm (absorbs green-yellow, hence appears red)." }
    },
    {
      q: { id: "Berdasarkan proposal, suhu ekstraksi yang memberi intensitas warna merah tertinggi adalah sekitar …", en: "According to the proposal, the extraction temperature giving the highest red intensity is around …" },
      options: [
        { id: "40 °C", en: "40 °C" },
        { id: "50 °C", en: "50 °C" },
        { id: "60–70 °C", en: "60–70 °C" },
        { id: "100 °C", en: "100 °C" }
      ],
      answer: 2,
      explain: { id: "Intensitas warna dan rendemen naik signifikan hingga 60–80 °C, namun suhu optimum yang menjaga stabilitas brazilein berada pada kisaran 60–70 °C.", en: "Color intensity and yield rise significantly up to 60–80 °C, but the optimal temperature preserving brazilein stability is around 60–70 °C." }
    },
    {
      q: { id: "Pada sistem warna CIE L*a*b*, nilai a* positif menunjukkan …", en: "In the CIE L*a*b* system, a positive a* value indicates …" },
      options: [
        { id: "Warna merah", en: "Red" },
        { id: "Warna hijau", en: "Green" },
        { id: "Warna biru", en: "Blue" },
        { id: "Kecerahan", en: "Lightness" }
      ],
      answer: 0,
      explain: { id: "Sumbu a*: positif = merah, negatif = hijau. Sumbu b*: positif = kuning, negatif = biru. L* = kecerahan.", en: "a* axis: positive = red, negative = green. b* axis: positive = yellow, negative = blue. L* = lightness." }
    },
    {
      q: { id: "Kekuatan warna K/S dirumuskan dengan K/S = …", en: "Color strength K/S is given by K/S = …" },
      options: [
        { id: "(1−R)² / 2R", en: "(1−R)² / 2R" },
        { id: "R² / (1−R)", en: "R² / (1−R)" },
        { id: "log(1/R)", en: "log(1/R)" },
        { id: "A × λ maks", en: "A × λ max" }
      ],
      answer: 0,
      explain: { id: "K/S = (1−R)² / 2R menurut teori Kubelka–Munk; R adalah reflektansi. Semakin gelap, semakin besar K/S.", en: "K/S = (1−R)² / 2R per Kubelka–Munk theory; R is reflectance. The darker, the larger K/S." }
    },
    {
      q: { id: "Mengapa pemanasan berlebih harus dihindari dalam ekstraksi kayu secang?", en: "Why should excessive heating be avoided in sappanwood extraction?" },
      options: [
        { id: "Agar pelarut tidak mendidih", en: "To keep the solvent from boiling" },
        { id: "Karena memicu degradasi termal kromofor brazilein", en: "Because it triggers thermal degradation of the brazilein chromophore" },
        { id: "Karena menambah biaya listrik", en: "Because it raises electricity cost" },
        { id: "Karena warna menjadi terlalu terang", en: "Because the color becomes too light" }
      ],
      answer: 1,
      explain: { id: "Suhu berlebih memutus ikatan kromofor kuinoid brazilein menjadi polimer fenolik inaktif yang menurunkan mutu warna.", en: "Excess heat breaks the quinoid chromophore bonds of brazilein into inactive phenolic polymers, degrading color quality." }
    },
    {
      q: { id: "Contoh pelarut hijau (green solvent) yang digunakan dalam penelitian ini adalah …", en: "Examples of green solvents used in this research are …" },
      options: [
        { id: "Aseton dan heksana", en: "Acetone and hexane" },
        { id: "Akuades dan bio-etanol 50%", en: "Distilled water and 50% bio-ethanol" },
        { id: "Kloroform dan benzena", en: "Chloroform and benzene" },
        { id: "Metanol dan dietil eter", en: "Methanol and diethyl ether" }
      ],
      answer: 1,
      explain: { id: "Akuades dan bio-etanol 50% dipilih karena aman, murah, dan ramah lingkungan untuk pembelajaran di sekolah.", en: "Distilled water and 50% bio-ethanol are chosen because they are safe, cheap, and eco-friendly for school learning." }
    },
    {
      q: { id: "Tiga level representasi kimia yang dipetakan dalam penelitian ini adalah …", en: "The three levels of chemical representation mapped in this research are …" },
      options: [
        { id: "Padat, cair, gas", en: "Solid, liquid, gas" },
        { id: "Asam, basa, garam", en: "Acid, base, salt" },
        { id: "Makroskopik, submikroskopik, simbolik", en: "Macroscopic, submicroscopic, symbolic" },
        { id: "Fisika, kimia, biologi", en: "Physics, chemistry, biology" }
      ],
      answer: 2,
      explain: { id: "Rekonstruksi etnosains dipetakan ke tiga level representasi: makroskopik (warna), submikroskopik (molekul), dan simbolik (rumus/angka).", en: "Ethnoscience reconstruction is mapped to three representation levels: macroscopic (color), submicroscopic (molecules), and symbolic (formulas/numbers)." }
    },
    {
      q: { id: "Rendemen gravimetri dihitung sebagai …", en: "Gravimetric yield is calculated as …" },
      options: [
        { id: "(massa ekstrak / massa simplisia) × 100%", en: "(extract mass / material mass) × 100%" },
        { id: "(volume pelarut / massa simplisia) × 100%", en: "(solvent volume / material mass) × 100%" },
        { id: "(absorbansi / konsentrasi) × 100%", en: "(absorbance / concentration) × 100%" },
        { id: "(suhu / waktu) × 100%", en: "(temperature / time) × 100%" }
      ],
      answer: 0,
      explain: { id: "Rendemen = (massa ekstrak kering / massa simplisia awal) × 100%.", en: "Yield = (dry extract mass / initial material mass) × 100%." }
    }
  ],

  /* ---------- LKPD ---------- */
  lkpd: {
    heading: { id: "LKPD: Ekstraksi Pewarna Alami Kayu Secang", en: "Worksheet: Natural Dye Extraction from Sappanwood" },
    subject: { id: "Kimia SMA · Materi Asam–Basa & Pewarna Alami", en: "High School Chemistry · Acid–Base & Natural Dyes" },
    identity: { id: "Nama / Name:", en: "Nama / Name:" },
    class: { id: "Kelas / Class:", en: "Kelas / Class:" },
    date: { id: "Tanggal / Date:", en: "Tanggal / Date:" },

    objective: {
      title: { id: "Tujuan", en: "Objective" },
      body: { id: "Menganalisis pengaruh suhu ekstraksi terhadap intensitas warna ekstrak kayu secang dan menghubungkannya dengan konsep kimia (kepolaran, kelarutan, termolabilitas).", en: "Analyze the effect of extraction temperature on the color intensity of sappanwood extract and relate it to chemistry concepts (polarity, solubility, thermolability)." }
    },
    hypothesis: {
      title: { id: "Hipotesis", en: "Hypothesis" },
      body: { id: "Tuliskan dugaan awal Anda tentang pengaruh suhu terhadap warna dan rendemen ekstrak.", en: "Write your initial prediction about the effect of temperature on the color and yield of the extract." },
      line: true
    },
    tools: {
      title: { id: "Alat & Bahan (usulan skala mikro)", en: "Tools & Materials (proposed microscale)" },
      items: [
        { id: "Serutan halus kayu secang (40 mesh), akuades / bio-etanol 50%", en: "Fine sappanwood shavings (40 mesh), distilled water / 50% bio-ethanol" },
        { id: "Gelas kimia, penangas air (water bath), termometer, pengaduk", en: "Beaker, water bath, thermometer, stirrer" },
        { id: "Kertas saring, botol sampel, timbangan", en: "Filter paper, sample vials, balance" },
        { id: "(Virtual) Spektrofotometer UV-Vis dan kolorimeter", en: "(Virtual) UV-Vis spectrophotometer and colorimeter" }
      ]
    },
    procedure: {
      title: { id: "Prosedur Kerja", en: "Procedure" },
      steps: [
        { id: "Timbang serutan kayu secang (mis. 2 g) dan ukur pelarut sesuai rasio (mis. 1:15 = 30 mL).", en: "Weigh sappanwood shavings (e.g. 2 g) and measure solvent per ratio (e.g. 1:15 = 30 mL)." },
        { id: "Panaskan pelarut pada suhu yang ditentukan (40–80 °C) menggunakan penangas air.", en: "Heat the solvent to the set temperature (40–80 °C) using a water bath." },
        { id: "Masukkan simplisia, ekstraksi selama 30 menit sambil diaduk 150 rpm.", en: "Add the material and extract for 30 min with 150 rpm stirring." },
        { id: "Saring, amati warna, lalu ukur absorbansi, L*a*b*, K/S, dan rendemen.", en: "Filter, observe the color, then measure absorbance, L*a*b*, K/S, and yield." },
        { id: "Ulangi untuk tiap variasi suhu dan catat hasilnya.", en: "Repeat for each temperature variation and record the results." }
      ]
    },
    dataTable: {
      title: { id: "Tabel Pengamatan", en: "Observation Table" },
      caption: { id: "Isi tabel berikut dengan hasil percobaan Anda (nyata maupun virtual).", en: "Fill the table with your experimental results (real or virtual)." },
      headers: { id: ["Suhu (°C)", "Warna", "A", "L*", "a*", "b*", "K/S", "Rendemen (%)"], en: ["Temp (°C)", "Color", "A", "L*", "a*", "b*", "K/S", "Yield (%)"] },
      rows: 5
    },
    analysis: {
      title: { id: "Analisis & Pertanyaan", en: "Analysis & Questions" },
      questions: [
        { id: "Bagaimana perubahan intensitas warna (nilai a*) terhadap kenaikan suhu ekstraksi?", en: "How does color intensity (a*) change with increasing extraction temperature?" },
        { id: "Pada suhu berapa diperoleh warna merah tertinggi? Mengapa demikian?", en: "At what temperature is the red color highest? Why?" },
        { id: "Apa yang terjadi pada pigmen brazilein jika suhu terlalu tinggi? Jelaskan secara submikroskopik.", en: "What happens to brazilein if the temperature is too high? Explain submicroscopically." },
        { id: "Jelaskan hubungan antara suhu, kelarutan, dan laju difusi dalam ekstraksi ini.", en: "Explain the relationship between temperature, solubility, and diffusion rate in this extraction." }
      ]
    },
    conclusion: {
      title: { id: "Kesimpulan", en: "Conclusion" },
      body: { id: "Tuliskan kesimpulan Anda berdasarkan hasil pengamatan.", en: "Write your conclusion based on the observations." },
      line: true
    }
  }
} as const;
