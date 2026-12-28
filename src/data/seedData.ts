import type {
  ActivityItem,
  AdminActivityLog,
  AdminUser,
  ArticleCategory,
  ArticleItem,
  ConsultationRequest,
  ContactInfo,
  LegalService,
  MediaAsset,
  OrganizationProfile,
  TeamMember,
  WebsiteSettings,
} from '../types/cms';

export const IMAGE_ASSETS = {
  heroConsultation: '/src/assets/images/hero_konsultasi_hukum_1796486825375.jpg',
  orgMeeting: '/src/assets/images/profil_lembaga_rapat_1796486825821.jpg',
  communityOutreach: '/src/assets/images/kegiatan_penyuluhan_warga_1796486828466.jpg',
  legalSeminar: '/src/assets/images/kegiatan_diskusi_hukum_1796486827861.jpg',
  legalLibrary: '/src/assets/images/artikel_edukasi_hukum_1796486827504.jpg',
};

export const INITIAL_PROFILE: OrganizationProfile = {
  name: 'LBH Ansor Tangerang Selatan',
  tagline: 'Lembaga Bantuan Hukum & Pengabdian Masyarakat Tangerang Selatan',
  shortDescription:
    'Lembaga bantuan hukum yang berkomitmen memperluas akses terhadap keadilan, edukasi hukum, dan pendampingan masyarakat di wilayah Tangerang Selatan secara humanis dan berintegritas.',
  historyTitle: 'Sejarah Singkat & Latar Belakang (Draf Placeholder)',
  historyContent:
    '[Konten Placeholder — Dapat diedit melalui Admin CMS] LBH Ansor Tangerang Selatan dibentuk sebagai wadah pengabdian sosial di bidang hukum bagi warga Kota Tangerang Selatan dan sekitarnya. Bagian ini disiapkan untuk memuat kronologi pendirian, mandat resmi organisasi, serta nomor keputusan atau akta kelembagaan setelah dilengkapi oleh pengurus.',
  profileContent:
    '[Konten Placeholder — Dapat diedit melalui Admin CMS] Sebagai lembaga bantuan hukum yang berorientasi pada kepentingan publik, kami menjembatani kebutuhan masyarakat terhadap informasi hukum yang jernih, konsultasi awal yang mudah diakses, serta pendampingan penyelesaian perkara sesuai kewenangan dan kapasitas organisasi.',
  vision:
    '[Draf Visi — Edit di Admin] Mewujudkan masyarakat Tangerang Selatan yang sadar hukum, terlindungi hak-hak konstitusionalnya, serta memperoleh akses keadilan yang setara dan bermartabat.',
  missions: [
    '[Draf Misi 1 — Edit di Admin] Memberikan layanan konsultasi dan informasi hukum yang mudah diakses oleh masyarakat luas.',
    '[Draf Misi 2 — Edit di Admin] Menyelenggarakan penyuluhan, edukasi, dan literasi hukum bagi komunitas, warga, dan kelompok rentan.',
    '[Draf Misi 3 — Edit di Admin] Mendorong penyelesaian sengketa secara berkeadilan, baik melalui jalur musyawarah/mediasi maupun pendampingan hukum.',
    '[Draf Misi 4 — Edit di Admin] Membangun tata kelola lembaga bantuan hukum yang transparan, akuntabel, dan berintegritas.',
  ],
  values: [
    {
      id: 'val-1',
      title: 'Integritas',
      description:
        'Menjunjung tinggi kejujuran, etika profesi, dan keteguhan moral dalam setiap langkah pendampingan serta pemberian nasihat hukum.',
    },
    {
      id: 'val-2',
      title: 'Profesionalisme',
      description:
        'Bekerja secara cermat, terstruktur, dan berlandaskan peraturan perundang-undangan yang berlaku di Indonesia.',
    },
    {
      id: 'val-3',
      title: 'Kepedulian terhadap Masyarakat',
      description:
        'Hadir dengan pendekatan humanis, mendengarkan persoalan warga tanpa diskriminasi, dan mengutamakan kemanfaatan sosial.',
    },
    {
      id: 'val-4',
      title: 'Komitmen terhadap Keadilan',
      description:
        'Berperan aktif memperjuangkan akses terhadap keadilan serta perlindungan hak hukum bagi setiap lapisan masyarakat.',
    },
  ],
  communityCommitment:
    '[Konten Placeholder — Edit di Admin] Kami berkomitmen menjaga kerahasiaan informasi pemohon, menyampaikan analisis hukum secara objektif tanpa janji hasil yang tidak realistis, serta mengarahkan masyarakat pada prosedur hukum yang tepat sesuai ketentuan yang berlaku.',
  legalNote:
    'Catatan: Informasi pada halaman profil ini merupakan kerangka konten awal (DEMO/Placeholder) yang dapat diperbarui sewaktu-waktu oleh administrator sesuai AD/ART dan dokumen legalitas resmi organisasi.',
};

export const INITIAL_SERVICES: LegalService[] = [
  {
    id: 'srv-1',
    slug: 'konsultasi-hukum',
    name: 'Konsultasi Hukum',
    category: 'Non-Litigasi',
    iconName: 'MessageSquare',
    shortDescription:
      'Layanan tanya jawab dan pemetaan awal permasalahan hukum masyarakat secara terarah dan mudah dipahami.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Konsultasi Hukum merupakan pintu masuk awal bagi masyarakat untuk memahami kedudukan hukum atas persoalan yang dihadapi, mengetahui hak dan kewajiban, serta memetakan langkah penyelesaian yang paling tepat.',
    scope: [
      'Pemetaan kronologi dan duduk perkara hukum secara awal',
      'Penjelasan hak dan kewajiban para pihak menurut peraturan perundang-undangan',
      'Saran langkah preventif maupun opsi penyelesaian musyawarah/mediasi',
      'Rujukan mekanisme tindak lanjut sesuai kewenangan lembaga',
    ],
    consultableIssues: [
      'Pertanyaan umum seputar perjanjian, utang-piutang, dan wanprestasi',
      'Pemahaman prosedur pelaporan atau pengaduan hukum',
      'Klarifikasi surat menyurat atau somasi yang diterima warga',
    ],
    procedures: [
      'Mengisi formulir permohonan konsultasi melalui halaman Kontak atau menghubungi sekretariat.',
      'Tim penerima permohonan melakukan verifikasi administratif dan penjadwalan sesi.',
      'Pelaksanaan sesi konsultasi tatap muka atau daring sesuai jadwal yang disepakati.',
    ],
    requiredDocuments: [
      'Kartu identitas diri (KTP) saat sesi tatap muka verifikasi',
      'Ringkasan kronologi kejadian tertulis (jika ada)',
      'Salinan dokumen pendukung non-rahasia pada tahap penjadwalan lanjutan',
    ],
    faqs: [
      {
        question: 'Apakah pengajuan konsultasi awal melalui website langsung ditangani?',
        answer:
          'Setiap permohonan yang masuk akan direview terlebih dahulu oleh petugas penerima untuk memastikan kesesuaian ruang lingkup layanan dan penjadwalan.',
      },
      {
        question: 'Apakah saya boleh mengunggah dokumen perkara di formulir publik?',
        answer:
          'Tidak disarankan mengirim dokumen rahasia atau sensitif pada formulir publik. Dokumen cukup dibawa atau ditunjukkan saat sesi konsultasi terverifikasi.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 1,
  },
  {
    id: 'srv-2',
    slug: 'hukum-pidana',
    name: 'Hukum Pidana',
    category: 'Litigasi & Pendampingan',
    iconName: 'Gavel',
    shortDescription:
      'Informasi hak tersangka, korban, maupun saksi dalam proses penyelidikan, penyidikan, hingga persidangan.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Layanan informasi dan pendampingan hukum pidana difokuskan pada pemenuhan hak prosedural warga dalam sistem peradilan pidana sesuai KUHAP dan peraturan terkait, bergantung pada kapasitas advokat dan syarat bantuan hukum organisasi.',
    scope: [
      'Edukasi hak hukum pelapor, saksi, maupun terlapor dalam KUHAP',
      'Telaah awal unsur dugaan tindak pidana dan kelengkapan bukti awal',
      'Informasi prosedur pendampingan pada tingkat kepolisian hingga pengadilan (sesuai penugasan)',
    ],
    consultableIssues: [
      'Pemanggilan sebagai saksi atau terlapor oleh aparat penegak hukum',
      'Dugaan penipuan, penggelapan, atau tindak pidana umum di lingkungan warga',
      'Perlindungan hukum bagi korban tindak pidana yang membutuhkan pendampingan',
    ],
    procedures: [
      'Sampaikan ringkasan kronologi waktu dan peristiwa tanpa data sensitif di formulir.',
      'Penjadwalan konsultasi tatap muka dengan tim advokasi pidana.',
      'Evaluasi kelayakan bantuan hukum dan kesesuaian kewenangan lembaga.',
    ],
    requiredDocuments: [
      'Identitas pemohon atau keluarga pemohon',
      'Surat panggilan atau tanda bukti lapor (ditunjukkan saat pertemuan resmi)',
    ],
    faqs: [
      {
        question: 'Apakah semua perkara pidana otomatis didampingi di pengadilan?',
        answer:
          'Pendampingan di tingkat persidangan bergantung pada hasil verifikasi kelayakan, ketersediaan advokat, dan kebijakan bantuan hukum organisasi.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 2,
  },
  {
    id: 'srv-3',
    slug: 'hukum-perdata',
    name: 'Hukum Perdata',
    category: 'Non-Litigasi & Litigasi',
    iconName: 'Scale',
    shortDescription:
      'Konsultasi sengketa perjanjian, jual beli, sewa-menyewa, dan hak keperdataan masyarakat lainnya.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Ruang lingkup hukum perdata membantu masyarakat menelaah posisi hukum dalam hubungan kontraktual maupun sengketa hak keperdataan, dengan mengedepankan upaya damai dan mediasi sebelum menempuh jalur gugatan.',
    scope: [
      'Telaah awal perjanjian tertulis dan akta di bawah tangan',
      'Konsultasi mengenai wanprestasi dan perbuatan melawan hukum',
      'Pendampingan penyusunan tanggapan somasi atau musyawarah perdamaian',
    ],
    consultableIssues: [
      'Sengketa perjanjian sewa-menyewa rumah atau tempat usaha',
      'Persoalan utang-piutang antar warga atau pelaku usaha kecil',
      'Sengketa jual beli barang atau jasa yang merugikan konsumen',
    ],
    procedures: [
      'Ajukan ringkasan persoalan keperdataan melalui formulir kontak.',
      'Siapkan salinan perjanjian untuk ditunjukkan saat sesi konsultasi.',
      'Tim memberikan pemetaan opsi mediasi atau jalur keperdataan yang relevan.',
    ],
    requiredDocuments: [
      'Identitas diri pemohon',
      'Bukti perjanjian, kuitansi, atau korespondensi (saat sesi konsultasi)',
    ],
    faqs: [
      {
        question: 'Apakah sengketa perdata selalu harus diselesaikan ke pengadilan?',
        answer:
          'Tidak. Dalam banyak kasus perdata, musyawarah dan mediasi yang terdokumentasi dengan baik dapat menghasilkan penyelesaian yang lebih cepat dan hemat biaya.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 3,
  },
  {
    id: 'srv-4',
    slug: 'hukum-keluarga',
    name: 'Hukum Keluarga',
    category: 'Non-Litigasi & Peradilan Agama/Umum',
    iconName: 'Users',
    shortDescription:
      'Penjelasan hukum perkawinan, hak asuh anak, nafkah, perwalian, dan pembagian waris yang adil.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Memberikan pemahaman hukum keluarga yang berperspektif perlindungan anak dan perempuan serta keadilan keluarga, baik dalam ranah hukum perdata umum maupun hukum Islam/Peradilan Agama.',
    scope: [
      'Konsultasi pencatatan perkawinan dan itsbat nikah',
      'Informasi hak asuh anak (hadhanah), nafkah, dan perlindungan keluarga',
      'Penjelasan hukum kewarisan dan penetapan ahli waris',
    ],
    consultableIssues: [
      'Prosedur pengajuan penetapan ahli waris di pengadilan',
      'Konsultasi pemenuhan nafkah anak dan hak perwalian',
      'Pengurusan administrasi pencatatan status perkawinan atau kelahiran',
    ],
    procedures: [
      'Ajukan jadwal konsultasi dengan memilih kategori Hukum Keluarga.',
      'Diskusi tertutup dengan tim untuk menjaga privasi keluarga pemohon.',
      'Arahan prosedur administratif maupun peradilan yang diperlukan.',
    ],
    requiredDocuments: [
      'Identitas pemohon dan Kartu Keluarga (ditunjukkan pada sesi tertutup)',
      'Kutipan akta nikah / dokumen terkait apabila relevan',
    ],
    faqs: [
      {
        question: 'Bagaimana kerahasiaan masalah keluarga dijaga?',
        answer:
          'Sesi konsultasi dilakukan secara privat dan data pemohon tidak pernah dipublikasikan pada laman terbuka.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 4,
  },
  {
    id: 'srv-5',
    slug: 'hukum-pertanahan',
    name: 'Hukum Pertanahan',
    category: 'Agraria & Properti',
    iconName: 'Home',
    shortDescription:
      'Konsultasi awal status kepemilikan lahan, batas bidang tanah, sertipikat, dan pencegahan sengketa agraria.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Membantu warga memahami aspek legalitas penguasaan tanah, mekanisme peralihan hak atas tanah, serta langkah penyelesaian sengketa batas atau tumpang tindih lahan di wilayah perkotaan maupun penyangga.',
    scope: [
      'Penjelasan jenis alas hak tanah (SHM, HGB, AJB, Girik/Letter C)',
      'Pemetaan awal sengketa batas lahan atau penguasaan tanpa hak',
      'Informasi prosedur mediasi pertanahan dan pengurusan dokumen ke instansi berwenang',
    ],
    consultableIssues: [
      'Sengketa batas tanah antar tetangga atau ahli waris',
      'Verifikasi prosedur jual beli tanah agar aman secara hukum',
      'Permasalahan penyerobotan lahan atau sertipikat ganda',
    ],
    procedures: [
      'Daftar konsultasi dengan deskripsi singkat letak dan status umum permasalahan.',
      'Telaah awal berkas fotokopi alas hak saat sesi tatap muka.',
      'Rekomendasi langkah mediasi di tingkat kelurahan/BPN atau jalur hukum.',
    ],
    requiredDocuments: [
      'Identitas pemilik/ahli waris',
      'Salinan alas hak tanah atau bukti pajak PBB (ditunjukkan saat konsultasi)',
    ],
    faqs: [
      {
        question: 'Apakah LBH Ansor membantu pengecekan keabsahan sertipikat?',
        answer:
          'Kami memberikan penjelasan prosedur pengecekan resmi ke Kantor Pertanahan (ATR/BPN) serta membantu menelaah posisi hukum dokumen yang dimiliki warga.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 5,
  },
  {
    id: 'srv-6',
    slug: 'hukum-ketenagakerjaan',
    name: 'Hukum Ketenagakerjaan',
    category: 'Hubungan Industrial',
    iconName: 'Briefcase',
    shortDescription:
      'Konsultasi hak pekerja, kontrak kerja (PKWT/PKWTT), upah, lembur, dan perselisihan PHK.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Memberikan edukasi dan konsultasi hubungan industrial agar pekerja maupun pelaku usaha memahami hak serta kewajiban sesuai peraturan ketenagakerjaan yang berlaku, termasuk tahapan perundingan bipartit dan tripartit.',
    scope: [
      'Telaah perjanjian kerja waktu tertentu (PKWT) dan waktu tidak tertentu (PKWTT)',
      'Penjelasan komponen hak pesangon, uang penghargaan masa kerja, dan hak normatif',
      'Arahan mekanisme perundingan bipartit hingga mediasi Dinas Ketenagakerjaan',
    ],
    consultableIssues: [
      'Pemutusan Hubungan Kerja (PHK) sepihak atau perselisihan kompensasi',
      'Keterlambatan pembayaran upah dan kepesertaan BPJS Ketenagakerjaan',
      'Kejelasan status kontrak kerja yang diperpanjang berulang',
    ],
    procedures: [
      'Ajukan konsultasi dengan merinci masa kerja dan pokok persoalan tanpa nama perusahaan jika sensitif.',
      'Konsultasi perhitungan hak normatif dan strategi perundingan bipartit.',
      'Pendampingan lanjutan sesuai evaluasi tim dan kapasitas organisasi.',
    ],
    requiredDocuments: [
      'Salinan kontrak kerja / surat pengangkatan (saat konsultasi)',
      'Slip gaji atau bukti riwayat kerja dan surat pemberitahuan PHK (jika ada)',
    ],
    faqs: [
      {
        question: 'Apa langkah pertama jika terjadi perselisihan PHK?',
        answer:
          'Sesuai aturan ketenagakerjaan, langkah wajib pertama adalah perundingan bipartit secara musyawarah antara pekerja dan pengusaha yang dituangkan dalam risalah.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 6,
  },
  {
    id: 'srv-7',
    slug: 'pendampingan-penyelesaian-sengketa',
    name: 'Pendampingan & Penyelesaian Sengketa',
    category: 'Mediasi & Advokasi',
    iconName: 'Handshake',
    shortDescription:
      'Fasilitasi komunikasi hukum, mediasi non-litigasi, serta penyusunan kesepakatan damai antar pihak.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Mengutamakan penyelesaian sengketa secara bermartabat melalui pendekatan negosiasi, mediasi, dan pendampingan non-litigasi yang konstruktif demi tercapainya keadilan substantif bagi para pihak.',
    scope: [
      'Fasilitasi dialog dan mediasi antara pihak yang bersengketa',
      'Pendampingan klarifikasi di tingkat lingkungan, kelurahan, atau instansi terkait',
      'Pembahasan draf kesepakatan perdamaian yang berimbang',
    ],
    consultableIssues: [
      'Sengketa warga atau lingkungan yang membutuhkan penengah objektif',
      'Perselisihan kerja sama usaha mikro atau komunitas',
      'Kebutuhan pendampingan musyawarah keluarga atau masyarakat',
    ],
    procedures: [
      'Permohonan diajukan oleh salah satu atau para pihak yang beritikad baik.',
      'Verifikasi kesediaan para pihak untuk bermusyawarah.',
      'Penjadwalan pertemuan mediasi dan perumusan hasil kesepakatan.',
    ],
    requiredDocuments: [
      'Identitas para pihak',
      'Dokumen pokok sengketa yang disepakati untuk dibahas bersama',
    ],
    faqs: [
      {
        question: 'Apakah hasil mediasi memiliki kekuatan mengikat?',
        answer:
          'Kesepakatan perdamaian tertulis yang ditandatangani para pihak mengikat sebagai perjanjian yang sah, dan dalam perkara tertentu dapat dikuatkan menjadi akta perdamaian.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 7,
  },
  {
    id: 'srv-8',
    slug: 'edukasi-penyuluhan-hukum',
    name: 'Edukasi dan Penyuluhan Hukum',
    category: 'Pengabdian Masyarakat',
    iconName: 'BookOpen',
    shortDescription:
      'Program literasi hukum bagi warga, organisasi kepemudaan, majelis taklim, dan sekolah di Tangerang Selatan.',
    fullDescription:
      '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] Layanan kolaborasi penyuluhan hukum untuk meningkatkan kesadaran hukum masyarakat di tingkat RT/RW, kelurahan, pesantren, sekolah, maupun komunitas warga di Tangerang Selatan.',
    scope: [
      'Penyuluhan hukum praktis bagi masyarakat umum dan kelompok pemuda',
      'Pelatihan dasar paralegal komunitas',
      'Diskusi tematik seputar perlindungan konsumen, lalu lintas, anti-narkoba, dan literasi digital',
    ],
    consultableIssues: [
      'Permintaan narasumber penyuluhan hukum untuk kegiatan warga atau organisasi',
      'Inisiasi kerja sama seminar atau klinik konsultasi keliling',
      'Edukasi pencegahan pinjaman online ilegal dan penipuan digital',
    ],
    procedures: [
      'Kirimkan permohonan kegiatan melalui formulir Kontak dengan memilih kategori Edukasi & Penyuluhan.',
      'Cantumkan rencana waktu, perkiraan jumlah peserta, dan topik yang dibutuhkan.',
      'Tim sekretariat mengonfirmasi ketersediaan narasumber dan jadwal.',
    ],
    requiredDocuments: [
      'Surat permohonan kegiatan dari pengurus warga/komunitas/instansi',
    ],
    faqs: [
      {
        question: 'Apakah komunitas warga dapat mengundang narasumber penyuluhan?',
        answer:
          'Dapat. Silakan ajukan permohonan minimal 14 hari sebelum tanggal pelaksanaan agar tim dapat menjadwalkan pemateri yang sesuai.',
      },
    ],
    isActive: true,
    status: 'published',
    order: 8,
  },
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'team-1',
    slug: 'pimpinan-lembaga-placeholder',
    name: 'Ketua / Direktur Lembaga (Placeholder)',
    role: 'Pimpinan LBH Ansor Tangerang Selatan',
    specialization: 'Koordinasi Kebijakan Bantuan Hukum & Advokasi Publik',
    education: '[Data Pendidikan — Lengkapi melalui Admin CMS]',
    experience:
      '[Placeholder] Pengalaman profesional dan riwayat advokasi akan diisi setelah data resmi pengurus ditetapkan dan diverifikasi.',
    shortBio:
      'Profil placeholder untuk pimpinan lembaga. Gunakan menu Admin > Tim Kami untuk memperbarui nama lengkap, foto resmi, gelar, dan spesialisasi.',
    photoUrl: '',
    isPlaceholder: true,
    status: 'published',
    order: 1,
  },
  {
    id: 'team-2',
    slug: 'koordinator-litigasi-placeholder',
    name: 'Koordinator Divisi Litigasi (Placeholder)',
    role: 'Koordinator Bidang Penanganan Perkara',
    specialization: 'Hukum Pidana & Hukum Perdata',
    education: '[Data Pendidikan — Lengkapi melalui Admin CMS]',
    experience:
      '[Placeholder] Informasi lisensi advokat dan rekam jejak pendampingan perkara akan ditampilkan setelah pengisian data resmi.',
    shortBio:
      'Profil placeholder untuk koordinator divisi litigasi dan pendampingan hukum masyarakat.',
    photoUrl: '',
    isPlaceholder: true,
    status: 'published',
    order: 2,
  },
  {
    id: 'team-3',
    slug: 'koordinator-non-litigasi-placeholder',
    name: 'Koordinator Non-Litigasi & Mediasi (Placeholder)',
    role: 'Koordinator Konsultasi & Penyuluhan',
    specialization: 'Mediasi Sengketa, Ketenagakerjaan & Keluarga',
    education: '[Data Pendidikan — Lengkapi melalui Admin CMS]',
    experience:
      '[Placeholder] Data sertifikasi mediasi serta pengalaman fasilitasi dialog warga dapat diinput melalui panel Admin.',
    shortBio:
      'Profil placeholder untuk penanggung jawab layanan konsultasi awal, mediasi, dan edukasi hukum masyarakat.',
    photoUrl: '',
    isPlaceholder: true,
    status: 'published',
    order: 3,
  },
  {
    id: 'team-4',
    slug: 'sekretariat-paralegal-placeholder',
    name: 'Sekretariat & Paralegal Komunitas (Placeholder)',
    role: 'Administrasi Layanan & Pengabdian Masyarakat',
    specialization: 'Penerimaan Pengaduan & Penyuluhan Warga',
    education: '[Data Pendidikan — Lengkapi melalui Admin CMS]',
    experience:
      '[Placeholder] Catatan pelatihan paralegal dan pengabdian masyarakat akan dilengkapi oleh pengurus.',
    shortBio:
      'Profil placeholder untuk tim sekretariat dan penggerak paralegal di wilayah Tangerang Selatan.',
    photoUrl: '',
    isPlaceholder: true,
    status: 'published',
    order: 4,
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    slug: 'penyuluhan-kesadaran-hukum-warga-ciputat',
    title: 'Penyuluhan Kesadaran Hukum & Perlindungan Hak Warga (Contoh DEMO)',
    category: 'Penyuluhan Hukum',
    date: '2026-10-18',
    location: 'Kecamatan Ciputat, Tangerang Selatan (Contoh Lokasi)',
    shortDescription:
      'Sesi edukasi terbuka bagi masyarakat mengenai pengenalan hak hukum dasar, pencegahan penipuan digital, serta mekanisme konsultasi hukum.',
    fullDescription:
      '[Dokumentasi DEMO — Dapat diedit melalui Admin CMS] Kegiatan penyuluhan hukum tatap muka yang membahas pemahaman praktis seputar dokumen kependudukan, perjanjian utang-piutang yang aman, serta langkah menghadapi penagihan pinjaman daring ilegal secara tenang dan sesuai koridor hukum.',
    imageUrl: IMAGE_ASSETS.communityOutreach,
    status: 'published',
  },
  {
    id: 'act-2',
    slug: 'diskusi-publik-peran-paralegal-komunitas',
    title: 'Diskusi & Seminar Penguatan Peran Paralegal Komunitas (Contoh DEMO)',
    category: 'Seminar dan Diskusi',
    date: '2026-09-24',
    location: 'Aula Pertemuan Tangerang Selatan (Contoh Lokasi)',
    shortDescription:
      'Forum diskusi tematik membahas standar etika pendampingan masyarakat dan batas kewenangan paralegal dalam membantu akses keadilan.',
    fullDescription:
      '[Dokumentasi DEMO — Dapat diedit melalui Admin CMS] Forum belajar bersama bagi kader dan penggerak komunitas mengenai pentingnya literasi hukum di tingkat kelurahan serta tata cara mendokumentasikan kronologi persoalan warga secara akurat sebelum dikonsultasikan dengan advokat.',
    imageUrl: IMAGE_ASSETS.legalSeminar,
    status: 'published',
  },
  {
    id: 'act-3',
    slug: 'layanan-konsultasi-hukum-terbuka-masyarakat',
    title: 'Layanan Konsultasi Hukum Terbuka bagi Masyarakat (Contoh DEMO)',
    category: 'Pendampingan Masyarakat',
    date: '2026-08-30',
    location: 'Sekretariat Bersama, Tangerang Selatan (Contoh Lokasi)',
    shortDescription:
      'Penerimaan konsultasi tatap muka untuk memetakan persoalan ketenagakerjaan, pertanahan, dan hukum keluarga secara tertib.',
    fullDescription:
      '[Dokumentasi DEMO — Dapat diedit melalui Admin CMS] Kegiatan konsultasi terjadwal yang memfasilitasi warga untuk berkonsultasi langsung terkait persoalan kontrak kerja, batas tanah, dan prosedur administrasi peradilan.',
    imageUrl: IMAGE_ASSETS.heroConsultation,
    status: 'published',
  },
  {
    id: 'act-4',
    slug: 'rapat-koordinasi-program-kerja-kelembagaan',
    title: 'Rapat Koordinasi Program Kerja & Pengabdian Sosial (Contoh DEMO)',
    category: 'Kegiatan Organisasi',
    date: '2026-07-15',
    location: 'Kantor Sekretariat LBH Ansor Tangsel (Contoh Lokasi)',
    shortDescription:
      'Pembahasan rencana kerja penyuluhan hukum keliling dan tata kelola penerimaan konsultasi masyarakat.',
    fullDescription:
      '[Dokumentasi DEMO — Dapat diedit melalui Admin CMS] Pertemuan internal pengurus untuk menyusun kalender penyuluhan hukum di tujuh kecamatan se-Kota Tangerang Selatan serta penyelarasan standar operasional penerimaan konsultasi.',
    imageUrl: IMAGE_ASSETS.orgMeeting,
    status: 'published',
  },
];

export const INITIAL_ARTICLE_CATEGORIES: ArticleCategory[] = [
  {
    id: 'cat-1',
    name: 'Edukasi Hukum',
    slug: 'edukasi-hukum',
    description: 'Artikel pengantar hukum praktis yang mudah dipahami masyarakat umum.',
  },
  {
    id: 'cat-2',
    name: 'Hukum Pidana',
    slug: 'hukum-pidana',
    description: 'Penjelasan hak dan prosedur dalam hukum pidana.',
  },
  {
    id: 'cat-3',
    name: 'Hukum Perdata',
    slug: 'hukum-perdata',
    description: 'Ulasan mengenai perjanjian, jual beli, dan sengketa keperdataan.',
  },
  {
    id: 'cat-4',
    name: 'Hukum Keluarga',
    slug: 'hukum-keluarga',
    description: 'Informasi hukum perkawinan, waris, dan perlindungan anak.',
  },
  {
    id: 'cat-5',
    name: 'Hukum Pertanahan',
    slug: 'hukum-pertanahan',
    description: 'Literasi legalitas tanah, sertipikat, dan penyelesaian sengketa lahan.',
  },
  {
    id: 'cat-6',
    name: 'Peraturan Perundang-undangan',
    slug: 'peraturan-perundang-undangan',
    description: 'Ringkasan kebijakan dan regulasi terbaru yang berdampak bagi warga.',
  },
  {
    id: 'cat-7',
    name: 'Berita Organisasi',
    slug: 'berita-organisasi',
    description: 'Kabar kegiatan, pengabdian masyarakat, dan agenda kelembagaan.',
  },
];

export const INITIAL_ARTICLES: ArticleItem[] = [
  {
    id: 'art-1',
    slug: 'memahami-hak-warga-saat-menghadapi-perjanjian-kerja-dan-phk',
    title: 'Memahami Hak Pekerja dalam Perjanjian Kerja dan Prosedur Penyelesaian Perselisihan PHK',
    category: 'Edukasi Hukum',
    author: 'Tim Redaksi LBH Ansor Tangsel (DEMO)',
    publishedAt: '2026-11-20',
    readTimeMinutes: 5,
    summary:
      'Panduan ringkas mengenai perbedaan PKWT dan PKWTT, pentingnya dokumen kontrak tertulis, serta tahapan musyawarah bipartit apabila terjadi perselisihan pemutusan hubungan kerja.',
    imageUrl: IMAGE_ASSETS.legalLibrary,
    views: 342,
    status: 'published',
    sections: [
      {
        id: 'sec-1',
        heading: 'Mengapa Perjanjian Kerja Tertulis Penting bagi Pekerja?',
        paragraphs: [
          'Banyak perselisihan hubungan industrial bermula dari ketiadaan salinan perjanjian kerja di tangan pekerja. Padahal, perjanjian kerja memuat hak dan kewajiban pokok seperti jenis pekerjaan, besaran upah, jangka waktu kerja, serta jaminan sosial.',
          'Dalam sistem ketenagakerjaan Indonesia, terdapat dua jenis status utama yaitu Perjanjian Kerja Waktu Tertentu (PKWT) untuk pekerjaan yang bersifat sementara atau selesai dalam waktu tertentu, dan Perjanjian Kerja Waktu Tidak Tertentu (PKWTT) bagi pekerja tetap.',
        ],
      },
      {
        id: 'sec-2',
        heading: 'Tahapan Penyelesaian Perselisihan Secara Tertib',
        paragraphs: [
          'Apabila terjadi perbedaan pendapat mengenai pemutusan hubungan kerja atau hak kompensasi, langkah pertama yang wajib ditempuh adalah perundingan bipartit antara pekerja dan pengusaha.',
          'Hasil perundingan tersebut harus dituangkan dalam risalah tertulis yang ditandatangani kedua belah pihak. Jika dalam waktu 30 hari kerja tidak tercapai kesepakatan, salah satu pihak dapat mencatatkan perselisihan ke Dinas Ketenagakerjaan setempat untuk proses mediasi.',
        ],
      },
      {
        id: 'sec-3',
        heading: 'Dokumen yang Perlu Disimpan Sejak Awal Bekerja',
        paragraphs: [
          'Simpan dengan rapi salinan kontrak kerja, slip gaji bulanan, bukti transfer upah, surat tugas, serta korespondensi resmi dari bagian personalia. Kelengkapan catatan pribadi ini sangat membantu apabila sewaktu-waktu diperlukan klarifikasi hukum.',
        ],
      },
    ],
  },
  {
    id: 'art-2',
    slug: 'langkah-aman-sebelum-menandatangani-perjanjian-jual-beli-tanah',
    title: 'Langkah Aman Sebelum Menandatangani Perjanjian Jual Beli Tanah di Wilayah Perkotaan',
    category: 'Hukum Pertanahan',
    author: 'Tim Redaksi LBH Ansor Tangsel (DEMO)',
    publishedAt: '2026-11-12',
    readTimeMinutes: 6,
    summary:
      'Hal-hal mendasar yang perlu diperiksa masyarakat sebelum melakukan transaksi lahan, mulai dari pengecekan alas hak resmi hingga peran Pejabat Pembuat Akta Tanah (PPAT).',
    imageUrl: IMAGE_ASSETS.orgMeeting,
    views: 289,
    status: 'published',
    sections: [
      {
        id: 'sec-1',
        heading: 'Memastikan Keabsahan Alas Hak dan Objek Tanah',
        paragraphs: [
          'Sebelum melakukan pembayaran uang muka atau pelunasan, calon pembeli perlu memastikan bahwa objek tanah yang ditawarkan benar-benar sesuai dengan bukti kepemilikan resmi, baik berupa Sertipikat Hak Milik (SHM) maupun alas hak lain yang sah.',
          'Lakukan pengecekan kesesuaian data sertipikat melalui mekanisme resmi di Kantor Pertanahan (ATR/BPN) setempat untuk memastikan tanah tidak sedang dalam sengketa, sitaan, atau jaminan hak tanggungan.',
        ],
      },
      {
        id: 'sec-2',
        heading: 'Transaksi di Hadapan Pejabat Pembuat Akta Tanah (PPAT)',
        paragraphs: [
          'Peralihan hak atas tanah secara sah dilakukan melalui pembuatan Akta Jual Beli (AJB) di hadapan PPAT yang berwenang di wilayah lokasi tanah tersebut. Hindari transaksi lahan bernilai besar yang hanya mengandalkan kuitansi kosong tanpa kejelasan identitas dan persetujuan para pihak yang berhak.',
        ],
      },
    ],
  },
  {
    id: 'art-3',
    slug: 'mengenal-prinsip-mediasi-sebagai-jalan-penyelesaian-sengketa-perdata',
    title: 'Mengenal Prinsip Mediasi sebagai Jalan Penyelesaian Sengketa Perdata yang Humanis',
    category: 'Hukum Perdata',
    author: 'Tim Redaksi LBH Ansor Tangsel (DEMO)',
    publishedAt: '2026-11-03',
    readTimeMinutes: 4,
    summary:
      'Tidak semua persoalan perdata harus berakhir dengan gugatan panjang di pengadilan. Mediasi membuka ruang dialog bermartabat untuk mencapai kesepakatan saling menguntungkan.',
    imageUrl: IMAGE_ASSETS.heroConsultation,
    views: 215,
    status: 'published',
    sections: [
      {
        id: 'sec-1',
        heading: 'Apa Itu Mediasi dan Bagaimana Kedudukannya?',
        paragraphs: [
          'Mediasi adalah cara penyelesaian sengketa melalui proses perundingan untuk memperoleh kesepakatan para pihak dengan dibantu oleh mediator yang netral. Pendekatan ini menjaga hubungan sosial antarwarga agar tidak terputus akibat konflik berkepanjangan.',
        ],
      },
      {
        id: 'sec-2',
        heading: 'Keunggulan Penyelesaian Melalui Musyawarah Terstruktur',
        paragraphs: [
          'Selain menghemat waktu dan biaya, mediasi memberi kendali penuh kepada para pihak untuk merumuskan solusi yang realistis dan dapat dijalankan bersama, yang kemudian dituangkan dalam kesepakatan tertulis yang jelas.',
        ],
      },
    ],
  },
  {
    id: 'art-4',
    slug: 'penyuluhan-literasi-hukum-komunitas-tangerang-selatan',
    title: 'Pentingnya Literasi Hukum Masyarakat untuk Mencegah Jeratan Pinjaman Daring Ilegal',
    category: 'Berita Organisasi',
    author: 'Tim Redaksi LBH Ansor Tangsel (DEMO)',
    publishedAt: '2026-10-22',
    readTimeMinutes: 4,
    summary:
      'Rangkuman edukasi masyarakat mengenai cara mengenali layanan keuangan berizin, perlindungan data pribadi, serta langkah pelaporan apabila mengalami intimidasi penagihan.',
    imageUrl: IMAGE_ASSETS.communityOutreach,
    views: 198,
    status: 'published',
    sections: [
      {
        id: 'sec-1',
        heading: 'Waspada Layanan Pinjaman Tanpa Izin Resmi',
        paragraphs: [
          'Masyarakat perlu membiasakan diri memeriksa legalitas penyelenggara layanan keuangan sebelum memberikan izin akses data pribadi pada ponsel. Penawaran pinjaman instan melalui pesan singkat pribadi kerap menjadi pintu masuk penyalahgunaan kontak dan data identitas.',
        ],
      },
      {
        id: 'sec-2',
        heading: 'Langkah yang Dapat Dilakukan Warga',
        paragraphs: [
          'Apabila warga menghadapi ancaman atau penyebaran data pribadi oleh pihak tidak berwenang, dokumentasikan bukti pesan dan tangkapan layar secara rapi, lalu konsultasikan untuk diarahkan pada saluran pengaduan resmi yang berlaku.',
        ],
      },
    ],
  },
];

export const INITIAL_CONSULTATIONS: ConsultationRequest[] = [
  {
    id: 'cons-1',
    registrationNumber: 'KONS-202611-0001',
    fullName: 'Pemohon Simulasi 01 (DEMO)',
    whatsapp: '081200001111',
    email: 'pemohon.demo1@contoh.id',
    category: 'Hukum Ketenagakerjaan',
    subject: 'Konsultasi Mekanisme Perundingan Bipartit (DEMO)',
    description:
      '[Data DEMO Admin] Contoh permohonan konsultasi terkait pemahaman prosedur perundingan bipartit setelah pemberitahuan pengurangan karyawan.',
    privacyAccepted: true,
    submittedAt: '2026-11-28T09:15:00.000Z',
    status: 'Dalam Peninjauan',
    internalNotes: 'Menunggu konfirmasi kesediaan jadwal sesi konsultasi daring.',
    history: [
      {
        id: 'log-1a',
        status: 'Baru Masuk',
        note: 'Permohonan masuk melalui formulir website (DEMO).',
        updatedBy: 'Sistem',
        updatedAt: '2026-11-28T09:15:00.000Z',
      },
      {
        id: 'log-1b',
        status: 'Dalam Peninjauan',
        note: 'Berkas awal dibaca oleh petugas penerima konsultasi.',
        updatedBy: 'Petugas Konsultasi (DEMO)',
        updatedAt: '2026-11-29T10:30:00.000Z',
      },
    ],
  },
  {
    id: 'cons-2',
    registrationNumber: 'KONS-202612-0002',
    fullName: 'Pemohon Simulasi 02 (DEMO)',
    whatsapp: '081300002222',
    email: 'pemohon.demo2@contoh.id',
    category: 'Hukum Pertanahan',
    subject: 'Pertanyaan Prosedur Pengecekan Batas Lahan Waris (DEMO)',
    description:
      '[Data DEMO Admin] Contoh permohonan konsultasi mengenai langkah musyawarah keluarga dan pengukuran ulang batas tanah.',
    privacyAccepted: true,
    submittedAt: '2026-12-02T14:20:00.000Z',
    status: 'Baru Masuk',
    internalNotes: '',
    history: [
      {
        id: 'log-2a',
        status: 'Baru Masuk',
        note: 'Permohonan diterima melalui formulir konsultasi.',
        updatedBy: 'Sistem',
        updatedAt: '2026-12-02T14:20:00.000Z',
      },
    ],
  },
  {
    id: 'cons-3',
    registrationNumber: 'KONS-202612-0003',
    fullName: 'Pemohon Simulasi 03 (DEMO)',
    whatsapp: '085600003333',
    email: 'pemohon.demo3@contoh.id',
    category: 'Edukasi dan Penyuluhan Hukum',
    subject: 'Permohonan Narasumber Penyuluhan Karang Taruna (DEMO)',
    description:
      '[Data DEMO Admin] Pengurus pemuda kelurahan bermaksud mengundang narasumber penyuluhan literasi hukum digital.',
    privacyAccepted: true,
    submittedAt: '2026-12-03T11:00:00.000Z',
    status: 'Dijadwalkan',
    internalNotes: 'Dijadwalkan koordinasi teknis dengan koordinator penyuluhan.',
    history: [
      {
        id: 'log-3a',
        status: 'Baru Masuk',
        note: 'Permohonan masuk.',
        updatedBy: 'Sistem',
        updatedAt: '2026-12-03T11:00:00.000Z',
      },
      {
        id: 'log-3b',
        status: 'Dihubungi',
        note: 'Penyelenggara telah dihubungi melalui WhatsApp.',
        updatedBy: 'Admin Sekretariat (DEMO)',
        updatedAt: '2026-12-03T15:10:00.000Z',
      },
      {
        id: 'log-3c',
        status: 'Dijadwalkan',
        note: 'Jadwal diskusi awal ditetapkan.',
        updatedBy: 'Admin Sekretariat (DEMO)',
        updatedAt: '2026-12-04T09:00:00.000Z',
      },
    ],
  },
];

export const INITIAL_MEDIA: MediaAsset[] = [
  {
    id: 'med-1',
    title: 'Sesi Konsultasi Hukum Masyarakat',
    url: IMAGE_ASSETS.heroConsultation,
    category: 'Konsultasi',
    uploadedAt: '2026-11-01',
    caption: 'Dokumentasi ilustrasi pelayanan konsultasi hukum tatap muka.',
  },
  {
    id: 'med-2',
    title: 'Rapat Koordinasi Tim Lembaga',
    url: IMAGE_ASSETS.orgMeeting,
    category: 'Organisasi',
    uploadedAt: '2026-11-05',
    caption: 'Koordinasi internal tim dalam menelaah program bantuan hukum.',
  },
  {
    id: 'med-3',
    title: 'Penyuluhan Hukum Warga Tangerang Selatan',
    url: IMAGE_ASSETS.communityOutreach,
    category: 'Penyuluhan',
    uploadedAt: '2026-11-10',
    caption: 'Kegiatan edukasi hak hukum bagi masyarakat di balai warga.',
  },
  {
    id: 'med-4',
    title: 'Forum Seminar & Pelatihan Paralegal',
    url: IMAGE_ASSETS.legalSeminar,
    category: 'Seminar',
    uploadedAt: '2026-11-14',
    caption: 'Diskusi dan penguatan kapasitas paralegal komunitas.',
  },
  {
    id: 'med-5',
    title: 'Koleksi Kitab Peraturan Perundang-undangan',
    url: IMAGE_ASSETS.legalLibrary,
    category: 'Artikel',
    uploadedAt: '2026-11-18',
    caption: 'Referensi literatur hukum dan dokumen edukasi.',
  },
];

export const INITIAL_CONTACT: ContactInfo = {
  address: '[Alamat Kantor Resmi — Lengkapi di Admin CMS], Kota Tangerang Selatan, Banten',
  cityRegion: 'Tangerang Selatan, Banten, Indonesia',
  whatsappNumber: '6281200000000',
  whatsappDisplay: '0812-0000-0000 (Placeholder)',
  email: 'sekretariat@lbhansortangsel.example',
  operationalHours: [
    'Senin – Jumat: 09.00 – 16.30 WIB',
    'Sabtu: 09.00 – 13.00 WIB (Dengan Perjanjian)',
    'Minggu & Hari Libur Nasional: Tutup',
  ],
  latitude: -6.2886,
  longitude: 106.7179,
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
};

export const INITIAL_SETTINGS: WebsiteSettings = {
  siteTitle: 'LBH Ansor Tangerang Selatan',
  metaDescription:
    'Website resmi profil lembaga, layanan bantuan hukum, edukasi masyarakat, dan pengajuan konsultasi LBH Ansor Tangerang Selatan.',
  heroHeadline: 'Memberikan Akses Keadilan dan Perlindungan Hukum untuk Semua.',
  heroSubheadline:
    'LBH Ansor Tangerang Selatan hadir sebagai lembaga yang berkomitmen memberikan edukasi, konsultasi, dan pendampingan hukum bagi masyarakat.',
  ctaHeadline: 'Jangan Ragu untuk Memahami dan Memperjuangkan Hak Hukum Anda.',
  ctaDescription:
    'Hubungi LBH Ansor Tangerang Selatan untuk memperoleh informasi mengenai layanan konsultasi dan bantuan hukum.',
  demoNoticeVisible: true,
  laravelApiBaseUrl: 'https://api.domain-organisasi.id/api/v1',
};

export const INITIAL_USERS: AdminUser[] = [
  {
    id: 'usr-1',
    name: 'Administrator Utama (DEMO)',
    email: 'admin@lbhansortangsel.example',
    role: 'Super Admin',
    status: 'Aktif',
    lastLogin: '2026-12-05 08:00 WIB',
  },
  {
    id: 'usr-2',
    name: 'Editor Publikasi (DEMO)',
    email: 'redaksi@lbhansortangsel.example',
    role: 'Editor Konten',
    status: 'Aktif',
    lastLogin: '2026-12-04 16:20 WIB',
  },
  {
    id: 'usr-3',
    name: 'Petugas Penerima Konsultasi (DEMO)',
    email: 'layanan@lbhansortangsel.example',
    role: 'Petugas Konsultasi',
    status: 'Aktif',
    lastLogin: '2026-12-05 07:45 WIB',
  },
];

export const INITIAL_LOGS: AdminActivityLog[] = [
  {
    id: 'alog-1',
    actor: 'Petugas Penerima Konsultasi (DEMO)',
    action: 'Memperbarui status permohonan',
    target: 'KONS-202612-0003 menjadi Dijadwalkan',
    timestamp: '2026-12-04 09:00 WIB',
  },
  {
    id: 'alog-2',
    actor: 'Editor Publikasi (DEMO)',
    action: 'Menerbitkan artikel edukasi',
    target: 'Memahami Hak Pekerja dalam Perjanjian Kerja',
    timestamp: '2026-11-20 14:15 WIB',
  },
  {
    id: 'alog-3',
    actor: 'Administrator Utama (DEMO)',
    action: 'Menyiapkan 8 kandidat kategori layanan',
    target: 'Modul Layanan Bantuan Hukum',
    timestamp: '2026-11-15 10:30 WIB',
  },
];
