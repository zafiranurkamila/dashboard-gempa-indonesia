/* ===========================================================
   Hero globe — proyeksi ortografis di atas <canvas>
   Titik merah = 2.373 episentrum gempa sungguhan dari data.js
   Garis pantai = Natural Earth 110m dari land.js
   Tanpa pustaka tambahan.
   =========================================================== */

(function () {
  const cv = document.getElementById('globe');
  if (!cv || typeof LAND === 'undefined' || typeof DATA_MENTAH === 'undefined') return;

  const ctx = cv.getContext('2d');
  const RAD = Math.PI / 180;

  /* ---------- Titik gempa ---------- */
  // [magnitudo, kedalaman, lat, lon, tanggal, wilayah, lokasi, tsunami]
  const TITIK = DATA_MENTAH.map(r => ({
    lon: r[3], lat: r[2], mag: r[0], wil: r[5],
    sin: Math.sin(r[2] * RAD), cos: Math.cos(r[2] * RAD)
  }));

  /* ---------- Wilayah yang disinggahi ---------- */
  const URUT = ['Maluku', 'Bali & Nusa Tenggara', 'Sumatera', 'Sulawesi', 'Papua', 'Jawa'];
  const TOTAL = TITIK.length;

  const WILAYAH = URUT.map(nama => {
    const t = TITIK.filter(p => p.wil === nama);
    const kuat = t.reduce((a, b) => (b.mag > a.mag ? b : a));
    return {
      nama,
      jumlah: t.length,
      persen: (t.length / TOTAL * 100).toFixed(1).replace('.', ','),
      magMax: kuat.mag.toFixed(1).replace('.', ','),
      lon: t.reduce((s, p) => s + p.lon, 0) / t.length,
      lat: t.reduce((s, p) => s + p.lat, 0) / t.length
    };
  });

  // Pandangan dijaga tetap di sekitar Nusantara, tidak berputar ke benua lain
  const LON_MIN = 92, LON_MAX = 144;
  const batasLon = v => Math.max(LON_MIN, Math.min(LON_MAX, v));

  /* ---------- Keadaan tampilan ---------- */
  const view = { lon: 118, lat: -2 };     // titik yang menghadap kita
  const ZOOM = 1.52;          // bola digambar lebih besar dari jendela lingkaran
  let R = 240;                // jari-jari jendela (yang terlihat)
  let Rs = 240;               // jari-jari bola sebenarnya
  let cx = 0, cy = 0, dpr = 1;

  let autoPutar = true;                    // rotasi pelan saat menganggur
  let tween = null;                        // animasi pindah wilayah
  let idx = -1;                            // wilayah yang sedang disorot
  let sorot = null;                        // nama wilayah yang sedang ditonjolkan
  let jedaSampai = 0;                      // tunda siklus setelah pengguna menyeret

  /* ---------- Ukuran kanvas ---------- */
  function ukur() {
    const kotak = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width  = Math.round(kotak.width  * dpr);
    cv.height = Math.round(kotak.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = kotak.width / 2;
    cy = kotak.height / 2;
    // disisakan ruang agar cahaya atmosfer tidak terpotong tepi kanvas
    R  = Math.min(kotak.width, kotak.height) / 2 * .745;
    Rs = R * ZOOM;
  }

  /* ---------- Proyeksi ortografis ---------- */
  let s0 = 0, c0 = 1, lon0 = 0;
  function siapkan() {
    s0 = Math.sin(view.lat * RAD);
    c0 = Math.cos(view.lat * RAD);
    lon0 = view.lon;
  }
  // Mengembalikan [x, y, cosc]; cosc > 0 berarti titik ada di sisi yang menghadap kita
  function proyeksi(lon, lat, sinLat, cosLat) {
    const d = (lon - lon0) * RAD;
    const sl = sinLat !== undefined ? sinLat : Math.sin(lat * RAD);
    const cl = cosLat !== undefined ? cosLat : Math.cos(lat * RAD);
    const cosc = s0 * sl + c0 * cl * Math.cos(d);
    return [cx + Rs * cl * Math.sin(d), cy - Rs * (c0 * sl - s0 * cl * Math.cos(d)), cosc];
  }

  /* ---------- Menggambar ---------- */
  function bola() {
    // laut
    const g = ctx.createRadialGradient(cx - Rs * .34, cy - Rs * .4, Rs * .06, cx, cy, Rs);
    g.addColorStop(0,   '#3a8fd0');
    g.addColorStop(.48, '#1d5d99');
    g.addColorStop(1,   '#072a4d');
    ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, 7); ctx.fillStyle = g; ctx.fill();
  }

  function garisBantu() {
    ctx.strokeStyle = 'rgba(190,225,255,.13)';
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) {       // lingkar lintang
      ctx.beginPath();
      let mulai = true;
      for (let lon = -180; lon <= 180; lon += 4) {
        const [x, y, c] = proyeksi(lon, lat);
        if (c <= 0) { mulai = true; continue; }
        mulai ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        mulai = false;
      }
      ctx.stroke();
    }
    for (let lon = -180; lon < 180; lon += 30) {      // lingkar bujur
      ctx.beginPath();
      let mulai = true;
      for (let lat = -80; lat <= 80; lat += 4) {
        const [x, y, c] = proyeksi(lon, lat);
        if (c <= 0) { mulai = true; continue; }
        mulai ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        mulai = false;
      }
      ctx.stroke();
    }
  }

  // Mencari titik potong tepat di garis cakrawala antara satu titik tampak
  // dan satu titik tersembunyi, lalu menempelkannya ke tepi lingkaran.
  function potongTepi(p1, c1, p2, c2) {
    const t = c1 / (c1 - c2);
    const lon = p1[0] + (p2[0] - p1[0]) * t;
    const lat = p1[1] + (p2[1] - p1[1]) * t;
    let [x, y] = proyeksi(lon, lat);
    const dx = x - cx, dy = y - cy;
    const d = Math.hypot(dx, dy) || 1;
    return [cx + dx / d * Rs, cy + dy / d * Rs];
  }

  function daratan() {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, 7); ctx.clip();
    ctx.fillStyle   = 'rgba(86,139,104,.92)';
    ctx.strokeStyle = 'rgba(196,232,206,.38)';
    ctx.lineWidth = .7;

    for (const cincin of LAND) {
      // Kumpulkan hanya ruas yang menghadap kita, dipotong di cakrawala
      const ruas = [];
      let kini = null;
      let cSeb = null, pSeb = null;

      for (let i = 0; i <= cincin.length; i++) {
        const titik = cincin[i % cincin.length];
        const [x, y, c] = proyeksi(titik[0], titik[1]);

        if (c > 0) {
          if (!kini) {
            kini = [];
            // masuk dari balik bola: mulai dari titik potongnya
            if (cSeb !== null && cSeb <= 0) kini.push(potongTepi(pSeb, cSeb, titik, c));
          }
          kini.push([x, y]);
        } else if (kini) {
          // keluar ke balik bola: tutup di titik potong
          kini.push(potongTepi(pSeb, cSeb, titik, c));
          ruas.push(kini);
          kini = null;
        }
        cSeb = c; pSeb = titik;
      }
      if (kini) ruas.push(kini);
      if (!ruas.length) continue;

      for (const r of ruas) {
        if (r.length < 3) continue;

        // Isian: tutup mengikuti lengkung cakrawala, bukan garis lurus,
        // supaya tidak muncul garis diagonal memotong bola.
        ctx.beginPath();
        ctx.moveTo(r[0][0], r[0][1]);
        for (let i = 1; i < r.length; i++) ctx.lineTo(r[i][0], r[i][1]);

        const aAkhir = Math.atan2(r[r.length - 1][1] - cy, r[r.length - 1][0] - cx);
        const aAwal  = Math.atan2(r[0][1] - cy, r[0][0] - cx);
        let beda = aAwal - aAkhir;
        while (beda >  Math.PI) beda -= 2 * Math.PI;
        while (beda < -Math.PI) beda += 2 * Math.PI;
        ctx.arc(cx, cy, Rs, aAkhir, aAwal, beda < 0);
        ctx.closePath();
        ctx.fill();

        // Goresan: hanya garis pantai yang sebenarnya, tanpa ruas penutup
        ctx.beginPath();
        ctx.moveTo(r[0][0], r[0][1]);
        for (let i = 1; i < r.length; i++) ctx.lineTo(r[i][0], r[i][1]);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function gempa() {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, 7); ctx.clip();

    for (const p of TITIK) {
      const [x, y, c] = proyeksi(p.lon, p.lat, p.sin, p.cos);
      if (c <= .02) continue;
      const aktif = !sorot || p.wil === sorot;
      const r = (.9 + (p.mag - 4.5) * 1.15) * (Rs / 300) * (aktif ? 1.25 : .85);
      const a = Math.min(1, c * 1.5) * (aktif ? (p.mag >= 6 ? 1 : .78) : .16);

      if (p.mag >= 6 && aktif) {                          // gempa besar diberi halo
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
        g.addColorStop(0, 'rgba(255,106,84,.55)');
        g.addColorStop(1, 'rgba(255,106,84,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 7); ctx.fill();
      }
      ctx.fillStyle = `rgba(255,78,58,${a})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function atmosfer() {
    const g = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.3);
    g.addColorStop(0, 'rgba(110,190,255,.40)');
    g.addColorStop(1, 'rgba(110,190,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, 7); ctx.fill();
  }

  function pembulat() {
    // bayangan tepi supaya jendela tetap terbaca sebagai permukaan bola
    const b = ctx.createRadialGradient(cx - R * .3, cy - R * .34, R * .12, cx, cy, R);
    b.addColorStop(0,   'rgba(255,255,255,.07)');
    b.addColorStop(.68, 'rgba(0,0,0,0)');
    b.addColorStop(1,   'rgba(0,0,0,.40)');
    ctx.fillStyle = b;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  }

  function gambar() {
    siapkan();
    ctx.clearRect(0, 0, cv.width, cv.height);

    atmosfer();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();   // jendela lingkaran
    bola();
    garisBantu();
    daratan();
    gempa();
    pembulat();
    ctx.restore();
  }

  /* ---------- Kartu wilayah ---------- */
  const kartu = document.getElementById('globe-kartu');
  const elNama = document.getElementById('gk-nama');
  const elJml  = document.getElementById('gk-jumlah');
  const elPst  = document.getElementById('gk-persen');
  const elMag  = document.getElementById('gk-mag');

  function tampilkanKartu(w) {
    if (!kartu) return;
    kartu.classList.remove('tampil');
    setTimeout(() => {
      elNama.textContent = w.nama;
      elJml.textContent  = w.jumlah.toLocaleString('id-ID');
      elPst.textContent  = w.persen + '%';
      elMag.textContent  = w.magMax;
      kartu.classList.add('tampil');
    }, 260);
  }

  /* ---------- Garis penunjuk: titik wilayah di globe ke labelnya ---------- */
  const hero     = document.querySelector('.hero');
  const svg      = document.getElementById('hero-penunjuk');
  const garis    = document.getElementById('penunjuk-garis');
  const titikSvg = document.getElementById('penunjuk-titik');

  function perbaruiPenunjuk() {
    if (!svg || !hero || !kartu || !elNama) return;
    const w = idx >= 0 ? WILAYAH[idx] : null;
    if (!w || !kartu.classList.contains('tampil')) {
      svg.classList.remove('tampil');
      return;
    }

    const [px, py, c] = proyeksi(w.lon, w.lat);
    // sembunyikan bila wilayahnya sedang berputar ke balik bola atau tertutup tepi
    if (c <= .08 || Math.hypot(px - cx, py - cy) > R * .92) {
      svg.classList.remove('tampil');
      return;
    }

    const rh = hero.getBoundingClientRect();
    const rc = cv.getBoundingClientRect();
    // dituju blok keterangannya, bukan nama wilayahnya, supaya garis
    // berhenti di atas tulisan dan tidak memotongnya
    const kepala = kartu.querySelector('.gk-head') || elNama;
    const rn = kepala.getBoundingClientRect();

    const x1 = rc.left - rh.left + px;
    const y1 = rc.top  - rh.top  + py;
    const x2 = rn.left - rh.left + rn.width / 2;
    const y2 = rn.top  - rh.top  - 12;

    // turun lurus dari titik, lalu menyamping sedikit masuk ke label
    const yMasuk = y2 - 14;
    garis.setAttribute('d',
      `M ${x1} ${y1} L ${x1} ${yMasuk} L ${x2} ${yMasuk} L ${x2} ${y2}`);
    titikSvg.setAttribute('cx', x1);
    titikSvg.setAttribute('cy', y1);
    svg.classList.add('tampil');
  }

  /* ---------- Perpindahan antarwilayah ---------- */
  const mudah = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function selisihBujur(dari, ke) {
    let d = (ke - dari) % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }

  function kunjungi(i) {
    const w = WILAYAH[i];
    sorot = w.nama;
    tween = {
      t0: performance.now(), lama: 1500,
      lon: view.lon, lat: view.lat,
      dLon: selisihBujur(view.lon, w.lon), dLat: w.lat - view.lat
    };
    tampilkanKartu(w);
  }

  function berikutnya() {
    idx = (idx + 1) % WILAYAH.length;
    kunjungi(idx);
  }

  /* ---------- Seret untuk memutar ---------- */
  let seret = null;
  cv.addEventListener('pointerdown', e => {
    seret = { x: e.clientX, y: e.clientY, lon: view.lon, lat: view.lat };
    tween = null;
    cv.setPointerCapture(e.pointerId);
    cv.style.cursor = 'grabbing';
  });
  cv.addEventListener('pointermove', e => {
    if (!seret) return;
    view.lon = batasLon(seret.lon - (e.clientX - seret.x) * .32);
    view.lat = Math.max(-26, Math.min(20, seret.lat + (e.clientY - seret.y) * .32));
  });
  function lepas() {
    if (!seret) return;
    seret = null;
    cv.style.cursor = 'grab';
    jedaSampai = performance.now() + 5000;   // beri jeda sebelum siklus jalan lagi
  }
  cv.addEventListener('pointerup', lepas);
  cv.addEventListener('pointercancel', lepas);

  /* ---------- Gelung animasi ---------- */
  let siklusBerikut = 0;
  let arahHanyut = 1;

  function bingkai(now) {
    if (tween) {
      const t = Math.min((now - tween.t0) / tween.lama, 1);
      const e = mudah(t);
      view.lon = tween.lon + tween.dLon * e;
      view.lat = tween.lat + tween.dLat * e;
      if (t >= 1) { tween = null; siklusBerikut = now + 3400; }
    } else if (!seret && autoPutar) {
      view.lon = batasLon(view.lon + arahHanyut * .028);   // hanyut sangat pelan
      if (view.lon <= LON_MIN || view.lon >= LON_MAX) arahHanyut *= -1;
      if (now > siklusBerikut && now > jedaSampai) berikutnya();
    }
    gambar();
    perbaruiPenunjuk();
    requestAnimationFrame(bingkai);
  }

  /* ---------- Jalankan ---------- */
  const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kurangiGerak) autoPutar = false;

  ukur();
  let tungguUkur;
  window.addEventListener('resize', () => {
    clearTimeout(tungguUkur);
    tungguUkur = setTimeout(() => { ukur(); gambar(); }, 120);
  });

  cv.style.cursor = 'grab';
  siklusBerikut = performance.now() + 2200;
  if (kurangiGerak) {
    idx = 0; sorot = WILAYAH[0].nama;
    view.lon = WILAYAH[0].lon; view.lat = WILAYAH[0].lat;
    tampilkanKartu(WILAYAH[0]);
    gambar();
    setTimeout(perbaruiPenunjuk, 320);
  }
  else requestAnimationFrame(bingkai);
})();
