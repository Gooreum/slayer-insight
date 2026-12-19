const feedUrl='https://raw.githubusercontent.com/Gooreum/slayer-insight/verified-feed/evidence.json';
const workflow='https://github.com/Gooreum/slayer-insight/actions';
let feed,feedError=false;
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")}
function accept(f){
 const c=f.community, a=validateAnnual(f.year);
 if(!f.version||!f.model||!c.status||!c.docs.length||a.checked!==c.checked)throw Error('metadata');
 for(const d of c.docs){
  const u=new URL(d.url);
  if(u.protocol!=='https:'||u.hostname!==({'디시인사이드':'gall.dcinside.com',Reddit:'www.reddit.com'})[d.src]||!(Date.parse(d.date)<=Date.parse(c.checked)&&Date.parse(d.date)>=Date.parse(c.checked)-30*day-1000))throw Error('source')
 }
 const ids=new Set();
 for(const d of [...a.docs,...c.docs]){
  if(!d.key||ids.has(d.key)||!d.excerpt?.trim()||!Array.isArray(d.codes)||d.codes.length!==1||!Object.hasOwn(plans,d.codes[0]))throw Error('evidence');
  ids.add(d.key)
 }
 feed=c;annual={...a,model:f.model}
}
let annual,reviewDays=30,annualError=false;
const periodsAvailable=[7,30,90,180,365];
function validateAnnual(a){
 if(!a?.docs?.length||!a.audit||Date.parse(a.checked)-Date.parse(a.start)!==365*day)throw Error('annual range');
 const ids=new Set();
 for(const d of a.docs){
  const u=new URL(d.url),rid=u.searchParams.get('reviewId'),key=d.src+':'+rid;
  if(!rid||ids.has(key)||!d.key||!d.excerpt||!Array.isArray(d.codes)||!d.codes.length||!d.codes.every(k=>Object.hasOwn(plans,k)))throw Error('annual review');
  if(u.protocol!=='https:'||u.hostname!==({Android:'play.google.com',iOS:'apps.apple.com'})[d.src]||!(Date.parse(d.date)>=Date.parse(a.start)-1000&&Date.parse(d.date)<=Date.parse(a.checked)))throw Error('annual source');
  ids.add(key)
 }
 for(const src of ['Android','iOS'])if(!a.counts[src]||a.counts[src]!==a.docs.filter(d=>d.src===src).length)throw Error('annual totals');
 return a
}
function recentStores(a,days,os){
 const end=Date.parse(a.checked),start=end-days*day;
 return a.docs.filter(d=>['Android','iOS'].includes(d.src)&&(os==='전체'||os===d.src)&&Date.parse(d.date)>=start-1000&&Date.parse(d.date)<=end)
}
function periodSelect(a){
 const end=Date.parse(a.checked);
 const kst=ms=>new Date(ms+9*3600000).toISOString().slice(0,16).replace('T',' ');
 return '<label class="versionSelect">조회 기간<select aria-label="조회 기간" onchange="reviewDays=Number(this.value);drawLive()">'+periodsAvailable.map(n=>'<option value="'+n+'" '+(reviewDays===n?'selected':'')+(!annual&&n>30?' disabled':'')+'>최근 '+n+'일'+(n===365?' (1년)':'')+'</option>').join('')+'</select></label><small>'+kst(end-reviewDays*day)+' ~ '+kst(end)+' KST</small>'+
 (![30,365].includes(reviewDays)?'<p>스토어 리뷰만 집계했어요. 카페는 전체 OS와 전체 버전에서 30일 또는 1년을 선택하면 표시돼요.</p>':'')+
 (annualError?'<p>'+(annual?'최근 저장된 연간 자료를 표시해요.':'연간 자료를 불러오지 못해 최근 30일까지만 표시해요.')+'</p>':'')
}
async function loadLive(){
 const members=fetchMembers();
 try{
  const r=await fetch(feedUrl,{cache:'no-store',signal:AbortSignal.timeout(25000)});
  if(!r.ok)throw Error('fetch');
  const f=await r.json();
  const decisions=await fetch('data/qa.json',{cache:'no-store'});
  if(!decisions.ok)throw Error('missing audit');
  const audited=await decisions.json();
  for(const d of [...f.year.docs,...f.community.docs])if(Object.hasOwn(audited,d.key))d.codes=[audited[d.key]];
  accept(f);
  try{localStorage.setItem('verified24',JSON.stringify(f))}catch{}
 }catch{
  feedError=true;
  try{accept(JSON.parse(localStorage.getItem('verified24')))}catch{}
 }
 await members;drawLive()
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
 if(!f&&!annual){$('view').innerHTML='<article>'+(feedError?'의견을 불러오지 못했어요. <button onclick="location.reload()">다시 시도</button>':'유저 의견을 불러오는 중…')+'</article>';return}
 const source=annual||f;
 const reviews=recentStores(source,reviewDays,os);
 const comparison=versionReport(reviews,os);
 const integrated=!!f&&os==='전체'&&!selectedVersion&&reviewDays===30;
 const yearly=reviewDays===365&&os==="전체"&&!selectedVersion;
 const other=integrated?f.docs.filter(d=>!['Android','iOS'].includes(d.src)):[];
 const normal=selectedVersion?reviews.filter(d=>reviewVersion(d)===selectedVersion):reviews.concat(other);
 const docs=normal;
 const errors=Object.entries(f?.status||{}).filter(([,v])=>v!=='ok').map(([k])=>esc(k));
 $('view').innerHTML=periodSelect(source)+
 ((feedError)||Date.now()-Date.parse(source.checked)>36*3600000?'<p>최근 갱신을 확인할 수 없어 마지막 저장본을 표시합니다.</p>':'')+
 (feedError&&os==='전체'&&reviewDays===30&&!selectedVersion?'<p>커뮤니티 최신 자료를 확인하지 못했어요.</p>':'')+
 (annual?'<small>원문마다 LLM이 대표 주제 하나를 판단해요. 주제별로 공개 원문의 근거를 볼 수 있어요.</small>':'')+comparison+(yearly?(cafeYear?.notice||'<p>카페 연간 자료를 확인할 수 없어 스토어 리뷰만 표시해요.</p>'):'')+problemReport(integrated?os:'스토어',docs,integrated?memberStats:yearly?cafeYear?.m:null)+
 '<details class="deep"><summary>'+ (integrated?'스토어 리뷰와 커뮤니티 글':os==='전체'?'스토어 리뷰':os+' 리뷰')+' '+normal.length+'건 보기</summary>'+normal.map(liveProof).join('')+'</details>'+
 (annual?'<details class="deep"><summary>스토어 수집 범위와 분류 방식</summary><p>최근 365일 공개 텍스트 리뷰를 ID별로 한 번 집계했어요. 별점만 있는 평가는 제외했어요. '+esc(annual.model)+'가 각 원문에서 대표 주제와 근거를 골랐어요. 주제 후보는 같은 모델이 근거와 문맥을 다시 확인하고, 불확실하면 집계에서 제외해요. 공개 목록이 일찍 끝날 수 있어요.</p>'+Object.entries(annual.audit).map(([market,[pages,reason,count]])=>'<p>'+esc(market)+' · '+esc(pages)+'페이지 · 중복 제거 전 '+esc(count)+'건 · '+({cutoff:'기간 경계 확인',end:'목록 끝',empty:'빈 페이지',limit:'페이지 한도',repeat:'페이지 반복'}[reason]||'수집 오류')+'</p>').join('')+'</details>':'')+
 (integrated&&errors.length?'<small>수집 제외 · '+errors.join(', ')+'</small>':'')
}
