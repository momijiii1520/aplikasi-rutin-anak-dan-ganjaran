# Rutin Anak Hebat

App rutin harian anak-anak dari Subuh sampai tidur. Setiap ✅ menggerakkan watak anak ke peti harta; bila semua rutin pagi, Solat Zohor dan makan tengah hari siap, anak main permainan pendek dan pilih satu hadiah harian. Rutin yang dikira boleh diubah oleh ibu bapa.

Setiap ✅ memberi 10 bintang. Bintang menaikkan level (10 level, 5 pulau) dan membuka topi untuk watak.

- **Hari berturut-turut:** setiap 7 hari penuh memberi 100 bintang bonus.
- **Hadiah besar:** ibu bapa tetapkan harga dalam bintang. Menebus tidak menurunkan level.
- **Peperiksaan:** markah bulanan anak sekolah rendah. Hadiah besar mereka ikut purata; anak tadika guna bintang.
- **Backup:** ibu bapa boleh simpan dan pulihkan satu fail penuh, atau eksport rutin dan markah sebagai CSV.
- **Permainan:** tangkap bintang, padan gambar, kira buah, susun hijaiyah. Tahap ikut umur.
- **Waktu solat:** waktu JAKIM melalui [waktusolat.app](https://waktusolat.app), disimpan sebulan untuk kegunaan tanpa internet.

Tiada proses build. Untuk cuba di komputer: `python3 -m http.server`, kemudian buka `http://localhost:8000`.

- `index.html`, `style.css`, `app.js`: paparan dan data
- `zon.js`: zon waktu solat JAKIM
- `world.js`, `models.js`: pulau dan model 3D (three.js dalam `vendor/`)
- `art/`, `icons/`: gambar yang dijana daripada model 3D dengan `node tools/render-art.js`
- `manifest.webmanifest`, `sw.js`: PWA. Wajib naikkan versi `CACHE` dalam `sw.js` setiap kali fail berubah, kalau tidak phone kekal pada versi lama.

## Deploy ke GitHub Pages

Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.

## Data

Di GitHub Pages, nama, gambar dan rekod anak disimpan dalam pelayar peranti itu sahaja (localStorage). Hanya kod zon waktu solat dihantar ke waktusolat.app. Tiada data anak dihantar ke repo atau pelayan, dan tiada penyegerakan antara peranti.
