const projectText = {
  'bengkel-wahyu-putra': ['Sistem pengelolaan pesanan servis bubut dengan pemesanan servis online dan pelacakan pesanan.', 'Bengkel Wahyu Putra adalah sistem pengelolaan pesanan servis bubut. Sistem ini menyediakan pemesanan servis online dan pelacakan pesanan.', ['Halaman utama berisi informasi layanan dan formulir kontak', 'Dasbor admin untuk mengelola janji servis, pelanggan, dan pesanan', 'Portal pelanggan untuk melihat riwayat servis dan membuat janji', 'Desain responsif untuk perangkat seluler dan desktop']],
  'kopi-iot': ['Sistem IoT untuk membantu penjual kopi memantau dan mengelola volume ampas kopi.', 'Kopi IoT adalah sistem pengelolaan ampas kopi berbasis Internet of Things. Sistem ini membantu penjual kopi memantau volume ampas dan memberi tahu pengemudi saat ampas siap diambil.', ['Pemantauan volume ampas kopi berbasis IoT', 'Notifikasi untuk pengemudi saat ampas siap diambil', 'Dasbor admin untuk mengelola penjual kopi dan pengemudi', 'Desain responsif untuk perangkat seluler dan desktop']],
  sidowaras: ['Situs informasi dan panduan Indeks Massa Tubuh (IMT) serta kebutuhan kalori harian bagi warga Sidoarjo.', 'SidoWaras, singkatan dari “Sidoarjo Waras”, adalah situs yang membantu masyarakat memahami Indeks Massa Tubuh (IMT) dan kebutuhan kalori harian.', ['Kalkulator IMT dan kebutuhan kalori interaktif', 'Rekomendasi gaya hidup sehat berdasarkan hasil IMT', 'Konten edukasi tentang gaya hidup sehat', 'Desain responsif untuk perangkat seluler dan desktop']],
  aturuang: ['Situs edukasi pengelolaan keuangan dan anggaran untuk membantu anak muda mengatur keuangan secara mandiri.', 'AturUang adalah situs edukasi pengelolaan keuangan dan anggaran yang membantu anak muda mengatur keuangan secara mandiri dan praktis.', ['Alat penganggaran interaktif', 'Penetapan dan pelacakan target keuangan', 'Konten edukasi literasi keuangan', 'Desain responsif untuk perangkat seluler dan desktop']],
  movinfo: ['Situs informasi film yang menyajikan detail film dan serial TV terbaru.', 'MovInfo adalah situs informasi film dengan detail film dan serial TV, termasuk pemeran, kru, ringkasan cerita, dan ulasan pengguna.', ['Pencarian dan filter film interaktif', 'Informasi lengkap film dan serial TV', 'Ulasan dan penilaian pengguna', 'Desain responsif untuk perangkat seluler dan desktop']],
  'the-news': ['Situs berita dengan kabar terbaru dan artikel dari berbagai topik.', 'The News adalah situs berita yang memuat kabar terbaru dan artikel tentang politik, teknologi, olahraga, hiburan, dan topik lainnya.', ['Pembaruan berita dan notifikasi', 'Artikel berita yang dikelompokkan berdasarkan kategori', 'Pencarian untuk menemukan topik berita', 'Desain responsif untuk perangkat seluler dan desktop']],
  'spentaru-archive': ['Arsip digital untuk menyimpan dan mengelola dokumen serta catatan historis SMP Negeri 1 Waru.', 'Spentaru Archive adalah solusi digital untuk menyimpan dan mengelola dokumen serta catatan historis SMP Negeri 1 Waru.', ['Login dengan kontrol akses berbasis peran', 'Unggah dan pengelolaan dokumen oleh administrator', 'Pencarian dan filter dokumen', 'Pengenalan gambar untuk kategorisasi dokumen', 'Desain responsif untuk perangkat seluler dan desktop']],
  digitalance: ['Marketplace berbasis web untuk siswa SMK Telkom Sidoarjo agar dapat menampilkan dan menjual keterampilan digital.', 'Digitalance adalah marketplace berbasis web untuk SMK Telkom Sidoarjo yang membantu siswa menampilkan dan menjual produk serta layanan digital.', ['Registrasi dan autentikasi pengguna', 'Etalase keterampilan dan portfolio siswa', 'Marketplace untuk membeli dan menjual produk serta layanan digital', 'Dasbor admin untuk mengelola pengguna, produk, dan transaksi', 'Desain responsif untuk perangkat seluler dan desktop']],
  'samling-ai': ['Solusi pengelolaan sampah berbasis data untuk mengoptimalkan operasional pengangkutan dengan analitik dan machine learning.', 'Samling AI, dari frasa “Sampah Lingkungan”, adalah solusi pengelolaan sampah berbasis data untuk meningkatkan efisiensi pengangkutan.', ['Registrasi dan autentikasi pengguna', 'Dasbor admin berbasis prediksi', 'Rekomendasi rute pengemudi berdasarkan pola sampah', 'Chatbot untuk melaporkan masalah pengangkutan dan memberi masukan', 'Desain responsif untuk perangkat seluler dan desktop']],
  'samling-ai-driver': ['Aplikasi web PWA untuk pengemudi armada pengangkut sampah dengan panduan rute dari backend AI.', 'Samling Driver adalah aplikasi web PWA yang mengutamakan perangkat seluler untuk pengemudi armada pengangkut sampah. Aplikasi ini memberi panduan rute dari rekomendasi backend AI.', ['Login dan autentikasi pengemudi', 'Panduan rute berdasarkan rekomendasi AI', 'Desain responsif untuk perangkat seluler dan desktop']],
};

const achievementText = {
  'ico-2025': ['Olimpiade Kode Internasional 2025 - Pengembangan Web', 'Juara 3', 'Meraih juara 3 pada kategori Pengembangan Web di International Code Olympiad 2025, dengan kemampuan logika komputasi dan pengembangan frontend.'],
  'lks-sda-2026': ['LKS Teknologi Web 2026 - Sidoarjo', 'Juara 1', 'Meraih juara 1 pada kompetisi LKS Teknologi Web tingkat Kabupaten Sidoarjo dalam bidang pengembangan web frontend dan backend.'],
  'lks-jatim-2026': ['LKS Teknologi Web 2026 - Jawa Timur', 'Juara 2', 'Meraih juara 2 pada LKS Teknologi Web tingkat provinsi Jawa Timur bersama peserta dari berbagai kabupaten dan kota.'],
  'ai-open-2026': ['AI Open Innovation Challenge 2026', 'Juara 2', 'Meraih juara 2 dalam AI Open Innovation Challenge 2026.'],
};

const experienceText = {
  'exp-1': ['Siswa SMK Telkom Sidoarjo', 'Siswa', 'Sedang menempuh pendidikan vokasi Sistem Informasi, Jaringan, dan Aplikasi (SIJA), dengan fokus pada pengembangan web dan praktik DevOps.'],
  'exp-2': ['Magang Frontend Developer', 'Proyek Industri DTP', 'Mengembangkan dan memelihara situs arsip sekolah, menerapkan desain responsif, dan meningkatkan performa.'],
};

export function localizeProject(project, language) {
  const translated = projectText[project.id];
  if (language !== 'id' || !translated) return project;
  const role = project.role?.replace('Fullstack Developer', 'Pengembang Fullstack').replace('Frontend Developer', 'Pengembang Frontend').replace('Backend Developer', 'Pengembang Backend').replace('Web Developer', 'Pengembang Web').replace('Idea & Pengembang Web', 'Ide dan Pengembang Web');
  return { ...project, shortDescription: translated[0], description: translated[1], features: translated[2], role };
}

export function localizeAchievement(item, language) {
  const translated = achievementText[item.id];
  if (language !== 'id' || !translated) return item;
  return { ...item, title: translated[0], achievement: translated[1], description: translated[2] };
}

export function localizeExperience(item, language) {
  const translated = experienceText[item.id];
  if (language !== 'id' || !translated) return item;
  return { ...item, title: translated[0], type: translated[1], description: translated[2] };
}

export function localizeProfile(profile, language) {
  if (language !== 'id') return profile;
  return {
    ...profile,
    professionalTitle: 'Pengembang Web Fullstack',
    secondaryTitle: 'Tertarik pada DevOps (sedang belajar)',
    location: 'Sidoarjo, Jawa Timur, Indonesia',
    shortBio: 'Membangun aplikasi web modern.',
    longBio: 'Developer yang berfokus pada pembuatan perangkat lunak yang mudah dikembangkan, berkinerja baik, dan terawat.',
    availabilityStatus: 'Pelajar Aktif',
  };
}
