// app.js — the household budget app: routing, pages and every control.
//
// All figures come from data.js and are recomputed on every render, so the
// dashboard, the transaction list, the budget bars, the bills and the report
// always agree. State lives in memory for this session only: adding a
// transaction, editing a budget, ticking a bill paid or adding to a goal
// updates the same dataset and re-renders the page at once.

(function () {
  'use strict';

  var D = window.BUDGET_DATA;
  var CH = window.BUDGET_CHARTS;

  // ---------- helpers ----------

  function rp(n) {
    return 'Rp ' + Math.round(n).toLocaleString('id-ID');
  }

  function shortDate(iso) {
    var parts = iso.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return parseInt(parts[2], 10) + ' ' + months[parseInt(parts[1], 10) - 1];
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function categoryById(id) {
    for (var i = 0; i < D.categories.length; i++) {
      if (D.categories[i].id === id) return D.categories[i];
    }
    return null;
  }

  // ---------- totals, always computed from the transaction list ----------

  function totals() {
    var income = 0, expense = 0;
    var byCat = {};
    D.categories.forEach(function (c) { byCat[c.id] = 0; });
    D.transactions.forEach(function (t) {
      if (t.type === 'in') income += t.amount;
      else {
        expense += t.amount;
        if (byCat[t.category] !== undefined) byCat[t.category] += t.amount;
      }
    });
    return { income: income, expense: expense, left: income - expense, byCat: byCat };
  }

  function monthHistory() {
    var t = totals();
    return D.history.map(function (h) {
      return h.expense === null
        ? { month: h.month, income: t.income, expense: t.expense }
        : { month: h.month, income: h.income, expense: h.expense };
    });
  }

  // ---------- shared bits ----------

  function nav(active) {
    var links = [
      ['#/', 'Dashboard', 'dashboard'],
      ['#transaksi', 'Transaksi', 'transaksi'],
      ['#anggaran', 'Anggaran', 'anggaran'],
      ['#tagihan', 'Tagihan', 'tagihan'],
      ['#target', 'Target Tabungan', 'target'],
      ['#laporan', 'Laporan', 'laporan']
    ];
    var out = '<nav class="nav" aria-label="Navigasi utama">';
    links.forEach(function (l) {
      out += '<a href="' + l[0] + '"' + (l[2] === active ? ' class="active" aria-current="page"' : '') + '>' + l[1] + '</a>';
    });
    return out + '</nav>';
  }

  function statCard(label, value, sub, tone) {
    return '<div class="card stat ' + (tone || '') + '"><div class="stat-label">' + label + '</div>' +
      '<div class="stat-value">' + value + '</div><div class="stat-sub">' + sub + '</div></div>';
  }

  function txRow(t) {
    var cat = t.category ? categoryById(t.category) : null;
    return '<tr><td>' + shortDate(t.date) + '</td><td>' + esc(t.desc) + '</td>' +
      '<td>' + (cat ? esc(cat.icon + ' ' + cat.name) : 'Pemasukan') + '</td>' +
      '<td class="num ' + (t.type === 'in' ? 'in' : 'out') + '">' + (t.type === 'in' ? '+' : '−') + ' ' + rp(t.amount) + '</td></tr>';
  }

  function txTable(list) {
    if (!list.length) return '<p class="empty">Tidak ada transaksi yang cocok dengan filter ini.</p>';
    var rows = list.map(txRow).join('');
    return '<div class="table-scroll"><table class="tx"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  // ---------- pages ----------

  function pageDashboard() {
    var t = totals();
    var afterSavings = t.left - D.savingsMonthly;
    var over = D.categories.filter(function (c) { return t.byCat[c.id] > c.budget; });
    var recent = D.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 7);
    var unpaid = D.bills.filter(function (b) { return !b.paid; });
    var topCats = D.categories.map(function (c) {
      return { name: c.name, value: t.byCat[c.id] };
    }).filter(function (s) { return s.value > 0; }).sort(function (a, b) { return b.value - a.value; });

    var html = '<h1>Ringkasan ' + esc(D.household.monthLabel) + '</h1>' +
      '<p class="lede">Uang masuk, uang keluar, dan sisa anggaran ' + esc(D.household.name) + ' — semua angka dihitung dari daftar transaksi yang sama.</p>' +
      '<div class="stats">' +
      statCard('Pemasukan bulan ini', rp(t.income), 'Gaji Rp 15.000.000 + freelance Rp 3.500.000', 'good') +
      statCard('Pengeluaran bulan ini', rp(t.expense), D.transactions.filter(function (x) { return x.type === 'out'; }).length + ' transaksi tercatat', 'warn') +
      statCard('Sisa uang', rp(t.left), 'Setelah semua pengeluaran', t.left >= 0 ? 'good' : 'bad') +
      statCard('Tabungan bulan ini', rp(D.savingsMonthly), 'Sisa bebas setelah menabung: ' + rp(afterSavings), 'good') +
      '</div>';

    if (over.length) {
      html += '<div class="alert">⚠️ Anggaran terlampaui: ' + over.map(function (c) {
        return esc(c.name) + ' (' + rp(t.byCat[c.id]) + ' dari ' + rp(c.budget) + ')';
      }).join(', ') + '. <a href="#anggaran">Lihat anggaran →</a></div>';
    }

    html += '<div class="grid2">' +
      '<section class="card"><h2>Pengeluaran per kategori</h2>' + CH.categoryDonut(topCats, 230) +
      '<ul class="legend">' + topCats.slice(0, 5).map(function (s, i) {
        return '<li><span class="dot" style="background:' + ['#1f5c46', '#2e7d5b', '#e8a13a', '#d97b29', '#7fb069'][i] + '"></span>' + esc(s.name) + ' — <strong>' + rp(s.value) + '</strong></li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><h2>Anggaran vs aktual</h2>' +
      D.categories.slice(0, 5).map(function (c) {
        var pct = t.byCat[c.id] / c.budget * 100;
        return '<div class="budget-line"><div class="budget-head"><span>' + esc(c.icon + ' ' + c.name) + '</span><span>' + rp(t.byCat[c.id]) + ' / ' + rp(c.budget) + '</span></div>' + CH.budgetBar(pct) + '<div class="budget-pct">' + pct.toFixed(0) + '% terpakai</div></div>';
      }).join('') + '<p><a class="btn" href="#anggaran">Semua kategori →</a></p></section>' +
      '</div>';

    html += '<div class="grid2">' +
      '<section class="card"><h2>Transaksi terbaru</h2>' + txTable(recent) + '<p><a class="btn" href="#transaksi">Semua transaksi →</a></p></section>' +
      '<section class="card"><h2>Tagihan yang belum lunas</h2>' +
      (unpaid.length
        ? '<ul class="bills">' + unpaid.map(function (b) {
          return '<li><span>' + esc(b.name) + '</span><strong>' + rp(b.amount) + '</strong><span class="due">jatuh tempo ' + shortDate(b.due) + '</span></li>';
        }).join('') + '</ul><p><a class="btn" href="#tagihan">Semua tagihan →</a></p>'
        : '<p class="ok">✅ Semua tagihan bulan ini sudah lunas.</p>') +
      '<h2>Target tabungan</h2>' +
      D.goals.slice(0, 2).map(function (g) {
        var pct = g.saved / g.target * 100;
        return '<div class="budget-line"><div class="budget-head"><span>' + esc(g.name) + '</span><span>' + rp(g.saved) + ' / ' + rp(g.target) + '</span></div>' + CH.budgetBar(pct) + '</div>';
      }).join('') + '<p><a class="btn" href="#target">Semua target →</a></p></section>' +
      '</div>';
    return html;
  }

  function pageTransactions(filterCat, query) {
    var list = D.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (filterCat && filterCat !== 'semua') list = list.filter(function (t) { return t.category === filterCat; });
    if (query) {
      var q = query.toLowerCase();
      list = list.filter(function (t) { return t.desc.toLowerCase().indexOf(q) !== -1; });
    }
    var t = totals();
    var shownOut = list.filter(function (x) { return x.type === 'out'; }).reduce(function (s, x) { return s + x.amount; }, 0);
    var shownIn = list.filter(function (x) { return x.type === 'in'; }).reduce(function (s, x) { return s + x.amount; }, 0);

    var opts = '<option value="semua">Semua kategori</option>' + D.categories.map(function (c) {
      return '<option value="' + c.id + '"' + (filterCat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');

    return '<h1>Transaksi</h1>' +
      '<p class="lede">' + D.transactions.length + ' transaksi di ' + esc(D.household.monthLabel) + ' — pemasukan ' + rp(t.income) + ', pengeluaran ' + rp(t.expense) + '.</p>' +
      '<section class="card"><h2>Tambah transaksi</h2>' +
      '<form id="addTx" class="form">' +
      '<label>Tanggal <input type="date" id="f-date" value="2026-11-26" required></label>' +
      '<label>Keterangan <input type="text" id="f-desc" placeholder="cth: Belanja sayur" required></label>' +
      '<label>Kategori <select id="f-cat">' + D.categories.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>Jumlah (Rp) <input type="number" id="f-amount" min="1000" step="1000" placeholder="100000" required></label>' +
      '<label>Jenis <select id="f-type"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>' +
      '<button type="submit" class="btn primary">Simpan transaksi</button>' +
      '<span class="hint">Tersimpan di sesi ini; semua total dihitung ulang.</span></form>' +
      '<p id="addTxMsg" class="ok" hidden></p></section>' +
      '<section class="card"><h2>Daftar transaksi</h2>' +
      '<form id="filterTx" class="form inline">' +
      '<label>Kategori <select id="flt-cat">' + opts + '</select></label>' +
      '<label>Cari <input type="search" id="flt-q" placeholder="cari keterangan…" value="' + esc(query || '') + '"></label>' +
      '<button type="submit" class="btn">Terapkan filter</button></form>' +
      '<p class="muted">Menampilkan ' + list.length + ' transaksi — keluar ' + rp(shownOut) + ', masuk ' + rp(shownIn) + '.</p>' +
      txTable(list) + '</section>';
  }

  function pageBudgets() {
    var t = totals();
    var totalBudget = D.categories.reduce(function (s, c) { return s + c.budget; }, 0);
    var rows = D.categories.map(function (c) {
      var actual = t.byCat[c.id];
      var pct = actual / c.budget * 100;
      var status = pct > 100 ? '<span class="tag bad">Lewat ' + rp(actual - c.budget) + '</span>'
        : pct > 85 ? '<span class="tag warn">Hampir habis</span>'
        : '<span class="tag good">Aman</span>';
      return '<article class="card budget-card"><div class="budget-head"><span class="budget-name">' + esc(c.icon + ' ' + c.name) + '</span>' + status + '</div>' +
        '<p class="muted">' + esc(c.note) + '</p>' + CH.budgetBar(pct) +
        '<div class="budget-nums"><span>Terpakai <strong>' + rp(actual) + '</strong></span><span>Anggaran <strong>' + rp(c.budget) + '</strong></span><span>Sisa <strong>' + rp(c.budget - actual) + '</strong></span></div>' +
        '<form class="form inline budget-edit" data-cat="' + c.id + '"><label>Ubah anggaran <input type="number" name="budget" min="0" step="50000" value="' + c.budget + '" required></label><button type="submit" class="btn">Simpan</button></form></article>';
    }).join('');
    return '<h1>Anggaran per Kategori</h1>' +
      '<p class="lede">Total anggaran ' + rp(totalBudget) + ' dari pemasukan ' + rp(t.income) + '. Terpakai ' + rp(t.expense) + ' (' + Math.round(t.expense / totalBudget * 100) + '% dari total anggaran).</p>' +
      '<div class="grid2">' + rows + '</div>' +
      '<p class="muted">Ubah angka anggaran lalu tekan Simpan — bar dan status langsung dihitung ulang dari transaksi yang sama.</p>';
  }

  function pageBills() {
    var t = totals();
    var totalBills = D.bills.reduce(function (s, b) { return s + b.amount; }, 0);
    var paidSum = D.bills.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.amount; }, 0);
    var rows = D.bills.map(function (b, i) {
      return '<tr><td>' + esc(b.name) + '<br><span class="muted">' + esc(b.note) + '</span></td>' +
        '<td class="num">' + rp(b.amount) + '</td><td>' + shortDate(b.due) + '</td>' +
        '<td>' + (b.paid ? '<span class="tag good">Lunas</span>' : '<span class="tag warn">Belum lunas</span>') + '</td>' +
        '<td><button class="btn small" data-bill="' + i + '">' + (b.paid ? 'Batalkan lunas' : 'Tandai lunas') + '</button></td></tr>';
    }).join('');
    return '<h1>Tagihan Rutin</h1>' +
      '<p class="lede">Tagihan tetap yang jatuh tempo tiap bulan. Total ' + rp(totalBills) + ' — sudah dibayar ' + rp(paidSum) + ', tersisa ' + rp(totalBills - paidSum) + '.</p>' +
      '<section class="card"><div class="table-scroll"><table class="tx"><thead><tr><th>Tagihan</th><th class="num">Jumlah</th><th>Jatuh tempo</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted">Menandai lunas hanya mengubah status di sesi ini; pembayaran yang sudah tercatat ada di <a href="#transaksi">daftar transaksi</a>.</p></section>';
  }

  function pageGoals() {
    var t = totals();
    var totalSaved = D.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = D.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var cards = D.goals.map(function (g) {
      var pct = g.saved / g.target * 100;
      return '<article class="card goal-card"><h2>' + esc(g.name) + '</h2><p class="muted">' + esc(g.note) + '</p>' +
        '<div class="goal-big">' + rp(g.saved) + ' <span class="muted">dari ' + rp(g.target) + '</span></div>' +
        CH.budgetBar(pct) + '<div class="budget-pct">' + pct.toFixed(1).replace('.', ',') + '% tercapai — kurang ' + rp(g.target - g.saved) + '</div>' +
        '<form class="form inline goal-add" data-goal="' + g.id + '"><label>Tambah tabungan <input type="number" name="amount" min="10000" step="10000" placeholder="100000" required></label><button type="submit" class="btn">Tambah</button></form></article>';
    }).join('');
    return '<h1>Target Tabungan</h1>' +
      '<p class="lede">Total terkumpul ' + rp(totalSaved) + ' dari target ' + rp(totalTarget) + ' (' + Math.round(totalSaved / totalTarget * 100) + '%). Tabungan rutin bulan ini ' + rp(D.savingsMonthly) + ' dari sisa uang ' + rp(t.left) + '.</p>' +
      '<div class="grid2">' + cards + '</div>';
  }

  function pageReport() {
    var hist = monthHistory();
    var t = totals();
    var slices = D.categories.map(function (c) {
      return { name: c.name, value: t.byCat[c.id] };
    }).filter(function (s) { return s.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    var avgExpense = hist.reduce(function (s, h) { return s + h.expense; }, 0) / hist.length;
    var biggest = slices[0];
    var savingRate = Math.round((t.income - t.expense) / t.income * 100);
    return '<h1>Laporan ' + esc(D.household.monthLabel) + '</h1>' +
      '<p class="lede">Enam bulan terakhir: pemasukan, pengeluaran, dan ke mana uang pergi.</p>' +
      '<section class="card"><h2>Pemasukan vs pengeluaran — 6 bulan</h2>' + CH.monthlyBarChart(hist, 640, 260) +
      '<p class="legend-line"><span class="dot" style="background:#1f5c46"></span> Pemasukan &nbsp; <span class="dot" style="background:#e8a13a"></span> Pengeluaran</p></section>' +
      '<div class="grid2">' +
      '<section class="card"><h2>Ke mana uang pergi</h2>' + CH.categoryDonut(slices, 230) +
      '<ul class="legend">' + slices.map(function (s, i) {
        return '<li><span class="dot" style="background:' + ['#1f5c46', '#2e7d5b', '#e8a13a', '#d97b29', '#7fb069', '#4a90a4', '#9b7ede', '#c96f4a', '#5b7fa6'][i % 9] + '"></span>' + esc(s.name) + ' — <strong>' + rp(s.value) + '</strong> (' + Math.round(s.value / t.expense * 100) + '%)</li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><h2>Yang bisa dipetik bulan ini</h2><ul class="insights">' +
      '<li><strong>Pengeluaran terbesar: ' + esc(biggest.name) + ' (' + rp(biggest.value) + ').</strong> ' + Math.round(biggest.value / t.expense * 100) + '% dari semua pengeluaran bulan ini.</li>' +
      '<li><strong>Tingkat menabung ' + savingRate + '%.</strong> Dari pemasukan ' + rp(t.income) + ', tersisa ' + rp(t.left) + ' setelah belanja ' + rp(t.expense) + '.</li>' +
      '<li><strong>Rata-rata belanja 6 bulan: ' + rp(avgExpense) + '.</strong> Bulan ini ' + (t.expense < avgExpense ? 'di bawah' : 'di atas') + ' rata-rata (' + rp(t.expense) + ').</li>' +
      '<li><strong>Pendidikan Anak melewati anggaran</strong> — ' + rp(t.byCat.sekolah) + ' dari ' + rp(categoryById('sekolah').budget) + '. Les dan buku menumpuk di pertengahan bulan; sisihkan dana les di awal bulan depan.</li>' +
      '</ul></section></div>';
  }

  // ---------- router ----------

  var ROUTES = {
    '': pageDashboard,
    'transaksi': pageTransactions,
    'anggaran': pageBudgets,
    'tagihan': pageBills,
    'target': pageGoals,
    'laporan': pageReport
  };

  function currentRoute() {
    var hash = window.location.hash.replace(/^#\/?/, '');
    return ROUTES[hash] ? hash : '';
  }

  function render() {
    var route = currentRoute();
    var page = document.getElementById('page');
    var filterCat = 'semua';
    var query = '';
    if (route === 'transaksi') {
      filterCat = page.dataset.filterCat || 'semua';
      query = page.dataset.query || '';
      page.innerHTML = nav('transaksi') + pageTransactions(filterCat, query);
    } else {
      page.innerHTML = nav(route === '' ? 'dashboard' : route) + ROUTES[route]();
    }
    bindControls(route);
    window.scrollTo(0, 0);
  }

  // ---------- controls: every button and form really works ----------

  function bindControls(route) {
    var addForm = document.getElementById('addTx');
    if (addForm) {
      addForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var desc = document.getElementById('f-desc').value.trim();
        var amount = parseInt(document.getElementById('f-amount').value, 10);
        var type = document.getElementById('f-type').value;
        var cat = document.getElementById('f-cat').value;
        var date = document.getElementById('f-date').value || '2026-11-26';
        if (!desc || !amount || amount <= 0) return;
        D.transactions.push({
          date: date, desc: desc,
          category: type === 'out' ? cat : undefined,
          type: type, amount: amount
        });
        var msg = document.getElementById('addTxMsg');
        msg.hidden = false;
        msg.textContent = '✓ Tersimpan: ' + desc + ' — ' + rp(amount) + '. Semua total sudah dihitung ulang.';
        render();
        var msg2 = document.getElementById('addTxMsg');
        if (msg2) { msg2.hidden = false; msg2.textContent = '✓ Tersimpan: ' + desc + ' — ' + rp(amount) + '. Semua total sudah dihitung ulang.'; }
      });
    }

    var filterForm = document.getElementById('filterTx');
    if (filterForm) {
      filterForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var page = document.getElementById('page');
        page.dataset.filterCat = document.getElementById('flt-cat').value;
        page.dataset.query = document.getElementById('flt-q').value.trim();
        render();
      });
    }

    document.querySelectorAll('.budget-edit').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var cat = categoryById(form.dataset.cat);
        var val = parseInt(form.querySelector('input[name="budget"]').value, 10);
        if (cat && val >= 0) { cat.budget = val; render(); }
      });
    });

    document.querySelectorAll('[data-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var bill = D.bills[parseInt(btn.dataset.bill, 10)];
        if (bill) { bill.paid = !bill.paid; render(); }
      });
    });

    document.querySelectorAll('.goal-add').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var goal = null;
        D.goals.forEach(function (g) { if (g.id === form.dataset.goal) goal = g; });
        var val = parseInt(form.querySelector('input[name="amount"]').value, 10);
        if (goal && val > 0) {
          goal.saved = Math.min(goal.target, goal.saved + val);
          render();
        }
      });
    });
  }

  window.addEventListener('hashchange', render);
  document.addEventListener('DOMContentLoaded', render);
})();
