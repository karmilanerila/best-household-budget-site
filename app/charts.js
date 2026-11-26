// charts.js — small SVG charts drawn from the household's own figures.
//
// No chart library: every bar and slice is plain SVG built from the data,
// so the charts need no network, no font and no extra file to load.

(function () {
  'use strict';

  var GREEN = '#1f5c46';
  var AMBER = '#e8a13a';
  var RED = '#c0392b';
  var SLICE_COLORS = ['#1f5c46', '#2e7d5b', '#e8a13a', '#d97b29', '#7fb069', '#4a90a4', '#9b7ede', '#c96f4a', '#5b7fa6'];

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function niceMax(value) {
    // Round a chart ceiling up to a friendly number (millions of rupiah).
    var step = 5000000;
    return Math.max(step, Math.ceil(value / step) * step);
  }

  // Grouped bars: income (green) vs expense (amber) per month.
  // months: [{ month, income, expense }]. Returns an SVG string.
  function monthlyBarChart(months, width, height) {
    width = width || 640;
    height = height || 260;
    var padL = 46, padB = 26, padT = 12;
    var plotW = width - padL - 12;
    var plotH = height - padT - padB;
    var max = niceMax(Math.max.apply(null, months.map(function (m) {
      return Math.max(m.income, m.expense);
    })));
    var groupW = plotW / months.length;
    var barW = Math.min(26, (groupW - 18) / 2);
    var parts = [];
    parts.push('<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Grafik pemasukan dan pengeluaran 6 bulan terakhir">');
    for (var g = 1; g <= 4; g++) {
      var y = padT + plotH - (plotH * g / 4);
      parts.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (width - 12) + '" y2="' + y + '" stroke="#e5e0d5" stroke-width="1"/>');
      parts.push('<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#8a8378">' + (max * g / 4 / 1000000) + ' jt</text>');
    }
    months.forEach(function (m, i) {
      var cx = padL + groupW * i + groupW / 2;
      var inH = plotH * m.income / max;
      var outH = plotH * m.expense / max;
      parts.push('<rect x="' + (cx - barW - 2) + '" y="' + (padT + plotH - inH) + '" width="' + barW + '" height="' + inH + '" rx="3" fill="' + GREEN + '"><title>Pemasukan ' + esc(m.month) + ': Rp ' + m.income.toLocaleString('id-ID') + '</title></rect>');
      parts.push('<rect x="' + (cx + 2) + '" y="' + (padT + plotH - outH) + '" width="' + barW + '" height="' + outH + '" rx="3" fill="' + AMBER + '"><title>Pengeluaran ' + esc(m.month) + ': Rp ' + m.expense.toLocaleString('id-ID') + '</title></rect>');
      parts.push('<text x="' + cx + '" y="' + (height - 8) + '" text-anchor="middle" font-size="11" fill="#5c564a">' + esc(m.month) + '</text>');
    });
    parts.push('</svg>');
    return parts.join('');
  }

  // Donut: share of spending per category. slices: [{ name, value }].
  function categoryDonut(slices, size) {
    size = size || 220;
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, stroke = 30;
    var total = slices.reduce(function (s, x) { return s + x.value; }, 0) || 1;
    var circ = 2 * Math.PI * r;
    var offset = 0;
    var parts = [];
    parts.push('<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Pembagian pengeluaran per kategori">');
    parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#efece4" stroke-width="' + stroke + '"/>');
    slices.forEach(function (s, i) {
      var frac = s.value / total;
      var len = frac * circ;
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + SLICE_COLORS[i % SLICE_COLORS.length] + '" stroke-width="' + stroke + '" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"><title>' + esc(s.name) + ': Rp ' + s.value.toLocaleString('id-ID') + ' (' + Math.round(frac * 100) + '%)</title></circle>');
      offset += len;
    });
    parts.push('<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="13" fill="#8a8378">Total belanja</text>');
    parts.push('<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#2b2620">Rp ' + (total / 1000000).toFixed(2).replace('.', ',') + ' jt</text>');
    parts.push('</svg>');
    return parts.join('');
  }

  // A horizontal progress bar for one budget line. pct may exceed 100.
  function budgetBar(pct) {
    var over = pct > 100;
    var fill = Math.min(pct, 100);
    var color = over ? RED : (pct > 85 ? AMBER : GREEN);
    return '<div class="bar" role="img" aria-label="' + pct.toFixed(0) + ' persen dari anggaran">' +
      '<div class="bar-fill" style="width:' + fill.toFixed(1) + '%;background:' + color + '"></div></div>';
  }

  window.BUDGET_CHARTS = {
    monthlyBarChart: monthlyBarChart,
    categoryDonut: categoryDonut,
    budgetBar: budgetBar,
    colors: { green: GREEN, amber: AMBER, red: RED }
  };
})();
