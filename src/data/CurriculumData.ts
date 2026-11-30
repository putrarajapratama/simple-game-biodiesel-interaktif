export interface StepGuide {
  step: number;
  stationName: string;
  shortTitle: string;
  taskHint: string;
  whyTitle: string;
  whyPoints: string[];
  tools: string[];
}

export const CURRICULUM_STEPS: StepGuide[] = [
  {
    step: 0,
    stationName: 'LOKER APD',
    shortTitle: '0. Pemakaian APD',
    taskHint: 'Jalan ke Loker APD → tekan [E] → pakai Jas Lab, Sarung Tangan & Kacamata Safety.',
    whyTitle: 'Keselamatan Kerja Laboratorium',
    whyPoints: [
      'Methanol mudah menguap & beracun bila terhirup/terkena kulit.',
      'KOH bersifat basa kuat (korosif) — wajib APD lengkap sebelum menyentuh bahan kimia.',
      'Jas Lab melindungi kulit, sarung tangan mencegah kontak langsung, kacamata melindungi mata dari cipratan.',
    ],
    tools: ['Jas Lab', 'Sarung Tangan Nitril', 'Kacamata Safety'],
  },
  {
    step: 1,
    stationName: 'MEJA 1: PERSIAPAN BAHAN',
    shortTitle: '1. Persiapan & Rasio Bahan',
    taskHint: 'Meja 1 → tekan [E] → atur slider minyak, methanol, dan KOH ke rasio yang tepat, lalu AMBIL campuran.',
    whyTitle: 'Rasio Molar & Fungsi Bahan',
    whyPoints: [
      'Minyak Jelantah: Bahan baku lemak (trigliserida) yang diubah menjadi biodiesel.',
      'Methanol: Alkohol reaktan — rasio molar 6:1 terhadap minyak (20% volume minyak).',
      'KOH: Katalis 1% dari massa minyak — terlalu sedikit = reaksi lambat, terlalu banyak = sabun (saponifikasi).',
      'Total methoxide dibagi 80%+20%: Dua tahap reaksi meningkatkan konversi hingga >97%.',
    ],
    tools: ['Timbangan Analitik', 'Gelas Ukur 100 mL', 'Minyak Jelantah', 'Methanol', 'KOH'],
  },
  {
    step: 2,
    stationName: 'MEJA 2: TRANSESTERIFIKASI TAHAP 1',
    shortTitle: '2. Reaksi Trans. Tahap 1 (80%)',
    taskHint: 'Meja 2 → tekan [E] → gunakan 80% KOH+Methanol → proses 60°C selama 1 Jam → AMBIL hasil.',
    whyTitle: 'Mengapa Dua Tahap Transesterifikasi?',
    whyPoints: [
      'Tahap 1 (80% reagen): Mengonversi sebagian besar trigliserida menjadi FAME (biodiesel).',
      'Suhu 60°C optimal: Mempercepat reaksi tanpa methanol menguap berlebihan (Tb methanol 64°C).',
      'Waktu 60 menit: Memastikan reaksi kesetimbangan tercapai.',
      'Reaksi: Trigliserida + 3 Methanol → 3 FAME (Biodiesel) + Gliserol',
    ],
    tools: ['Labu Leher Tiga', 'Magnetic Stirrer', 'Water Bath 60°C', 'Kondensor', 'Water Pump'],
  },
  {
    step: 3,
    stationName: 'MEJA 3: PENYARINGAN',
    shortTitle: '3. Penyaringan Residu',
    taskHint: 'Meja 3 → tekan [E] → seret kertas saring ke corong → tuang cairan → AMBIL hasil bersih.',
    whyTitle: 'Mengapa Perlu Penyaringan?',
    whyPoints: [
      'Setelah Tahap 1 masih ada sabun (soap) & partikel padat KOH yang tidak larut.',
      'Kertas saring menahan padatan sehingga hasil Tahap 2 lebih bersih.',
      'Penyaringan mencegah terbentuknya emulsi berlebih yang mengganggu pemisahan gliserol.',
    ],
    tools: ['Corong Kaca', 'Kertas Saring', 'Erlenmeyer', 'Statif & Klem'],
  },
  {
    step: 4,
    stationName: 'MEJA 4: TRANSESTERIFIKASI TAHAP 2',
    shortTitle: '4. Reaksi Trans. Tahap 2 (20%) + Pisah Gliserol',
    taskHint: 'Meja 4 → tekan [E] → tambahkan 20% KOH+Methanol sisa → proses 45 menit → pisahkan gliserol → AMBIL.',
    whyTitle: 'Fungsi Tahap 2 & Pemisahan Gliserol',
    whyPoints: [
      'Tahap 2 (20% sisa reagen): Mengonversi sisa digliserida & monogliserida yang belum bereaksi di Tahap 1.',
      'Konversi dua tahap: >97% konversi total vs ~88% jika satu tahap saja.',
      'Gliserol (byproduct) dipisahkan karena densitasnya lebih tinggi (lebih berat) → turun ke bawah.',
    ],
    tools: ['Labu Leher Tiga', 'Corong Pisah', 'Thermometer', 'Magnetic Stirrer'],
  },
  {
    step: 5,
    stationName: 'MEJA 5: PENCUCIAN & PENGERINGAN',
    shortTitle: '5. Cuci Air Hangat 50°C & Kering 100°C',
    taskHint: 'Meja 5 → tekan [E] → cuci 2x air hangat 50°C → cek pH 7 dengan Kertas Lakmus → keringkan 100°C → AMBIL.',
    whyTitle: 'Alasan Pencucian & Pengeringan',
    whyPoints: [
      'Sisa KOH & methanol larut dalam air → pencucian menghilangkannya dari biodiesel.',
      'Air hangat 50°C: Lebih efektif melarutkan sisa katalis tanpa merusak biodiesel.',
      'pH 7 Netral: Membuktikan bebas sisa basa KOH yang korosif pada mesin diesel.',
      'Pengeringan 100°C: Air mendidih dan menguap → biodiesel kering, siap diuji SNI.',
    ],
    tools: ['Air Hangat 50°C', 'Kertas Lakmus', 'Hotplate 100°C', 'Botol Sampel 100 mL'],
  },
  {
    step: 6,
    stationName: 'RUANG UJI LAB',
    shortTitle: '6. Uji Kualitas SNI Biodiesel',
    taskHint: 'Jalan ke Ruang Uji Lab → tekan [E] → taruh botol → jalankan uji viskositas, pH, titik nyala → AMBIL Sertifikat!',
    whyTitle: 'Verifikasi Kualitas SNI 7182:2015',
    whyPoints: [
      'Viskositas 2.3–6.0 cSt: Biodiesel harus cukup encer agar melalui injektor mesin diesel.',
      'pH Netral 7: Membuktikan bebas sisa KOH yang korosif pada tangki & mesin.',
      'Titik Nyala ≥ 100°C: Standar keamanan penyimpanan bahan bakar.',
      'Lulus SNI → Biodiesel B100 siap dicampur Solar (B20/B30) atau digunakan langsung!',
    ],
    tools: ['Viskometer Kinematik', 'pH Meter Digital', 'Alat Uji Titik Nyala (Cleveland Open Cup)'],
  },
];
