// Injected by the Vite production build. No user data or API responses are cached.
const prefix='vdo-offline-';
const cacheName=prefix+build;
const files=new Set([...assets,'/site.webmanifest','/favicon.svg','/favicon.ico','/favicon-96x96.png',
  '/apple-touch-icon.png','/web-app-manifest-192x192.png','/web-app-manifest-512x512.png']);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  const shell=await fetch('/',{cache:'no-store',credentials:'omit'});
  const html=await shell.clone().text();
  if(!shell.ok||shell.redirected||!assets.some(path=>path.endsWith('.js')&&html.includes(path)))throw Error('Wrong shell');
  await cache.addAll([...files].map(path=>new Request(path,{credentials:'omit',cache:'reload'})));
  await cache.put('/',shell);
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin||url.search||request.headers.has('authorization'))return;
  if(/^\/strada\/(?:[012](?:-lite)?\.car|(?:beads|bark|schist)\.png)$/.test(url.pathname)){
    event.respondWith(caches.open(cacheName).then(async cache=>{
      const hit=await cache.match(request);
      if(hit)return hit;
      const response=await fetch(request);
      if(response.ok)await cache.put(request,response.clone()).catch(()=>{});
      return response;
    }));
  }else if(files.has(url.pathname)){
    event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(url.pathname,{ignoreVary:true}))??fetch(request)));
  }else if(request.mode==='navigate'&&/^\/(?:kham-pha|xem-xe)?\/?$/.test(url.pathname)){
    event.respondWith(fetch(request).catch(async()=>{
      const shell=await (await caches.open(cacheName)).match('/',{ignoreVary:true});
      return shell??Response.error();
    }));
  }
});
