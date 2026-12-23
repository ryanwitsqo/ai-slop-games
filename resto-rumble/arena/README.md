# Resto Rumble (dulu Sambal Skies)

Buka index.html bersama semua file di folder ini. Untuk web hosting statis, taruh isi folder di root (termasuk folder art/). Versi satu file dibuat dengan `node work/finish-arena.cjs` dari folder proyek.

## Lobi
2–6 pemain, lokal atau online. Mode semua lawan semua atau tim (Merah lawan Biru, jumlah harus sama, sampai 3 lawan 3). 10 karakter dan 5 map, dua-duanya bisa acak. Karakter tidak boleh kembar, kecuali beda tim. Arena normal 1600x800, arena besar 2240x960 (atur di SIZES). Darah 200 (HPMAX), Heal +40. Online: host memilih mode dan map (tombol Map & Mode), klik karakter = pilih sekaligus ready. Kalau semua siap, hitungan 10 detik jalan (WAIT di net.js); host bisa START lebih cepat, menahan hitungan, atau mengeluarkan pemain. Kursor karakter tiap pemain terlihat semua orang. Status di panel karakter (STATS) diukur dari kode game: setelah mengubah game.js jalankan `node work/ukur-status.cjs`, tes akan gagal kalau lupa. Host mengubah aturan berarti semua Ready batal. Hasil undian ditentukan host satu kali.

## Jaringan
Live di https://sambal-skies.vercel.app (bisa jadi masih versi sebelumnya, cek tanggal deploy). Bukan P2P. Pesan lewat tiga server MQTT publik sekaligus (shiftr.io, HiveMQ, EMQX) dan dienkripsi dengan kunci dari kode room. Satu server yang hidup cukup. Server ini gratis dan tanpa jaminan. Game host harus tetap terbuka. Refresh tidak mengeluarkan pemain. Giliran 30 detik, atau 20 detik untuk 5–6 pemain.

## Cara bermain
Kiri/kanan (A/D) bergerak, atas/bawah (W/S) mengubah sudut. Tahan spasi atau tombol tembak untuk mengisi tenaga, lepas untuk menembak, Escape batal. Bensin 70 per giliran, menanjak lebih boros. Kemiringan tanah ikut mengubah sudut tembak. Tiap senjata punya rentang sudut, berat peluru, dan pengaruh angin sendiri. Damage naik sampai 1,5x untuk tembakan jauh dan sudut tinggi, turun 15% kalau dempet. Teman setim kena setengah damage. Giliran tim selalu bergantian walau jumlah yang hidup beda. Jatuh berarti KO. Senjata tidak punya setelan: pemain cuma mengatur sudut dan tenaga. Kamera mengunci peluru sampai meledak, menahan 0,7 detik di titik ledakan, lalu ke pemain yang giliran. Geser layar atau klik peta kecil untuk melihat-lihat; kamera kembali saat pemain bergerak, membidik, klik dua kali, atau giliran berganti.

## Nama, chat, emote
Nama maksimal 12 huruf, tersimpan di browser. Chat ada di room online, di lobi dan saat main. Pesan dienkripsi seperti data lain dan tidak disimpan, jadi yang baru masuk tidak melihat chat lama. Teks selalu dipasang sebagai teks biasa, bukan HTML.

## SS dan item
Ultimate tidak pernah sekadar tembakan normal yang dibesarkan. Peluru pertamanya hanya menandai titik, lalu `ultimate()` (Olin: `bills()`) di game.js menghitung semua kejadian: `blasts` (dengan `who` = kena satu pemain, `move` = memindahkan pemain, `hole` = lubang khusus atau `null`), dan `fx` untuk digambar `ultfx()` di view.js. Entri `G.holes` berisi empat angka `[x,y,tinggi,4]` berarti duri es yang tumbuh, bukan lubang. Gambar ultimate opsional: taruh `art/efek/ult-<nama>.webp` lalu tambah namanya di `ULTON`.

Kesulitan (`STAR`) menilai susahnya PERFECT, bukan kekuatan. Patokan balancing: bintang satu stabil dengan damage maksimal lebih rendah, bintang tiga gampang meleset tapi PERFECT-nya paling sakit.

Suara dari `art/audio` (CC0, daftar sumber di `art/audio/SUMBER.md`) lewat `play()` dan `music()`, semuanya melewati `out()` (pengeras + pembatas) di view.js. Kalau file belum termuat, bunyi buatan kode yang dipakai. Tombol Sound: semua, tanpa musik, mati. Ledakan memakai desis, karena nada di bawah 150 Hz hampir tidak keluar di speaker kecil.

Meteran SS terisi dari memberi damage (60%), menerima damage (70%), dan 8 tiap giliran. Penuh berarti bisa tekan Q atau tombol SS, lalu tembak. Bawa 2 item: Double, Teleport, Shield, Heal. Sekali pakai, satu per giliran. SS tidak bisa digabung dengan Double atau Teleport. Satu giliran maksimal 90 damage per pemain. Animasi pembuka, ledakan SS, dan ikon item berasal dari Sambal-Art/ss/, dikecilkan ke art/ss/ (strip dalam WebP). Kilatan laras, ledakan biasa, peluru SS, dan partikel per karakter berasal dari Sambal-Art/efek/, disimpan di art/efek/.

## Sudden death dan layar menang
- Sudden death mulai di giliran `sdAt(G)`: 8 giliran per orang kalau berdua, 6 untuk 3-4 orang, 4 untuk 5-6 orang. Damage 1,5x, dan pemain kebakar di awal gilirannya (50, naik 25 tiap putaran, maksimal 150). Api menyisakan 1 HP.
- Skor tiap pemain ada di `G.st`, urutannya di `NOL` (game.js). Gelar di `GELAR` (view.js). Jumlah menang per room ada di kursi (`m[6]`), hanya host yang menambah.
- Gambar dari `art/final` dipakai kalau namanya sudah masuk daftar `FINAL` di view.js. Tanpa itu digambar dari kode. Gambar layar menang dipasang lewat gaya di index.html.

## Skala damage dan rasa pukulan
- HP 1.000. Angka damage di kode senjata ditulis dalam satuan kecil, lalu dikali `SKALA` (5) saat meledak. PERFECT mulai 300 (`BIG`), satu tembakan 50 sampai 450.
- Efek pukulan (bar dua lapis, jeda PERFECT, guncangan, slow motion KO penutup) ada di `stage`, `frameOf`, dan `barFx` di view.js. Tidak memengaruhi hasil. Mati sendiri kalau perangkat meminta gerakan dikurangi.
- Skor DMG menghitung HP yang benar-benar hilang, Best menghitung angka tembakan penuh.

## Spawn, map, dan daftar room
- `spots()` mencoba 160 susunan cermin lalu memilih yang paling renggang, ketinggiannya campur, dan tidak tertutup platform. Acaknya bilangan bulat supaya sama di semua browser.
- Platform tiap map ada di `MAPS[].fly`, satuan 960 x 500, dicerminkan. 5-6 pemain selalu pakai map besar (`crowd`).
- Pilar batu (`MAPS[].rock`, jarak dari tengah 0..1) tidak bisa hancur (nilai 5 di peta tanah). Pemain selalu muncul di atasnya. Di antara pilar tanah tetap tipis.
- `walk` menaiki undakan sampai `STEP`, `slope` menelusuri permukaan sampai `TILT` derajat. Di layar mobil meluncur halus lewat `glide`.
- Host Public mengumumkan room tiap 3 detik di satu topik bersama (`shout`), menu online mendengarkan (`roam`, `listed`). Room hilang dari daftar 11 detik setelah pengumuman terakhir. Daftarnya terbuka untuk umum. Private hanya lewat kode.

## Senjata
Tiap senjata harus bisa dikenali dari geraknya saja: Oyen menerkam dari puncak, Bebek pecah tiga lalu bertemu lagi, Kapi menyedot (dorongan negatif), Bubu bergelombang, Mochi melompat tiga kali, Volt menyambar tegak, Pandan menyelam lalu menyembul, Lulu melayang, Olin menjatuhkan bon, Kang Uru bumerang. Pemain hanya mengatur sudut dan tenaga.
STATS (bar) dan DEMO (preview tembakan) diukur dari simulasi asli. Setiap mengubah game.js jalankan `node work/ukur-status.cjs`. Balancing dicek dengan turnamen bot: `sh work/duel.sh arena/game.js 6`.

Bumerang Kang Uru dibentuk angin dan sudut: angin lawan mempercepat dan mempertajam belokan, angin searah membuatnya terbawa. Aturan angin satu untuk semua (`blow` di game.js): hampir nol selagi momentum tembakan masih ada, lalu menguat seiring laju jatuh, dikali sifat peluru (berat, ringan). Sudut rendah jadi zona aman, ditandai hijau di busur bidik. Peran angin lain: Lulu makin tinggi makin terbawa, pecahan Bebek merapat (lawan) atau menyebar (searah), lompatan Mochi memendek atau memanjang, bon Olin jatuh miring. Reaksi kena (RX, TINT, react di view.js) beda per senjata dan hanya tampilan. Gambarnya di art/kena (8 frame), lobi dan stiker Olin di art/lobi, cipratan Pandan dan sarden menerkam di art/efek.

## File
game.js: fisika, map, senjata. maps.js: bentuk tekstur pijakan. view.js: gambar, animasi, suara. net.js: lobi dan koneksi. art/: aset yang sudah dikecilkan dari Sambal-Art/. 0–11.png di folder ini adalah aset lama dan tidak dipakai lagi. Uji logika: `node test.cjs` (simulasi, tanpa browser atau koneksi sungguhan).

Reconnect: kursi dicatat di localStorage. Yang menutup tab lalu membuka link lagi mengambil kursi lamanya (lihat reclaim di net.js); pindah browser dikenali dari nama yang sama. Host yang membuka link-nya lagi melanjutkan sebagai host. Koneksi yang diam disambung ulang lewat ping.


## Karakter berikutnya
Mekanik nomor 10 (donat gelinding, Momo) dan 11 (sumpit silang, Udon) sudah ada di simulate() di game.js dan diuji, tapi belum bisa dipilih karena gambarnya belum ada. Untuk menyalakan: taruh gambar di art/ (heroes/27-35, pilot, hurt, flight, efek, ss), tambah baris di heroes dan SS, lengkapi HIGH, GUN, sfx, dan skala peluru di view.js, lalu ukur PX/PY dari gambarnya. Permintaan gambarnya di PROMPT-CHATGPT-KARAKTER-BARU.md.

## Angin dan cuaca

Angin dan cuaca bertahan satu babak (`lap` di game.js): dua giliran per pemain untuk 2-3 pemain, satu giliran per pemain untuk 4-6. Tiap babak angin bergeser 1 sampai 3. Babak cerah dan babak cuaca bergantian, dan cuaca berikutnya sudah diramalkan selama babak cerah.

- Tornado: peluru yang masuk dari luar pilar memantul dua kali di dalamnya, lalu keluar dengan arah semula. Kalau sedang naik jatuhnya lebih jauh, kalau sedang turun lebih dekat.
- Force: peluru yang masuk dari luar pilar damage-nya naik 30%.
- Thor: satu laser (60 damage) menyusul di ledakan pertama tiap tembakan.
- Moon: HP pulih 40 tiap mulai giliran. Tidak muncul saat sudden death.

Semua dihitung dari seed dan nomor giliran (`wind`, `weather`), jadi tidak ada data tambahan yang dikirim. Cek per cuaca dengan bot: `CUACA=0..3` atau `CERAH=1` di depan `sh work/duel.sh`.
