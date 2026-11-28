/*
  Live chat dengan satu tombol dan dua pilihan:
  - Jawaban otomatis: dibalas seketika oleh sistem. Pesan TIDAK terkirim ke admin.
  - Chat admin (tawk.to): dibalas orang. Aktif kalau liveChat.tawkLink di config.js diisi.
  Gelembung bawaan tawk.to disembunyikan supaya tidak menimpa tombol chat website.
*/
(function () {
  "use strict";

  const CFG = window.TITIKTEMU_CONFIG;
  const K = window.Kalkulator;
  const rp = K.rupiah;
  const rg = (x) => K.rentang(x.min, x.max, x.max === null);

  const tautanTawk = ((CFG.liveChat && CFG.liveChat.tawkLink) || "").trim();
  const cocok = tautanTawk.match(/^https:\/\/(?:tawk\.to\/chat|embed\.tawk\.to)\/([a-z0-9]+)\/([a-z0-9]+)\/?$/i);
  if (tautanTawk && !cocok) {
    console.warn("liveChat.tawkLink tidak dikenali. Contoh: https://tawk.to/chat/PROPERTY_ID/WIDGET_ID");
  }
  const adaAdmin = Boolean(cocok);

  /* ---------- Tanya jawab otomatis ---------- */
  function daftarTopik() {
    const a = CFG.analisis;
    const ko = CFG.konsultasi;
    const s = CFG.survei;
    const p = CFG.program;
    const k = CFG.ketentuan;
    const tingkat = (obj) => Object.values(obj).map((x) => `${x.nama}: ${rg(x)}`).join("\n");

    // bobot 2 = topik khusus, bobot 1 = kata umum
    return [
      {
        id: "analisis", tombol: "Harga analisis data", bobot: 2,
        kata: ["analisis", "regresi", "anova", "sem", "pls", "uji", "spss", "olah data", "variabel"],
        jawab: () => `Harga per paket analisis:\n${tingkat(a.tingkat)}\n\nSudah termasuk ${a.variabelTermasuk} variabel. Tambahan per variabel: ${Object.values(a.tingkat).map((x) => `${x.nama.toLowerCase()} ${rp(x.tambahanPerVariabel)}`).join(", ")}.`,
        kalkulator: true
      },
      {
        id: "konsultasi", tombol: "Konsultasi", bobot: 2,
        kata: ["konsultasi", "bimbingan", "zoom", "tatap muka", "sidang", "proposal", "jam"],
        jawab: () => `${ko.awalGratis} gratis.\nOnline: ${rp(ko.online.tarif)} per jam\nTatap muka: ${rp(ko.tatapMuka.tarif)} per jam\n${ko.paketOnline.map((x) => `Paket ${x.jam} jam online: ${rp(x.harga)}`).join("\n")}`,
        kalkulator: true
      },
      {
        id: "survei", tombol: "Survei", bobot: 2,
        kata: ["survei", "survey", "responden", "kuesioner", "kuisioner", "angket", "enumerator"],
        jawab: () => `Biaya per responden (minimal ${s.minResponden}):\n${tingkat(s.target)}\n\nBiaya tetap:\n${Object.values(s.tetap).map((x) => `${x.nama}: ${rg(x)}`).join("\n")}`,
        kalkulator: true
      },
      {
        id: "program", tombol: "Pembuatan program", bobot: 2,
        kata: ["program", "aplikasi", "dashboard", "shiny", "streamlit", "script", "hosting", "pelatihan"],
        jawab: () => `Harga pembuatan program:\n${tingkat(p.tingkat)}\n\nPelatihan cara pakai: ${rp(p.tambahan.pelatihan.tarifPerJam)} per jam.`,
        kalkulator: true
      },
      {
        id: "paket", tombol: "Paket skripsi", bobot: 2,
        kata: ["paket", "skripsi", "hemat", "bundel"],
        jawab: () => `${CFG.paket.nama} ${rp(CFG.paket.harga)}, isinya:\n${CFG.paket.isi.map((x) => "• " + x).join("\n")}`,
        kalkulator: true
      },
      {
        id: "bayar", tombol: "Pembayaran", bobot: 2,
        kata: ["bayar", "pembayaran", "dp", "transfer", "lunas", "pelunasan"],
        jawab: () => `DP ${k.dpPersen}% di awal, pelunasan setelah hasil final.`
      },
      {
        id: "revisi", tombol: "Revisi", bobot: 2,
        kata: ["revisi", "perbaikan"],
        jawab: () => `Revisi gratis ${k.revisiGratis} kali per proyek. Revisi tambahan analisis ${rp(a.tambahan.revisi.tarif)} per kali.`
      },
      {
        id: "express", tombol: "Pengerjaan cepat", bobot: 2,
        kata: ["express", "ekspres", "cepat", "kilat", "urgent", "deadline", "lama"],
        jawab: () => `Kalau perlu selesai kurang dari ${k.express.hari} hari, ada biaya express +${k.express.persen}%. Lama pengerjaan lainnya disepakati saat konsultasi awal.`
      },
      {
        id: "diskon", tombol: "Diskon", bobot: 2,
        kata: ["diskon", "promo", "potongan", "referral", "mahasiswa"],
        jawab: () => `Diskon yang tersedia:\n${k.diskon.map((x) => `${x.label}: ${x.persen}%`).join("\n")}${k.diskonBerlakuUntukPaket ? "" : "\nTidak berlaku untuk harga paket."}`
      },
      {
        id: "aman", tombol: "Keamanan data", bobot: 2,
        kata: ["aman", "rahasia", "kerahasiaan", "privasi"],
        jawab: () => "Data klien dijaga kerahasiaannya dan hanya dipakai untuk keperluan proyek."
      },
      {
        id: "admin", tombol: "Hubungi admin", bobot: 2,
        kata: ["admin", "kontak", "hubungi", "wa", "whatsapp", "email", "cs", "manusia"],
        jawab: () => teksKontak(),
        kontak: true
      },
      {
        id: "harga", bobot: 1,
        kata: ["harga", "biaya", "tarif", "berapa"],
        jawab: () => "Layanan mana yang ingin ditanyakan: analisis data, konsultasi, survei, atau pembuatan program? Anda juga bisa langsung memakai kalkulator.",
        kalkulator: true
      },
      {
        id: "sapa", bobot: 1,
        kata: ["halo", "hallo", "hai", "hi", "pagi", "siang", "sore", "malam", "assalamualaikum"],
        jawab: () => "Halo! Silakan tulis pertanyaan Anda atau pilih salah satu topik."
      }
    ];
  }

  const adaKontak = () => Boolean(CFG.kontak.whatsapp || CFG.kontak.email);
  function teksKontak() {
    if (adaAdmin) return "Untuk dijawab orang, pilih chat dengan admin.";
    return adaKontak()
      ? "Silakan hubungi admin lewat tombol di bawah ini."
      : "Silakan hubungi kami lewat kontak di bagian bawah halaman.";
  }

  function cariTopik(topik, pertanyaan) {
    const kata = pertanyaan.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
      .map((w) => w.replace(/^(.{3,})(nya|kah)$/, "$1"));
    const kalimat = ` ${kata.join(" ")} `;
    let terbaik = null, skorTerbaik = 0;
    topik.forEach((t) => {
      const skor = t.kata.filter((x) => kalimat.includes(` ${x} `)).length * t.bobot;
      if (skor > skorTerbaik) { terbaik = t; skorTerbaik = skor; }
    });
    return terbaik;
  }

  function buat(tag, atribut = {}, ...anak) {
    const e = document.createElement(tag);
    Object.entries(atribut).forEach(([k, v]) => e.setAttribute(k, v));
    e.append(...anak);
    return e;
  }

  const IKON = {
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 1-1z"/><circle cx="8" cy="10.5" r="1.3"/><circle cx="12" cy="10.5" r="1.3"/><circle cx="16" cy="10.5" r="1.3"/></svg>',
    kilat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 10-13h-6z"/></svg>',
    orang: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.5"/><path d="M3.500 21c0-4.700 3.800-7 8.500-7s8.500 2.300 8.500 7z"/></svg>'
  };
  const ikon = (nama, kelas) => {
    const e = buat("span", kelas ? { class: kelas } : {});
    e.innerHTML = IKON[nama]; // isi tetap, bukan dari pengunjung
    return e;
  };

  /* ---------- Status chat admin ---------- */
  const STATUS = {
    muat: ["Menyambungkan…", "Mohon tunggu sebentar."],
    online: ["Admin online", "Dibalas orang, waktunya tergantung antrean. Cocok untuk pertanyaan khusus soal data atau proyek Anda."],
    away: ["Admin sedang sibuk", "Dibalas orang, tetapi bisa lebih lama."],
    offline: ["Admin offline", "Tinggalkan pesan. Balasan menyusul, jadi tidak langsung."],
    gagal: ["Tidak tersambung", "Chat admin gagal dimuat. Muat ulang halaman, atau hubungi kami lewat kontak di bagian bawah halaman."]
  };
  let status = "muat";
  let adaBalasan = false;
  const siap = () => adaAdmin && status !== "muat" && status !== "gagal";

  /* ---------- Elemen ---------- */
  const topik = daftarTopik();

  const tombol = buat("button", { type: "button", class: "chat-tombol", "aria-expanded": "false", "aria-label": "Buka chat" });
  tombol.innerHTML = IKON.chat;

  const tombolTutup = () => buat("button", { type: "button", class: "chat-tutup", "aria-label": "Tutup chat" }, "×");
  const kepala = (judul, keterangan, ...kanan) =>
    buat("header", {}, buat("div", { class: "chat-judul" }, buat("strong", {}, judul), buat("span", {}, keterangan)), ...kanan);

  // Jendela jawaban otomatis
  const keAdmin = buat("button", { type: "button", class: "chat-ke-admin" }, "Chat admin");
  const tutupPanel = tombolTutup();
  const pesan = buat("div", { class: "chat-pesan", role: "log", "aria-live": "polite" });
  const saran = buat("div", { class: "chat-saran" });
  const isian = buat("input", { type: "text", maxlength: "300", placeholder: "Tulis pertanyaan", "aria-label": "Tulis pertanyaan", autocomplete: "off" });
  const form = buat("form", { class: "chat-form" }, isian, buat("button", { type: "submit" }, "Kirim"));
  const panel = buat("section", { id: "chat-panel", class: "chat-panel", role: "dialog", "aria-label": "Jawaban otomatis" },
    kepala("Jawaban otomatis", "Dibalas sistem, seketika", ...(adaAdmin ? [keAdmin] : []), tutupPanel),
    pesan, saran, form);

  // Menu dua pilihan
  const opsiOtomatis = buat("button", { type: "button", class: "chat-opsi opsi-otomatis" },
    ikon("kilat", "opsi-ikon"),
    buat("span", {},
      buat("strong", {}, "Jawaban otomatis"),
      buat("span", { class: "opsi-tanda" }, "Dibalas seketika"),
      buat("small", {}, "Dijawab sistem, bukan orang. Cocok untuk harga, pembayaran, revisi, dan diskon.")));
  const tandaAdmin = buat("span", { class: "opsi-tanda", "aria-live": "polite" });
  const ketAdmin = buat("small", {});
  const opsiAdmin = buat("button", { type: "button", class: "chat-opsi opsi-admin" },
    ikon("orang", "opsi-ikon"),
    buat("span", {}, buat("strong", {}, "Chat dengan admin"), tandaAdmin, ketAdmin));
  const tutupMenu = tombolTutup();
  const menu = buat("section", { id: "chat-menu", class: "chat-panel chat-menu", role: "dialog", "aria-label": "Pilih cara bertanya" },
    kepala("Tanya titiktemu", "Pilih sesuai kebutuhan Anda", tutupMenu),
    buat("div", { class: "chat-pilihan" }, opsiOtomatis, opsiAdmin));

  const balasan = buat("button", { type: "button", class: "chat-balasan" }, "Admin membalas");

  panel.hidden = true;
  menu.hidden = true;
  balasan.hidden = true;
  tombol.setAttribute("aria-controls", adaAdmin ? "chat-menu" : "chat-panel");
  document.body.append(...(adaAdmin ? [menu] : []), panel, balasan, tombol);

  /* ---------- Buka dan tutup ---------- */
  function tampilkan(jendela) {
    menu.hidden = jendela !== menu;
    panel.hidden = jendela !== panel;
    tombol.setAttribute("aria-expanded", String(Boolean(jendela)));
    tombol.setAttribute("aria-label", jendela ? "Tutup chat" : "Buka chat");
    balasan.hidden = !adaBalasan || Boolean(jendela);
    if (jendela === panel && window.matchMedia("(pointer: fine)").matches) isian.focus();
  }

  function modeAdmin(aktif) {
    document.body.classList.toggle("chat-admin-terbuka", aktif);
    if (aktif) {
      adaBalasan = false;
      tampilkan(null);
      perbaruiStatus();
    }
  }

  function bukaAdmin() {
    if (!siap()) return;
    const T = window.Tawk_API;
    modeAdmin(true);
    T.showWidget();
    T.maximize();
    // jaga-jaga: kalau jendela admin ternyata tidak terbuka, kembalikan tombol chat
    setTimeout(() => {
      if (!T.isChatMaximized()) { T.hideWidget(); modeAdmin(false); }
    }, 2500);
  }

  function perbaruiStatus() {
    const [tanda, keterangan] = STATUS[status];
    opsiAdmin.dataset.status = status;
    opsiAdmin.disabled = !siap();
    keAdmin.disabled = !siap();
    tandaAdmin.textContent = adaBalasan ? "Ada balasan baru" : tanda;
    ketAdmin.textContent = keterangan;
    pesan.querySelectorAll("[data-ke-admin]").forEach((b) => { b.disabled = !siap(); });
  }

  /* ---------- Jawaban otomatis ---------- */
  function tulis(dari, teks, aksi = []) {
    const gelembung = buat("div", { class: `chat-gelembung dari-${dari}` }, buat("p", {}, teks));
    if (aksi.length) gelembung.append(buat("div", { class: "chat-aksi" }, ...aksi));
    pesan.append(gelembung);
    // tampilkan awal jawaban, bukan ujungnya
    pesan.scrollTop = dari === "bot" ? gelembung.offsetTop - 12 : pesan.scrollHeight;
  }

  function tautanKontak(pertanyaan) {
    const teks = encodeURIComponent(`Halo titiktemu, saya ingin bertanya: ${pertanyaan}`);
    const aksi = [];
    if (adaAdmin) {
      const b = buat("button", { type: "button", "data-ke-admin": "" }, "Chat dengan admin");
      b.disabled = !siap();
      b.addEventListener("click", bukaAdmin);
      aksi.push(b);
    }
    if (CFG.kontak.whatsapp) {
      aksi.push(buat("a", { href: `https://wa.me/${CFG.kontak.whatsapp}?text=${teks}`, target: "_blank", rel: "noopener" }, "Kirim lewat WhatsApp"));
    }
    if (CFG.kontak.email) {
      aksi.push(buat("a", { href: `mailto:${CFG.kontak.email}?subject=Pertanyaan&body=${teks}` }, "Kirim lewat email"));
    }
    return aksi;
  }

  function balas(t, pertanyaan) {
    if (!t) {
      tulis("bot", `Pertanyaan ini belum bisa dijawab otomatis. ${teksKontak()}`, tautanKontak(pertanyaan));
      return;
    }
    const aksi = t.kontak ? tautanKontak(pertanyaan) : [];
    if (t.kalkulator) {
      const hitung = buat("a", { href: "#kalkulator" }, "Buka kalkulator");
      hitung.addEventListener("click", () => tampilkan(null));
      aksi.push(hitung);
    }
    tulis("bot", t.jawab(), aksi);
  }

  saran.append(...topik.filter((t) => t.tombol).map((t) => {
    const b = buat("button", { type: "button" }, t.tombol);
    b.addEventListener("click", () => { tulis("anda", t.tombol); balas(t, t.tombol); });
    return b;
  }));
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const teks = isian.value.trim();
    if (!teks) return;
    isian.value = "";
    tulis("anda", teks);
    balas(cariTopik(topik, teks), teks);
  });

  tombol.addEventListener("click", () => {
    if (!menu.hidden || !panel.hidden) tampilkan(null);
    else tampilkan(adaAdmin ? menu : panel);
  });
  opsiOtomatis.addEventListener("click", () => tampilkan(panel));
  opsiAdmin.addEventListener("click", bukaAdmin);
  keAdmin.addEventListener("click", bukaAdmin);
  balasan.addEventListener("click", bukaAdmin);
  [tutupPanel, tutupMenu].forEach((b) => b.addEventListener("click", () => { tampilkan(null); tombol.focus(); }));
  [panel, menu].forEach((j) => j.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") { tampilkan(null); tombol.focus(); }
  }));

  tulis("bot", adaAdmin
    ? "Halo! Pilih topik atau tulis pertanyaan Anda. Jawaban di sini otomatis dan tidak dibaca admin. Untuk dijawab orang, tekan Chat admin di atas."
    : "Halo! Pilih topik atau tulis pertanyaan Anda. Chat ini menjawab otomatis, pesan Anda tidak terkirim ke admin.");

  /* ---------- tawk.to (chat admin) ---------- */
  if (!adaAdmin) return;
  perbaruiStatus();

  const T = (window.Tawk_API = window.Tawk_API || {});
  window.Tawk_LoadStart = new Date();
  const sembunyikan = () => { if (typeof T.hideWidget === "function") T.hideWidget(); };

  T.onBeforeLoad = sembunyikan;
  T.onLoad = () => {
    status = T.getStatus() || "offline";
    if (T.isChatMaximized()) {
      // percakapan sedang terbuka dari kunjungan sebelumnya: biarkan terlihat
      T.showWidget();
      modeAdmin(true);
    } else sembunyikan();
    perbaruiStatus();
  };
  T.onStatusChange = (baru) => {
    if (STATUS[baru]) status = baru;
    perbaruiStatus();
  };
  T.onChatMaximized = () => modeAdmin(true);
  T.onChatMinimized = () => {
    if (!T.isChatHidden()) sembunyikan();
    modeAdmin(false);
  };
  T.onChatHidden = () => modeAdmin(false);
  T.onChatMessageAgent = () => {
    if (T.isChatMaximized() && !T.isChatHidden()) return;
    adaBalasan = true;
    sembunyikan();
    balasan.hidden = !panel.hidden || !menu.hidden;
    perbaruiStatus();
  };

  const gagal = () => {
    if (status !== "muat") return;
    status = "gagal";
    perbaruiStatus();
  };
  const s = buat("script", { src: `https://embed.tawk.to/${cocok[1]}/${cocok[2]}`, charset: "UTF-8", crossorigin: "*" });
  s.async = true;
  s.onerror = gagal;
  setTimeout(gagal, 20000);
  document.body.append(s);
})();
