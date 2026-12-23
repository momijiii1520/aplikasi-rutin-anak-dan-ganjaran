# Rutin Anak Hebat

App rutin harian anak-anak dari Subuh sampai tidur. Setiap ✅ menggerakkan watak anak ke peti harta; bila semua siap, anak main permainan pendek dan pilih ganjaran.

Setiap ✅ memberi 10 bintang. Bintang menaikkan level (10 level, 5 pulau) dan membuka topi untuk watak.

Tiada proses build. Untuk cuba di komputer: `python3 -m http.server`, kemudian buka `http://localhost:8000`.

- `index.html`, `style.css`, `app.js`: paparan dan data
- `world.js`, `models.js`: pulau dan model 3D (three.js dalam `vendor/`)
- `art/`, `icons/`: gambar yang dijana daripada model 3D dengan `node tools/render-art.js`
- `manifest.webmanifest`, `sw.js`: PWA. Naikkan versi `CACHE` dalam `sw.js` setiap kali fail berubah.

## Deploy ke GitHub Pages

Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.

## Data

Di GitHub Pages, nama, gambar dan rekod anak disimpan dalam pelayar peranti itu sahaja (localStorage). Tiada data dihantar ke repo atau pelayan, dan tiada penyegerakan antara peranti.
