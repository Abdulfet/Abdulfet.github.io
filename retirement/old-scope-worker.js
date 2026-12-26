// Review-only retirement worker for the exact old Pages project scope.
// Stage only at the old path after its owner-approved cutover, never at origin root.
// No access to CacheStorage, IndexedDB, cookies or localStorage.
'use strict';
const scope = new URL(self.registration.scope);
const old = new Map([
  ['/coca-stock-master/', ['','index.html']],
  ['/kora-stock/', ['','index.html','auth-onboarding.html']]
]);
const paths = old.get(scope.pathname);
const active = !!paths && scope.origin === 'https://abdulfet.github.io';
const NAV = new Set((paths || []).map(p => new URL(p,scope).pathname));
const ASSETS = new Map([
 ['/kora-routing-v1/config.js', /^application\/(javascript|x-javascript)\b|^text\/javascript\b/i],
 ['/kora-routing-v1/route-core.js', /^application\/(javascript|x-javascript)\b|^text\/javascript\b/i],
 ['/kora-routing-v1/route-ui.js', /^application\/(javascript|x-javascript)\b|^text\/javascript\b/i],
 ['/kora-routing-v1/site.css', /^text\/css\b/i],
]);
const msg = '<!doctype html><html lang="am"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KoraStock address recovery</title><main><h1>የአድራሻ ለውጥ / Address transition</h1><p>አሮጌውን አፕ ወይም ዳታ አያጥፉ። ኢንተርኔት ሲኖር የተረጋገጠውን አድራሻ ይክፈቱ። ያልተላኩ ሰነዶች ካሉ አስተዳዳሪዎን ያነጋግሩ።</p><p>Do not uninstall or clear saved data. Reconnect to open the verified address. If pending work exists, contact your administrator; never re-enter documents.</p></main></html>';
function neutral() {return new Response(msg,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':"default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'","x-content-type-options":"nosniff"}});}
function blocked() {return new Response('',{status:503,statusText:'Old workspace retired',headers:{'cache-control':'no-store'}});}
const publicGet=(url)=>fetch(url,{method:'GET',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'});
if(active) {
  self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
  self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
  self.addEventListener('fetch',e=>{
    const r=e.request,u=new URL(r.url);
    // Only old-scope GET navigations can render the bridge. Cross-origin, dynamic,
    // old app assets and writes from controlled obsolete pages are not forwarded.
    if(r.method!=='GET' || u.origin!==scope.origin){e.respondWith(Promise.resolve(blocked()));return;}
    if(r.mode==='navigate'){
      if(!NAV.has(u.pathname)){e.respondWith(Promise.resolve(neutral()));return;}
      e.respondWith((async()=>{
       try{
         const res=await publicGet(u.href);
         if(!res.ok||res.redirected||!/^text\/html\b/i.test(res.headers.get('content-type')||''))return neutral();
         const body=await res.clone().text();
         // Reject cached or live operational shells, arbitrary documents or a missing bridge.
         if(!body.includes('id="route-root"')||!body.includes('/kora-routing-v1/route-core.js')||!body.includes('This page is not a login or operational app.'))return neutral();
         return res;
       }catch{return neutral();}
      })());
      return;
    }
    if(ASSETS.has(u.pathname)&&!u.search){
      e.respondWith((async()=>{try{const res=await publicGet(u.href);return res.ok&&!res.redirected&&ASSETS.get(u.pathname).test(res.headers.get('content-type')||'')?res:blocked()}catch{return blocked()}})());
      return;
    }
    e.respondWith(Promise.resolve(blocked()));
  });
}
