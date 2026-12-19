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
const reviewVersion=d=>String(d.version||'버전 미상');
let selectedVersion='';
function versionReport(reviews,os){
 const versions=[...new Set(reviews.map(reviewVersion))].sort((a,b)=>a==='버전 미상'?1:b==='버전 미상'?-1:b.localeCompare(a,'en',{numeric:true}));
 if(!versions.includes(selectedVersion))selectedVersion='';
 if(!versions.length)return '';
 const columns=versions.map(v=>{
  const docs=reviews.filter(d=>reviewVersion(d)===v);
  return {v,docs,counts:Object.fromEntries(aggregateOpinions(docs,null).rows.map(r=>[r.k,r.n]))}
 });
 const options=columns.map(({v,docs})=>'<option value="'+esc(v)+'" '+(selectedVersion===v?'selected':'')+'>'+esc(v)+' · '+docs.length+'건</option>').join('');
 const head='<label class="versionSelect">게임 버전<select onchange="selectedVersion=this.value;drawLive()" aria-label="게임 버전"><option value="">전체 버전</option>'+options+'</select></label>';
 const known=columns.filter(c=>c.v!=='버전 미상');
 const cell=(c,s)=>'<td'+(c.v===selectedVersion?' class="selectedBuild"':'')+'>'+s+'</td>';
 const row=(label,values)=>'<tr><th scope="row">'+label+'</th>'+columns.map((c,i)=>cell(c,values(c,i))).join('')+'</tr>';
 const sources=(os==='전체'?['Android','iOS']:[os]).map(src=>row(src,c=>c.docs.filter(d=>d.src===src).length)).join('');
 const topics=aggregateOpinions(reviews,null).rows;
 const body=topics.map(({k})=>row(topicText[k][0],(c,i)=>{
  const n=c.counts[k]||0,prev=known[i+1];
  const state=os!=='전체'&&prev&&n?(prev.counts[k]?'연속 언급':'직전 0건'):'';
  return '<b>'+n+'</b><br><small>'+(100*n/c.docs.length).toFixed(1)+'%</small>'+(state?'<br><small>'+state+'</small>':'')
 })).join('');
 return head+'<details class="builds" '+(selectedVersion||os!=='전체'?'open':'')+'><summary>버전별 문제 비교 · 스토어 리뷰 '+reviews.length+'건</summary>'+
 '<p>각 버전의 전체 리뷰 중 해당 주제를 언급한 건수와 비율이에요. <b>※</b>는 리뷰가 10건 미만인 버전이에요.</p>'+
 '<div class="buildScroll"><table style="min-width:'+(108+columns.length*78)+'px"><thead><tr><th scope="col">게임 버전</th>'+columns.map(c=>'<th scope="col">'+esc(c.v)+(c.docs.length<10?'※':'')+'</th>').join('')+'</tr></thead><tbody>'+
 row('전체 리뷰',c=>'<b>'+c.docs.length+'건</b>')+sources+body+'</tbody></table></div>'+
 '<small>'+(os==='전체'?'Android와 iOS의 버전별 리뷰 수가 달라요. 플랫폼을 선택하면 같은 스토어에서 비교할 수 있어요.':'직전은 리뷰가 있는 바로 이전 버전이에요. 직전 0건은 새로 발생했다는 뜻이 아니에요.')+' 리뷰 비율은 실제 이용자의 문제 발생률과 다릅니다. 커뮤니티는 비교에서 제외했어요.</small></details>'+
 (selectedVersion?'<p><b>'+esc(selectedVersion)+'</b> · 아래 통계는 선택한 스토어 리뷰만 포함해요.</p>':'')
}
function drawLive(){
 const f=feed,os=['전체','Android','iOS'][stores.indexOf($('source').value)];
 if(!f){$('view').innerHTML='<article>'+(feedError?'의견을 불러오지 못했어요. <button onclick="location.reload()">다시 시도</button>':'유저 의견을 불러오는 중…')+'</article>';return}
 const scoped=f.docs.map(reconcile).filter(d=>os==='전체'||d.src===os);
 const reviews=scoped.filter(d=>['Android','iOS'].includes(d.src));
 const comparison=versionReport(reviews,os);
 const normal=selectedVersion?reviews.filter(d=>reviewVersion(d)===selectedVersion):scoped;
 const integrated=os==='전체'&&!selectedVersion;
 const threads=integrated?cafeThreads(f):[];
 const docs=normal.concat(threads);
 const errors=Object.entries(f.status).filter(([,v])=>v!=='ok').map(([k])=>esc(k));
 $('view').innerHTML='<small>최근 30일 · '+esc(f.checked.slice(0,16).replace('T',' '))+' 기준</small>'+
 (feedError||Date.now()-Date.parse(f.checked)>36*3600000?'<p>최근 갱신을 확인할 수 없어 마지막 저장본을 표시합니다.</p>':'')+
 comparison+problemReport(integrated?os:'스토어',docs,integrated?memberStats:null)+
 '<details class="deep"><summary>'+ (integrated?'스토어 리뷰와 커뮤니티 글':os==='전체'?'스토어 리뷰':os+' 리뷰')+' '+normal.length+'건 보기</summary>'+normal.map(liveProof).join('')+'</details>'+
 (threads.length?'<details class="deep"><summary>공개 카페 본문 '+threads.length+'건과 댓글 '+threads.reduce((n,t)=>n+t.comments.length,0)+'건</summary>'+threads.map(t=>cafeProof(t)).join('')+'</details>':'')+
 (integrated&&errors.length?'<small>수집 제외 · '+errors.join(', ')+'</small>':'')
}
