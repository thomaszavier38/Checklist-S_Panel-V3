const CACHE='kip-sandwich-panel-v7';
const FONTS='kip-fonts-v1';
const FONT_CSS='https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&display=swap';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
async function cacheFonts(){
  try{const c=await caches.open(FONTS);const r=await fetch(FONT_CSS);await c.put(FONT_CSS,r.clone());
    const t=await r.text();const urls=[...t.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1].replace(/['"]/g,''));
    await Promise.all(urls.map(u=>fetch(u).then(x=>c.put(u,x)).catch(()=>{})))}catch(e){}}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>Promise.race([cacheFonts(),new Promise(r=>setTimeout(r,5000))])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE&&n!==FONTS).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(FONTS).then(c=>c.match(e.request.url).then(hit=>hit||fetch(e.request).then(res=>{c.put(e.request.url,res.clone());return res}))));return}
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(res=>{if(!res.ok)throw new Error('bad response');const c=res.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return res}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
