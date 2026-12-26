(function(root){
  'use strict';
  const ORIGIN='https://abdulfet.github.io';
  const routes=Object.freeze({
    warehouse:Object.freeze({paths:Object.freeze(['/coca-stock-master','/coca-stock-master/','/coca-stock-master/index.html']),target:'/kora-stock-warehouse/'}),
    master:Object.freeze({paths:Object.freeze(['/kora-stock','/kora-stock/','/kora-stock/index.html','/kora-stock/auth-onboarding.html']),target:'/Kora-Stock-master/'})
  });
  function one(params,key){
    const matches=params.getAll(key);
    return matches.length===1?matches[0]:null;
  }
  function resolve(input,ready={}){
    let src;
    try{src=new URL(String(input));}catch{return Object.freeze({kind:'unknown',ready:false,destination:null,cleanPath:null});}
    // This root site is specific to the public Pages origin. Never trust a
    // destination, hostname, redirect URL or path supplied in a query.
    if(src.origin!==ORIGIN||src.username||src.password)
      return Object.freeze({kind:'unknown',ready:false,destination:null,cleanPath:null});
    const kind=Object.keys(routes).find(k=>routes[k].paths.includes(src.pathname));
    if(!kind)return Object.freeze({kind:'unknown',ready:false,destination:null,cleanPath:src.pathname});
    const child=routes[kind],dest=new URL(child.target,ORIGIN),clean=new URL(src.pathname,ORIGIN);
    const add=(k,v)=>{dest.searchParams.set(k,v);clean.searchParams.set(k,v);};
    if(kind==='warehouse'){
      const raw=one(src.searchParams,'org');
      const org=raw&&/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/.test(raw)?raw.toUpperCase():'';
      if(org&&org!=='SYSTEM')add('org',org);
    }else{
      const ref=one(src.searchParams,'ref'),item=one(src.searchParams,'item');
      if(ref&&/^[A-Za-z0-9_-]{1,100}$/.test(ref)){
        add('ref',ref);
        if(item&&/^[A-Za-z0-9_-]{1,120}$/.test(item))add('item',item);
      }
    }
    // A route may be active independently of the other. No auth codes, invite
    // tokens, arbitrary queries, fragments or off-origin URLs are returned.
    const verified=ready?.[kind]===true;
    // Recognize only the exact Warehouse recovery intent. Never expose or forward a raw fragment.
    const recovery=kind==='warehouse'&&src.hash==='#recovery';
    return Object.freeze({kind,ready:verified,recovery,
      destination:verified&&!recovery?dest.href:null,cleanPath:clean.pathname+clean.search,
      targetPath:child.target});
  }
  const api=Object.freeze({resolve,ORIGIN,routes});
  root.KoraRootRoute=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
