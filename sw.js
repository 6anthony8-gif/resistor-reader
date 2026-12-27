// Keeps a copy of the app on the phone so it opens without internet.
// Online, it always tries for the newest version first.
const CACHE='resistor-reader';
const FILES=['./','howto.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=u.origin+(u.pathname.endsWith('/index.html')?u.pathname.slice(0,-10):u.pathname);
  const saved=()=>caches.open(CACHE).then(c=>c.match(key));
  const fresh=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(key,r.clone())}return r});
  e.waitUntil(fresh.catch(()=>{}));
  // on a very weak signal, use the saved copy after 3 seconds
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(saved).then(r=>r||fresh);
  e.respondWith(Promise.race([fresh,slow]).catch(async()=>await saved()||Response.error()))});
