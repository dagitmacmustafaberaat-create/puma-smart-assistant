const CACHE='stok360-shell-v24';
const SHELL=['./','./index.html','./manifest.json','./icon.svg','./labels.html'];
const REMOTE=[
 'https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js',
 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'
];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);await c.addAll(SHELL);
 for(const url of REMOTE){try{const res=await fetch(url,{mode:'no-cors'});await c.put(url,res)}catch{}}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 const remote=REMOTE.includes(e.request.url);
 if(u.origin!==location.origin&&!remote)return;
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return res}).catch(()=>remote?Response.error():caches.match('./index.html'))));
});