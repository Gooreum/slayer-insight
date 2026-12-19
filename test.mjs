import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const nodes={},ctx=vm.createContext({URL,innerWidth:390,Option:class{},document:{getElementById:id=>nodes[id]??={value:'',add(){},scrollIntoView(){}}}});
const run=s=>vm.runInContext(s,ctx);
ctx.records=JSON.parse(fs.readFileSync('data/reviews.json'));
ctx.releases=JSON.parse(fs.readFileSync('data/releases.json'));
for(let f of ['engine','dashboard','brief','live','app'])run(fs.readFileSync(f+'.js','utf8').split('start().then')[0]);
ctx.community=JSON.parse(fs.readFileSync('data/community.json'));
ctx.bundle=JSON.parse(fs.readFileSync('data/brief.json'));
run('var data=normalize(records);verify(data);evidence=joinEvidence(bundle,records);cases=bundle.issues;page=6;render()');
assert.equal(run('Object.keys(evidence).length'),42);
assert.equal(run('Object.values(evidence).filter(r=>r.rid).length'),34);
assert(nodes.view.innerHTML.includes('6건 중 5건'));
assert.throws(()=>run('joinEvidence({...bundle, entries:{}},records)'));
for(let i=0;i<8;i++){
 run('chosen='+i+';drawBrief()');
 assert(nodes.view.innerHTML.includes(ctx.bundle.issues[i].action));
 assert(run('issueText(cases[chosen])').includes('https://'));
}
for(const [i,os,n] of [[1,'Android',236],[2,'iOS',20]]){
 run('go(6);switchOS('+i+')');
 assert.equal(run('cases[chosen].area'),os);
 assert(nodes.view.innerHTML.includes('공통 기획'));
 run('go(4)');assert.equal(run('rows.length'),n);
 assert.equal(nodes.view.innerHTML.includes('출시 전후 리뷰'),i===2);
 assert.equal(nodes.view.innerHTML.includes('버전별 리뷰'),i===1);
}
run('switchOS(0);go(3)');
for(let [days,n,low] of [[7,17,6],[30,76,18],[90,256,57]]){
 nodes.year.value=String(days);run('render()');assert.equal(run('rows.length'),n);assert.equal(run('count(rows,2)'),low)
}
nodes.year.value='';
assert.throws(()=>run('normalize([...records,records[0]])'));
for(const d of ['2026-09-21','2026-12-21','12-17','2026-11-31'])assert.throws(()=>run('normalize([["play","kr","'+d+'",5,"a","",[]]])'));

for(let i=0;i<6;i++){run('go('+i+')');assert(nodes.view.innerHTML.length>100)}
for(let releaseIndex=0;releaseIndex<6;releaseIndex++){
 for(let span of [3,7,14]){
 run('releaseIndex='+releaseIndex+';span='+span+';go(4)');
 assert(!nodes.view.innerHTML.includes('NaN'));
 }}
run('answer("성장 정체")');assert(nodes.reply.innerHTML.includes("검색 근거"));
assert.throws(()=>run('verify([...data,data[0]])'));

assert.equal(run('data.length'),256);

for(const m of ['',...run('Object.keys(markets)')]){
 for(const r of ['','0','1','2']){
 nodes.market.value=m; nodes.tone.value=r;
 run('active=scope=-1;page=0;render()');
 assert(run('groups.reduce((sum,g)=>sum+g.a.length,0)===rows.length'));
 if(run('rows.length && active!==5')){
 assert(nodes.view.innerHTML.includes('지역·언어별 주제 분포'));
 run('go(1,active)');
 assert.equal(nodes.view.innerHTML.split('<section>').length-1,run('rows.filter(x=>x.t===active).length'));
 run('go(2)');
 assert(nodes.view.innerHTML.includes('실험 계획서'));
 }
 }
}
run('reset();cell("kr",3)');
assert(nodes.view.innerHTML.includes('성장'));
run('go(2)');
nodes.base.value='5';nodes.trial.value='3';nodes.size.value='1000';run('calc()');
assert(nodes.out.innerHTML.includes('20명 감소'));
run('reset()');nodes.q.value='zzzz';nodes.q.oninput();
assert(nodes.view.innerHTML.includes('없습니다'));
console.log('36 filter combinations, evidence navigation, calculator and empty search passed');
ctx.liveFixture={isolated:true,checked:'2026-12-20T01:00+09:00',analyzed:'2026-12-20T01:10+09:00',run:'123',model:'test',status:{Reddit:'403'},docs:['play.google.com','apps.apple.com','gall.dcinside.com'].map((h,i)=>({src:['Android','iOS','디시인사이드'][i],star:i===2?null:1,date:'2026-12-19T04:00:00+09:00',url:'https://'+h,excerpt:'<img onerror=alert(1)>'})),issues:['Android','iOS','커뮤니티'].map((area,id)=>({area,id,problem:area+' 점검',fact:'관찰',check:'재현',action:'제안',metric:'지표'}))};
run('feed=validateFeed(liveFixture);go(7)');
assert(!nodes.view.innerHTML.includes('<img'));
assert(nodes.view.innerHTML.includes('커뮤니티 점검'));
run('switchOS(2)');
assert(nodes.view.innerHTML.includes('iOS 점검')&&!nodes.view.innerHTML.includes('Android 점검'));
ctx.liveFixture.issues[0].id=2;
assert.throws(()=>run('validateFeed(liveFixture)'));
ctx.liveFixture.issues[0].id=0;
ctx.liveFixture.docs[0].url='javascript:alert(1)';
assert.throws(()=>run('validateFeed(liveFixture)'));
console.log('Live source validation, escaping and OS filtering passed');
assert(run("reviewProposal({fact:'단정'},{excerpt:'온라인방치 필수임?'}).fact.includes('질문')"));
assert(run("reviewProposal({},{excerpt:'update all the time?'}).guide"));
