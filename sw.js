const C='drawit-1',F=['./','index.html','style.css','app.js','keyboard.js','ui.js','features.js','manifest.json','icon-192.png','icon-512.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting()));
self.onactivate=e=>e.waitUntil(clients.claim());
// newest files when online, saved copy when offline
self.onfetch=e=>{if(e.request.method!='GET'||!e.request.url.startsWith(location.origin))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))};
