const CACHE='artokulo-v24', SHELL=['./','index.html','config.js','ui.js','js/api.js','js/storage.js','manifest.webmanifest','css/variables.css','css/app.css','js/list.js','js/pwa.js','js/final.js','js/overview.js','js/tour.js','js/ux.js','js/extra18.js','js/v21.js','js/v22.js','js/modules/akses.js','js/modules/scan.js','js/modules/extra.js','icons/192.png','icons/512.png'];
const CDN=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x))))));
// Aset aplikasi: selalu dari paket versi yang sama (tidak tercampur). CDN: stale-while-revalidate. POST tidak di-cache.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url), own=u.origin===location.origin;
  if(e.request.method!=='GET' || (!own && !CDN.includes(u.hostname))) return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:own});
    if(own) return hit || fetch(e.request);
    const net=fetch(e.request).then(r=>{ if(r.ok||r.type==='opaque') c.put(e.request,r.clone()); return r; });
    if(hit){ e.waitUntil(net.catch(()=>{})); return hit; }
    return net;
  }));
});
