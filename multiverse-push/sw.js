self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let p={};try{p=e.data?.json()||{}}catch{};const n=p.notification||p;const title=typeof n.title==='string'&&n.title?n.title:'Burn';const body=typeof n.body==='string'&&n.body?n.body:'你收到了一条新消息，请打开 Burn 查看。';e.waitUntil(self.registration.showNotification(title,{body,icon:new URL('./wood-pixel-v4-512.png',self.registration.scope).href,tag:typeof n.tag==='string'?n.tag:'burn-message'}));});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const target=new URL('./open-burn.html',self.registration.scope).href;
    const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of all){
      if(c.url.startsWith(self.registration.scope)){
        try{const next=await c.navigate(target);if(next){await next.focus();return;}}catch{}
      }
    }
    await self.clients.openWindow(target);
  })());
});

/* Local appearance assets only: never intercept app, login or push requests. */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url),scope=new URL(self.registration.scope);
  if(url.origin!==scope.origin)return;
  const root=new URL('./__appearance/',scope).pathname;
  if(url.pathname!==root+'icon.png'&&url.pathname!==root+'manifest.webmanifest')return;
  if(!/^\?v=[a-z0-9-]{1,80}$/.test(url.search))return;
  e.respondWith((async()=>{
    const cache=await caches.open('burn-local-appearance-v1');
    const entry=await cache.match(url.href);
    if(entry)return entry;
    const fallback=new URL(url.pathname.endsWith('icon.png')?'./wood-pixel-v4-512.png':'./manifest.webmanifest',scope);
    return fetch(fallback.href,{cache:'no-store'});
  })());
});
