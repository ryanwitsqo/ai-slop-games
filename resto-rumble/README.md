# Resto Rumble

Game artileri di browser untuk 2 sampai 6 pemain, bisa online lewat kode room atau gantian di satu layar.

Main di sini: https://sambal-skies.vercel.app

## Isi

- `arena/`: game lengkap (HTML, JavaScript, gambar, suara). Tanpa proses build. Penjelasan aturan dan kode ada di `arena/README.md`.
- `work/ukur-status.cjs`: mengukur ulang status karakter setelah aturan di `arena/game.js` berubah.
- `work/duel.sh`: turnamen bot untuk mengecek balancing.
- `work/finish-arena.cjs`: membuat versi satu file HTML.

## Menjalankan di laptop

Semua perintah dijalankan dari folder `resto-rumble`.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory arena
```

Lalu buka http://127.0.0.1:8000.

## Tes

```bash
node arena/test.cjs aturan
```

Setelah mengubah aturan game, jalankan dulu `node work/ukur-status.cjs` dari folder `resto-rumble`.
