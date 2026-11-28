# titiktemu: website jasa konsultasi statistika

HTML, CSS, dan JavaScript biasa. Tidak perlu instalasi, database, atau proses build.

## Cara menjalankan

**Paling mudah:** ekstrak ZIP, lalu klik dua kali `index.html`.

**Lewat server lokal** (opsional, kalau Python terpasang):

```bash
cd titiktemu
python -m http.server 8000
```

Buka http://localhost:8000. Di macOS atau Linux, perintahnya bisa `python3`.

Font diambil dari Google Fonts. Tanpa internet, website tetap jalan dengan font bawaan perangkat.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Susunan halaman dan teks utama |
| `css/style.css` | Warna, huruf, tata letak |
| `js/config.js` | **Harga, kontak, diskon. Edit di sini.** |
| `js/calculator.js` | Rumus hitung harga |
| `js/app.js` | Grafik, tabel harga, formulir, ringkasan |
| `js/chat.js`, `css/chat.css` | Live chat |
| `img/` | Logo (`logo.png`) dan ikon tab browser |

## Wajib diisi sebelum online

Di `js/config.js`:

```js
kontak: {
  whatsapp: "6281234567890", // ganti dengan nomor Anda
  email: "halo@domainanda.com"
},
```

Tombol WhatsApp dan email baru muncul setelah diisi. Tombol "Salin estimasi" selalu ada.

## Live chat

Pengunjung melihat **satu tombol chat**. Setelah diklik, ada dua pilihan:

| Pilihan | Siapa yang membalas | Kecepatan | Pesan sampai ke admin? |
|---|---|---|---|
| Jawaban otomatis | Sistem, dari data di `config.js` | Seketika | Tidak |
| Chat dengan admin | Anda, lewat tawk.to | Tergantung admin | Ya |

- Pilihan admin menampilkan status dari tawk.to: online, sibuk (away), atau offline.
- Kalau admin membalas saat jendela chat ditutup, muncul tanda **Admin membalas**.
- Gelembung bawaan tawk.to sengaja disembunyikan supaya tidak menimpa tombol website.

### Pengaturan

Alamat tawk.to diisi di `js/config.js` pada `liveChat.tawkLink`.
**Jangan menempel kode tawk.to di `index.html`**, karena widget akan termuat dua kali.
Kalau `tawkLink` dikosongkan, tombol chat langsung membuka jawaban otomatis.

Supaya jendela admin mudah dikenali, ubah judul widget di dashboard tawk.to
(pengaturan Chat Widget) menjadi misalnya "Chat Admin titiktemu".

Dengan tawk.to, data percakapan dan pengunjung diproses oleh pihak ketiga tersebut.
Sebaiknya cantumkan hal ini di website.

## Aturan hitung

Total = (jumlah semua layanan) + express − diskon. DP = 50% dari total.
Harga berupa rentang, jadi batas bawah dan batas atas dihitung terpisah.

Aturan berikut **tidak ada di price list asli** dan merupakan usulan. Cek dan ubah di `js/config.js`:

| Aturan | Nilai awal | Nama di config |
|---|---|---|
| Variabel yang sudah termasuk | 5 | `analisis.variabelTermasuk` |
| Per variabel tambahan, Dasar | Rp10.000 | `analisis.tingkat.dasar.tambahanPerVariabel` |
| Per variabel tambahan, Menengah | Rp25.000 | `analisis.tingkat.menengah.tambahanPerVariabel` |
| Per variabel tambahan, Lanjut | Rp50.000 | `analisis.tingkat.lanjut.tambahanPerVariabel` |
| Data sampai 500 baris | termasuk | `analisis.ukuranData.kecil` |
| Data 501 sampai 2.000 baris | + Rp50.000 | `analisis.ukuranData.sedang` |
| Data 2.001 sampai 10.000 baris | + Rp150.000 | `analisis.ukuranData.besar` |
| Data di atas 10.000 baris | mulai + Rp150.000, didiskusikan | `analisis.ukuranData.sangatBesar` |
| Paket 5 dan 10 jam | hanya online | `konsultasi.paketOnline` |
| Diskon boleh digabung | ya (maksimal 20%) | `ketentuan.diskonDigabung` |
| Diskon untuk harga paket | tidak | `ketentuan.diskonBerlakuUntukPaket` |

Perilaku lain:

- Variabel tambahan dan ukuran data juga berlaku untuk paket skripsi, memakai tarif tingkat Menengah.
- Konsultasi online otomatis memakai kombinasi paket dan jam satuan yang paling murah.
- Layanan dengan harga "mulai dari" membuat total ikut tampil sebagai "Mulai Rp...".
- Estimasi hilang kalau halaman dimuat ulang. Kalkulator tidak menyimpan atau mengirim data pengunjung.

## Cara online

Upload seluruh isi folder (struktur `css/`, `js/`, dan `img/` tetap) ke hosting mana pun, misalnya
`public_html` di cPanel, Netlify Drop, atau GitHub Pages.
