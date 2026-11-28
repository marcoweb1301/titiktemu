/* Tampilan: grafik pembuka, daftar harga, kalkulator, dan ringkasan estimasi */
(function () {
  "use strict";

  const CFG = window.TITIKTEMU_CONFIG;
  const K = window.Kalkulator;
  const $ = (sel, dari = document) => dari.querySelector(sel);
  const rp = K.rupiah;
  const nf = new Intl.NumberFormat("id-ID");

  // Pembuat elemen. Teks selalu masuk sebagai teks, bukan HTML.
  function el(tag, atribut = {}, ...anak) {
    const e = document.createElement(tag);
    Object.entries(atribut).forEach(([k, v]) => {
      if (v === false || v === null || v === undefined) return;
      if (k === "onclick") e.addEventListener("click", v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    anak.flat().forEach((a) => {
      if (a !== null && a !== undefined && a !== false) e.append(a);
    });
    return e;
  }

  const gerakHalus = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gulirKe = (sel) => $(sel).scrollIntoView({ behavior: gerakHalus() ? "smooth" : "auto" });

  /* ---------- Grafik pembuka ---------- */
  const titik = [
    [0.8, 2.1], [1.4, 1.5], [2.0, 3.4], [2.7, 2.6], [3.2, 4.3], [3.9, 3.5], [4.6, 5.4],
    [5.3, 4.4], [5.9, 6.6], [6.6, 5.7], [7.4, 7.9], [8.1, 6.8], [8.7, 8.6], [9.3, 7.9]
  ];
  const plot = $("#plot");
  const X = (v) => 36 + v * 39;       // 0..10 menjadi 36..426
  const Y = (v) => 310 - v * 29.6;    // 0..10 menjadi 310..14

  function svg(tag, atribut, teks) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(atribut).forEach(([k, v]) => e.setAttribute(k, v));
    if (teks) e.textContent = teks;
    return e;
  }

  function gambarPlot() {
    const n = titik.length;
    const mx = titik.reduce((s, p) => s + p[0], 0) / n;
    const my = titik.reduce((s, p) => s + p[1], 0) / n;
    let sxx = 0, sxy = 0;
    titik.forEach(([x, y]) => {
      sxx += (x - mx) ** 2;
      sxy += (x - mx) * (y - my);
    });
    const b = sxy / sxx;
    const a = my - b * mx;

    const defs = svg("defs", {});
    const potong = svg("clipPath", { id: "area" });
    potong.append(svg("rect", { x: X(0), y: Y(10), width: X(10) - X(0), height: Y(0) - Y(10) }));
    defs.append(potong);
    plot.append(defs);

    for (let i = 0; i <= 10; i++) {
      plot.append(svg("line", { class: "kisi", x1: X(i), x2: X(i), y1: Y(0), y2: Y(10) }));
      plot.append(svg("line", { class: "kisi", x1: X(0), x2: X(10), y1: Y(i), y2: Y(i) }));
    }
    plot.append(svg("path", { class: "sumbu", d: `M${X(0)} ${Y(10)}V${Y(0)}H${X(10)}` }));
    plot.append(svg("text", { x: X(10), y: 332, "text-anchor": "end" }, "x"));
    plot.append(svg("text", { x: 16, y: Y(10) + 8 }, "y"));

    titik.forEach(([x, y]) => plot.append(svg("circle", { class: "data", cx: X(x), cy: Y(y), r: 5 })));
    plot.append(svg("line", {
      class: "regresi", "clip-path": "url(#area)",
      x1: X(0), y1: Y(a), x2: X(10), y2: Y(a + b * 10)
    }));
    plot.append(svg("line", { class: "pandu", x1: X(mx), y1: Y(0), x2: X(mx), y2: Y(my), pathLength: 1 }));
    plot.append(svg("line", { class: "pandu", x1: X(0), y1: Y(my), x2: X(mx), y2: Y(my), pathLength: 1 }));
    plot.append(svg("circle", { class: "temu", cx: X(mx), cy: Y(my), r: 9 }));
    plot.append(svg("text", { class: "label-temu", x: X(mx) + 34, y: Y(my) + 38 }, "(x̄, ȳ)"));
  }

  /* ---------- Daftar harga ---------- */
  function tabel(judul, baris) {
    return el("table", {},
      el("caption", {}, judul),
      el("tbody", {}, baris.map(([nama, harga]) => el("tr", {}, el("th", { scope: "row" }, nama), el("td", {}, harga)))));
  }

  function kartuTingkat(layanan, id, t, tambahanVariabel) {
    return el("article", { class: "tingkat" },
      el("h3", {}, t.nama),
      el("p", { class: "harga" }, K.rentang(t.min, t.max, t.max === null)),
      el("ul", {}, t.isi.map((x) => el("li", {}, x))),
      tambahanVariabel ? el("p", { class: "kecil" }, tambahanVariabel) : null,
      el("button", { type: "button", class: "tombol tombol-garis", onclick: () => pilihDiKalkulator(layanan, id) },
        `Hitung tingkat ${t.nama.toLowerCase()}`));
  }

  function tombolHitung(layanan, teks) {
    return el("button", { type: "button", class: "tombol", onclick: () => pilihDiKalkulator(layanan) }, teks);
  }

  const PANEL = {
    analisis() {
      const a = CFG.analisis;
      const t = a.tambahan;
      return [
        el("div", { class: "kolom-tingkat" }, Object.entries(a.tingkat).map(([id, x]) =>
          kartuTingkat("analisis", id, x,
            `Mencakup ${a.variabelTermasuk} variabel. Tambahan ${rp(x.tambahanPerVariabel)} per variabel.`))),
        el("div", { class: "dua-tabel" },
          tabel("Tambahan opsional", [
            ...["interpretasi", "pembersihan", "tabelGrafik"].map((k) => [t[k].nama, K.rentang(t[k].min, t[k].max)]),
            [`Revisi setelah ${CFG.ketentuan.revisiGratis} kali revisi gratis`, `${rp(t.revisi.tarif)} per kali`]
          ]),
          tabel("Biaya ukuran data", Object.values(a.ukuranData).map((u) =>
            [u.label, u.perluDiskusi ? `Mulai ${rp(u.biaya)}` : u.biaya ? `+ ${rp(u.biaya)}` : "Termasuk"])))
      ];
    },
    konsultasi() {
      const k = CFG.konsultasi;
      return [
        el("div", { class: "dua-tabel" },
          tabel("Tarif konsultasi", [
            [k.awalGratis, "Gratis"],
            [k.online.nama, `${rp(k.online.tarif)} per jam`],
            [k.tatapMuka.nama, `${rp(k.tatapMuka.tarif)} per jam`],
            ...k.paketOnline.map((p) => [`Paket ${p.jam} jam (online)`, rp(p.harga)])
          ]),
          el("div", {}, el("h3", {}, "Yang bisa dikonsultasikan"), el("ul", {}, k.topik.map((x) => el("li", {}, x))))),
        tombolHitung("konsultasi", "Hitung biaya konsultasi")
      ];
    },
    survei() {
      const s = CFG.survei;
      const h = s.tambahan;
      return [
        el("div", { class: "dua-tabel" },
          tabel("Biaya tetap, sekali per proyek",
            Object.values(s.tetap).map((x) => [x.nama, K.rentang(x.min, x.max)])),
          tabel(`Biaya per responden, minimal ${s.minResponden}`,
            Object.values(s.target).map((x) => [`${x.nama}: ${x.keterangan.toLowerCase()}`, K.rentang(x.min, x.max)])),
          tabel("Tambahan opsional", [
            [h.inputData.nama, `${rp(h.inputData.tarifPerResponden)} per responden`],
            [h.laporan.nama, K.rentang(h.laporan.min, h.laporan.max)],
            [h.enumerator.nama, `${rp(h.enumerator.tarifPerHari)} per hari`]
          ])),
        tombolHitung("survei", "Hitung biaya survei")
      ];
    },
    program() {
      const p = CFG.program;
      const h = p.tambahan;
      return [
        el("div", { class: "kolom-tingkat" }, Object.entries(p.tingkat).map(([id, x]) => kartuTingkat("program", id, x))),
        el("div", { class: "dua-tabel" }, tabel("Tambahan opsional", [
          [h.hosting.nama, K.rentang(h.hosting.min, h.hosting.max)],
          [h.pelatihan.nama, `${rp(h.pelatihan.tarifPerJam)} per jam`],
          [h.pemeliharaan.nama, K.rentang(h.pemeliharaan.min, h.pemeliharaan.max)]
        ]))
      ];
    }
  };

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function bukaTab(tab) {
    tabs.forEach((t) => {
      const aktif = t === tab;
      t.setAttribute("aria-selected", aktif);
      t.tabIndex = aktif ? 0 : -1;
    });
    $("#panel-harga").setAttribute("aria-labelledby", tab.id);
    $("#panel-harga").replaceChildren(...PANEL[tab.dataset.layanan]());
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => bukaTab(tab));
    tab.addEventListener("keydown", (ev) => {
      const geser = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!geser) return;
      ev.preventDefault();
      const tujuan = tabs[(i + geser + tabs.length) % tabs.length];
      bukaTab(tujuan);
      tujuan.focus();
    });
  });

  /* ---------- Komponen isian ---------- */
  function pilihan(nama, legenda, daftar, terpilih) {
    return el("fieldset", {},
      el("legend", {}, legenda),
      el("div", { class: "pilihan" }, daftar.map(([nilai, judul, ket]) =>
        el("label", {},
          el("input", { type: "radio", name: nama, value: nilai, checked: nilai === terpilih }),
          el("span", {}, el("strong", {}, judul), ket ? el("small", {}, ket) : null)))));
  }

  function jumlah(id, label, nilai, min, max, bantuan, langkah = 1) {
    const input = el("input", { type: "number", id, name: id, value: nilai, min, max, step: 1, inputmode: "numeric" });
    const ubah = (arah) => {
      const kini = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : min;
      input.value = Math.min(max, Math.max(min, Math.round(kini) + arah * langkah));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    return el("div", { class: "bidang" },
      el("label", { for: id }, label),
      el("div", { class: "angka" },
        el("button", { type: "button", "aria-label": `Kurangi ${label.toLowerCase()}`, onclick: () => ubah(-1) }, "−"),
        input,
        el("button", { type: "button", "aria-label": `Tambah ${label.toLowerCase()}`, onclick: () => ubah(1) }, "+")),
      bantuan ? el("small", {}, bantuan) : null);
  }

  function centang(nama, label, harga, aktif) {
    return el("label", { class: "centang" },
      el("input", { type: "checkbox", name: nama, checked: aktif }),
      el("span", {}, label),
      el("em", {}, harga));
  }

  function daftarUkuran(id) {
    return el("div", { class: "bidang" },
      el("label", { for: id }, "Ukuran data"),
      el("select", { id, name: id }, Object.entries(CFG.analisis.ukuranData).map(([nilai, u]) =>
        el("option", { value: nilai }, u.label + (u.biaya ? ` (+ ${rp(u.biaya)})` : "")))));
  }

  const ISIAN = {
    analisis() {
      const a = CFG.analisis;
      const t = a.tambahan;
      return [
        pilihan("tingkat", "Tingkat analisis", Object.entries(a.tingkat).map(([id, x]) =>
          [id, x.nama, K.rentang(x.min, x.max)]), "dasar"),
        jumlah("variabel", "Jumlah variabel", a.variabelTermasuk, 1, 200,
          `${a.variabelTermasuk} variabel pertama sudah termasuk. Untuk SEM, hitung variabel laten.`),
        daftarUkuran("ukuranData"),
        el("fieldset", {}, el("legend", {}, "Tambahan"),
          ["interpretasi", "pembersihan", "tabelGrafik"].map((k) => centang(k, t[k].nama, K.rentang(t[k].min, t[k].max)))),
        jumlah("revisi", "Revisi tambahan", 0, 0, 50,
          `${CFG.ketentuan.revisiGratis} revisi pertama gratis. Selanjutnya ${rp(t.revisi.tarif)} per kali.`)
      ];
    },
    konsultasi() {
      const k = CFG.konsultasi;
      return [
        pilihan("mode", "Cara konsultasi", [
          ["online", "Online", `${rp(k.online.tarif)} per jam`],
          ["tatapMuka", "Tatap muka", `${rp(k.tatapMuka.tarif)} per jam`]
        ], "online"),
        jumlah("jam", "Jumlah jam", 1, 1, 100, "Untuk online, paket termurah dipilih otomatis.")
      ];
    },
    survei() {
      const s = CFG.survei;
      const h = s.tambahan;
      return [
        pilihan("target", "Target responden", Object.entries(s.target).map(([id, x]) =>
          [id, x.nama, `${x.keterangan}. ${K.rentang(x.min, x.max)}`]), "umum"),
        jumlah("responden", "Jumlah responden", 100, s.minResponden, 100000, `Minimal ${s.minResponden} responden.`, 10),
        el("fieldset", {}, el("legend", {}, "Biaya tetap"),
          Object.entries(s.tetap).map(([id, x]) => centang(id, x.nama, K.rentang(x.min, x.max), id !== "ujiCoba"))),
        el("fieldset", {}, el("legend", {}, "Tambahan"),
          centang("inputData", h.inputData.nama, `${rp(h.inputData.tarifPerResponden)} per responden`),
          centang("laporan", h.laporan.nama, K.rentang(h.laporan.min, h.laporan.max))),
        jumlah("hariEnumerator", "Hari enumerator lapangan", 0, 0, 365, `${rp(h.enumerator.tarifPerHari)} per hari.`)
      ];
    },
    program() {
      const p = CFG.program;
      const h = p.tambahan;
      return [
        pilihan("tingkat", "Tingkat program", Object.entries(p.tingkat).map(([id, x]) =>
          [id, x.nama, K.rentang(x.min, x.max, x.max === null)]), "sederhana"),
        el("fieldset", {}, el("legend", {}, "Tambahan"),
          centang("hosting", h.hosting.nama, K.rentang(h.hosting.min, h.hosting.max))),
        jumlah("jamPelatihan", "Jam pelatihan", 0, 0, 100, `${rp(h.pelatihan.tarifPerJam)} per jam.`),
        jumlah("bulanPemeliharaan", "Bulan pemeliharaan", 0, 0, 36,
          `${K.rentang(h.pemeliharaan.min, h.pemeliharaan.max)} per bulan.`)
      ];
    }
  };

  /* ---------- Kalkulator ---------- */
  const form = $("#form-hitung");
  let layananAktif = "analisis";
  let itemKini = null;
  const keranjang = [];

  function bacaIsian(wadah) {
    const data = {};
    wadah.querySelectorAll("input[name], select[name]").forEach((i) => {
      if (i.name === "layanan") return;
      if (i.type === "radio") { if (i.checked) data[i.name] = i.value; }
      else if (i.type === "checkbox") data[i.name] = i.checked;
      else if (i.type === "number") data[i.name] = i.value === "" ? NaN : Number(i.value);
      else data[i.name] = i.value;
    });
    return data;
  }

  const daftarRincian = (item) => item.rincian.map((r) =>
    el("li", {}, el("span", {}, r.label), el("b", {}, K.rentang(r.min, r.max))));

  function hitungItem() {
    const hasil = K[layananAktif](CFG, bacaIsian($("#isian")));
    itemKini = hasil.error ? null : hasil;
    $("#tombol-tambah").disabled = !itemKini;
    $("#harga-item").textContent = itemKini ? K.rentang(hasil.min, hasil.max, hasil.terbuka) : "Belum bisa dihitung";
    $("#rincian-item").replaceChildren(...(itemKini ? daftarRincian(hasil) : []));
    $("#catatan-item").replaceChildren(...(itemKini
      ? hasil.catatan.map((c) => el("p", { class: "catatan" }, c))
      : [el("p", { class: "galat" }, hasil.error)]));
  }

  function tampilkanIsian(layanan) {
    layananAktif = layanan;
    form.querySelector(`input[name="layanan"][value="${layanan}"]`).checked = true;
    $("#isian").replaceChildren(...ISIAN[layanan]());
    hitungItem();
  }

  function pilihDiKalkulator(layanan, tingkat) {
    tampilkanIsian(layanan);
    if (tingkat) {
      $(`#isian input[name="tingkat"][value="${tingkat}"]`).checked = true;
      hitungItem();
    }
    gulirKe("#kalkulator");
    form.querySelector('input[name="layanan"]:checked').focus({ preventScroll: true });
  }

  form.addEventListener("input", (ev) => {
    if (ev.target.name === "layanan") tampilkanIsian(ev.target.value);
    else hitungItem();
  });
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (!itemKini) return;
    keranjang.push(itemKini);
    gambarRingkasan();
    const tombol = $("#tombol-tambah");
    tombol.textContent = "Ditambahkan ke estimasi";
    setTimeout(() => { tombol.textContent = "Tambahkan ke estimasi"; }, 1600);
  });

  /* ---------- Ringkasan ---------- */
  const k = CFG.ketentuan;
  $("#opsi-proyek").append(
    centang("express", `Express, selesai kurang dari ${k.express.hari} hari`, `+${k.express.persen}%`),
    ...k.diskon.map((d) => centang(d.id, d.label, `−${d.persen}%`)),
    el("small", {}, [
      k.diskonDigabung ? "Diskon bisa digabung." : "Hanya diskon terbesar yang dipakai.",
      k.diskonBerlakuUntukPaket ? "" : " Diskon tidak berlaku untuk harga paket."
    ].join(""))
  );

  function opsiProyek() {
    const data = bacaIsian($("#opsi-proyek"));
    return { express: data.express, diskon: k.diskon.map((d) => d.id).filter((id) => data[id]) };
  }

  function teksEstimasi(t, opsi) {
    const baris = ["Halo titiktemu, saya ingin bertanya tentang estimasi berikut.", ""];
    keranjang.forEach((x, i) => {
      baris.push(`${i + 1}. ${x.judul} (${x.ringkasan}): ${K.rentang(x.min, x.max, x.terbuka)}`);
      x.rincian.forEach((r) => baris.push(`   - ${r.label}: ${K.rentang(r.min, r.max)}`));
    });
    baris.push("");
    if (opsi.express) baris.push(`Express +${k.express.persen}%`);
    if (t.min.diskon || t.max.diskon) {
      const nama = k.diskon.filter((d) => opsi.diskon.includes(d.id)).map((d) => d.label.toLowerCase());
      baris.push(`Diskon ${t.persenDiskon}% (${nama.join(", ")})`);
    }
    baris.push(`Total estimasi: ${K.rentang(t.min.total, t.max.total, t.terbuka)}`);
    baris.push(`DP ${k.dpPersen}%: ${K.rentang(t.min.dp, t.max.dp, t.terbuka)}`);
    return baris.join("\n");
  }

  let teksTerakhir = "";

  function gambarRingkasan() {
    const ada = keranjang.length > 0;
    const opsi = opsiProyek();
    const t = K.total(CFG, keranjang, opsi);

    $("#kosong").hidden = ada;
    $("#daftar-item").replaceChildren(...keranjang.map((x, i) =>
      el("li", {},
        el("details", {},
          el("summary", {}, el("strong", {}, x.judul), el("small", {}, x.ringkasan)),
          el("ul", { class: "rincian" }, daftarRincian(x))),
        el("div", { class: "baris-item" },
          el("b", {}, K.rentang(x.min, x.max, x.terbuka)),
          el("button", {
            type: "button", class: "tombol-teks", "aria-label": `Hapus ${x.judul}`,
            onclick: () => { keranjang.splice(i, 1); gambarRingkasan(); }
          }, "Hapus")))));

    const pasangan = (label, nilai, kelas) =>
      el("div", { class: kelas }, el("dt", {}, label), el("dd", {}, nilai));
    const r = (kunci) => K.rentang(t.min[kunci], t.max[kunci], t.terbuka);
    $("#angka-total").replaceChildren(...(ada ? [
      pasangan("Subtotal", r("subtotal")),
      opsi.express ? pasangan(`Express +${k.express.persen}%`, r("express")) : "",
      t.min.diskon || t.max.diskon ? pasangan(`Diskon ${t.persenDiskon}%`, "− " + r("diskon")) : "",
      pasangan(`DP ${k.dpPersen}% di awal`, r("dp")),
      pasangan("Pelunasan setelah hasil final", r("pelunasan"))
    ] : []));

    $("#total-utama").replaceChildren(...(ada ? [pasangan("Total estimasi", r("total"), "utama")] : []));

    teksTerakhir = ada ? teksEstimasi(t, opsi) : "";
    $("#salin").disabled = !ada;
    $("#status-salin").textContent = "";
    $("#teks-salin").hidden = true;

    const wa = $("#kirim-wa");
    wa.hidden = !(ada && CFG.kontak.whatsapp);
    if (!wa.hidden) wa.href = `https://wa.me/${CFG.kontak.whatsapp}?text=${encodeURIComponent(teksTerakhir)}`;
    const surel = $("#kirim-email");
    surel.hidden = !(ada && CFG.kontak.email);
    if (!surel.hidden) {
      surel.href = `mailto:${CFG.kontak.email}?subject=${encodeURIComponent("Estimasi layanan titiktemu")}&body=${encodeURIComponent(teksTerakhir)}`;
    }

    const batang = $("#batang-total");
    batang.dataset.ada = ada ? "ya" : "";
    batang.textContent = ada ? `Lihat estimasi (${keranjang.length}): ${r("total")}` : "";
    aturBatang();
  }

  // Batang total di ponsel hanya muncul saat pengguna berada di kalkulator atau paket
  const terlihat = new Set();
  let ringkasanTerlihat = false;
  function aturBatang() {
    const batang = $("#batang-total");
    batang.hidden = !(batang.dataset.ada && terlihat.size && !ringkasanTerlihat);
  }
  if ("IntersectionObserver" in window) {
    const pengamat = new IntersectionObserver((entri) => {
      entri.forEach((e) => {
        if (e.target.id === "ringkasan") ringkasanTerlihat = e.isIntersecting;
        else if (e.isIntersecting) terlihat.add(e.target.id);
        else terlihat.delete(e.target.id);
      });
      aturBatang();
    });
    ["kalkulator", "paket", "ringkasan"].forEach((id) => pengamat.observe(document.getElementById(id)));
  }

  $("#opsi-proyek").addEventListener("input", gambarRingkasan);

  $("#salin").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(teksTerakhir);
      $("#status-salin").textContent = "Estimasi disalin. Tempel di chat atau email.";
    } catch (e) {
      const area = $("#teks-salin");
      area.hidden = false;
      area.value = teksTerakhir;
      area.select();
      $("#status-salin").textContent = "Salin otomatis tidak tersedia. Salin teks di bawah ini.";
    }
  });

  /* ---------- Paket ---------- */
  const formPaket = $("#form-paket");
  let paketKini = null;
  $("#nama-paket").textContent = CFG.paket.nama;
  $("#isi-paket").append(...CFG.paket.isi.map((x) => el("li", {}, x)));
  $("#banding-paket").textContent =
    `Kalau dibeli satuan sekitar ${rp(CFG.paket.hargaSatuanKira)}. Harga paket ${rp(CFG.paket.harga)}.`;
  $("#isian-paket").append(
    jumlah("variabel", "Jumlah variabel", CFG.analisis.variabelTermasuk, 1, 200,
      `Di atas ${CFG.analisis.variabelTermasuk} variabel: ${rp(CFG.analisis.tingkat.menengah.tambahanPerVariabel)} per variabel.`),
    daftarUkuran("ukuranData"));
  // id harus unik karena isian yang sama juga dipakai kalkulator
  formPaket.querySelectorAll("[id]").forEach((e) => {
    if (e.matches("input, select")) {
      const label = formPaket.querySelector(`label[for="${e.id}"]`);
      e.id = "paket-" + e.id;
      label.htmlFor = e.id;
    }
  });

  function hitungPaket() {
    const hasil = K.paket(CFG, bacaIsian(formPaket));
    paketKini = hasil.error ? null : hasil;
    $("#tombol-paket").disabled = !paketKini;
    $("#harga-paket").textContent = paketKini ? K.rentang(hasil.min, hasil.max, hasil.terbuka) : "Belum bisa dihitung";
    $("#galat-paket").textContent = hasil.error || hasil.catatan.join(" ");
    $("#status-paket").textContent = "";
  }
  formPaket.addEventListener("input", hitungPaket);
  formPaket.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (!paketKini) return;
    keranjang.push(paketKini);
    gambarRingkasan();
    $("#status-paket").replaceChildren("Paket ditambahkan. ", el("a", { href: "#ringkasan" }, "Lihat estimasi"));
  });

  /* ---------- Alur, ketentuan, kontak ---------- */
  $("#alur").append(...[
    ["Konsultasi awal", "Ceritakan data dan kebutuhan Anda. Gratis, 15 sampai 30 menit."],
    ["Sepakati harga", `Lingkup dan harga disepakati, lalu bayar DP ${k.dpPersen}%.`],
    ["Pengerjaan dan revisi", `Hasil dikerjakan. Revisi gratis ${k.revisiGratis} kali per proyek.`],
    ["Pelunasan", "Sisa biaya dibayar setelah hasil final."]
  ].map(([judul, isi]) => el("li", {}, el("h3", {}, judul), el("p", {}, isi))));

  $("#daftar-ketentuan").append(...[
    `Revisi gratis ${k.revisiGratis} kali per proyek.`,
    `Biaya express +${k.express.persen}% kalau selesai kurang dari ${k.express.hari} hari.`,
    `Pembayaran DP ${k.dpPersen}% di awal, pelunasan setelah hasil final.`,
    `Diskon: ${k.diskon.map((d) => `${d.label.toLowerCase()} ${d.persen}%`).join(", ")}.`,
    "Harga belum termasuk biaya tambahan kalau data sangat besar atau berantakan."
  ].map((x) => el("li", {}, x)));

  // Data contoh di footer diganti kalau kontak asli sudah diisi di config.js
  if (CFG.kontak.whatsapp) {
    $("#kaki-wa").replaceChildren(el("a", { href: `https://wa.me/${CFG.kontak.whatsapp}`, target: "_blank", rel: "noopener" },
      `WhatsApp: +${CFG.kontak.whatsapp}`));
  }
  if (CFG.kontak.email) {
    $("#kaki-email").replaceChildren(el("a", { href: `mailto:${CFG.kontak.email}` }, `Email: ${CFG.kontak.email}`));
  }
  document.querySelectorAll("[data-buka]").forEach((tautan) => {
    tautan.addEventListener("click", () => bukaTab($(`#tab-${tautan.dataset.buka}`)));
  });

  gambarPlot();
  bukaTab(tabs[0]);
  tampilkanIsian("analisis");
  hitungPaket();
  gambarRingkasan();
})();
