'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const A=require('../kora-routing-v1/route-core.js'),O='https://abdulfet.github.io';
const both={warehouse:true,master:true};
test('exact independent old paths and exact-case same-origin proposed targets',()=>{
 for(const p of ['/coca-stock-master','/coca-stock-master/','/coca-stock-master/index.html']){
  const r=A.resolve(O+p,both);assert.equal(r.kind,'warehouse');assert.equal(r.destination,O+'/kora-stock-warehouse/');
 }
 for(const p of ['/kora-stock','/kora-stock/','/kora-stock/index.html','/kora-stock/auth-onboarding.html']){
  const r=A.resolve(O+p,both);assert.equal(r.kind,'master');assert.equal(r.destination,O+'/Kora-Stock-master/');
 }
});
test('default-off and independent verification flags: no destination until explicitly enabled',()=>{
 assert.equal(A.resolve(O+'/coca-stock-master/').destination,null);
 assert.equal(A.resolve(O+'/kora-stock/',{warehouse:true,master:false}).destination,null);
 assert.equal(A.resolve(O+'/coca-stock-master/',{warehouse:true,master:false}).destination,O+'/kora-stock-warehouse/');
 assert.equal(A.resolve(O+'/coca-stock-master/',{warehouse:'true',master:true}).destination,null);
 assert.equal(A.resolve(O+'/kora-stock/',null).destination,null);
 const w={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../kora-routing-v1/config.js'),'utf8'),{window:w});
 for(const kind of ['warehouse','master'])assert.equal(typeof w.KORA_ROOT_ROUTE_READY[kind],'boolean');
 const approved=JSON.parse(fs.readFileSync(path.join(__dirname,'../retirement/approval.json'),'utf8'));
 for(const kind of ['warehouse','master']){assert.equal(typeof approved[kind],'boolean');if(approved[kind])assert.equal(w.KORA_ROOT_ROUTE_READY[kind],true,'retirement requires verified route: '+kind);}
});
test('Warehouse preserves single validated org code only, never OAuth or redirects',()=>{
 const r=A.resolve(O+'/coca-stock-master/?org=Acme-01&code=PRIVATE&token=PRIVATE&access_token=PRIVATE&ref=BAD&item=BAD&invite=BAD&redirect=https://evil.example#refresh_token=PRIVATE',both);
 assert.equal(r.destination,O+'/kora-stock-warehouse/?org=ACME-01');
 assert.equal(r.cleanPath,'/coca-stock-master/?org=ACME-01');
 for(const query of ['org=SYSTEM','org=%3Cscript%3E','org=a','org=A'.repeat(40),'org=abc&org=def','org=abc%2Fdef','org=abc%26code%3Dsecret']){
  assert.equal(A.resolve(O+'/coca-stock-master/?'+query,both).destination,O+'/kora-stock-warehouse/');
 }
});
test('Exact Warehouse recovery is recognized, scrubbed, never forwarded or treated as ordinary launch',()=>{
 const r=A.resolve(O+'/coca-stock-master/?org=acme-1&code=PRIVATE#recovery',both);
 assert.equal(r.recovery,true);assert.equal(r.cleanPath,'/coca-stock-master/?org=ACME-1');assert.equal(r.destination,null);
 for(const u of [O+'/kora-stock/#recovery',O+'/coca-stock-master/#recovery%26access_token=PRIVATE',O+'/coca-stock-master/#access_token=PRIVATE'])assert.equal(A.resolve(u,both).recovery,false);
});
test('Master preserves validated referral plus optional listing only, never auth/invite/hash',()=>{
 const r=A.resolve(O+'/kora-stock/auth-onboarding.html?ref=BRK-001&item=item_1&invite=ABC123&code=PRIVATE&sb_flow_id=PRIVATE&org=OTHER&redirect=https://evil.example#access_token=PRIVATE',both);
 assert.equal(r.destination,O+'/Kora-Stock-master/?ref=BRK-001&item=item_1');
 assert.equal(r.cleanPath,'/kora-stock/auth-onboarding.html?ref=BRK-001&item=item_1');
 for(const query of ['ref=%3Cscript%3E&item=thing','item=thing','ref=ok&ref=duplicate&item=abc','ref=bad%2Fslash&item=ok','code=abc&refresh_token=abc','invite=123456']){
  assert.equal(A.resolve(O+'/kora-stock/?'+query,both).destination,O+'/Kora-Stock-master/');
 }
 assert.equal(A.resolve(O+'/kora-stock/?ref=ref_1&item=invalid%2Fvalue',both).destination,O+'/Kora-Stock-master/?ref=ref_1');
});
test('neutral root/verification, unknown path, wrong origin, lookalike and external destination never resolve',()=>{
 for(const u of [O+'/',O+'/kora-route-verification.html',O+'/404.html',O+'/kora-stock/extra',O+'/Kora-Stock-master/',O+'/kora-stock-warehouse/',O+'/KORA-STOCK/',O+'/kora-stock%2f',O+'/kora-stock-old/', 'https://evil.example/kora-stock/','https://abdulfet.github.io.evil.example/kora-stock/','https://user:pass@abdulfet.github.io/kora-stock/','http://abdulfet.github.io/kora-stock/','javascript:alert(1)']) assert.equal(A.resolve(u,both).destination,null,u);
 assert.equal(A.resolve(O+'/?code=PRIVATE#access_token=PRIVATE',both).cleanPath,'/');
});
test('runtime code contains no automatic destination navigation, network API, login or persistent storage mutation',()=>{
 for(const name of ['route-core.js','route-ui.js','config.js']){
  const source=fs.readFileSync(path.join(__dirname,'../kora-routing-v1',name),'utf8');
  // Strip comments before checking executable code.
  const code=source.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').filter(x=>!x.trim().startsWith('//')).join('\n');
  assert.doesNotMatch(code,/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|caches)\s*(?:\(|\.|\[)|navigator\.serviceWorker|location\.(?:assign|replace|reload)\s*\(|location\.href\s*=/);
 }
 const verification=JSON.parse(fs.readFileSync(path.join(__dirname,'../kora-route-verification.json'),'utf8'));
 assert.equal(verification.protocol,'kora-pages-root-routing-v1');assert.equal(verification.not_app_deployment_proof,true);
});
