const day=86400000;
const time=d=>d.length===10?Date.parse(d):NaN;
const iso=t=>new Date(t).toISOString().slice(0,10);
function periods(arr,date,n){
 const t=time(date);
 return [-1,0].map(k=>arr.filter(x=>time(x.d)>=t+k*n*day&&time(x.d)<t+(k+1)*n*day));
}
const keywords=[/계정|연동|로그인|복구|접속|인증/,/가방|버튼|조작|메뉴|안내|실수|가독|설명|스킬/,/멈춤|멈추|오류|튕|꺼짐|충돌|버그|종료|렉|프리징|광고 재생/,/보상|정체|성장|재화|무과금|레벨|결제|과금|반복|다이아|강화/,/복귀|콘텐츠|몰입|이벤트|길드|클랜|스토리/];
function findEvidence(query,items){
 const terms=query.toLowerCase().split(/\s+/).filter(v=>v.length>1);
 return items.map(x=>({x,s:terms.filter(k=>x.x.includes(k)).length*3+Number(keywords[x.t]?.test(query))}))
 .filter(o=>o.s).sort((a,b)=>b.s-a.s||b.x.d.localeCompare(a.x.d)).map(o=>o.x);
}
function verify(items){
 const ids=new Set();
 for(const x of items){
 if(ids.has(x.id)||!/^R\d+$/.test(x.id)||!x.x||(x.t!==5&&!keywords[x.t])||![0,1,2].includes(x.r)||!['apps.apple.com','play.google.com','www.reddit.com'].includes(new URL(x.url).hostname))throw Error('Invalid record '+x.id);
 ids.add(x.id);
 }
}
const cutoff='2026-12-20';
function recent(list,n){
 return list.filter(x=>time(x.d)<=time(cutoff)&&time(x.d)>time(cutoff)-n*day);
}
function normalize(records){
 const used=new Set(), names=['계정·연동','안내·조작','기술 오류','성장·보상','콘텐츠·이벤트'];
 return records.map(([src,m,d,star,key,v,tags],i)=>{
 if(!/^\d{4}-\d\d-\d\d$/.test(d)||!Number.isFinite(time(d))||iso(time(d))!==d||!recent([{d}],90).length||used.has(key)||!Number.isInteger(star)||star<1||star>5||!/^[a-z0-9-]+$/i.test(key)||!/^[\d.]*$/.test(v)||tags.some(k=>!names[k]))throw Error('Invalid record');
 used.add(key);
 const apple=src==='apple';
 return {rid:key,os:apple?'iOS':'Android',id:'R'+String(i+1).padStart(3,'0'),m,d,star,ver:v||'미상',r:star<=2?2:star===3?1:0,t:tags[0]??5,
 x:tags.length?'키워드 일치 · '+tags.map(t=>names[t]).join(' / '):'주제 미분류 · 일치하는 키워드 없음',
 source:apple?'App Store':'Google Play',url:apple?'https://apps.apple.com/'+m+'/app/id1635712706?see-all=reviews&reviewId='+key:'https://play.google.com/store/apps/details?id=com.gear2.growslayer&gl='+m+'&reviewId='+key}
 }).sort((a,b)=>b.d.localeCompare(a.d))
}
