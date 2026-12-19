import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const nodes={},ctx=vm.createContext({URL,innerWidth:390,Option:class{},document:{getElementById:id=>nodes[id]??={value:'',add(){},scrollIntoView(){}}}});
const run=s=>vm.runInContext(s,ctx);
ctx.records=JSON.parse(fs.readFileSync('data/reviews.json'));
ctx.releases=JSON.parse(fs.readFileSync('data/releases.json'));
for(let f of ['engine','dashboard','brief','reviewed','cafe','members','problems','signals','live','app'])run(fs.readFileSync(f+'.js','utf8').split('start().then')[0]);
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
ctx.liveFixture={isolated:true,checked:'2026-12-20T01:00+09:00',analyzed:'2026-12-20T01:10+09:00',run:'123',model:'test',status:{Reddit:'403'},docs:['play.google.com','apps.apple.com','gall.dcinside.com'].map((h,i)=>({src:['Android','iOS','디시인사이드'][i],star:i===2?null:1,date:'2026-12-19T04:00:00+09:00',url:'https://'+h,excerpt:'<img onerror=alert(1)>'})),audit:{},counts:{Android:1,iOS:1,'디시인사이드':1,Reddit:0},fresh:3};
ctx.liveFixture.docs.forEach((d,i)=>{d.key='d'+i;d.codes=[['A','C'],['A'],['M']][i]});
run('feed=validateFeed(liveFixture);go(7)');
assert(!nodes.view.innerHTML.includes('<img'));
assert.equal(run('rankIssues(feed.docs)[0].score'),8);
assert.equal(run('rankIssues(feed.docs)[0].n'),2);
run('switchOS(2)');
assert(nodes.view.innerHTML.includes('iOS 리뷰 1건 보기'));
ctx.liveFixture.docs[0].codes=[];
assert.throws(()=>run('validateFeed(liveFixture)'));
ctx.liveFixture.docs[0].codes=['A'];
ctx.liveFixture.docs[0].url='javascript:alert(1)';
assert.throws(()=>run('validateFeed(liveFixture)'));
console.log('Coverage, priority, escaping and OS filtering passed');
const naverDoc={key:'post',url:'https://m.cafe.naver.com/slayergear2/307133',src:'네이버 카페',date:'2026-12-16T12:00:00+09:00',title:'공지',codes:['A'],excerpt:'공지 내용',official:true};
ctx.liveFixture.docs[0].url='https://play.google.com';
ctx.liveFixture.cafe={stats:{login:2,old:1,failed:0,partial:0},threads:[{...naverDoc,comments:[1,2].map(n=>({...naverDoc,key:'reply'+n,codes:['D'],excerpt:'터치 불편'}))}]};
run('feed=validateFeed(liveFixture);switchOS(0)');
assert.equal(run('rankIssues(cafeThreads(feed)).length'),1);
assert.equal(run('rankIssues(cafeThreads(feed))[0].k'),'D');
assert.equal(run('rankIssues(cafeThreads(feed))[0].n'),1);
assert(nodes.view.innerHTML.includes('본문 1건과 댓글 2건'));
run('switchOS(1)');assert(!nodes.view.innerHTML.includes('터치 불편'));
ctx.liveFixture.cafe.threads[0].comments[0].url='https://example.com';
assert.throws(()=>run('validateFeed(liveFixture)'));
console.log('Cafe thread deduplication, official separation and public link checks passed');
assert.equal(run("cafeSignal({excerpt:'숙제좀 줄여라',codes:['O']}).codes[0]"),'T');
assert.equal(run("cafeSignal({excerpt:'한글인데 어렵네용',codes:['O']}).codes[0]"),'U');
assert.equal(run("cafeSignal({excerpt:'오우',codes:['O']}).codes[0]"),'R');

ctx.memberFile=JSON.parse(fs.readFileSync('data/members.json'));
assert(run('memberPanel(checkMembers(memberFile)).includes("회원 게시판")'));
ctx.memberFile.boards[0].posts++;
assert.throws(()=>run('checkMembers(memberFile)'));
ctx.memberFile.boards[0].posts--;
assert(!run('memberPanel(checkMembers(memberFile)).includes("undefined")'));
for(const change of ['m.start=m.date','m.boards[1].listedComments++','m.boards[0].replyGroups.R++']){
 assert.throws(()=>run('(()=>{const m=JSON.parse(JSON.stringify(memberFile));'+change+';checkMembers(m)})()'))
}
ctx.scenariosFixture=[{key:'t',official:true,comments:[1,2].map(n=>({key:'c'+n,problem:['daily','request','unknown'],src:'네이버 카페',excerpt:'<img>',date:'2026-12-01',url:'https://m.cafe.naver.com/slayergear2/1'}))}];
const report=run("problemReport('전체',scenariosFixture,memberFile)");

assert(report.includes('공지 댓글 2건')&&!report.includes('<img>'));
const combined=run("aggregateOpinions([...scenariosFixture,{src:'Android',codes:['M','F']},{src:'iOS',codes:['M']},{comments:[],official:false,codes:['M']}],memberFile)");
assert.equal(combined.all,1001);
const equipment=combined.rows.find(r=>r.k==='M');
assert.deepEqual([...equipment.counts],[1,1,0,0,101,167]);
assert.equal(equipment.n,270);
assert.equal(combined.rows.find(r=>r.k==='T').n,4);
assert.equal(combined.matched,combined.rows.reduce((n,r)=>n+r.counts.reduce((a,b)=>a+b,0),0));
assert(run("problemReport('iOS',[],null)").includes('없어요.'));

const home=fs.readFileSync('index.html','utf8');
assert(!/핵심 요약|지난 분석|기존 분석|실험|개선 아이디어|개선안|확인할 지표|go\(/.test(home+report+nodes.view.innerHTML));
ctx.liveFixture.cafe.threads[0].comments[0].url=naverDoc.url;
ctx.liveFixture.docs[0].version='700.1.0';
run("feed=validateFeed(liveFixture);switchOS(0);selectedVersion='700.1.0';drawLive()");
assert(!nodes.view.innerHTML.includes('터치 불편')&&nodes.view.innerHTML.includes('스토어 리뷰 1건 보기'));
run("switchOS(2)");
assert.equal(run('selectedVersion'),'');
run("switchOS(0);selectedVersion='버전 미상';drawLive()");
assert(nodes.view.innerHTML.includes('스토어 리뷰 1건 보기')&&!nodes.view.innerHTML.includes('회원 카페'));
const stamp=Date.parse('2026-12-20T04:00:00+09:00');
const annualSamples=[0,7,8,30,31,90,91,180,181,365].map((n,i)=>({src:i%2?'Android':'iOS',date:new Date(stamp-n*86400000).toISOString(),version:i%3?'700.1.0':null,star:3,key:'annual'+i,codes:['L'],excerpt:'sample',url:'https://'+(i%2?'play.google.com':'apps.apple.com')+'/app?reviewId='+i}));
ctx.sampleYear={start:new Date(stamp-365*86400000).toISOString(),checked:new Date(stamp).toISOString(),audit:{},docs:annualSamples,counts:{Android:5,iOS:5},model:'test'};
run("annual=validateAnnual(sampleYear);selectedVersion='';switchOS(0)");
for(const [period,n] of [[7,2],[30,4],[90,6],[180,8],[365,10]]){
 assert.equal(run("recentStores(annual,"+period+",'전체').length"),n);
 run('reviewDays='+period+';drawLive()');
 assert.equal(nodes.view.innerHTML.includes('터치 불편'),period===30);
}
run("selectedVersion='700.1.0';switchOS(1)");
assert(nodes.view.innerHTML.includes('Android 리뷰 3건 보기'));
assert.throws(()=>run('validateAnnual({...annual,docs:[...annual.docs,annual.docs[0]]})'));
assert.throws(()=>run('validateAnnual({...annual,start:annual.checked})'));
console.log('365-day range, all period boundaries, OS and version filters passed');

assert.equal(run("annualReview({codes:['C'],excerpt:'very fun'}).codes[0]"),'R');
assert.equal(run("annualReview({codes:['K'],excerpt:'Too many ads'}).codes[0]"),'J');
