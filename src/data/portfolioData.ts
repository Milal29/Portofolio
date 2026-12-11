export interface ProjectLink {
  label: string;
  url: string;
}

export interface PortfolioZone {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  position: [number, number, number];
  color: string;
  tags: string[];
  links?: ProjectLink[];
}

export const PLAYER_PROFILE = {
  // 🔧 GANTI: Isi dengan nama Anda
  name: "NAMA KAMU",
  // 🔧 GANTI: Isi dengan peran/jabatan Anda
  role: "Creative Frontend & 3D Web Developer",
  // 🔧 GANTI: Status ketersediaan (Open to Work / Not Available / Freelance)
  status: "Open to Work",
};

export const PORTFOLIO_ZONES: PortfolioZone[] = [
  {
    id: "about",
    label: "Tentang",
    // 🔧 GANTI: Judul yang tampil di panel zona
    title: "👋 Tentang Saya",
    // 🔧 GANTI: Subtitle singkat (lokasi, peran)
    subtitle: "Creative Developer • Berbasis di Jakarta",
    // 🔧 GANTI: Deskripsi lengkap tentang Anda
    description:
      "Halo! Saya membangun aplikasi web modern dengan sentuhan interaktif dan visual 3D. Fokus pada performa tinggi, desain bersih, dan pengalaman pengguna yang berkesan.",
    // Posisi di peta 3D (x, y, z) - jangan diubah kecuali ingin memindah bangunan
    position: [0, 0, -14],
    // Warna tema zona (hex)
    color: "#10b981",
    // 🔧 GANTI: Tag keahlian/teknologi
    tags: ["Frontend Engineering", "WebGL / Three.js", "UI/UX Design", "Next.js"],
    // 🔧 GANTI: Link relevan (CV, portofolio, dll)
    links: [
      { label: "Unduh CV", url: "https://example.com" },
    ],
  },
  {
    id: "projects",
    label: "Proyek",
    // 🔧 GANTI: Judul panel proyek
    title: "🚀 Proyek Unggulan",
    // 🔧 GANTI: Subtitle proyek
    subtitle: "Karya Pilihan & Studi Kasus",
    // 🔧 GANTI: Daftar proyek utama (format bebas)
    description: `1. 3D Product Configurator — Kustomisasi sepatu real-time di browser.
2. FinTrack AI — Dashboard keuangan personal dengan visualisasi data.
3. NusaVerse — Pameran virtual seni digital berbasis WebGL.`,
    position: [16, 0, -4],
    color: "#f59e0b",
    // 🔧 GANTI: Teknologi yang digunakan di proyek-proyek ini
    tags: ["React Three Fiber", "TypeScript", "Tailwind CSS", "Node.js"],
    // 🔧 GANTI: Link ke GitHub repo & live demo masing-masing proyek
    links: [
      { label: "GitHub Repo", url: "https://github.com" },
      { label: "Live Demo", url: "https://vercel.com" },
    ],
  },
  {
    id: "skills",
    label: "Skills",
    // 🔧 GANTI: Judul panel skills
    title: "🛠️ Tech Stack & Tools",
    // 🔧 GANTI: Subtitle skills
    subtitle: "Teknologi yang Sehari-hari Digunakan",
    // 🔧 GANTI: Deskripsi pendek tentang stack teknologi
    description:
      "Menggabungkan ekosistem web modern dengan pipeline aset 3D untuk menciptakan pengalaman lintas perangkat yang mulus.",
    position: [-16, 0, -4],
    color: "#8b5cf6",
    // 🔧 GANTI: Daftar teknologi/tools yang dikuasai
    tags: [
      "React / Next.js",
      "TypeScript",
      "Three.js / R3F",
      "Tailwind CSS",
      "Blender 3D",
      "Git & Vercel",
    ],
  },
  {
    id: "experience",
    label: "Pengalaman",
    // 🔧 GANTI: Judul panel pengalaman
    title: "💼 Pengalaman Kerja",
    // 🔧 GANTI: Subtitle pengalaman
    subtitle: "Perjalanan Karier & Kolaborasi",
    // 🔧 GANTI: Riwayat pekerjaan & pencapaian
    description: `• Frontend Engineer di Studio Digital (2024 – Sekarang): Mengembangkan landing page interaktif dan aplikasi SaaS.
• Web Developer Freelance (2022 – 2024): Membantu 15+ klien membangun identitas digital.`,
    position: [12, 0, 14],
    color: "#06b6d4",
    // 🔧 GANTI: Highlight pengalaman (tahun, metodologi, dll)
    tags: ["3+ Tahun Pengalaman", "Agile / Scrum", "Web Performance"],
  },
  {
    id: "contact",
    label: "Kontak",
    // 🔧 GANTI: Judul panel kontak
    title: "📬 Mari Berkolaborasi",
    // 🔧 GANTI: Subtitle kontak
    subtitle: "Terbuka untuk Proyek Freelance & Full-Time",
    // 🔧 GANTI: Pesan undangan kolaborasi
    description:
      "Punya ide proyek seru atau ingin berdiskusi seputar pengembangan web 3D? Jangan ragu untuk menghubungi saya melalui tautan di bawah ini.",
    position: [-12, 0, 14],
    color: "#ec4899",
    // 🔧 GANTI: Info kontak cepat (email, lokasi)
    tags: ["email@domainkamu.com", "Jakarta, Indonesia"],
    // 🔧 GANTI: Link aktual ke email, LinkedIn, GitHub, dll
    links: [
      { label: "Email Saya", url: "mailto:email@domainkamu.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
      { label: "GitHub", url: "https://github.com" },
    ],
  },
];
