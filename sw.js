// Halaman: internet dahulu. Fail lain: simpanan dahulu, dikemas kini di belakang tabir. Naikkan versi CACHE bila fail berubah.
const CACHE = 'rutin-anak-v3';
const FILES = ['./', 'style.css', 'zon.js', 'app.js', 'world.js', 'models.js', 'vendor/three.module.min.js', 'vendor/three.core.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  ...('aiskrim api arnab baju basikal beg beruang bintang buku coklat epal game gigi hadiah kad katak katil kek kucing kunci lencana-0 lencana-1 lencana-2 lencana-3 lencana-4 lencana-tutup mainan makan malam mandi oren pagi penguin pensil petang peti peti-buka pisang pulau-0 pulau-1 pulau-2 pulau-3 pulau-4 roda solat strawberi taman tidur topi-antena topi-koboi topi-mahkota topi-parti topi-reben tv').split(' ').map(n => `art/${n}.webp`)];
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('rutin-anak-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = async (key, res) => {
  if (res.ok || res.type === 'opaque') await (await caches.open(CACHE)).put(key, res.clone());
  return res;
};

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => save('./', res)).catch(() => caches.match('./')));
  } else if (u.origin === location.origin || FONTS.includes(u.hostname)) {
    const net = fetch(r).then(res => save(r, res));
    e.waitUntil(net.catch(() => {}));
    e.respondWith(caches.match(r).then(hit => hit || net));
  }
});
