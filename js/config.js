/*
  SEMUA HARGA DAN KONTAK DIATUR DI FILE INI.
  Ubah angkanya, simpan, lalu muat ulang halaman. Tabel harga dan kalkulator ikut berubah.

  Tulis harga tanpa titik: 150000 (bukan 150.000).
  Baris bertanda "ASUMSI" TIDAK ada di price list asli. Sesuaikan sebelum website dipakai.
*/
window.TITIKTEMU_CONFIG = {
  kontak: {
    whatsapp: "", // format internasional tanpa + dan spasi, contoh: "6281234567890"
    email: ""     // contoh: "halo@domainanda.com"
  },

  liveChat: {
    // Alamat tawk.to ("Direct Chat Link" atau alamat embed.tawk.to dari kode widget).
    // Diisi = tombol chat memberi dua pilihan: jawaban otomatis dan chat admin.
    // Kosong = hanya jawaban otomatis. Jangan tempel kode tawk.to lagi di index.html.
    tawkLink: "https://embed.tawk.to/6b0af18dec78ad3cff07bfde/1k8hbv505"
  },

  analisis: {
    variabelTermasuk: 5, // ASUMSI: harga dasar sudah mencakup sampai 5 variabel
    tingkat: {
      dasar: {
        nama: "Dasar",
        min: 100000,
        max: 200000,
        tambahanPerVariabel: 10000, // ASUMSI
        isi: [
          "Statistik deskriptif dan visualisasi",
          "Uji asumsi (normalitas, homogenitas)",
          "Uji beda (t-test, Mann-Whitney, ANOVA, Kruskal-Wallis)",
          "Korelasi dan chi-square"
        ]
      },
      menengah: {
        nama: "Menengah",
        min: 250000,
        max: 400000,
        tambahanPerVariabel: 25000, // ASUMSI
        isi: [
          "Regresi linear berganda dan regresi logistik",
          "Uji validitas dan reliabilitas",
          "Analisis faktor atau PCA",
          "Analisis klaster dan diskriminan"
        ]
      },
      lanjut: {
        nama: "Lanjut",
        min: 500000,
        max: 1000000,
        tambahanPerVariabel: 50000, // ASUMSI (untuk SEM, hitung per variabel laten)
        isi: [
          "SEM dan PLS-SEM",
          "Time series (ARIMA, SARIMA)",
          "Regresi spasial (GWR) dan semiparametrik",
          "Analisis survival",
          "Klasifikasi machine learning"
        ]
      }
    },
    // ASUMSI: price list hanya menyebut "data sangat besar kena biaya tambahan"
    ukuranData: {
      kecil:       { label: "Sampai 500 baris",        biaya: 0 },
      sedang:      { label: "501 sampai 2.000 baris",  biaya: 50000 },
      besar:       { label: "2.001 sampai 10.000 baris", biaya: 150000 },
      sangatBesar: { label: "Lebih dari 10.000 baris", biaya: 150000, perluDiskusi: true }
    },
    tambahan: {
      interpretasi: { nama: "Interpretasi dan penulisan hasil",       min: 50000, max: 100000 },
      pembersihan:  { nama: "Pembersihan dan penyusunan data mentah", min: 50000, max: 150000 },
      tabelGrafik:  { nama: "Tabel dan grafik siap tempel ke naskah", min: 50000, max: 50000 },
      revisi:       { nama: "Revisi tambahan", tarif: 25000 }
    }
  },

  konsultasi: {
    awalGratis: "Konsultasi awal 15 sampai 30 menit",
    online:    { nama: "Online (chat atau Zoom)", tarif: 50000 },
    tatapMuka: { nama: "Tatap muka", tarif: 75000 },
    // ASUMSI: paket jam hanya berlaku untuk konsultasi online
    paketOnline: [
      { jam: 5,  harga: 225000 },
      { jam: 10, harga: 425000 }
    ],
    topik: [
      "Pemilihan metode",
      "Review proposal atau bab metodologi",
      "Interpretasi hasil",
      "Persiapan sidang",
      "Penggunaan SPSS, R, atau Python"
    ]
  },

  survei: {
    minResponden: 30,
    tetap: {
      desain:     { nama: "Desain kuesioner", min: 150000, max: 300000 },
      googleForm: { nama: "Pembuatan Google Form", min: 50000, max: 50000 },
      ujiCoba:    { nama: "Uji coba kuesioner (validitas dan reliabilitas)", min: 100000, max: 100000 }
    },
    target: {
      umum:     { nama: "Umum", keterangan: "Tanpa syarat khusus", min: 3000, max: 5000 },
      spesifik: { nama: "Spesifik", keterangan: "Misalnya mahasiswa satu kampus", min: 5000, max: 7000 },
      sulit:    { nama: "Sulit", keterangan: "Profesi atau kondisi tertentu", min: 8000, max: 10000 }
    },
    tambahan: {
      inputData:  { nama: "Input dan rekap data", tarifPerResponden: 1000 },
      laporan:    { nama: "Laporan hasil survei", min: 150000, max: 300000 },
      enumerator: { nama: "Enumerator lapangan", tarifPerHari: 150000 }
    }
  },

  program: {
    tingkat: {
      sederhana: {
        nama: "Sederhana",
        min: 150000,
        max: 600000,
        isi: ["Script otomatisasi analisis (R atau Python)", "Dashboard satu halaman (Looker Studio atau Excel)"]
      },
      menengah: {
        nama: "Menengah",
        min: 700000,
        max: 1500000,
        isi: ["Aplikasi interaktif R Shiny atau Streamlit", "Beberapa fitur atau kalkulator statistik"]
      },
      kompleks: {
        nama: "Kompleks",
        min: 2000000,
        max: null, // null artinya "mulai dari", harga akhir didiskusikan
        isi: ["Aplikasi dengan database dan login", "Aplikasi dengan model prediksi"]
      }
    },
    tambahan: {
      hosting:      { nama: "Pemasangan online (hosting dan deployment)", min: 100000, max: 250000 },
      pelatihan:    { nama: "Pelatihan cara pakai", tarifPerJam: 75000 },
      pemeliharaan: { nama: "Pemeliharaan bulanan", min: 100000, max: 200000 }
    }
  },

  paket: {
    nama: "Paket Skripsi Hemat",
    harga: 1100000,
    hargaSatuanKira: 1250000,
    // Variabel di atas batas dan data besar memakai tarif analisis "menengah"
    isi: [
      "Konsultasi 3 jam",
      "Survei 100 responden",
      "Analisis tingkat menengah",
      "Interpretasi hasil"
    ]
  },

  ketentuan: {
    revisiGratis: 2,
    express: { persen: 30, hari: 3 },
    dpPersen: 50,
    diskon: [
      { id: "mahasiswa", label: "Kelompok atau mahasiswa", persen: 10 },
      { id: "kembali",   label: "Klien yang kembali",      persen: 5 },
      { id: "referral",  label: "Ajak teman (referral)",   persen: 5 }
    ],
    diskonDigabung: true,          // ASUMSI: true = dijumlahkan, false = hanya diskon terbesar
    diskonBerlakuUntukPaket: false // ASUMSI: paket sudah hemat, jadi tidak didiskon lagi
  }
};
