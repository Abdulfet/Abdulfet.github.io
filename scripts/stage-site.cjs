'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'_site');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const copy=p=>{const dest=path.join(out,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,p),dest);};
const assets=['.nojekyll','index.html','404.html','kora-route-verification.html','kora-route-verification.json','coca-stock-master/index.html','kora-stock/index.html','kora-stock/auth-onboarding.html','kora-routing-v1/config.js','kora-routing-v1/route-core.js','kora-routing-v1/route-ui.js','kora-routing-v1/site.css','.well-known/assetlinks.json','korastock-mobile-auth/google.html'];
function plan(approval,ready){
 const workerPaths=[];
 for(const [kind,old] of [['warehouse','coca-stock-master'],['master','kora-stock']]){
  if(typeof approval?.[kind]!=='boolean'||typeof ready?.[kind]!=='boolean')throw Error('Invalid independent cutover flags: '+kind);
  if(approval[kind]&&!ready[kind])throw Error('Cannot stage retirement until the corresponding destination is verified: '+kind);
  if(approval[kind])workerPaths.push(old+'/sw.js');
 }
 return workerPaths;
}
if(require.main===module){
 const w={};vm.runInNewContext(read('kora-routing-v1/config.js'),{window:w});
 const approval=JSON.parse(read('retirement/approval.json'));
 const workers=plan(approval,w.KORA_ROOT_ROUTE_READY);
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});assets.forEach(copy);
 for(const worker of workers){const f=path.join(out,worker);fs.mkdirSync(path.dirname(f),{recursive:true});fs.copyFileSync(path.join(root,'retirement/old-scope-worker.js'),f);}
 console.log('Staged explicit static allowlist; retirement workers:',workers.length);
}
module.exports={plan,assets};
