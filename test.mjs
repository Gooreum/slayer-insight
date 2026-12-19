import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const nodes={},ctx=vm.createContext({URL,innerWidth:390,Option:class{},document:{getElementById:id=>nodes[id]??={value:'',add(){},scrollIntoView(){}}}});
const run=s=>vm.runInContext(s,ctx);
ctx.data=JSON.parse(fs.readFileSync('data/reviews.json'));
ctx.releases=JSON.parse(fs.readFileSync('data/releases.json'));
for(let f of ['engine','dashboard','app'])run(fs.readFileSync(f+'.js','utf8').split('start().catch')[0]);
run('verify(data);render()');
for(let i=0;i<6;i++){run('go('+i+')');assert(nodes.view.innerHTML.length>100)}
for(let releaseIndex=0;releaseIndex<6;releaseIndex++){
 for(let span of [3,7,14]){
 run('releaseIndex='+releaseIndex+';span='+span+';go(4)');
 assert(!nodes.view.innerHTML.includes('NaN'));
 }}
run('answer("성장 정체")');assert(nodes.reply.innerHTML.includes("검색 근거"));
assert.throws(()=>run('verify([...data,data[0]])'));

assert.equal(run('data.length'),50);
assert.equal(run('new Set(data.map(x=>x.x)).size'),50);
for(const m of ['',...run('Object.keys(markets)')]){
 for(const r of ['','0','1','2']){
 nodes.market.value=m; nodes.tone.value=r;
 run('active=scope=-1;page=0;render()');
 assert(run('groups.reduce((sum,g)=>sum+g.a.length,0)===rows.length'));
 if(run('rows.length')){
 assert(nodes.view.innerHTML.includes('지역·언어별 주제 분포'));
 run('go(1,active)');
 assert.equal(nodes.view.innerHTML.split('<section>').length-1,run('rows.filter(x=>x.t===active).length'));
 run('go(2)');
 assert(nodes.view.innerHTML.includes('실험 계획서'));
 }
 }
}
run('reset();cell("jp",2)');
assert(nodes.view.innerHTML.includes('광고 재생'));
run('go(2)');
nodes.base.value='5';nodes.trial.value='3';nodes.size.value='1000';run('calc()');
assert(nodes.out.innerHTML.includes('20명 감소'));
run('reset()');nodes.q.value='zzzz';nodes.q.oninput();
assert(nodes.view.innerHTML.includes('없습니다'));
console.log('40 filter combinations, evidence navigation, calculator and empty search passed');
