# 🌾 3D Harvest Moon Village Portfolio (Next.js 14 + React Three Fiber)

Portofolio 3D interaktif 100% bergaya game **Harvest Moon (Back to Nature / Friends of Mineral Town)**! Pengunjung dapat menjelajahi desa, mengendalikan karakter petani (Pete), berlari (*sprint*), berbicara dengan NPC warga desa melalui kotak dialog retro dengan efek suara typewriter, serta melihat proyek & keahlian Anda.

---

## 🚀 Live Demo & Akses Langsung (Tanpa perlu NPM)

Pengunjung portofolio Anda **tidak perlu menginstal Node.js / NPM**. Mereka cukup membuka link website yang sudah di-deploy:

👉 **[Buka Live Demo Portofolio](https://portofolio-milal29.vercel.app)** *(setelah deploy Vercel selesai)*

---

## 🎮 Fitur Utama Game Harvest Moon

- 🚜 **Karakter Petani Harvest Moon (Pete):** Kaos merah, celana *overalls* jeans biru, topi merah, sepatu boot cokelat, dan tas punggung.
- 🎥 **Kamera Isometric 3rd-Person:** Tampilan kamera khas Harvest Moon yang mengikuti pergerakan petani.
- 🏃 **Mekanik Lari & Navigasi 8 Arah (Direct 8-Way Controls):** 
  - Gunakan **WASD / Tombol Panah** untuk bergerak.
  - Tahan **SHIFT** untuk **LARI CEPAT (*Sprint*)** lengkap dengan efek debu tanah (*dust particles*).
- 💬 **Kotak Dialog Retro Harvest Moon:**
  - Efek teks *typewriter* letter-by-letter dengan *sound blip synthesizer* bergaya retro RPG.
  - Avatar NPC kustom (Pak Budi, Bu Sari, Pak Joko, Pak Hendra, Bu Ani).
  - Tombol tautan interaktif ke GitHub, CV, & Live Demo proyek.
- 🌆 **Siklus Siang & Malam:** Mode pencahayaan cerah pedesaan vs mode malam dengan kunang-kunang (*fireflies*) & *sparkles*.
- 🌾 **Lingkungan Desa Hidup:** Hewan ternak (ayam, sapi), burung terbang, kupu-kupu, kolam ikan, ladang tanaman sayur, dan kincir angin.
- 📱 **Kontrol Sentuh Smartphone (D-Pad Virtual & Tombol Lari):** Responsif di perangkat layar sentuh / mobile.

---

## ⚡ Cara Deploy ke Vercel (Agar bisa dibuka via link GitHub)

Anda bisa mengaktifkan Vercel dengan **salah satu dari 2 cara mudah** berikut:

### Opsi A: Melalui Website Vercel (Paling Praktis & Otomatis)
1. Buka **[vercel.com](https://vercel.com)** dan login dengan akun GitHub Anda (`Milal29`).
2. Klik **"Add New..."** -> **"Project"**.
3. Pilih repositori **`Milal29/Portofolio`**.
4. Klik **"Deploy"**. Vercel akan otomatis mengompilasi dan memberikan URL live (contoh: `https://portofolio-milal29.vercel.app`).
5. Pasang URL tersebut di bagian **About** repositori GitHub Anda.

### Opsi B: Melalui Terminal (Command Line)
Buka terminal di komputer Anda dan jalankan command berikut:
```bash
! npx vercel
```
Ikuti petunjuk di layar untuk menghubungkan ke akun Vercel Anda.

---

## 🛠️ Cara Menjalankan di Komputer Lokal (Development)

1. Clone repositori:
   ```bash
   git clone https://github.com/Milal29/Portofolio.git
   cd Portofolio
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Jalankan server lokal:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` di browser Anda.

---

## ✍️ Kustomisasi Data Portofolio

Edit file **`src/data/portfolioData.ts`** untuk mengubah nama, peran, proyek, keahlian, pengalaman, serta link kontak Anda.
