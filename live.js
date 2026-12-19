const feedUrl='https://raw.githubusercontent.com/Gooreum/slayer-insight/brief-feed/report.json';
const workflow='https://github.com/Gooreum/slayer-insight/actions';
let feed,feedError=false;
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")}
function validateFeed(f){
 const hosts={'Android':'play.google.com',iOS:'apps.apple.com','디시인사이드':'gall.dcinside.com',Reddit:'www.reddit.com'};
 if(!Number.isFinite(Date.parse(f.checked))||!Number.isFinite(Date.parse(f.analyzed))||!/^\d+$/.test(f.run)||!f.status||!f.docs.length||!f.audit||!f.counts)throw Error('metadata');
 for(const d of f.docs){
  const u=new URL(d.url);
  if(!d.excerpt||u.protocol!=='https:'||u.hostname!==hosts[d.src]||!(Date.parse(d.date)<=Date.parse(f.checked)+60000&&Date.parse(d.date)>=Date.parse(f.checked)-30*day))throw Error('source')
 }
 if(new Set(f.docs.map(d=>d.key)).size!==f.docs.length)throw Error('duplicate');
 for(const d of f.docs)if(!d.key||!Array.isArray(d.codes)||!d.codes.length||!d.codes.every(k=>Object.hasOwn(plans,k)))throw Error('coverage');
 for(const s of Object.keys(hosts))if(f.counts[s]!==f.docs.filter(d=>d.src===s).length)throw Error('count');
 cafeThreads(f);return f
}
async function loadLive(){
 await fetchMembers();
 try{
  const r=await fetch(feedUrl,{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error('fetch');
  feed=validateFeed(await r.json());
  try{localStorage.setItem('brief12',JSON.stringify(feed))}catch{}
 }catch{
  feedError=true;
  try{feed=validateFeed(JSON.parse(localStorage.getItem('brief12')))}catch{}
 }
 drawLive()
}
function liveProof(d){
 return '<section class=proof><div class=row><small>'+esc(d.src)+' · '+esc(d.date.slice(0,10))+(d.star?' · ★ '+esc(d.star)+' · '+esc(d.version||'버전 미상'):' · OS 미확인')+'</small><a target=_blank rel=noopener href="'+esc(d.url)+'">원문 ↗</a></div><blockquote>'+esc(d.excerpt)+'</blockquote></section>'
}
const plans={
 V:['서버 채팅·제재 기준',1],
 T:['일일 과제·반복 플레이 부담',2],
 U:['신규 기능·스킬 설명이 어려움',1],
 A:['업데이트가 플레이를 가로막음',3],
 B:['로그인·계정 이용 불편',3],
 C:['멈춤·종료·로딩 지연',3],
 D:['조작·화면 가독성 불편',2],
 E:['재화·보상 부족',2],
 F:['성장 정체·스테이지 난이도',2],
 G:['뽑기·강화 확률 불신',2],
 H:['과금 부담',2],
 I:['결제·환불·상품 지급 문제',3],
 J:['광고 시청 부담·보상 오류',2],
 K:['광고와 실제 플레이의 차이',2],
 L:['오프라인 플레이와 방치 보상',1],
 M:['장비 선택·해금·다음 목표 질문',1],
 N:['콘텐츠·이벤트·기능 요청',1],
 O:['번역·언어 지원 부족',1],
 P:['기타 불편 · 개별 검토'],Q:['긍정·칭찬'],R:['중립·정보 부족']
};
function rankIssues(docs){
 return Object.entries(plans).filter(([,v])=>v[1]).map(([k,[title,w,action,metric]])=>{
  const refs=docs.filter(d=>d.codes.includes(k)),n=refs.length,low=refs.filter(d=>d.star===1||d.star===2).length;
  return {k,title,w,action,metric,refs,n,low,score:n*w+low}
 }).filter(x=>x.n).sort((a,b)=>b.score-a.score||b.n-a.n||a.k.localeCompare(b.k))
}
function drawLive(){
 const f=feed,os=['전체','Android','iOS'][stores.indexOf($('source').value)];
 if(!f){$('view').innerHTML='<article>'+(feedError?'의견을 불러오지 못했어요. <button onclick="location.reload()">다시 시도</button>':'유저 의견을 불러오는 중…')+'</article>';return}
 const normal=f.docs.map(reconcile).filter(d=>os==='전체'||d.src===os);
 const threads=os==='전체'?cafeThreads(f):[];
 const docs=normal.concat(threads);
 const errors=Object.entries(f.status).filter(([,v])=>v!=='ok').map(([k])=>esc(k));
 $('view').innerHTML='<small>최근 30일 · '+esc(f.checked.slice(0,16).replace('T',' '))+' 기준</small>'+
 (feedError||Date.now()-Date.parse(f.checked)>36*3600000?'<p>최근 갱신을 확인할 수 없어 마지막 저장본을 표시합니다.</p>':'')+
 problemReport(os,docs,os==='전체'?memberStats:null)+
 '<details class="deep"><summary>'+ (os==='전체'?'스토어 리뷰와 커뮤니티 글':os+' 리뷰')+' '+normal.length+'건 보기</summary>'+normal.map(liveProof).join('')+'</details>'+
 (threads.length?'<details class="deep"><summary>공개 카페 본문 '+threads.length+'건과 댓글 '+threads.reduce((n,t)=>n+t.comments.length,0)+'건</summary>'+threads.map(t=>cafeProof(t)).join('')+'</details>':'')+
 (os==='전체'&&errors.length?'<small>수집 제외 · '+errors.join(', ')+'</small>':'')
}
