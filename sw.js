/* STEAM testlar: oflayn kesh. Sahifa va savollar avval tarmoqdan olinadi, tarmoq bo'lmasa keshdan. Kitob PDF'lari keshlanmaydi. */
const C='steam-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const netFirst=r=>fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||Promise.reject('offline')));
const cacheFirst=r=>caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    if(/\.pdf$/i.test(u.pathname)||u.pathname.includes('/kitob/'))return;
    if(r.mode==='navigate'||/\.(json|webmanifest|png|js)$/i.test(u.pathname))e.respondWith(netFirst(r));
  }else if(/^(www\.gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)&&!u.pathname.includes('/firestore/')){
    e.respondWith(cacheFirst(r));
  }
});
