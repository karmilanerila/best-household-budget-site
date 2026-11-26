// data.js — the household's own figures for November 2026.
//
// One dataset drives every page: the dashboard, the transaction list, the
// budget bars, the bills and the report all read from these same arrays, so
// a figure shown in two places can never disagree. Amounts are in rupiah.
//
// Household: Keluarga Mahendra, Jakarta — two parents, two school children,
// one salary plus freelance work. Month in view: November 2026.

(function () {
  'use strict';

  var HOUSEHOLD = {
    name: 'Keluarga Mahendra',
    monthLabel: 'November 2026',
    monthShort: 'Nov 2026',
    members: 'Budi & Sari Mahendra + 2 anak',
    currency: 'Rp'
  };

  // Budget per category for the month. `actual` is never written here: the
  // app adds up the transactions below, so actual always matches the list.
  var CATEGORIES = [
    { id: 'belanja',   name: 'Belanja Harian',    budget: 4000000, icon: '🛒', note: 'Pasar & supermarket mingguan' },
    { id: 'makan',     name: 'Makan di Luar',     budget: 1200000, icon: '🍽️', note: 'Warung, restoran & jajan' },
    { id: 'transport', name: 'Transportasi',      budget: 1500000, icon: '🛵', note: 'Bensin, tol, parkir & servis' },
    { id: 'tagihan',   name: 'Tagihan Rumah',     budget: 1800000, icon: '💡', note: 'Listrik, air, internet, iuran' },
    { id: 'sekolah',   name: 'Pendidikan Anak',   budget: 2500000, icon: '🎒', note: 'SPP, buku & les' },
    { id: 'sehat',     name: 'Kesehatan',        budget: 800000,  icon: '💊', note: 'Apotek & periksa dokter' },
    { id: 'hiburan',   name: 'Hiburan',           budget: 600000,  icon: '🎬', note: 'Streaming & bioskop' },
    { id: 'pakaian',   name: 'Pakaian',           budget: 500000,  icon: '👕', note: 'Baju & seragam' },
    { id: 'cicilan',   name: 'Cicilan & Asuransi', budget: 2000000, icon: '🏦', note: 'Cicilan motor & premi' }
  ];

  // Every rupiah spent or earned in November 2026, in date order.
  // type: 'out' (expense) or 'in' (income). Income rows carry no category.
  var TRANSACTIONS = [
    { date: '2026-11-01', desc: 'Gaji bulanan — Budi', type: 'in', amount: 15000000 },
    { date: '2026-11-01', desc: 'Pasar tradisional — sayur & lauk', category: 'belanja', type: 'out', amount: 385000 },
    { date: '2026-11-01', desc: 'Bensin motor', category: 'transport', type: 'out', amount: 150000 },
    { date: '2026-11-02', desc: 'Warung makan siang', category: 'makan', type: 'out', amount: 85000 },
    { date: '2026-11-03', desc: 'SPP sekolah — November', category: 'sekolah', type: 'out', amount: 1850000 },
    { date: '2026-11-03', desc: 'Supermarket — sayur & buah', category: 'belanja', type: 'out', amount: 420000 },
    { date: '2026-11-05', desc: 'Listrik PLN', category: 'tagihan', type: 'out', amount: 650000 },
    { date: '2026-11-05', desc: 'Air PDAM', category: 'tagihan', type: 'out', amount: 210000 },
    { date: '2026-11-06', desc: 'Pasar tradisional — mingguan', category: 'belanja', type: 'out', amount: 310000 },
    { date: '2026-11-06', desc: 'Internet & TV kabel', category: 'tagihan', type: 'out', amount: 450000 },
    { date: '2026-11-07', desc: 'Restoran keluarga — Sabtu malam', category: 'makan', type: 'out', amount: 320000 },
    { date: '2026-11-08', desc: 'Bensin motor', category: 'transport', type: 'out', amount: 150000 },
    { date: '2026-11-08', desc: 'Apotek — vitamin & obat anak', category: 'sehat', type: 'out', amount: 185000 },
    { date: '2026-11-09', desc: 'Supermarket mingguan', category: 'belanja', type: 'out', amount: 512000 },
    { date: '2026-11-09', desc: 'Langganan streaming', category: 'hiburan', type: 'out', amount: 149000 },
    { date: '2026-11-10', desc: 'Tol & parkir', category: 'transport', type: 'out', amount: 180000 },
    { date: '2026-11-10', desc: 'Iuran RT & kebersihan', category: 'tagihan', type: 'out', amount: 150000 },
    { date: '2026-11-12', desc: 'Pasar tradisional — mingguan', category: 'belanja', type: 'out', amount: 295000 },
    { date: '2026-11-12', desc: 'Buku & alat tulis anak', category: 'sekolah', type: 'out', amount: 320000 },
    { date: '2026-11-13', desc: 'Seragam sekolah anak', category: 'pakaian', type: 'out', amount: 280000 },
    { date: '2026-11-14', desc: 'Kopi & sarapan', category: 'makan', type: 'out', amount: 120000 },
    { date: '2026-11-15', desc: 'Proyek freelance — desain', type: 'in', amount: 3500000 },
    { date: '2026-11-15', desc: 'Supermarket — mingguan', category: 'belanja', type: 'out', amount: 468000 },
    { date: '2026-11-15', desc: 'Bensin mobil', category: 'transport', type: 'out', amount: 350000 },
    { date: '2026-11-15', desc: 'Cicilan motor', category: 'cicilan', type: 'out', amount: 1250000 },
    { date: '2026-11-16', desc: 'Bioskop keluarga', category: 'hiburan', type: 'out', amount: 240000 },
    { date: '2026-11-17', desc: 'Periksa gigi — Sari', category: 'sehat', type: 'out', amount: 350000 },
    { date: '2026-11-18', desc: 'Makan malam keluarga', category: 'makan', type: 'out', amount: 285000 },
    { date: '2026-11-19', desc: 'Pasar tradisional — mingguan', category: 'belanja', type: 'out', amount: 340000 },
    { date: '2026-11-20', desc: 'Les bahasa Inggris anak', category: 'sekolah', type: 'out', amount: 450000 },
    { date: '2026-11-21', desc: 'Servis motor', category: 'transport', type: 'out', amount: 275000 },
    { date: '2026-11-22', desc: 'Supermarket — mingguan', category: 'belanja', type: 'out', amount: 495000 },
    { date: '2026-11-23', desc: 'Jajan anak', category: 'makan', type: 'out', amount: 95000 },
    { date: '2026-11-25', desc: 'Pasar tradisional — mingguan', category: 'belanja', type: 'out', amount: 275000 }
  ];

  // Recurring bills. `paid` mirrors the transaction list: a bill marked
  // lunas has a matching payment above; Asuransi (28 Nov) is still ahead.
  var BILLS = [
    { name: 'SPP Sekolah', amount: 1850000, due: '2026-11-03', paid: true, note: 'Transfer bank tiap tanggal 3' },
    { name: 'Listrik PLN', amount: 650000, due: '2026-11-05', paid: true, note: 'Token + tagihan pascabayar' },
    { name: 'Air PDAM', amount: 210000, due: '2026-11-05', paid: true, note: 'Tagihan bulanan' },
    { name: 'Internet & TV', amount: 450000, due: '2026-11-06', paid: true, note: 'Paket 100 Mbps' },
    { name: 'Langganan Streaming', amount: 149000, due: '2026-11-09', paid: true, note: 'Auto-debit kartu' },
    { name: 'Iuran RT & Kebersihan', amount: 150000, due: '2026-11-10', paid: true, note: 'Tunai ke bendahara RT' },
    { name: 'Cicilan Motor', amount: 1250000, due: '2026-11-15', paid: true, note: 'Angsuran ke-14 dari 24' },
    { name: 'Asuransi Kesehatan', amount: 750000, due: '2026-11-28', paid: false, note: 'Premi keluarga — jatuh tempo 2 hari lagi' }
  ];

  // Savings goals. `saved` is the balance today; `target` is the goal.
  var GOALS = [
    { id: 'darurat', name: 'Dana Darurat', target: 20000000, saved: 14500000, note: 'Target 6x pengeluaran bulanan' },
    { id: 'liburan', name: 'Liburan Keluarga', target: 8000000, saved: 3200000, note: 'Liburan ke Yogyakarta, Juni 2027' },
    { id: 'rumah', name: 'DP Rumah', target: 50000000, saved: 12750000, note: 'Tabungan jangka panjang' },
    { id: 'laptop', name: 'Laptop Anak', target: 6000000, saved: 4800000, note: 'Untuk belajar & tugas sekolah' }
  ];

  // Past months for the report chart. November's expense is not written
  // here — the report computes it from TRANSACTIONS, so it always matches.
  var HISTORY = [
    { month: 'Jun 2026', income: 17800000, expense: 12300000 },
    { month: 'Jul 2026', income: 18200000, expense: 13100000 },
    { month: 'Agu 2026', income: 18500000, expense: 11900000 },
    { month: 'Sep 2026', income: 18500000, expense: 12800000 },
    { month: 'Okt 2026', income: 19100000, expense: 13400000 },
    { month: 'Nov 2026', income: 18500000, expense: null }
  ];

  var SAVINGS_MONTHLY = 3000000;

  window.BUDGET_DATA = {
    household: HOUSEHOLD,
    categories: CATEGORIES,
    transactions: TRANSACTIONS,
    bills: BILLS,
    goals: GOALS,
    history: HISTORY,
    savingsMonthly: SAVINGS_MONTHLY
  };
})();
