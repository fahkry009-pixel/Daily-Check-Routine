// Naikkan V setiap kali file aplikasi berubah agar cache lama diganti.
const V='dailyflow-v1',A=['./','index.html','manifest.json','css/style.css','js/app.js','js/database.js','js/routines.js','assets/icons/icon-192.png','assets/icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return; // CDN/pihak ketiga tidak di-cache
  e.respondWith(caches.match(r).then(c=>c||fetch(r).catch(()=>r.mode==='navigate'?caches.match('index.html'):Response.error())));});
