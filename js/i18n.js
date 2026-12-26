/* ==========================================================================
   Bilingual Dictionary & Switcher (Indonesian / English)
   ========================================================================== */
(function () {
  const TRANSLATIONS = {
    id: {
      // Sidebar & Navigation
      mobile_home_btn: 'Beranda',
      nav_short_about: 'Tentang',
      nav_short_edu: 'Pendidikan',
      nav_short_proj: 'Karya',
      nav_short_skills: 'Keahlian',
      nav_short_serv: 'Layanan',
      nav_short_contact: 'Kontak',
      nav_short_cv: 'CV',
      nav_apps: 'Apps',
      apps_shelf_title: 'Aplikasi Karya',
      apps_shelf_all: 'Semua ↗',
      apps_lp_title: 'Aplikasi & Web Karya',
      apps_lp_sub: 'Klik ikon aplikasi untuk lihat detail, buka web, atau unduh APK.',
      apps_filter_all: 'Semua (7)',
      apps_filter_web: 'Aplikasi Web (6)',
      apps_filter_mobile: 'Android & WebAR (1)',
      apps_status_live: 'Live Web',
      apps_status_demo: 'Demo Live',
      apps_status_apk: 'APK & WebAR',
      sidebar_timeline_title: 'Timeline & Status',
      sidebar_projects_count: '8 Proyek Nyata',
      nav_hero: 'hero.tsx - Beranda',
      nav_about: 'about.md - Tentang Saya',
      nav_education: 'education.json - Pendidikan',
      nav_projects: 'projects.config.ts - Karya',
      nav_skills: 'skills.yaml - Keahlian',
      nav_services: 'services.json - Layanan',
      nav_contact: 'contact.env - Hubungi Saya',
      nav_cta: 'Mulai Diskusi Proyek',

      // Hero
      hero_badge_open: 'Terbuka untuk Magang & Kolaborasi',
      hero_hi: 'Halo, aku',
      hero_title: 'Halo, aku Riski Raditiya.',
      hero_desc_1: 'Mahasiswa D4 Teknologi Rekayasa Multimedia Polimedia - membangun aplikasi web, sistem otomasi, dan WebAR 3D yang benar-benar dipakai.',
      hero_desc_2: 'Buatku, hal menarik bukan cuma soal hasil akhirnya, tapi juga proses mencari tahu bagaimana sesuatu bisa bekerja.',
      hero_cta: 'Lihat Karya',
      hero_cv_cta: 'Lihat CV',
      hero_talk_cta: 'Ngobrol Yuk ↗',
      stat_projects: 'Proyek Nyata',
      stat_gpa: 'IPK Polimedia',
      stat_focus: 'Fokus Eksplorasi',
      about_who_lead: 'Aku membangun produk digital dari rasa penasaran - dari ide mentah sampai benar-benar dipakai.',
      pill_1: 'Curiosity First',
      pill_2: 'Design With Meaning',
      pill_3: 'Built to Ship',
      man_1_t: 'Penasaran',
      man_1_d: 'Setiap proyek berawal dari pertanyaan sederhana: kenapa ini ribet, dan bagaimana cara kerjanya sebenarnya?',
      man_2_t: 'Ngulik & Rancang',
      man_2_d: 'Mengurai masalah jadi alur sistem yang jelas, antarmuka yang ramah, dan prototipe cepat yang bisa langsung diuji.',
      man_3_t: 'Bikin Nyata',
      man_3_d: 'Bukan cuma berhenti di kepala - di-deploy jadi aplikasi web, otomasi, atau pengalaman 3D/AR yang bermanfaat.',
      drag_hint: '✋ Geser stikernya sesukamu!',
      drag_reset: 'Reset Posisi',
      cv_pass_title: 'Curriculum Vitae (ATS 1-Page)',
      cv_pass_sub: 'PDF • Tersedia versi ID & EN',

      // About
      about_title: 'Tentang Saya',
      about_subtitle: 'Selalu Ada Hal Baru untuk Dipelajari.',
      about_p1: 'Rasa penasaran sering jadi awal dari sesuatu yang menarik.',
      about_p2: 'Mahasiswa D4 Teknologi Rekayasa Multimedia yang senang mengulik cara kerja sistem, merancang solusi nyata, dan membagikan apa yang dipelajari lewat karya digital.',
      about_p3: 'Aku senang mengulik bagaimana sesuatu bekerja, mencari tahu alasan di baliknya, lalu mencoba menerapkan apa yang sudah dipelajari. Bagiku, belajar bukan sekadar tahu banyak hal, tetapi benar-benar memahami dan bisa menggunakannya.',
      about_p4: 'Lewat teknologi, eksperimen, dan berbagai proyek yang aku kerjakan, aku terus mencoba mengembangkan kemampuan dan memperluas wawasan. Aku juga percaya bahwa pengetahuan akan jauh lebih bermakna ketika nggak berhenti di diri sendiri, tetapi bisa dibagikan dan bermanfaat bagi orang lain.',
      about_quote: 'Tetap penasaran. Pahami lebih dalam. Bangun dengan niat. Terus bertumbuh. Bagikan yang dipelajari.',

      // Education
      edu_title: 'Pendidikan',
      edu_subtitle: 'Perjalanan Belajar - Setiap pengalaman punya perannya sendiri dalam membentuk kemampuan dan cara pandangku.',
      edu_1_status: 'Sedang Berjalan',
      edu_1_period: '2024 - Sekarang',
      edu_1_degree: 'Teknologi Rekayasa Multimedia',
      edu_1_inst: 'Politeknik Negeri Media Kreatif (Polimedia)',
      edu_1_meta: 'Diploma IV (Sarjana Terapan) • Kampus Jakarta',
      edu_2_status: 'Lulus',
      edu_2_period: '2021 - 2024',
      edu_2_degree: 'Bisnis Daring dan Pemasaran (BDP)',
      edu_2_inst: 'SMK Perintis 1 Depok',
      edu_2_meta: 'Sekolah Menengah Kejuruan • Kota Depok',

      // Projects
      proj_title: 'Karya & Proyek',
      proj_subtitle: 'Kumpulan aplikasi web, otomasi, dan 3D/AR untuk kebutuhan nyata.',
      proj_1_desc: 'Aplikasi manajemen laundry sepatu dengan tracking resi & cetak nota PDF otomatis.',
      proj_2_desc: 'Sistem kas & laporan keuangan otomatis untuk organisasi LDK IMIP.',
      proj_3_title: 'Web Polimedia Fasilitas',
      proj_3_desc: 'Platform peminjaman ruang kampus dengan alur persetujuan berjenjang.',
      proj_4_desc: 'Generator surat ormawa dengan live preview A4 & ekspor PDF/DOCX.',
      proj_5_title: 'Wonderland AR (7 Keajaiban Dunia)',
      proj_5_desc: 'Aplikasi edukasi WebAR 3D interaktif lengkap dengan narasi suara, buku pendamping, & kuis.',
      proj_6_desc: 'Sistem peminjaman inventaris organisasi dengan katalog stok real-time, upload KTM ke Drive, & lacak status.',
      proj_7_title: 'Indo Nih - 3D Product Commercial',
      proj_7_desc: 'Visualisasi botol 3D, studio lighting Cycles, & video iklan 15 detik dari Blender + Python scripting.',
      proj_8_title: 'Cluster 32 Serpens',
      proj_8_desc: 'Microsite rasi bintang interaktif (27 bintang Canvas 2D + musik ambient) sebagai kenang-kenangan PKKMB.',
      proj_link: 'Lihat Cerita Proyek ↗',
      filter_all: 'Semua (8)',
      filter_video: 'Video Demo (2)',
      filter_web: 'Web App (3)',
      filter_auto: 'Otomasi (3)',
      filter_ar: '3D & AR (2)',
      cat_auto: 'Otomasi',
      badge_committee: 'Kepanitiaan',
      badge_org: 'Organisasi',
      badge_pkl: 'PKL',
      exp_pemira_t: 'Anggota Divisi IT - Pemira Polimedia',
      exp_pemira_s: 'Pemilihan Raya Polimedia - Input database menggunakan MySQL & audit data pemilihan',
      exp_bendahara_t: 'Kepala Departemen Bendahara',
      exp_bendahara_s: 'LDK IMIP Polimedia - Pengelolaan kas & sistem laporan keuangan',
      exp_mentor_t: 'Mentor PKKMB Polimedia',
      exp_mentor_s: 'Mendampingi mahasiswa baru selama 2 periode berturut-turut',
      exp_badminton_t: 'PJ Lomba Badminton - Olimpiade Polimedia',
      exp_badminton_s: 'Divisi Acara - Koordinasi teknis pertandingan',
      exp_kader_t: 'Anggota Divisi Kaderisasi - LDK IMIP',
      exp_kader_s: 'Pembinaan dan regenerasi anggota',
      exp_pkl_t: 'Praktik Kerja Lapangan - Ramayana',
      exp_pkl_s: 'Display & pelayanan pelanggan selama 3 bulan',
      ctx_open_karya: 'Buka Karya.app',
      ctx_open_notes: 'Buka Notes.app',
      ctx_open_store: 'Buka Store.app',
      ctx_open_chat: 'Buka Messenger',
      ctx_open_cv: 'Buka CV.pdf',
      ctx_align: 'Rapikan Ikon Desktop',
      ctx_reset: 'Reset Tata Letak Jendela',
      ctx_lang: 'Ganti Bahasa (ID / EN)',
      cv_edu_1_d: 'D4 Teknologi Rekayasa Multimedia | IPK 3.60 / 4.00',
      cv_edu_2_t: 'SMK Perintis 1 Depok - BDP',
      cv_p1: 'SoleCare - Manajemen laundry sepatu (React 18, jsPDF, Google Sheets).',
      cv_p2: 'Web Polimedia Fasilitas - Platform peminjaman ruang kampus (Next.js, PostgreSQL, Zod).',
      cv_p3: 'GenSurat - Generator surat resmi ormawa PWA (HTML5, CSS3, JavaScript).',
      cv_p4: 'Dana IMIP & PinjamIMIP - Sistem kas & inventaris (Apps Script, Google Drive).',
      cv_p5: 'Wonderland AR & Indo Nih 3D - Aplikasi WebAR 7 Keajaiban Dunia & iklan botol 3D Blender.',
      cv_p6: 'Cluster 32 Serpens - Microsite rasi bintang interaktif (HTML5 Canvas & Web Audio).',
      cv_e1: 'Anggota Divisi IT - Pemira Polimedia',
      cv_e1_sub: 'Input & audit database pemilihan menggunakan MySQL.',
      cv_e2: 'Kepala Departemen Bendahara - LDK IMIP',
      cv_e3: 'Mentor PKKMB Polimedia',
      cv_e4: 'PJ Lomba Badminton - Olimpiade Polimedia',
      cv_e5: 'Anggota Divisi Kaderisasi - LDK IMIP',
      cv_e6: 'PKL Store Display & SPG - Ramayana',
      proj_search_ph: 'Cari proyek, fitur, atau tech stack...',
      proj_empty_title: 'Tidak ada proyek yang cocok dengan pencarianmu.',
      proj_reset_search: 'Reset Pencarian',
      proj_spotlight_badge: '#1 TRENDING • VIDEO & 3D',
      proj_spotlight_play: 'Putar Iklan 3D',
      proj_video_btn: 'Video Demo',
      proj_video_close: 'Tutup Video',
      proj_badge_live: 'Live Web',
      proj_badge_case: 'Studi Kasus',
      notes_folder: 'NOTES / RISKI',
      notes_meta: 'Diperbarui Des 2026 • Depok, Jawa Barat',
      notes_tool_hint: 'Klik tool untuk lihat pemakaian nyata di proyek:',
      store_addons_title: 'Cakupan Tambahan:',
      store_addon_deploy: 'Bantu Deploy Gratis (GitHub / Cloudflare Pages)',
      store_addon_wa: 'Integrasi Tombol CTA / Form ke WhatsApp',
      store_addon_db: 'Setup Database (Google Sheets / SQL)',
      store_checkout_btn: 'Checkout ke Diskusi ↗',
      store_terms_toggle: 'Ketentuan Kerja Sama (4 Poin)',
      chat_online: 'Online - Depok, WIB',
      chat_welcome: 'Halo! Mau ngobrol soal magang IT, bikin website, atau kolaborasi proyek? Pilih topik cepat di bawah atau langsung ketik pesanmu ya.',
      chat_topic_intern: 'Magang / Kerja IT',
      chat_topic_web: 'Bikin Website',
      chat_topic_collab: 'Kolaborasi Proyek',
      chat_send_wa: 'Kirim via WhatsApp ↗',
      chat_send_email: 'Kirim via Email ↗',
      cv_open_raw: 'Buka PDF Asli ↗',
      cv_download_btn: 'Unduh PDF',
      cv_role_line: 'Web Developer | Interactive Media & WebAR | AI-Assisted Development',
      cv_sum_title: 'Ringkasan Profesional',
      cv_sum_body: 'Mahasiswa aktif D4 Teknologi Rekayasa Multimedia di Politeknik Negeri Media Kreatif (IPK 3.60 / 4.00) dengan fokus pada pengembangan aplikasi web, sistem informasi, dan media interaktif (3D/WebAR). Terbiasa merancang alur sistem, database SQL/Sheets, serta antarmuka responsif dengan alur kerja AI-assisted development.',
      cv_edu_title: 'Pendidikan',
      cv_proj_title: 'Proyek Teknologi Pilihan',
      cv_exp_title: 'Pengalaman & Kepanitiaan',
      cv_skills_title: 'Keahlian & Perangkat',

      // Skills
      skills_title: 'Keahlian Utama',
      skills_subtitle: 'Hal-Hal yang Sering Aku Kerjakan - Kemampuan yang terus aku kembangkan lewat proses belajar, eksperimen, dan pengerjaan berbagai proyek.',
      skill_1: 'Perancangan Sistem & Alur Bisnis',
      skill_2: 'UI/UX & Antarmuka Web',
      skill_3: 'AI-Assisted Web Development',
      skill_4: 'Google Workspace & Otomasi Data',
      skill_5: 'Deployment & Iterasi Produk',
      skill_6: 'Desain Grafis & Video Editing (Canva, CapCut)',

      // Services
      serv_title: 'Tiga Cara Kerja Sama',
      serv_subtitle: 'Pilihan paket pengerjaan website dan aplikasi web, jelas sejak awal.',
      serv_1_desc: 'Cocok buat kamu yang butuh landing page untuk memperkenalkan produk, bisnis, acara, atau layanan dengan tampilan menarik dan informatif.',
      serv_1_prefix: 'Mulai dari',
      serv_1_f1: 'Satu halaman lengkap dengan desain responsif untuk HP dan laptop.',
      serv_1_f2: 'Estimasi pengerjaan 1-2 minggu.',
      serv_1_f3: 'Optimasi performa dan SEO dasar, termasuk Open Graph untuk tampilan saat link dibagikan.',
      serv_1_f4: 'Tombol CTA yang terhubung ke WhatsApp, email, atau formulir.',
      serv_1_f5: 'Garansi perbaikan bug selama 30 hari setelah rilis.',
      serv_1_cta: 'Mulai Single Page ↗',

      serv_2_badge: 'Paling Diminati',
      serv_2_desc: 'Butuh lebih dari sekadar website? Layanan ini cocok buat kamu yang ingin membangun website multi-halaman atau aplikasi web dengan fitur dan alur kerja sesuai kebutuhan bisnis maupun organisasi.',
      serv_2_prefix: 'Mulai dari',
      serv_2_f1: 'Website multi-halaman atau sistem operasional (3-6 minggu).',
      serv_2_f2: 'Perancangan alur sistem dan struktur data sebelum pengembangan.',
      serv_2_f3: 'Database fleksibel, mulai dari Google Sheets & Apps Script hingga PostgreSQL.',
      serv_2_f4: 'Dukungan ekspor laporan PDF/DOCX atau dashboard admin.',
      serv_2_f5: 'Bantuan deployment agar aplikasi bisa diakses secara online.',
      serv_2_f6: 'Garansi perbaikan bug selama 60 hari setelah serah terima.',
      serv_2_cta: 'Diskusi Full Build ↗',

      serv_3_title: 'Pendampingan Bulanan',
      serv_3_desc: 'Website sudah jadi, tapi masih butuh perawatan atau pengembangan? Layanan ini cocok untuk menjaga sistem tetap berjalan sekaligus menyesuaikannya dengan kebutuhan baru.',
      serv_3_prefix: 'Biaya bulanan',
      serv_3_period: '/bulan',
      serv_3_f1: 'Alokasi 4 hari kerja efektif per bulan.',
      serv_3_f2: 'Pembaruan konten, fitur ringan, dan peningkatan UX secara berkala.',
      serv_3_f3: 'Respons pada minggu yang sama melalui email atau WhatsApp.',
      serv_3_f4: 'Pengecekan performa dan backup data rutin.',
      serv_3_f5: 'Layanan bisa dijeda atau dihentikan dengan pemberitahuan 14-30 hari sebelumnya.',
      serv_3_cta: 'Bahas Retainer ↗',

      // Terms
      terms_comment: '// KETENTUAN KERJA SAMA - Biar dari Awal Sama-Sama Jelas',
      term_1_title: '01. Pembayaran',
      term_1_desc: 'DP 40-50% dibayarkan di awal sebelum pengerjaan dimulai. Pelunasan dilakukan setelah sistem selesai diuji bersama dan siap dirilis.',
      term_2_title: '02. Revisi',
      term_2_desc: 'Setiap paket sudah termasuk 2-3 kali revisi minor, seperti perubahan teks, warna, dan penyesuaian layout. Penambahan fitur besar di luar kesepakatan awal akan dibahas terpisah.',
      term_3_title: '03. Domain & Server',
      term_3_desc: 'Aku bisa membantu deployment menggunakan layanan hosting gratis seperti GitHub Pages atau Cloudflare Pages. Untuk domain berbayar (.com/.id) maupun VPS, biayanya ditanggung klien.',
      term_4_title: '04. Materi & Hak Milik',
      term_4_desc: 'Klien menyiapkan logo, teks, dan data awal yang dibutuhkan agar pengerjaan sesuai target. Setelah pembayaran lunas, seluruh kode dan aset proyek menjadi hak milik klien.',

      // Contact
      contact_title: 'Hubungi Saya',
      contact_subtitle: 'Punya ide atau proyek? Mulai aja dari obrolan santai.',
      contact_location_label: 'Lokasi',
      contact_form_name: 'Nama Lengkap',
      contact_form_name_ph: 'Nama kamu...',
      contact_form_email: 'Alamat Email',
      contact_form_email_ph: 'email@domain.com...',
      contact_form_msg: 'Pesan',
      contact_form_msg_ph: 'Ceritakan sedikit tentang ide atau kebutuhan proyekmu...',
      contact_form_send: 'Kirim Pesan',

      // Footer & Trust Toast
      footer_copy: '© 2026 Riski Raditiya.',
      trust_title: 'Selamat datang di Workspace Riski Raditiya',
      trust_body: 'Apakah Anda memercayai pembuat folder ini untuk menjelajahi seluruh karya, eksperimen, dan dokumentasi di dalamnya?',
      trust_accept: 'Ya, Saya Percaya',
      trust_projects: 'Lihat Karya'
    },

    en: {
      // Sidebar & Navigation
      mobile_home_btn: 'Home',
      nav_short_about: 'About',
      nav_short_edu: 'Education',
      nav_short_proj: 'Work',
      nav_short_skills: 'Skills',
      nav_short_serv: 'Services',
      nav_short_contact: 'Contact',
      nav_short_cv: 'CV',
      nav_apps: 'Apps',
      apps_shelf_title: 'My Apps',
      apps_shelf_all: 'All ↗',
      apps_lp_title: 'Built Apps & Web',
      apps_lp_sub: 'Tap any app icon to view details, launch live web, or download APK.',
      apps_filter_all: 'All (7)',
      apps_filter_web: 'Web Apps (6)',
      apps_filter_mobile: 'Android & WebAR (1)',
      apps_status_live: 'Live Web',
      apps_status_demo: 'Demo Live',
      apps_status_apk: 'APK & WebAR',
      sidebar_timeline_title: 'Timeline & Status',
      sidebar_projects_count: '8 Real Projects',
      nav_hero: 'hero.tsx - Home',
      nav_about: 'about.md - About Me',
      nav_education: 'education.json - Education',
      nav_projects: 'projects.config.ts - Projects',
      nav_skills: 'skills.yaml - Core Skills',
      nav_services: 'services.json - Services',
      nav_contact: 'contact.env - Get in Touch',
      nav_cta: 'Start a Project',

      // Hero
      hero_badge_open: 'Open to Internship & Collaboration',
      hero_hi: "Hey, I'm",
      hero_title: "Hey, I'm Riski Raditiya.",
      hero_desc_1: 'Multimedia Engineering Technology (D4) student at Polimedia - building real-world web apps, automation tools, and 3D WebAR experiences.',
      hero_desc_2: "For me, it's not just about the final result. The process of figuring things out is just as interesting.",
      hero_cta: 'Explore My Work',
      hero_cv_cta: 'View CV',
      hero_talk_cta: "Let's Talk ↗",
      stat_projects: 'Real Projects',
      stat_gpa: 'Polimedia GPA',
      stat_focus: 'Main Focus',
      about_who_lead: 'I build digital products driven by curiosity - from raw ideas to tools people actually use.',
      pill_1: 'Curiosity First',
      pill_2: 'Design With Meaning',
      pill_3: 'Built to Ship',
      man_1_t: 'Curiosity',
      man_1_d: 'Every project begins with a simple question: why is this clunky, and how does it actually work?',
      man_2_t: 'Explore & Design',
      man_2_d: 'Breaking problems into clear system flows, friendly interfaces, and fast prototypes ready to test.',
      man_3_t: 'Ship It',
      man_3_d: 'Never stuck as an idea - deployed as real web apps, automations, or 3D/AR experiences.',
      drag_hint: '✋ Drag the stickers around!',
      drag_reset: 'Reset Layout',
      cv_pass_title: 'Curriculum Vitae (ATS 1-Page)',
      cv_pass_sub: 'PDF • Available in ID & EN',

      // About
      about_title: 'About Me',
      about_subtitle: 'Always Something New to Explore.',
      about_p1: 'Curiosity is often where interesting things begin.',
      about_p2: 'A Multimedia Engineering Technology student who loves figuring out how systems work, building real solutions, and sharing knowledge through digital products.',
      about_p3: "I enjoy figuring out how things work, understanding the reasons behind them, and finding ways to put what I've learned into practice. To me, learning isn't just about collecting information-it's about understanding things deeply and knowing how to apply them.",
      about_p4: 'Through technology, experiments, and the projects I work on, I keep developing my skills and broadening my perspective. I also believe knowledge becomes more meaningful when it does not stop with us, but is shared and made useful to others.',
      about_quote: 'Stay curious. Understand deeply. Build intentionally. Keep growing. Share what you learn.',

      // Education
      edu_title: 'Education',
      edu_subtitle: 'My Learning Journey - Every experience plays a part in shaping what I know, what I can do, and how I see the world.',
      edu_1_status: 'Currently Studying',
      edu_1_period: '2024 - Present',
      edu_1_degree: 'Multimedia Engineering Technology',
      edu_1_inst: 'Politeknik Negeri Media Kreatif (Polimedia)',
      edu_1_meta: "Applied Bachelor's Degree • Jakarta Campus",
      edu_2_status: 'Graduated',
      edu_2_period: '2021 - 2024',
      edu_2_degree: 'Online Business and Marketing (BDP)',
      edu_2_inst: 'SMK Perintis 1 Depok',
      edu_2_meta: 'Vocational High School • Depok, Indonesia',

      // Projects
      proj_title: 'Projects & Work',
      proj_subtitle: 'Web apps, automation tools, and 3D/AR projects for real-world needs.',
      proj_1_desc: 'Shoe laundry management app with live order tracking & automated PDF receipts.',
      proj_2_desc: 'Automated treasury & financial reporting system for LDK IMIP.',
      proj_3_title: 'Polimedia Facilities Portal',
      proj_3_desc: 'Campus room booking platform with structured multi-level approvals.',
      proj_4_desc: 'Student-org letter generator with A4 live preview & PDF/DOCX export.',
      proj_5_title: 'Wonderland AR (7 Wonders of the World)',
      proj_5_desc: 'Interactive 3D WebAR educational app with mascot narration, companion book & quizzes.',
      proj_6_desc: 'Organization inventory lending system with real-time stock catalog, Drive ID upload & live status tracking.',
      proj_7_title: 'Indo Nih - 3D Product Commercial',
      proj_7_desc: '3D bottle visualization, Cycles studio lighting & 15s commercial ad built with Blender + Python scripting.',
      proj_8_title: 'Cluster 32 Serpens',
      proj_8_desc: 'Interactive constellation microsite (27 Canvas 2D stars + ambient music) built as a PKKMB keepsake.',
      proj_link: 'Explore Project ↗',
      filter_all: 'All (8)',
      filter_video: 'Video Demo (2)',
      filter_web: 'Web App (3)',
      filter_auto: 'Automation (3)',
      filter_ar: '3D & AR (2)',
      cat_auto: 'Automation',
      badge_committee: 'Committee',
      badge_org: 'Organization',
      badge_pkl: 'Internship',
      exp_pemira_t: 'IT Division Member - Pemira Polimedia',
      exp_pemira_s: 'Student General Election - MySQL database input & election data auditing',
      exp_bendahara_t: 'Head of Treasury Department',
      exp_bendahara_s: 'LDK IMIP Polimedia - Cash-flow management & digital financial reporting',
      exp_mentor_t: 'Freshmen Mentor - PKKMB Polimedia',
      exp_mentor_s: 'Guided incoming freshmen across 2 consecutive orientation terms',
      exp_badminton_t: 'Badminton Lead - Olimpiade Polimedia',
      exp_badminton_s: 'Events Division - Tournament technical coordination',
      exp_kader_t: 'Cadre Development Member - LDK IMIP',
      exp_kader_s: 'Member mentoring and organizational regeneration',
      exp_pkl_t: 'Vocational Internship (PKL) - Ramayana',
      exp_pkl_s: 'Store display arrangement & customer assistance (3 months)',
      ctx_open_karya: 'Open Karya.app',
      ctx_open_notes: 'Open Notes.app',
      ctx_open_store: 'Open Store.app',
      ctx_open_chat: 'Open Messenger',
      ctx_open_cv: 'Open CV.pdf',
      ctx_align: 'Align Desktop Icons',
      ctx_reset: 'Reset Window Layout',
      ctx_lang: 'Switch Language (ID / EN)',
      cv_edu_1_d: 'Applied Bachelor (D4) in Multimedia Engineering Technology | GPA 3.60 / 4.00',
      cv_edu_2_t: 'SMK Perintis 1 Depok - Online Business & Marketing',
      cv_p1: 'SoleCare - Shoe care & laundry management (React 18, jsPDF, Google Sheets).',
      cv_p2: 'Polimedia Facilities Portal - Campus room booking platform (Next.js, PostgreSQL, Zod).',
      cv_p3: 'GenSurat - Official student-org letter generator PWA (HTML5, CSS3, JavaScript).',
      cv_p4: 'Dana IMIP & PinjamIMIP - Treasury & inventory systems (Apps Script, Google Drive).',
      cv_p5: 'Wonderland AR & Indo Nih 3D - 7 Wonders WebAR app & Blender 3D bottle ad.',
      cv_p6: 'Cluster 32 Serpens - Interactive constellation microsite (HTML5 Canvas & Web Audio).',
      cv_e1: 'IT Division Member - Pemira Polimedia',
      cv_e1_sub: 'Election database input & voter data auditing with MySQL.',
      cv_e2: 'Head of Treasury Department - LDK IMIP',
      cv_e3: 'Freshmen Mentor - PKKMB Polimedia',
      cv_e4: 'Badminton Lead - Olimpiade Polimedia',
      cv_e5: 'Cadre Development Member - LDK IMIP',
      cv_e6: 'Vocational Internship (Display & Sales) - Ramayana',
      proj_search_ph: 'Search projects, features, or tech stack...',
      proj_empty_title: 'No projects match your search query.',
      proj_reset_search: 'Reset Search',
      proj_spotlight_badge: '#1 TRENDING • VIDEO & 3D',
      proj_spotlight_play: 'Play 3D Ad',
      proj_video_btn: 'Video Demo',
      proj_video_close: 'Close Video',
      proj_badge_live: 'Live Web',
      proj_badge_case: 'Case Study',
      notes_folder: 'NOTES / RISKI',
      notes_meta: 'Updated Dec 2026 • Depok, West Java',
      notes_tool_hint: 'Click a tool to see where it was actually used:',
      store_addons_title: 'Included Scope:',
      store_addon_deploy: 'Free Deployment (GitHub / Cloudflare Pages)',
      store_addon_wa: 'WhatsApp CTA / Form Integration',
      store_addon_db: 'Database Setup (Google Sheets / SQL)',
      store_checkout_btn: 'Checkout to Chat ↗',
      store_terms_toggle: 'Working Terms (4 Points)',
      chat_online: 'Online - Depok, WIB',
      chat_welcome: 'Hi! Want to chat about an IT internship, a web project, or collaboration? Pick a quick topic below or type your message right away.',
      chat_topic_intern: 'IT Internship',
      chat_topic_web: 'Build a Website',
      chat_topic_collab: 'Collaboration',
      chat_send_wa: 'Send via WhatsApp ↗',
      chat_send_email: 'Send via Email ↗',
      cv_open_raw: 'Open Original PDF ↗',
      cv_download_btn: 'Download PDF',
      cv_role_line: 'Web Developer | Interactive Media & WebAR | AI-Assisted Development',
      cv_sum_title: 'Professional Summary',
      cv_sum_body: 'Applied Bachelor (D4) student in Multimedia Engineering Technology at Politeknik Negeri Media Kreatif (GPA 3.60 / 4.00), specializing in web apps, information systems, and interactive media (3D/WebAR). Experienced in workflow design, SQL/Sheets databases, and responsive interfaces using AI-assisted development.',
      cv_edu_title: 'Education',
      cv_proj_title: 'Selected Technology Projects',
      cv_exp_title: 'Experience & Committees',
      cv_skills_title: 'Skills & Tools',

      // Skills
      skills_title: 'Core Skills',
      skills_subtitle: "What I Enjoy Working On - Skills I'm continuously developing through learning, experimentation, and hands-on projects.",
      skill_1: 'System Design & Business Workflows',
      skill_2: 'UI/UX & Web Interfaces',
      skill_3: 'AI-Assisted Web Development',
      skill_4: 'Google Workspace & Data Automation',
      skill_5: 'Deployment & Product Iteration',
      skill_6: 'Graphic Design & Video Editing (Canva, CapCut)',

      // Services
      serv_title: 'Three Ways to Work Together',
      serv_subtitle: 'Clear web and app development packages tailored to your project.',
      serv_1_desc: 'Perfect for introducing your product, business, event, or service through a clean, engaging, and informative landing page.',
      serv_1_prefix: 'Starting at',
      serv_1_f1: 'One complete page with responsive layouts for mobile and desktop.',
      serv_1_f2: 'Estimated delivery: 1-2 weeks.',
      serv_1_f3: 'Performance optimization and basic SEO, including Open Graph for link previews.',
      serv_1_f4: 'CTA buttons connected to WhatsApp, email, or forms.',
      serv_1_f5: '30-day bug-fixing warranty after launch.',
      serv_1_cta: 'Get Started ↗',

      serv_2_badge: 'Most Popular',
      serv_2_desc: 'Need more than just a landing page? This service is for multi-page websites or web applications with custom features and workflows tailored to your business or organization.',
      serv_2_prefix: 'Starting at',
      serv_2_f1: 'Multi-page websites or fully functional web systems (3-6 weeks).',
      serv_2_f2: 'System workflow and data structure planning before development.',
      serv_2_f3: 'Flexible database options, from Google Sheets & Apps Script to PostgreSQL.',
      serv_2_f4: 'PDF/DOCX report exports or an admin dashboard.',
      serv_2_f5: 'Deployment assistance to get your application online.',
      serv_2_f6: '60-day bug-fixing warranty after handover.',
      serv_2_cta: 'Discuss Your Project ↗',

      serv_3_title: 'Monthly Support',
      serv_3_desc: 'Already have a website but need ongoing maintenance or improvements? This service helps keep your system running smoothly while adapting to your evolving needs.',
      serv_3_prefix: 'Monthly fee',
      serv_3_period: '/month',
      serv_3_f1: 'Up to 4 effective working days per month.',
      serv_3_f2: 'Regular content updates, minor features, and UX improvements.',
      serv_3_f3: 'Response within the same week via email or WhatsApp.',
      serv_3_f4: 'Routine performance checks and data backups.',
      serv_3_f5: "Can be paused or discontinued with 14-30 days' notice.",
      serv_3_cta: 'Discuss Monthly Support ↗',

      // Terms
      terms_comment: '// WORKING TOGETHER - Clear Expectations. Better Results.',
      term_1_title: '01. Payment',
      term_1_desc: 'An upfront deposit of 40-50% is required before development begins. The remaining balance is due after the system has been tested together and is ready for launch.',
      term_2_title: '02. Revisions',
      term_2_desc: 'Each package includes 2-3 rounds of minor revisions, such as text changes, color adjustments, and layout refinements. Major feature additions outside the original agreement are quoted separately.',
      term_3_title: '03. Domain & Hosting',
      term_3_desc: 'I can help deploy your project using free hosting platforms such as GitHub Pages or Cloudflare Pages. Any paid domain (.com/.id) or VPS hosting costs are covered by the client.',
      term_4_title: '04. Materials & Ownership',
      term_4_desc: 'Clients provide the logo, copy, and initial data needed to keep the project on schedule. Once full payment is received, all project code and assets become the client’s property.',

      // Contact
      contact_title: 'Get in Touch',
      contact_subtitle: "Have an idea or project? Let's start with a simple chat.",
      contact_location_label: 'Location',
      contact_form_name: 'Full Name',
      contact_form_name_ph: 'Your name...',
      contact_form_email: 'Email Address',
      contact_form_email_ph: 'email@domain.com...',
      contact_form_msg: 'Your Message',
      contact_form_msg_ph: 'Tell me a little about your idea or project...',
      contact_form_send: 'Send Message',

      // Footer & Trust Toast
      footer_copy: '© 2026 Riski Raditiya.',
      trust_title: "Welcome to Riski Raditiya's Workspace",
      trust_body: 'Do you trust the author of this folder to explore all projects, experiments, and documentation inside?',
      trust_accept: 'Yes, I Trust',
      trust_projects: 'Explore Work'
    }
  };

  function applyLanguage(lang) {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.id;
    document.documentElement.setAttribute('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    document.querySelectorAll('.lang-opt').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    if (typeof window.updateTypewriterLang === 'function') {
      window.updateTypewriterLang(lang);
    }

    const cvFile = lang === 'en' ? 'CV_Riski_Raditiya_EN.pdf' : 'CV_Riski_Raditiya_ID.pdf';
    document.querySelectorAll('[data-cv-link], #hero-cv-download-btn').forEach((cvBtn) => {
      cvBtn.setAttribute('href', `cv/${cvFile}`);
      if (cvBtn.hasAttribute('download')) {
        cvBtn.setAttribute('download', cvFile);
      }
    });

    try {
      localStorage.setItem('portfolio_lang', lang);
    } catch (e) {}
  }

  document.addEventListener('DOMContentLoaded', () => {
    let saved = 'id';
    try {
      const stored = localStorage.getItem('portfolio_lang');
      if (stored === 'en' || stored === 'id') saved = stored;
    } catch (e) {}

    document.querySelectorAll('.lang-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.getAttribute('data-lang') || 'id');
      });
    });

    if (saved !== 'id') {
      applyLanguage(saved);
    } else if (typeof window.updateTypewriterLang === 'function') {
      window.updateTypewriterLang('id');
    }
  });
})();
