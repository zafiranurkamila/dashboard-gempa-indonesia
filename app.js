/* ===========================================================
   Dashboard Gempa Bumi Indonesia - app.js
   Data : USGS Earthquake Catalog (lihat data.js)
   Chart: Chart.js v4 (CDN)
   =========================================================== */

/* ---------- 1. Siapkan data ---------- */

// Ubah array mentah menjadi objek agar lebih mudah dibaca
const GEMPA = DATA_MENTAH.map(r => ({
  mag:     r[0],
  depth:   r[1],
  lat:     r[2],
  lon:     r[3],
  tanggal: r[4],
  wilayah: r[5],
  lokasi:  r[6],
  tsunami: r[7],
  tahun:   r[4].slice(0, 4),
  bulan:   r[4].slice(0, 7)
}));

const WILAYAH = [...new Set(GEMPA.map(g => g.wilayah))].sort();
const TAHUN   = [...new Set(GEMPA.map(g => g.tahun))].sort();
const BULAN   = [...new Set(GEMPA.map(g => g.bulan))].sort();

const NAMA_BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const labelBulan = b => NAMA_BULAN[Number(b.slice(5, 7)) - 1] + " '" + b.slice(2, 4);
const pst  = v => v.toFixed(1).replace('.', ',');   // persentase gaya Indonesia
const fmt  = (n, d = 0) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const tgl  = s => {
  const [y, m, d] = s.split('-');
  return Number(d) + ' ' + NAMA_BULAN[Number(m) - 1] + ' ' + y;
};

/* ---------- 2. Palet & tema chart ---------- */

const C = {
  ink:   '#f3efe7',
  ink2:  '#c8d4e2',
  ink3:  '#92a6bf',
  ink4:  '#6d829c',
  rule:  'rgba(146,186,226,.17)',
  paper: '#071628',
  accent:'#ff5a46',
  navy:  '#6aa6e0',
  oker:  '#e2b65e',
  hijau: '#6fbf95',
  teal:  '#5fc3cf'
};

Chart.defaults.color = C.ink3;
Chart.defaults.font.family = "'IBM Plex Sans', system-ui, sans-serif";
Chart.defaults.font.size = 11;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(4,14,26,.96)';
Chart.defaults.plugins.tooltip.titleColor = '#fff';
Chart.defaults.plugins.tooltip.borderColor = 'rgba(146,186,226,.3)';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.bodyColor = '#cfdaea';
Chart.defaults.plugins.tooltip.footerColor = '#8ea3bd';
Chart.defaults.plugins.tooltip.titleFont = { family: "'IBM Plex Sans', sans-serif", weight: '600', size: 12 };
Chart.defaults.plugins.tooltip.bodyFont = { family: "'IBM Plex Mono', monospace", size: 11.5 };
Chart.defaults.plugins.tooltip.footerFont = { family: "'IBM Plex Sans', sans-serif", weight: '400', size: 10.5 };
Chart.defaults.plugins.tooltip.padding = 11;
Chart.defaults.plugins.tooltip.cornerRadius = 2;
Chart.defaults.plugins.tooltip.displayColors = false;
Chart.defaults.plugins.legend.labels.font = { family: "'IBM Plex Mono', monospace", size: 10.5 };

const skala = (grid = true) => ({
  grid: { color: grid ? C.rule : 'transparent', drawTicks: false },
  border: { display: grid ? false : true, color: C.ink4 },
  ticks: { padding: 9, font: { family: "'IBM Plex Mono', monospace", size: 10.5 } }
});
const judulSumbu = t => ({
  display: true, text: t, color: C.ink4,
  font: { family: "'IBM Plex Mono', monospace", size: 10, weight: '400' }
});

/* ---------- 3. Elemen & state filter ---------- */

const el = {
  wilayah: document.getElementById('f-wilayah'),
  tahun:   document.getElementById('f-tahun'),
  mag:     document.getElementById('f-mag'),
  magVal:  document.getElementById('f-mag-val'),
  reset:   document.getElementById('f-reset'),
  tbody:   document.querySelector('#tabel-top tbody')
};

function isiSelect(select, opsi, labelSemua) {
  select.innerHTML =
    `<option value="ALL">${labelSemua}</option>` +
    opsi.map(o => `<option value="${o}">${o}</option>`).join('');
}
isiSelect(el.wilayah, WILAYAH, 'Semua wilayah');
isiSelect(el.tahun,   TAHUN,   'Semua tahun');

/* ---------- Dropdown buatan sendiri ---------- */
// <select> aslinya tetap dipakai sebagai sumber nilai; yang dilihat pengguna
// adalah tombol dan panel di bawah ini, supaya ikut bertema gelap.
function hiasDropdown(select) {
  const opsi = [...select.options];

  const bungkus = document.createElement('div');
  bungkus.className = 'dd';

  const tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.className = 'dd-btn';
  tombol.setAttribute('aria-haspopup', 'listbox');
  tombol.setAttribute('aria-expanded', 'false');
  if (select.id) tombol.setAttribute('aria-labelledby', 'label-' + select.id);
  tombol.innerHTML = '<span class="dd-teks"></span><span class="dd-panah"></span>';

  const daftar = document.createElement('ul');
  daftar.className = 'dd-list';
  daftar.setAttribute('role', 'listbox');

  opsi.forEach((o, i) => {
    const li = document.createElement('li');
    li.className = 'dd-opt';
    li.setAttribute('role', 'option');
    li.dataset.nilai = o.value;
    li.dataset.urut = i;
    li.textContent = o.textContent;
    daftar.appendChild(li);
  });

  select.parentNode.insertBefore(bungkus, select);
  bungkus.appendChild(select);
  bungkus.appendChild(tombol);
  bungkus.appendChild(daftar);

  const teks = tombol.querySelector('.dd-teks');
  let sorot = Math.max(0, select.selectedIndex);

  function segarkan() {
    teks.textContent = select.options[select.selectedIndex].textContent;
    daftar.querySelectorAll('.dd-opt').forEach((li, i) => {
      li.setAttribute('aria-selected', i === select.selectedIndex ? 'true' : 'false');
      li.classList.toggle('sorot', i === sorot);
    });
  }
  select.sinkron = segarkan;

  function buka(ya) {
    bungkus.classList.toggle('buka', ya);
    tombol.setAttribute('aria-expanded', ya ? 'true' : 'false');
    if (ya) {
      sorot = select.selectedIndex;
      segarkan();
      const aktif = daftar.children[sorot];
      if (aktif) aktif.scrollIntoView({ block: 'nearest' });
    }
  }

  function pilih(i) {
    select.selectedIndex = i;
    sorot = i;
    segarkan();
    buka(false);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  tombol.addEventListener('click', () => buka(!bungkus.classList.contains('buka')));
  daftar.addEventListener('click', e => {
    const li = e.target.closest('.dd-opt');
    if (li) pilih(Number(li.dataset.urut));
  });

  tombol.addEventListener('keydown', e => {
    const terbuka = bungkus.classList.contains('buka');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!terbuka) return buka(true);
      sorot = Math.max(0, Math.min(opsi.length - 1, sorot + (e.key === 'ArrowDown' ? 1 : -1)));
      segarkan();
      daftar.children[sorot].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      terbuka ? pilih(sorot) : buka(true);
    } else if (e.key === 'Escape' && terbuka) {
      buka(false);
    }
  });

  document.addEventListener('click', e => {
    if (!bungkus.contains(e.target)) buka(false);
  });

  segarkan();
}

[el.wilayah, el.tahun].forEach(hiasDropdown);

function dataTersaring() {
  const w = el.wilayah.value;
  const t = el.tahun.value;
  const m = parseFloat(el.mag.value);
  return GEMPA.filter(g =>
    (w === 'ALL' || g.wilayah === w) &&
    (t === 'ALL' || g.tahun === t) &&
    g.mag >= m
  );
}

/* ---------- 4. Animasi count-up untuk KPI ---------- */

function countUp(node, akhir, desimal) {
  const awal = parseFloat(String(node.dataset.now || 0));
  const durasi = 900;
  const mulai = performance.now();
  node.dataset.now = akhir;

  function langkah(t) {
    const p = Math.min((t - mulai) / durasi, 1);
    const eased = 1 - Math.pow(1 - p, 3);          // ease-out cubic
    node.textContent = fmt(awal + (akhir - awal) * eased, desimal);
    if (p < 1) requestAnimationFrame(langkah);
  }
  requestAnimationFrame(langkah);
}

function perbaruiKPI(d) {
  const total   = d.length;
  const maxmag  = total ? Math.max(...d.map(g => g.mag)) : 0;
  const avgmag  = total ? d.reduce((s, g) => s + g.mag, 0) / total : 0;
  const dangkal = d.filter(g => g.depth < 70).length;
  const avgdep  = total ? d.reduce((s, g) => s + g.depth, 0) / total : 0;

  const nilai = { total, maxmag, avgmag, dangkal, avgdep };
  document.querySelectorAll('[data-kpi]').forEach(n =>
    countUp(n, nilai[n.dataset.kpi], Number(n.dataset.dec))
  );

  const terkuat = total ? d.reduce((a, b) => (b.mag > a.mag ? b : a)) : null;
  document.getElementById('kpi-maxmag-note').textContent =
    terkuat ? `${terkuat.lokasi} (${tgl(terkuat.tanggal)})` : 'tidak ada data';
}

/* ---------- 5. Hitung agregat ---------- */

const hitungWilayah = d => {
  const m = new Map(WILAYAH.map(w => [w, 0]));
  d.forEach(g => m.set(g.wilayah, m.get(g.wilayah) + 1));
  return [...m.entries()].filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]);
};

const hitungBulan = (d, minMag) => {
  const m = new Map(BULAN.map(b => [b, 0]));
  d.forEach(g => { if (g.mag >= minMag) m.set(g.bulan, m.get(g.bulan) + 1); });
  return BULAN.map(b => m.get(b));
};

const hitungKedalaman = d => [
  d.filter(g => g.depth < 70).length,
  d.filter(g => g.depth >= 70 && g.depth < 300).length,
  d.filter(g => g.depth >= 300).length
];

/* ---------- 6. Bangun chart ---------- */

// CHART 1 - Bar: jumlah gempa per wilayah
const chartWilayah = new Chart(document.getElementById('chartWilayah'), {
  type: 'bar',
  data: { labels: [], datasets: [{
    label: 'Jumlah gempa',
    data: [],
    backgroundColor: [],
    borderWidth: 0,
    borderRadius: 1,
    maxBarThickness: 64
  }] },
  options: {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1100, easing: 'easeOutQuart' },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: {
        label: c => `${fmt(c.parsed.y)} kejadian gempa`,
        footer: c => {
          const total = c[0].dataset.data.reduce((a, b) => a + b, 0);
          return `${pst(c[0].parsed.y / total * 100)}% dari data terpilih`;
        }
      } }
    },
    scales: {
      x: { ...skala(false), ticks: { padding: 7, maxRotation: 30, minRotation: 0 } },
      y: { ...skala(), beginAtZero: true, title: judulSumbu('Jumlah kejadian') }
    }
  }
});

// CHART 2 - Line: tren per bulan (3 seri -> legenda bisa di-toggle)
const chartTren = new Chart(document.getElementById('chartTren'), {
  type: 'line',
  data: {
    labels: BULAN.map(labelBulan),
    datasets: [
      { label: 'Semua (M ≥ 4,5)', data: [], borderColor: C.navy, backgroundColor: 'rgba(106,166,224,.13)', fill: true },
      { label: 'Sedang (M ≥ 5,0)', data: [], borderColor: C.oker, backgroundColor: 'transparent', borderDash: [5, 3] },
      { label: 'Kuat (M ≥ 6,0)',   data: [], borderColor: C.accent, backgroundColor: 'transparent' }
    ].map(ds => ({ ...ds, tension: .28, borderWidth: 1.8, pointRadius: 0, pointHoverRadius: 5, pointHoverBorderWidth: 2 }))
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    animation: { duration: 1200, easing: 'easeOutQuart' },
    plugins: {
      legend: { display: true, position: 'top', align: 'end',
        labels: { usePointStyle: true, pointStyle: 'line', boxWidth: 24, padding: 16, color: C.ink2 } },
      tooltip: { displayColors: true, callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y)} gempa` } }
    },
    scales: {
      x: { ...skala(false), ticks: { padding: 7, maxTicksLimit: 12, autoSkip: true } },
      y: { ...skala(), beginAtZero: true, title: judulSumbu('Jumlah kejadian per bulan') }
    }
  }
});

// CHART 3 - Doughnut: distribusi kedalaman
const chartKedalaman = new Chart(document.getElementById('chartKedalaman'), {
  type: 'doughnut',
  data: {
    labels: ['Dangkal (< 70 km)', 'Menengah (70-300 km)', 'Dalam (> 300 km)'],
    datasets: [{
      data: [],
      backgroundColor: [C.accent, C.oker, C.navy],
      borderColor: C.paper,
      borderWidth: 2,
      hoverOffset: 10
    }]
  },
  options: {
    responsive: true, maintainAspectRatio: false, cutout: '62%',
    animation: { animateRotate: true, animateScale: true, duration: 1200, easing: 'easeOutQuart' },
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'rect', padding: 15, boxWidth: 9, boxHeight: 9, color: C.ink2 } },
      tooltip: { callbacks: {
        label: c => {
          const total = c.dataset.data.reduce((a, b) => a + b, 0) || 1;
          return `${fmt(c.parsed)} gempa (${pst(c.parsed / total * 100)}%)`;
        }
      } }
    }
  }
});

// CHART 4 - Scatter: magnitudo vs kedalaman
const chartScatter = new Chart(document.getElementById('chartScatter'), {
  type: 'scatter',
  data: { datasets: [
    { label: 'Dangkal (< 70 km)',    data: [], backgroundColor: 'rgba(255,90,70,.45)' },
    { label: 'Menengah (70-300 km)', data: [], backgroundColor: 'rgba(226,182,94,.45)' },
    { label: 'Dalam (> 300 km)',     data: [], backgroundColor: 'rgba(106,166,224,.45)'   }
  ].map(ds => ({ ...ds, pointRadius: 2.6, pointHoverRadius: 6, pointHoverBorderColor: '#fff', pointHoverBorderWidth: 1 })) },
  options: {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1000, easing: 'easeOutQuart' },
    plugins: {
      legend: { position: 'top', align: 'end',
        labels: { usePointStyle: true, pointStyle: 'circle', padding: 15, boxWidth: 8, color: C.ink2 } },
      tooltip: { displayColors: true, callbacks: {
        title: c => c[0].raw.lokasi,
        label: c => [
          `Magnitudo : ${fmt(c.raw.x, 1)}`,
          `Kedalaman : ${fmt(c.raw.y, 1)} km`,
          `Tanggal   : ${tgl(c.raw.tanggal)}`
        ]
      } }
    },
    scales: {
      x: { ...skala(), title: judulSumbu('Magnitudo') },
      y: { ...skala(), reverse: true, beginAtZero: true, title: judulSumbu('Kedalaman (km)') }
    }
  }
});

/* ---------- 7. Tabel 10 gempa terkuat ---------- */

function perbaruiTabel(d) {
  const top = [...d].sort((a, b) => b.mag - a.mag || a.depth - b.depth).slice(0, 10);
  if (!top.length) {
    el.tbody.innerHTML = '<tr><td colspan="6">Tidak ada kejadian yang cocok dengan penyaring ini.</td></tr>';
    return;
  }
  el.tbody.innerHTML = top.map((g, i) => {
    const kelas = g.mag >= 6.5 ? 'm-high' : g.mag >= 5.5 ? 'm-mid' : 'm-low';
    return `<tr>
      <td class="col-no">${String(i + 1).padStart(2, '0')}</td>
      <td>${tgl(g.tanggal)}</td>
      <td class="loc">${g.lokasi}</td>
      <td>${g.wilayah}</td>
      <td class="num"><span class="mag ${kelas}">${fmt(g.mag, 1)}</span></td>
      <td class="num">${fmt(g.depth, 1)}</td>
    </tr>`;
  }).join('');
}

/* ---------- 8. Narasi insight otomatis ---------- */

// Menghasilkan <strong> yang nilainya dianimasikan naik dari nol
const ang = (n, dec = 0) =>
  `<strong class="ang" data-ang="${n}" data-dec="${dec}">0</strong>`;

// Menjalankan animasi hitung untuk seluruh .ang di dalam satu wadah
function jalankanAngka(wadah) {
  wadah.querySelectorAll('.ang').forEach(n =>
    countUp(n, parseFloat(n.dataset.ang), Number(n.dataset.dec || 0))
  );
}

// Mengulang animasi hitung dari nol (dipakai saat blok baru tergulir ke layar)
function ulangAngka(wadah) {
  wadah.querySelectorAll('.ang, [data-kpi]').forEach(n => {
    n.dataset.now = 0;
    n.textContent = '0';
  });
  wadah.querySelectorAll('.ang').forEach(n =>
    countUp(n, parseFloat(n.dataset.ang), Number(n.dataset.dec || 0))
  );
  if (wadah.querySelector('[data-kpi]')) perbaruiKPI(dataTersaring());
}

function perbaruiInsight(d, wil, ked) {
  const total = d.length || 1;

  const nWil = document.getElementById('ins-wilayah');
  nWil.innerHTML = wil.length
    ? `Wilayah <strong>${wil[0][0]}</strong> mencatat kejadian terbanyak, yaitu ${ang(wil[0][1])} gempa
       (${ang(wil[0][1] / total * 100, 1)}% dari data terpilih). Konsentrasi ini sejalan dengan posisinya
       di pertemuan lempeng aktif.`
    : 'Tidak ada data pada filter ini.';
  jalankanAngka(nWil);

  const bulanan = hitungBulan(d, parseFloat(el.mag.value));
  const maxIdx  = bulanan.indexOf(Math.max(...bulanan));
  const rata    = bulanan.reduce((a, b) => a + b, 0) / bulanan.length;
  const nTren = document.getElementById('ins-tren');
  nTren.innerHTML = d.length
    ? `Puncak aktivitas terjadi pada <strong>${labelBulan(BULAN[maxIdx])}</strong> dengan
       ${ang(bulanan[maxIdx])} kejadian, sedangkan rata-rata bulanan berada di
       ${ang(rata, 1)} kejadian.`
    : 'Tidak ada data pada filter ini.';
  jalankanAngka(nTren);

  const nKed = document.getElementById('ins-kedalaman');
  nKed.innerHTML = d.length
    ? `Sebanyak ${ang(ked[0] / total * 100, 1)}% gempa tergolong dangkal (&lt; 70 km).
       Gempa dangkal umumnya paling terasa di permukaan sehingga kelompok ini paling perlu diwaspadai.`
    : 'Tidak ada data pada filter ini.';
  jalankanAngka(nKed);

  const dalam = d.filter(g => g.depth >= 300);
  const magDangkal = ked[0] ? d.filter(g => g.depth < 70).reduce((s, g) => s + g.mag, 0) / ked[0] : 0;
  const magDalam   = dalam.length ? dalam.reduce((s, g) => s + g.mag, 0) / dalam.length : 0;
  const nSca = document.getElementById('ins-scatter');
  nSca.innerHTML = d.length
    ? `Titik menyebar hampir merata pada seluruh rentang kedalaman, artinya magnitudo
       <strong>tidak berbanding lurus</strong> dengan kedalaman. Rata-rata magnitudo gempa dangkal
       ${ang(magDangkal, 2)} dan gempa dalam ${ang(magDalam, 2)}.`
    : 'Tidak ada data pada filter ini.';
  jalankanAngka(nSca);
}

/* ---------- 9. Render ulang seluruh dashboard ---------- */

function render() {
  const d = dataTersaring();
  const minMag = parseFloat(el.mag.value);
  el.magVal.textContent = fmt(minMag, 1);

  perbaruiKPI(d);

  const wil = hitungWilayah(d);
  chartWilayah.data.labels = wil.map(w => w[0]);
  chartWilayah.data.datasets[0].data = wil.map(w => w[1]);
  // Batang tertinggi diberi aksen merah, sisanya navy pudar
  chartWilayah.data.datasets[0].backgroundColor = wil.map((_, i) => (i === 0 ? C.accent : 'rgba(106,166,224,.55)'));
  chartWilayah.update();

  chartTren.data.datasets[0].data = hitungBulan(d, Math.max(minMag, 4.5));
  chartTren.data.datasets[1].data = hitungBulan(d, Math.max(minMag, 5.0));
  chartTren.data.datasets[2].data = hitungBulan(d, Math.max(minMag, 6.0));
  chartTren.update();

  const ked = hitungKedalaman(d);
  chartKedalaman.data.datasets[0].data = ked;
  chartKedalaman.update();

  const titik = g => ({ x: g.mag, y: g.depth, lokasi: g.lokasi, tanggal: g.tanggal });
  chartScatter.data.datasets[0].data = d.filter(g => g.depth < 70).map(titik);
  chartScatter.data.datasets[1].data = d.filter(g => g.depth >= 70 && g.depth < 300).map(titik);
  chartScatter.data.datasets[2].data = d.filter(g => g.depth >= 300).map(titik);
  chartScatter.update();

  perbaruiTabel(d);
  perbaruiInsight(d, wil, ked);
}

/* ---------- 10. Event listener ---------- */

el.wilayah.addEventListener('change', render);
el.tahun.addEventListener('change', render);
el.mag.addEventListener('input', () => { el.magVal.textContent = fmt(parseFloat(el.mag.value), 1); });
el.mag.addEventListener('change', render);
el.reset.addEventListener('click', () => {
  el.wilayah.value = 'ALL';
  el.tahun.value = 'ALL';
  el.mag.value = 4.5;
  el.wilayah.sinkron && el.wilayah.sinkron();
  el.tahun.sinkron && el.tahun.sinkron();
  render();
});

render();

/* ---------- 11. Animasi teks ---------- */

const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// a) Blok isi muncul saat tergulir ke layar, bukan serentak saat dimuat
if (!kurangiGerak && 'IntersectionObserver' in window) {
  const blok = document.querySelectorAll('.lede, .statstrip, .controls, .figure, .colophon, .colofoot');
  blok.forEach(b => b.classList.add('reveal'));

  const pengamat = new IntersectionObserver((masuk) => {
    masuk.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('tampak');
      // angka di dalam blok dihitung ulang dari nol saat bloknya benar-benar terlihat
      ulangAngka(e.target);
      pengamat.unobserve(e.target);
    });
  }, { threshold: .1, rootMargin: '0px 0px -6% 0px' });

  blok.forEach(b => pengamat.observe(b));
}

// b) Baris pembuka hero diketik huruf demi huruf
const kicker = document.querySelector('.hero-kicker');
if (kicker && !kurangiGerak) {
  const penuh = kicker.textContent.trim();
  kicker.textContent = '';
  kicker.classList.add('mengetik');
  let i = 0;
  const ketik = setInterval(() => {
    kicker.textContent = penuh.slice(0, ++i);
    if (i >= penuh.length) {
      clearInterval(ketik);
      setTimeout(() => kicker.classList.remove('mengetik'), 900);
    }
  }, 45);
}

// c) Angka pada paragraf pembuka ikut menghitung naik
const angkaLede = document.querySelectorAll('.standfirst .ang');
if (angkaLede.length) {
  setTimeout(() => angkaLede.forEach(n =>
    countUp(n, parseFloat(n.dataset.ang), Number(n.dataset.dec || 0))
  ), 500);
}

console.log(`Dashboard siap. ${GEMPA.length} kejadian gempa dimuat dari USGS Earthquake Catalog.`);
