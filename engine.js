const day=86400000;
const time=d=>d.length===10?Date.parse(d):NaN;
const iso=t=>new Date(t).toISOString().slice(0,10);
const metrics=['DAU','D7 리텐션','결제 전환율','성장 정체율','세션 오류율','재화 수급비'];
const units=['명','%','%','%','%','배'];
function simulate(){
 return Array.from({length:120},(_,i)=>{
 const d=iso(time('2026-08-22')+day*i);
 const shock=+(d>='2026-11-26'&&d<'2026-12-04'),late=+(i>=113);
 const wave=Math.sin(i*1.7);
 return {d,v:[Math.round(12000+i*19+wave*450-shock*1350),32+wave-shock*5-late*3,3+.15*wave-shock*.4,19+wave*2+shock*9+late*8,1+.14*wave+shock*2,.98+wave*.04-late*.22].map(n=>+n.toFixed(2))};
 });
}
const series=simulate();
function periods(arr,date,n){
 const t=time(date);
 return [-1,0].map(k=>arr.filter(x=>time(x.d)>=t+k*n*day&&time(x.d)<t+(k+1)*n*day));
}
function compare(date,n){
 let buckets=periods(series,date,n);
 return metrics.map((label,j)=>{
 let [a,b]=buckets.map(s=>s.reduce((v,x)=>v+x.v[j],0)/s.length);
 let delta=(b/a-1)*100;
 return {label,a,b,delta,flag:(j===3||j===4?delta:-delta)>=8};
 });
}
const keywords=[/계정|연동|로그인|복구|접속|인증/,/가방|버튼|조작|메뉴|안내|실수|가독|설명|스킬/,/멈춤|멈추|오류|튕|꺼짐|충돌|버그|종료|렉|프리징|광고 재생/,/보상|정체|성장|재화|무과금|레벨|결제|과금|반복|다이아|강화/,/복귀|콘텐츠|몰입|이벤트|길드|클랜|스토리/];
function findEvidence(query,items){
 const terms=query.toLowerCase().split(/\s+/).filter(v=>v.length>1);
 return items.map(x=>({x,s:terms.filter(k=>x.x.includes(k)).length*3+Number(keywords[x.t].test(query))}))
 .filter(o=>o.s).sort((a,b)=>b.s-a.s||b.x.d.localeCompare(a.x.d)).map(o=>o.x);
}
function verify(items){
 const ids=new Set();
 for(const x of items){
 if(ids.has(x.id)||!/^R\d+$/.test(x.id)||!x.x||!keywords[x.t]||![0,1,2].includes(x.r)||!['apps.apple.com','play.google.com','www.reddit.com'].includes(new URL(x.url).hostname))throw Error('Invalid record '+x.id);
 ids.add(x.id);
 }
}
