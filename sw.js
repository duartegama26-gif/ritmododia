// Ritmo: abre sem internet. Cada página só mexe no próprio cache.
const PRE='ritmo-',CACHE=PRE+'4ed69d6dac',ARQ=["./", "borboleta.png", "nuvem-5ea83149.js", "cormorant.woff2", "fundo.jpg", "icone-180.png", "icone-192.png", "icone-512.png", "icone-mascara.png", "manifest.webmanifest", "mulish.woff2", "garamond-500.woff2", "garamond-600.woff2", "vibes.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ.map(a=>new Request(a,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!=CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!='GET'||new URL(q.url).origin!=location.origin)return;
  if(/\/(sobre|privacidade|termos)\//.test(new URL(q.url).pathname)&&q.mode=='navigate')return;
  if(q.mode=='navigate'){
    // página: internet primeiro, para receber correções; sem internet ou com rede lenta, a cópia guardada
    const guardada=()=>caches.open(CACHE).then(c=>c.match('./'));
    e.respondWith((async()=>{
      const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),4000);
      try{const r=await fetch(q.url,{cache:'no-cache',signal:ctl.signal});clearTimeout(t);if(r.ok)return r;return await guardada()||r}
      catch(x){clearTimeout(t);return await guardada()||Response.error()}
    })());return}
  e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true})).then(r=>r||fetch(q)));
});
