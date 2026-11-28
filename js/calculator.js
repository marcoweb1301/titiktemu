/*
  Logika hitung harga. Tidak menyentuh tampilan, jadi bisa diuji terpisah.
  Setiap fungsi layanan menghasilkan:
    { judul, ringkasan, rincian: [{ label, min, max }], min, max, terbuka, catatan, isPaket }
  atau { error: "pesan" } kalau isian tidak valid.
  "terbuka" = true artinya harga bersifat "mulai dari".
*/
(function (root) {
  "use strict";

  const angka = new Intl.NumberFormat("id-ID");
  const rupiah = (n) => "Rp" + angka.format(Math.round(n));

  function rentang(min, max, terbuka) {
    if (terbuka) return "Mulai " + rupiah(min);
    if (min === max) return rupiah(min);
    return rupiah(min) + " – " + rupiah(max);
  }

  const bulatValid = (v, batasBawah, batasAtas) =>
    Number.isInteger(v) && v >= batasBawah && v <= batasAtas;

  const baris = (label, min, max = min) => ({ label, min, max });

  function susun(judul, ringkasan, rincian, opsi = {}) {
    return {
      judul,
      ringkasan,
      rincian,
      min: rincian.reduce((s, r) => s + r.min, 0),
      max: rincian.reduce((s, r) => s + r.max, 0),
      terbuka: Boolean(opsi.terbuka),
      catatan: opsi.catatan || [],
      isPaket: Boolean(opsi.isPaket)
    };
  }

  // Biaya karena variabel bertambah dan data makin besar
  function biayaSkala(cfg, tingkat, variabel, ukuranData) {
    const a = cfg.analisis;
    const rincian = [];
    const catatan = [];
    const lebih = Math.max(0, variabel - a.variabelTermasuk);
    if (lebih > 0) {
      const tarif = a.tingkat[tingkat].tambahanPerVariabel;
      rincian.push(baris(`${lebih} variabel tambahan × ${rupiah(tarif)}`, lebih * tarif));
    }
    const data = a.ukuranData[ukuranData];
    if (data.biaya > 0) rincian.push(baris(`Ukuran data: ${data.label.toLowerCase()}`, data.biaya));
    if (data.perluDiskusi) catatan.push("Data di atas 10.000 baris perlu didiskusikan dulu.");
    return { rincian, catatan, terbuka: Boolean(data.perluDiskusi) };
  }

  function analisis(cfg, i) {
    const a = cfg.analisis;
    const t = a.tingkat[i.tingkat];
    if (!t || !a.ukuranData[i.ukuranData]) return { error: "Pilih tingkat analisis dan ukuran data." };
    if (!bulatValid(i.variabel, 1, 200)) return { error: "Jumlah variabel harus bilangan bulat 1 sampai 200." };
    if (!bulatValid(i.revisi, 0, 50)) return { error: "Revisi tambahan harus bilangan bulat 0 sampai 50." };

    const skala = biayaSkala(cfg, i.tingkat, i.variabel, i.ukuranData);
    const rincian = [baris(`Analisis ${t.nama.toLowerCase()} (sampai ${a.variabelTermasuk} variabel)`, t.min, t.max), ...skala.rincian];

    ["interpretasi", "pembersihan", "tabelGrafik"].forEach((k) => {
      if (i[k]) rincian.push(baris(a.tambahan[k].nama, a.tambahan[k].min, a.tambahan[k].max));
    });
    if (i.revisi > 0) {
      rincian.push(baris(`${a.tambahan.revisi.nama} ${i.revisi} kali`, i.revisi * a.tambahan.revisi.tarif));
    }
    return susun(`Analisis ${t.nama.toLowerCase()}`, `${i.variabel} variabel, ${a.ukuranData[i.ukuranData].label.toLowerCase()}`,
      rincian, { terbuka: skala.terbuka, catatan: skala.catatan });
  }

  // Cari kombinasi paket + jam satuan yang paling murah untuk menutup jumlah jam
  function kombinasiOnline(cfg, jam) {
    const k = cfg.konsultasi;
    const pilihan = [{ jam: 1, harga: k.online.tarif }, ...k.paketOnline];
    const terbaik = [{ harga: 0, dapat: 0, pakai: [] }];
    for (let n = 1; n <= jam; n++) {
      let pilih = null;
      pilihan.forEach((p) => {
        const sebelum = terbaik[Math.max(0, n - p.jam)];
        const calon = { harga: sebelum.harga + p.harga, dapat: sebelum.dapat + p.jam, pakai: [...sebelum.pakai, p] };
        // Kalau harga sama, ambil yang memberi jam lebih banyak
        if (!pilih || calon.harga < pilih.harga || (calon.harga === pilih.harga && calon.dapat > pilih.dapat)) pilih = calon;
      });
      terbaik.push(pilih);
    }
    return terbaik[jam];
  }

  function konsultasi(cfg, i) {
    const k = cfg.konsultasi;
    if (!k[i.mode]) return { error: "Pilih cara konsultasi." };
    if (!bulatValid(i.jam, 1, 100)) return { error: "Jumlah jam harus bilangan bulat 1 sampai 100." };

    if (i.mode === "tatapMuka") {
      return susun("Konsultasi tatap muka", `${i.jam} jam`,
        [baris(`${i.jam} jam × ${rupiah(k.tatapMuka.tarif)}`, i.jam * k.tatapMuka.tarif)]);
    }

    const hasil = kombinasiOnline(cfg, i.jam);
    const hitung = new Map();
    hasil.pakai.forEach((p) => hitung.set(p.jam, (hitung.get(p.jam) || 0) + 1));
    const rincian = [...hitung.entries()].sort((x, y) => y[0] - x[0]).map(([lama, qty]) => {
      const p = hasil.pakai.find((x) => x.jam === lama);
      return lama === 1
        ? baris(`${qty} jam × ${rupiah(p.harga)}`, qty * p.harga)
        : baris(`Paket ${lama} jam × ${qty}`, qty * p.harga);
    });
    const catatan = [];
    const hemat = i.jam * k.online.tarif - hasil.harga;
    if (hemat > 0) catatan.push(`Hemat ${rupiah(hemat)} dibanding tarif per jam.`);
    if (hasil.dapat > i.jam) catatan.push(`Anda mendapat ${hasil.dapat} jam (${hasil.dapat - i.jam} jam ekstra) dengan harga ini.`);
    return susun("Konsultasi online", `${hasil.dapat} jam`, rincian, { catatan });
  }

  function survei(cfg, i) {
    const s = cfg.survei;
    const t = s.target[i.target];
    if (!t) return { error: "Pilih target responden." };
    if (!bulatValid(i.responden, s.minResponden, 100000)) {
      return { error: `Jumlah responden minimal ${s.minResponden} (maksimal 100.000).` };
    }
    if (!bulatValid(i.hariEnumerator, 0, 365)) return { error: "Hari enumerator harus bilangan bulat 0 sampai 365." };

    const rincian = [];
    ["desain", "googleForm", "ujiCoba"].forEach((k) => {
      if (i[k]) rincian.push(baris(s.tetap[k].nama, s.tetap[k].min, s.tetap[k].max));
    });
    rincian.push(baris(`${angka.format(i.responden)} responden × ${rentang(t.min, t.max)}`, i.responden * t.min, i.responden * t.max));
    if (i.inputData) {
      rincian.push(baris(s.tambahan.inputData.nama, i.responden * s.tambahan.inputData.tarifPerResponden));
    }
    if (i.laporan) rincian.push(baris(s.tambahan.laporan.nama, s.tambahan.laporan.min, s.tambahan.laporan.max));
    if (i.hariEnumerator > 0) {
      rincian.push(baris(`${s.tambahan.enumerator.nama} ${i.hariEnumerator} hari`, i.hariEnumerator * s.tambahan.enumerator.tarifPerHari));
    }
    return susun("Survei", `${angka.format(i.responden)} responden, target ${t.nama.toLowerCase()}`, rincian);
  }

  function program(cfg, i) {
    const p = cfg.program;
    const t = p.tingkat[i.tingkat];
    if (!t) return { error: "Pilih tingkat program." };
    if (!bulatValid(i.jamPelatihan, 0, 100)) return { error: "Jam pelatihan harus bilangan bulat 0 sampai 100." };
    if (!bulatValid(i.bulanPemeliharaan, 0, 36)) return { error: "Bulan pemeliharaan harus bilangan bulat 0 sampai 36." };

    const terbuka = t.max === null;
    const rincian = [baris(`Program ${t.nama.toLowerCase()}`, t.min, terbuka ? t.min : t.max)];
    const h = p.tambahan;
    if (i.hosting) rincian.push(baris(h.hosting.nama, h.hosting.min, h.hosting.max));
    if (i.jamPelatihan > 0) {
      rincian.push(baris(`${h.pelatihan.nama} ${i.jamPelatihan} jam`, i.jamPelatihan * h.pelatihan.tarifPerJam));
    }
    if (i.bulanPemeliharaan > 0) {
      const n = i.bulanPemeliharaan;
      rincian.push(baris(`${h.pemeliharaan.nama} ${n} bulan`, n * h.pemeliharaan.min, n * h.pemeliharaan.max));
    }
    return susun(`Program ${t.nama.toLowerCase()}`, "Pembuatan program", rincian,
      { terbuka, catatan: terbuka ? ["Lingkup dan harga akhir didiskusikan dulu."] : [] });
  }

  function paket(cfg, i) {
    const a = cfg.analisis;
    if (!a.ukuranData[i.ukuranData]) return { error: "Pilih ukuran data." };
    if (!bulatValid(i.variabel, 1, 200)) return { error: "Jumlah variabel harus bilangan bulat 1 sampai 200." };
    const skala = biayaSkala(cfg, "menengah", i.variabel, i.ukuranData);
    return susun(cfg.paket.nama, `${i.variabel} variabel, ${a.ukuranData[i.ukuranData].label.toLowerCase()}`,
      [baris(cfg.paket.isi.join(", "), cfg.paket.harga), ...skala.rincian],
      { terbuka: skala.terbuka, catatan: skala.catatan, isPaket: true });
  }

  // Gabungkan semua layanan, lalu terapkan express, diskon, dan DP
  function total(cfg, daftar, opsi) {
    const k = cfg.ketentuan;
    const aktif = k.diskon.filter((d) => opsi.diskon.includes(d.id)).map((d) => d.persen);
    let persenDiskon = 0;
    if (aktif.length) persenDiskon = k.diskonDigabung ? aktif.reduce((s, p) => s + p, 0) : Math.max(...aktif);
    persenDiskon = Math.min(persenDiskon, 100);
    const faktorExpress = opsi.express ? k.express.persen / 100 : 0;

    function hitung(sisi) {
      const subtotal = daftar.reduce((s, x) => s + x[sisi], 0);
      const dasarDiskon = daftar
        .filter((x) => k.diskonBerlakuUntukPaket || !x.isPaket)
        .reduce((s, x) => s + x[sisi], 0);
      const express = Math.round(subtotal * faktorExpress);
      const diskon = Math.round(dasarDiskon * (1 + faktorExpress) * persenDiskon / 100);
      const akhir = subtotal + express - diskon;
      const dp = Math.round(akhir * k.dpPersen / 100);
      return { subtotal, express, diskon, total: akhir, dp, pelunasan: akhir - dp };
    }

    return {
      min: hitung("min"),
      max: hitung("max"),
      persenDiskon,
      terbuka: daftar.some((x) => x.terbuka)
    };
  }

  const Kalkulator = { rupiah, rentang, analisis, konsultasi, survei, program, paket, total };
  if (typeof module !== "undefined" && module.exports) module.exports = Kalkulator;
  else root.Kalkulator = Kalkulator;
})(this);
