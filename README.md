# Biodiesel Lab — Pixel Simulator

Game edukasi web interaktif bergaya **pixel art** tentang proses pembuatan biodiesel di laboratorium, dari pemakaian APD sampai uji kualitas akhir.

## Alur Permainan
1. **Menu Utama** — Mulai simulasi atau lihat panduan singkat.
2. **Tahap 1: Pakai APD** — Karakter di ruang loker lab memakai jas lab, sarung tangan nitril, dan kacamata safety sebelum masuk area reaksi.
3. **Tahap 2: Persiapan Bahan** — Menyiapkan & menakar minyak jelantah tersaring, metanol, dan katalis NaOH.
4. **Tahap 3: Transesterifikasi & Pemisahan** — Mengatur suhu reaksi (~60°C), mengaduk campuran, memisahkan lapisan gliserol dan biodiesel mentah, serta mencuci biodiesel.
5. **Tahap 4: Uji Lab** — Menguji viskositas, densitas/kejernihan, dan titik nyala (*flash point*) untuk mendapatkan laporan kelulusan SNI/ASTM.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Build untuk Hosting (Netlify / Vercel / GitHub Pages)
```bash
npm run build
```
Hasil build statis ada di folder `dist/` dan siap langsung di-deploy.
