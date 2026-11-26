# Dompet Keluarga — Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=h379tqrk)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/karmilanerila/best-household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=h379tqrk)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/karmilanerila/best-household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=h379tqrk)

Situs anggaran rumah tangga statis untuk Keluarga Mahendra, November 2026 — tanpa build step, tanpa jaringan, jalan di desktop dan di HP.

## Yang ada di situs ini

- **Dashboard** — pemasukan Rp 18.500.000, pengeluaran Rp 12.044.000, sisa Rp 6.456.000, tabungan bulan ini Rp 3.000.000, plus peringatan saat kategori melewati anggaran.
- **Transaksi** — 34 transaksi November 2026; tambah transaksi baru, saring per kategori, cari keterangan. Semua total dihitung ulang dari daftar yang sama.
- **Anggaran** — 9 kategori dengan anggaran vs aktual dan bilah progres; anggaran bisa diubah langsung di halaman.
- **Tagihan** — 8 tagihan rutin dengan jatuh tempo dan status lunas; tombol "Tandai lunas" benar-benar mengubah status.
- **Target Tabungan** — 4 target (Dana Darurat, Liburan Keluarga, DP Rumah, Laptop Anak) dengan progres dan form tambah tabungan.
- **Laporan** — grafik pemasukan vs pengeluaran 6 bulan, donat pembagian belanja, dan empat hal yang bisa dipetik bulan ini.

Semua angka di semua halaman berasal dari satu dataset yang sama (`app/data.js`), jadi tidak ada angka yang saling bertentangan.

## Menjalankan

Buka `app/index.html` lewat server statis apa pun, misal:

```sh
cd app && python3 -m http.server 8080
```

Lalu buka http://localhost:8080 — semua halaman dicapai lewat navigasi di atas.

## Struktur

- `main.ts` — program penyerahan (Node 22, stdlib saja): menyalin `app/` dan `screenshots/` ke output lalu menulis `dossier.json`.
- `app/index.html`, `app/style.css` — kerangka dan tampilan.
- `app/data.js` — dataset rumah tangga November 2026.
- `app/charts.js` — grafik SVG (batang bulanan, donat kategori, bilah anggaran).
- `app/app.js` — routing hash, render halaman, dan semua kontrol.
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit, tanpa diubah.
- `screenshots/` — 4 tangkapan layar asli dari situs ini (dashboard, transaksi, anggaran, tampilan HP).

Dibuat untuk kompetisi [Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457?ref=h379tqrk) di make.fun.
