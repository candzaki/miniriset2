/* Konfigurasi: gunakan ID video, bukan URL lengkap. URL Apps Script harus HTTPS. */
const YOUTUBE_VIDEO_ID = "nhp8HpvfAXY";
const GOOGLE_SCRIPT_URL = "";
const AUTHORS = [["Zaskia Azahra","2404060068"],["Alzier Thabrani","2404060070"],["Farid Abdurrohman Zaeni","2404060086"],["Afi Zahra Rizkiana","2404060095"],["Calvin Andzaki Sya'bana","2404060096"]];
const PAGES = [
["⌂","Sampul","Awal"],["01","Identitas peserta didik","Awal"],["02","Petunjuk penggunaan","Awal"],["03","Informasi pembelajaran","Awal"],["04","Peta konsep","Awal"],
["1","Kearifan lokal batik","PBL"],["2","Eksplorasi etnosains","PBL"],["3","Konsep asam–basa","PBL"],["4","Penyelidikan warna","PBL"],["5","Evaluasi pembelajaran","Akhir"],["✎","Refleksi","Akhir"],["★","Rapor pembelajaran","Akhir"],["◎","Penutup & pustaka","Akhir"]];
const SINTAK=["Orientasi terhadap masalah","Mengorganisasikan peserta didik untuk belajar","Membimbing penyelidikan individu/kelompok","Mengembangkan dan menyajikan hasil karya","Menganalisis dan mengevaluasi proses pemecahan masalah"];
const INFO=[
["Capaian Pembelajaran","Rumusan operasional untuk kegiatan Fase F SMA/MA: peserta didik menggunakan konsep asam–basa untuk menjelaskan fenomena alam dan kehidupan sehari-hari, merancang penyelidikan, mengolah bukti, serta mengomunikasikan hasil secara bertanggung jawab."],
["Tujuan Pembelajaran","Setelah kegiatan, peserta didik mampu: (1) menjelaskan kaitan budaya batik dengan ekstraksi pigmen; (2) membedakan teori asam–basa; (3) menginterpretasikan pH dan perubahan warna indikator secang; (4) merancang penyelidikan dengan variabel terkontrol; (5) mengusulkan solusi pewarnaan batik berdasarkan bukti; (6) menyajikan hasil dan refleksi."],
["Materi Asam–Basa","Asam meningkatkan H₃O⁺ dalam air, basa meningkatkan OH⁻. Menurut Brønsted–Lowry, asam donor proton dan basa akseptor proton. Lewis menjelaskan penerima dan donor pasangan elektron. Pada 25 °C, pH < 7 asam, pH = 7 netral, pH > 7 basa; pH = −log[H₃O⁺] untuk larutan encer. Indikator berubah warna karena perubahan bentuk kimia."],
["Etnosains","Pengetahuan lokal (indigenous science) adalah pengalaman dan praktik yang diwariskan, misalnya pengrajin memilih jenis fiksator untuk memperoleh warna tertentu. Scientific science menjelaskan pengalaman tersebut melalui bukti, konsep ekstraksi, kesetimbangan asam–basa, oksidasi, dan interaksi pigmen dengan ion logam. Keduanya dihubungkan secara kritis tanpa merendahkan budaya."],
["Model PBL","Lima sintaks: orientasi pada masalah; pengorganisasian belajar; penyelidikan; pengembangan dan presentasi hasil; analisis dan evaluasi. Kegiatan 1–4 serta evaluasi/refleksi mengikuti alur tersebut. Diskusikan hasil dengan kelompok dan dukung klaim dengan data."]];
const CONCEPT=[
["🎨","Batik & secang","Pengrajin memanfaatkan kayu secang sebagai sumber zat warna; pilihan bahan dan perlakuan memengaruhi warna kain."],
["♨","Ekstraksi pigmen","Air dan pemanasan membantu memindahkan senyawa pewarna dari serutan kayu. Brazilin dapat teroksidasi menjadi brazilein."],
["🧪","Asam–basa & pH","Perubahan pH memengaruhi keseimbangan protonasi dan deprotonasi gugus pigmen."],
["🌈","Indikator alami","Warna ekstrak dapat memberi petunjuk sifat larutan tetapi bukan alat ukur pH presisi tanpa kalibrasi."],
["🧵","Fiksasi warna","Tawas, kapur, dan tunjung memengaruhi pH, interaksi pigmen dengan serat, dan/atau pembentukan kompleks logam."]];
const TOOLS=[
["wood","Kayu secang","Serutan kayu mengandung brazilin dan pigmen hasil oksidasi; sumber utama pewarna."],
["water","Air pelarut","Melarutkan dan mengekstraksi sebagian senyawa pigmen dari kayu."],
["pot","Panci ekstraksi","Wadah pemanasan air dan kayu untuk membantu ekstraksi."],
["cloth","Kain mori","Media kain katun yang menerima zat warna; malam membatasi bagian yang terkena pewarna."],
["wax","Malam / canting","Malam menutup area kain agar terbentuk motif; canting digunakan untuk mengaplikasikannya."],
["flask","Zat fiksasi","Tawas, kapur, dan tunjung dapat memengaruhi warna dan ketahanan warna."]];
const STORIES=[
["♨","Perebusan kayu","Pengrajin merebus serutan untuk memperoleh larutan berwarna.","Pelarut air dan pemanasan membantu perpindahan zat terlarut. Pemanasan berlebihan dapat mengubah atau merusak pigmen."],
["🧵","Pencelupan berulang","Kain dicelupkan beberapa kali untuk memperkuat warna.","Pigmen berinteraksi dengan serat; penambahan intensitas tidak selalu linear karena kejenuhan dan kondisi pencelupan."],
["⚗","Pemilihan fiksator","Pengrajin menggunakan tawas, air kapur, atau tunjung untuk variasi warna.","Fiksator memengaruhi pH dan interaksi dengan pigmen. Ion Fe dari tunjung dapat menghasilkan kompleks berwarna gelap."]];
const ESSAYS={
q11:"Mengapa ekstrak kayu secang dapat berubah warna ketika dicampur bahan yang berbeda?",
q12:"Bagaimana pengrajin dapat memperoleh warna batik yang berbeda dari satu sumber pewarna yang sama?",
q13:"Apa yang perlu diselidiki agar perbedaan warna dapat dijelaskan secara ilmiah?",
problem:"Rumusan masalah",hypothesis:"Hipotesis",
vfree:"Variabel bebas",vdependent:"Variabel terikat",vcontrol:"Variabel kontrol",
q41:"Bandingkan warna ekstrak dalam ketiga larutan. Bagaimana hubungannya dengan sifat asam–basa?",
q42:"Mengapa perubahan pH dapat mengubah warna brazilein? Gunakan konsep protonasi/deprotonasi.",
q43:"Mengapa volume ekstrak, volume larutan, suhu dan waktu pengamatan harus sama?",
q44:"Apakah warna saja cukup untuk menentukan pH secara tepat? Jelaskan dan usulkan pembanding.",
conclusion:"Kesimpulan penyelidikan berdasarkan data",
application:"Bagaimana hasil percobaan dapat dimanfaatkan untuk memilih fiksator batik? Jelaskan keterbatasannya.",
r1:"Apa pengetahuan baru yang diperoleh?",r2:"Apa hubungan budaya batik dengan konsep kimia?",r3:"Bagaimana pemahamanmu mengenai asam–basa?",r4:"Aktivitas apa yang paling menarik?",r5:"Apa kesulitan yang dialami?"};
const MATCHES={
practice:[["Perebusan serutan","Ekstraksi dengan pelarut"],["Warna merah muncul setelah terpapar udara","Oksidasi brazilin"],["Pencelupan berulang","Interaksi pigment–serat"],["Penambahan air kapur","Perubahan pH ke arah basa"],["Penambahan tunjung","Interaksi ion Fe dengan pigmen"]],
g2a:[["Merebus secang","Ekstraksi"],["Melapisi kain dengan malam","Perintang warna"],["Mencelup berulang","Penambahan pigmen pada serat"]],
g2b:[["Brazilin","Prekursor pigmen merah"],["Brazilein","Pigmen yang peka terhadap pH"],["Tunjung","Sumber ion besi"]],
g2c:[["Cuka memberi warna kuning-jingga","Bentuk pigmen lebih terprotonasi"],["Air soda kue mempergelap warna","Perubahan bentuk karena basa"],["Tunjung membuat kain gelap","Pembentukan kompleks dengan ion logam"]]};
const GAME_NAMES={g1:"Misi Detektif Batik",g2:"Pasangkan Budaya & Sains",g3:"Tantangan Klasifikasi Larutan",gph:"Tebak Cepat pH",g4:"Laboratorium Misteri Warna",gfix:"Misi Selamatkan Warna Batik"};
// q, options, index correct, explanation
const QUIZZES={
g1:[
["Pilih bahan yang diperlukan untuk pewarnaan secang.",["Serutan kayu secang","Baterai bekas","Bensin"],0,"Kayu secang memberikan sumber pigmen."],
["Apa pelarut yang sesuai untuk ekstraksi tradisional?",["Minyak mesin","Air","Pasir"],1,"Air menjadi pelarut ekstraksi yang lazim."],
["Alat untuk ekstraksi dengan pemanasan?",["Penghapus","Mikrofon","Panci"],2,"Panci adalah wadah perebusan."],
["Media yang diwarnai dalam batik?",["Kain mori","Kaca jendela","Kawat tembaga"],0,"Kain mori adalah media batik."],
["Apa alat pembuat pola dengan malam?",["Termometer","Canting","Gunting"],1,"Canting mengaplikasikan malam."],
["Bahan untuk fiksasi warna?",["Plastik","Gula pasir","Tawas"],2,"Tawas adalah salah satu mordan."],
["Misi utama: sumber brazilin?",["Air","Kayu secang","Malam"],1,"Brazilin berasal dari kayu secang."]],
check3:[
["Pada pH 3, larutan bersifat …",["Basa","Asam","Netral"],1,"pH di bawah 7 pada 25 °C menunjukkan asam."],
["Bentuk pigmen berubah ketika pH berubah karena …",["Protonasi dan deprotonasi","Pembentukan pasir","Pencairan kain"],0,"Perubahan keadaan protonasi mengubah penyerapan cahaya."],
["Apakah warna ekstrak dapat menentukan pH 8,23 tanpa kalibrasi?",["Ya","Selalu","Tidak"],2,"Warna merupakan petunjuk kualitatif; pengukuran presisi perlu alat terkalibrasi."]],
g3:[
["Cuka (pH kira-kira 3)",["Asam","Netral","Basa"],0,"pH 3 < 7."],
["Air murni pada 25 °C (pH 7)",["Asam","Netral","Basa"],1,"H₃O⁺ dan OH⁻ seimbang."],
["Air sabun (pH kira-kira 10)",["Asam","Netral","Basa"],2,"pH > 7."],
["Air jeruk (pH 2–4)",["Asam","Netral","Basa"],0,"Mengandung asam organik."],
["Larutan soda kue (pH sekitar 8)",["Asam","Netral","Basa"],2,"Hidrolisis bikarbonat dapat menghasilkan OH⁻."],
["Larutan NaCl murni encer ideal, pH 7",["Asam","Netral","Basa"],1,"Garam asam kuat dan basa kuat mendekati netral."]],
gph:[
["pH 1",["Asam","Netral","Basa"],0,"pH rendah."],["pH 12",["Asam","Netral","Basa"],2,"pH tinggi."],["[H₃O⁺] = [OH⁻]",["Asam","Netral","Basa"],1,"Konsentrasi ion setara."],["[H₃O⁺] = 10⁻⁴ M",["Asam","Netral","Basa"],0,"pH = 4."],["pOH = 3 pada 25 °C",["Asam","Netral","Basa"],2,"pH = 11."],["pH 7 pada 25 °C",["Asam","Netral","Basa"],1,"Netral."],["[OH⁻] lebih banyak daripada [H₃O⁺]",["Asam","Netral","Basa"],2,"Larutan basa."],["pH 5",["Asam","Netral","Basa"],0,"Kurang dari 7."]],
g4:[
["Tabung A menjadi kuning-jingga setelah penambahan ekstrak. Dugaan awal?",["Asam","Basa","Pasti pH 7"],0,"Pada model ini warna kuning-jingga mengarah ke asam."],
["Tabung B berwarna merah dan kontrol menunjukkan pH 7. Sifatnya?",["Asam kuat","Netral","Basa kuat"],1,"Kontrol pH 7 menunjukkan netral."],
["Tabung C menjadi merah keunguan dibanding kontrol. Kemungkinan?",["pH lebih rendah","Tidak ada perubahan","Lebih basa"],2,"Perubahan pH dapat menggeser bentuk pigmen."],
["Dua tabung berwarna serupa tetapi konsentrasi ekstraknya berbeda. Tindakan tepat?",["Samakan konsentrasi dan ukur pH","Simpulkan pH pasti sama","Buang data"],0,"Warna dipengaruhi konsentrasi; kontrol variabel diperlukan."],
["Tunjung menghasilkan warna sangat gelap. Apakah pasti basa kuat?",["Ya","Tidak, kompleks besi juga berperan","Pasti netral"],1,"Interaksi ion logam dapat memengaruhi warna."]],
gfix:[
["Pengrajin ingin warna lebih gelap. Tindakan ilmiah terbaik?",["Uji tunjung pada potongan kain kecil dengan pengawasan","Tambahkan semua bahan tanpa takaran","Gunakan warna acak"],0,"Tunjung dapat menggelapkan melalui interaksi ion Fe dengan pigmen."],
["Kain terlalu pucat. Langkah pertama?",["Tambahkan deterjen","Bandingkan konsentrasi ekstrak dan pengulangan pencelupan","Buang kain"],1,"Konsentrasi dan pencelupan memengaruhi intensitas."],
["Warna mudah luntur setelah pencucian. Apa tindakan terukur?",["Abaikan pencucian","Tambah pH setinggi mungkin","Bandingkan fiksator dan uji ketahanan luntur"],2,"Fiksasi dan uji luntur diperlukan untuk menilai ketahanan."],
["Ingin warna lebih kemerahan daripada kontrol asam. Apa solusi awal?",["Uji perubahan pH secara bertahap pada sampel kecil","Gunakan bahan berbahaya tanpa guru","Asumsikan semua kain identik"],0,"Perubahan pH dapat menggeser bentuk pigmen; uji dahulu."],
["Warna dengan kapur berbeda dari prediksi. Sikap tepat?",["Manipulasi catatan","Catat hasil, periksa pH, kain dan kondisi perlakuan","Paksa hasil mengikuti teori"],1,"Data nyata dan kondisi percobaan menjadi dasar revisi hipotesis."]]
};
const EVAL=[
["C2","Menurut Arrhenius, zat bersifat asam apabila dalam air …",["Meningkatkan OH⁻","Meningkatkan H₃O⁺","Menerima elektron tunggal","Menghasilkan Na⁺","Selalu berwarna merah"],1,"Asam Arrhenius meningkatkan konsentrasi H₃O⁺ dalam air."],
["C2","Pada NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, NH₃ merupakan …",["Donor proton","Asam Lewis","Akseptor proton","Ion netral setelah reaksi","Donor OH⁻"],2,"NH₃ menerima proton dari H₂O membentuk NH₄⁺."],
["C2","Asam Lewis didefinisikan sebagai …",["Penerima pasangan elektron","Pemberi proton saja","Pemberi pasangan elektron","Penghasil OH⁻ saja","Penerima neutron"],0,"Asam Lewis menerima pasangan elektron."],
["C2","Pasangan asam–basa konjugasi dari H₂CO₃ adalah …",["CO₃²⁻","H₃O⁺","OH⁻","HCO₃⁻","CO₂"],3,"H₂CO₃ melepaskan satu proton membentuk HCO₃⁻."],
["C3","Jika [H₃O⁺] = 1×10⁻³ M, pH larutan encer adalah …",["1","2","4","11","3"],4,"pH = −log(10⁻³) = 3."],
["C3","Larutan memiliki pOH 4 pada 25 °C. pH dan sifatnya adalah …",["4; asam","10; basa","7; netral","10; asam","14; basa"],1,"pH + pOH = 14, sehingga pH 10 (basa)."],
["C3","Larutan pH 3 dibanding pH 5 memiliki konsentrasi H₃O⁺ …",["2 kali lebih besar","10 kali lebih kecil","100 kali lebih besar","100 kali lebih kecil","Sama"],2,"10⁻³ / 10⁻⁵ = 10²."],
["C2","Prinsip indikator secang adalah …",["Perubahan bentuk kimia pigmen akibat pH","Pigmen selalu membeku","Semua larutan memiliki warna identik","Air berubah menjadi logam","Serat menghasilkan H₂"],0,"Keadaan protonasi pigmen memengaruhi warna yang terlihat."],
["C2","Senyawa hasil oksidasi brazilin adalah …",["Selulosa","Limonena","Kafein","Brazilein","Glukosa"],3,"Brazilin dapat teroksidasi menjadi brazilein, pigmen berwarna."],
["C3","Tujuan penghalusan serutan kayu sebelum ekstraksi adalah …",["Menghilangkan semua pigmen","Mengurangi kontak dengan pelarut","Mengubah air menjadi basa kuat","Mengubah kapas menjadi malam","Memperbesar luas kontak dengan pelarut"],4,"Luas kontak lebih besar membantu perpindahan zat."],
["C4","Tiga larutan diuji dengan volume ekstrak berbeda. Agar perbandingan valid, seharusnya …",["Semua larutan dipanaskan berbeda","Samakan volume ekstrak dan larutan serta waktu pengamatan","Hilangkan kontrol","Tambah zat fiksasi pada semua","Abaikan volume"],1,"Samakan variabel kontrol agar pengaruh jenis larutan dapat dibandingkan."],
["C4","Warna kain hasil fiksasi tunjung gelap. Kesimpulan paling tepat …",["Selalu pH 14","Selalu pH 0","Interaksi ion Fe dengan pigmen dapat menggelapkan warna","Tidak ada interaksi kimia","Semua mordan menghasilkan warna sama"],2,"Pembentukan kompleks logam dapat memengaruhi warna."],
["C4","Pengrajin mendapat hasil warna berbeda meskipun memakai secang yang sama. Faktor yang mungkin …",["pH, konsentrasi, suhu, dan jenis fiksator","Nama pengrajin saja","Bentuk meja","Hari dalam minggu semata","Tidak ada faktor"],0,"Banyak kondisi fisika dan kimia berpengaruh terhadap warna."],
["C4","Cara terbaik mengetahui pH tepat dari larutan berwarna secang adalah …",["Menebak dari warna paling gelap","Menghitung jumlah serutan","Melihat bentuk gelas","Menggunakan pH meter terkalibrasi","Mengukur panjang kain"],3,"pH meter terkalibrasi memberi pengukuran lebih tepat daripada warna saja."],
["C4","Bagaimana menerapkan etnosains saat menguji praktik pewarnaan batik?",["Menolak pengetahuan lokal","Meniru tanpa pengamatan","Mengganti semua data","Menganggap teori tidak perlu","Mendokumentasikan praktik, menguji variabel, dan menjelaskan hasil secara ilmiah"],4,"Etnosains menghubungkan praktik lokal dengan bukti dan konsep sains."]];
const STEPS=["Siapkan alat, beri label tiga wadah uji dan kenakan APD.","Ekstraksi secang dalam air hangat/panas dengan bantuan guru; biarkan dingin.","Saring ekstrak untuk memisahkan serutan.","Isi wadah dengan volume cuka encer, aquades, dan larutan soda kue yang sama.","Tambahkan volume ekstrak sama pada setiap wadah; aduk perlahan.","Amati, ukur pH bila tersedia, catat warna, dan bersihkan alat."];
const CHECKLIST=["Serutan kayu secang","Air untuk ekstraksi","Larutan cuka encer","Aquades/air","Larutan soda kue","Tiga gelas uji/tabung reaksi","Pipet tetes","Label dan alat tulis","APD (kacamata dan sarung tangan)"];
const SAMPLES=[["Cuka encer","Kuning-jingga","#f2a129","Asam"],["Aquades","Merah cerah","#dc2626","Netral (model)"],["Soda kue","Merah keunguan","#9f286b","Basa"]];
const FIX=[["Tawas","#c96153","Tawas / alum: hidrolisis ion Al dapat memberi kondisi agak asam; model warna kemerahan. Hasil kain dapat merah kecoklatan."],["Kapur","#a13c52","Kapur: air kapur Ca(OH)₂ bersifat basa; dapat menggeser warna. Arah warna kain nyata bervariasi, tidak selalu ungu."],["Tunjung","#382b45","Tunjung / FeSO₄: interaksi ion Fe dengan pigmen menyebabkan warna lebih gelap, sering ungu kehitaman."]];
const GLOSS=[["Etnosains","Penghubung pengetahuan lokal dengan konsep dan metode ilmiah."],["Kayu secang","Caesalpinia sappan L. (sinonim Biancaea sappan), kayu kaya senyawa pewarna."],["Ekstraksi","Pemindahan komponen dari bahan menggunakan pelarut."],["Brazilin","Senyawa fenolik pada secang, prekursor brazilein."],["Brazilein","Produk oksidasi brazilin yang warnanya dipengaruhi keadaan protonasi."],["Indikator alami","Bahan alam yang mengalami perubahan warna terkait kondisi kimia larutan."],["pH","Ukuran aktivitas ion H⁺; untuk larutan encer didekati −log[H₃O⁺]."],["Asam","Donor proton menurut Brønsted–Lowry."],["Basa","Akseptor proton menurut Brønsted–Lowry."],["Arrhenius","Teori berdasarkan kenaikan H₃O⁺ atau OH⁻ dalam air."],["Brønsted–Lowry","Teori perpindahan proton."],["Lewis","Teori donor dan akseptor pasangan elektron."],["Zat fiksasi / Mordan","Bahan yang membantu interaksi pewarna dengan serat dan dapat mengubah arah warna."],["Tawas","Garam alum, misalnya KAl(SO₄)₂·12H₂O."],["Kapur tohor","CaO; dengan air bereaksi eksotermik menjadi Ca(OH)₂. Tidak digunakan langsung oleh siswa."],["Tunjung","Ferrous sulfate (FeSO₄), sumber ion besi."]];
const REFS=[
["Flowers, P., Theopold, K., Langley, R., & Robinson, W. R. (2019). Chemistry 2e. OpenStax. Bab 14 dan 15.","https://openstax.org/books/chemistry-2e/pages/14-introduction"],
["Ngamwonglumlert, L., Devahastin, S., Chiewchan, N., & Raghavan, G. S. V. (2020). Color and molecular structure alterations of brazilein extracted from Caesalpinia sappan L. under different pH and heating conditions. Scientific Reports, 10, 12386.","https://doi.org/10.1038/s41598-020-69189-3"],
["Pujilestari, T., & Salma, I. R. (2017). Pengaruh suhu ekstraksi warna alam kayu secang (Caesalpinia sappan Linn.) dan gambir (Uncaria gambir) terhadap kualitas warna batik. Dinamika Kerajinan dan Batik, 34(1), 25–34.","https://doi.org/10.22322/dkb.v34i1.1651"],
["Habits of Culture. (2018, 28 Maret). Bagaimana membuat warna alami [Warna Alam Batik] [Video]. YouTube.","https://www.youtube.com/watch?v=nhp8HpvfAXY"]];
