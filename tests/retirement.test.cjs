'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {plan,assets}=require('../scripts/stage-site.cjs');
const off={warehouse:false,master:false},on={warehouse:true,master:true};
test('independent retirement requires verified destination and explicit flag',()=>{
 assert.deepEqual(plan(off,off),[]);
 assert.deepEqual(plan(off,on),[]);
 assert.deepEqual(plan({warehouse:true,master:false},on),['coca-stock-master/sw.js']);
 assert.deepEqual(plan({warehouse:false,master:true},on),['kora-stock/sw.js']);
 assert.throws(()=>plan({warehouse:true,master:false},off));
 assert.throws(()=>plan({warehouse:'true',master:false},on));
 assert(!assets.some(x=>x.endsWith('sw.js')));
});
test('worker is limited to old exact scopes, no storage cleanup, no arbitrary network requests',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../retirement/old-scope-worker.js'),'utf8');
 assert.match(source,/scope\.origin === 'https:\/\/abdulfet\.github\.io'/);
 assert.match(source,/\['\/coca-stock-master\/'/);assert.match(source,/\['\/kora-stock\/'/);
 assert.match(source,/credentials:'omit',redirect:'error'/);
 assert.match(source,/r\.method!=='GET' \|\| u\.origin!==scope\.origin/);
 const executable=source.split('\n').filter(line=>!line.trim().startsWith('//')).join('\n');
 assert.doesNotMatch(executable,/\b(?:localStorage|sessionStorage|indexedDB|caches)\s*(?:\.|\[|\()/);
 assert.doesNotMatch(source,/\bunregister\s*\(/);
});
