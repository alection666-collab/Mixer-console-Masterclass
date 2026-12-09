const CACHE='console-iq-v57';
const CORE=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./icons/console-iq-mark.svg','./assets/manual/cl5/p37-1.png','./assets/manual/cl5/p37-2.png','./assets/manual/cl5/p38-1.png','./assets/manual/cl5/p38-2.png','./assets/manual/cl5/p41-1.png','./assets/manual/cl5/p41-2.png','./assets/manual/cl5/p41-3.png','./assets/manual/cl5/p41-4.png','./assets/manual/cl5/p42-1.png','./assets/manual/cl5/p42-2.png','./assets/manual/cl5/p42-3.png','./assets/manual/cl5/p43-1.png','./assets/manual/cl5/p43-2.png','./assets/manual/cl5/p43-3.png','./assets/manual/cl5/p43-4.png','./assets/manual/cl5/p44-1.png','./assets/manual/cl5/p44-2.png','./assets/manual/cl5/p44-3.png','./assets/manual/cl5/p45-1.png','./assets/manual/cl5/p45-2.png','./assets/manual/cl5/p45-3.png','./assets/manual/cl5/p47-1.png','./assets/manual/cl5/p47-2.png','./assets/manual/cl5/p47-3.png','./assets/manual/cl5/p47-4.png','./assets/manual/cl5/p48-1.png','./assets/manual/cl5/p48-2.png','./assets/manual/cl5/p49-1.png','./assets/manual/cl5/p49-2.png','./assets/manual/cl5/p49-3.png','./assets/manual/cl5/p49-4.png','./assets/manual/cl5/p50-1.png','./assets/manual/cl5/p50-2.png','./assets/manual/cl5/p50-3.png','./manuals/cl5_ru_om_e0.pdf','./manuals/x32%20manual.pdf','./assets/manual/cl5/page-11.png','./assets/manual/cl5/page-12.png','./assets/manual/cl5/page-13.png','./assets/manual/cl5/page-14.png','./assets/manual/cl5/page-15.png','./assets/manual/cl5/page-16.png','./assets/manual/cl5/page-17.png','./assets/manual/cl5/page-18.png','./assets/manual/cl5/page-19.png','./assets/manual/cl5/page-20.png','./assets/manual/cl5/page-21.png','./assets/manual/cl5/page-22.png','./assets/manual/cl5/page-23.png','./assets/manual/cl5/page-24.png','./assets/manual/cl5/page-25.png','./assets/manual/cl5/page-26.png','./assets/manual/cl5/page-27.png','./assets/manual/cl5/page-28.png','./assets/manual/cl5/page-29.png','./assets/manual/cl5/page-30.png','./assets/manual/cl5/page-31.png','./assets/manual/cl5/page-32.png','./assets/manual/cl5/page-33.png','./assets/manual/cl5/page-34.png','./assets/manual/cl5/page-35.png','./assets/manual/cl5/page-36.png','./assets/manual/cl5/page-37.png','./assets/manual/cl5/page-38.png','./assets/manual/cl5/page-39.png','./assets/manual/cl5/page-40.png','./assets/manual/cl5/page-41.png','./assets/manual/cl5/page-42.png','./assets/manual/cl5/page-43.png','./assets/manual/cl5/page-44.png','./assets/manual/cl5/page-45.png','./assets/manual/cl5/page-46.png','./assets/manual/cl5/page-47.png','./assets/manual/cl5/page-48.png','./assets/manual/cl5/page-49.png','./assets/manual/cl5/page-50.png','./assets/manual/cl5/page-51.png','./assets/manual/cl5/page-52.png','./assets/manual/cl5/page-53.png','./assets/manual/cl5/page-54.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 // PDF.js byte-range requests must bypass Cache API: cached full responses break Content-Range offsets.
 if(event.request.headers.has('range')){event.respondWith(fetch(event.request));return;}
 if(event.request.mode==='navigate'||url.pathname.endsWith('/index.html')){
  event.respondWith(fetch(event.request,{cache:'no-store'}).then(response=>{
   if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./index.html',copy));}
   return response;
  }).catch(()=>caches.match('./index.html')));
  return;
 }
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
  if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
  return response;
 }).catch(()=>caches.match('./index.html'))));
});