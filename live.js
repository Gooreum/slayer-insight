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
 if(page===7)drawLive()
}
function liveProof(d){
 return '<section class=proof><div class=row><small>'+esc(d.src)+' · '+esc(d.date.slice(0,10))+(d.star?' · ★ '+esc(d.star)+' · '+esc(d.version||'버전 미상'):' · OS 미확인')+'</small><a target=_blank rel=noopener href="'+esc(d.url)+'">원문 ↗</a></div><blockquote>'+esc(d.excerpt)+'</blockquote></section>'
}
const plans={
 V:['서버 채팅·제재 기준',1,'서버 채팅에 질문 전용 필터를 추가하고 제재 사유와 해제 조건을 안내합니다.','질문 답변율과 제재 기준 재문의율'],
 T:['일일 과제·반복 플레이 부담',2,'일일 활동별 완료 시간을 비교하고 이미 통과한 구간에 일괄 소탕을 적용해 봅니다.','일일 과제 완료까지 걸린 시간과 다음 날 재방문율'],
 U:['신규 기능·스킬 설명이 어려움',1,'업데이트 안내와 게임 내 스킬 설명에 선택 전후 효과를 비교하는 예시를 추가합니다.','설명 확인 뒤 첫 기능 사용 완료율'],
 A:['업데이트가 플레이를 가로막음',3,'같은 빌드에서 패치가 반복되는지 확인하고 다운로드 재개와 남은 용량 표시를 시험합니다.','패치 시작 후 첫 전투 진입률'],
 B:['로그인·계정 이용 불편',3,'로그인 수단별 실패 단계를 찾고 기존 계정 복구 경로를 첫 화면에 표시합니다.','기존 캐릭터 복구 성공률'],
 C:['멈춤·종료·로딩 지연',3,'빌드와 기기별로 마지막 정상 화면을 대조해 재현한 뒤 해당 구간에 재시도와 상태 복구를 적용합니다.','무응답 또는 비정상 종료 세션 비율'],
 D:['조작·화면 가독성 불편',2,'불편이 언급된 화면에서 작은 버튼의 터치 영역과 명멸 효과를 각각 점검하고 변경 전후를 비교합니다.','반복 터치율과 화면 관련 문의율'],
 E:['재화·보상 부족',2,'재화 부족으로 행동을 중단한 시점에 다음 획득처와 예상 보상을 안내합니다.','부족 안내 후 해당 행동 재시도율'],
 F:['성장 정체·스테이지 난이도',2,'반복 실패 구간을 찾고 시간 초과와 전투력 부족을 구분한 뒤 다음 강화 목표를 제안합니다.','반복 실패자의 다음 날 통과율'],
 G:['뽑기·강화 확률 불신',2,'표시 확률과 지급 로그를 대조하고 시도 기록과 보장 조건을 한 화면에 제공합니다.','시도 1천 건당 확률 관련 문의'],
 H:['과금 부담',2,'구매 제안 시 무료 획득 경로와 필요한 플레이 조건을 함께 보여줍니다.','구매창 종료 직후 게임 이탈률'],
 I:['결제·환불·상품 지급 문제',3,'주문과 지급 상태를 대조하고 미지급 확인 및 복구 신청 경로를 제공합니다.','미해결 주문 비율'],
 J:['광고 시청 부담·보상 오류',2,'시청 중단과 보상 실패를 구분하고 완료된 광고에는 재시청 없이 보상을 복구합니다.','광고 완료 후 보상 누락률'],
 K:['광고와 실제 플레이의 차이',2,'유입 광고별 첫 플레이를 대조하고 실제 전투 장면을 담은 소재와 비교합니다.','광고별 첫 세션 이탈률'],
 L:['오프라인 플레이와 방치 보상',1,'온라인 유지가 필요한 활동과 인터넷 연결 필요 여부와 오프라인 누적 한도를 보상 화면에서 비교해 보여줍니다.','보상 수령 후 같은 주제의 문의율'],
 M:['장비 선택·해금·다음 목표 질문',1,'자주 묻는 장비와 해금 조건을 진행도에 맞춰 표시하고 필요한 재료의 획득처를 연결합니다.','안내 후 다음 목표 달성률'],
 N:['콘텐츠·이벤트·기능 요청',1,'요청 대상을 다시 나눠 상위 기능의 미리보기를 소규모로 공개하고 참여 의향을 확인합니다.','기능별 미리보기 참여율'],
 O:['번역·언어 지원 부족',1,'해당 언어의 누락 문구부터 보완하고 실제 화면에서 잘림을 검수합니다.','언어별 번역 오류 제보율'],
 P:['기타 불편 · 개별 검토'],Q:['긍정·칭찬'],R:['중립·정보 부족']
};
function rankIssues(docs){
 return Object.entries(plans).filter(([,v])=>v[1]).map(([k,[title,w,action,metric]])=>{
  const refs=docs.filter(d=>d.codes.includes(k)),n=refs.length,low=refs.filter(d=>d.star===1||d.star===2).length;
  return {k,title,w,action,metric,refs,n,low,score:n*w+low}
 }).filter(x=>x.n).sort((a,b)=>b.score-a.score||b.n-a.n||a.k.localeCompare(b.k))
}
function issuePanel(g,i,total){
 const split=Object.keys({...feed.counts,[cafeName]:0}).map(s=>[s,g.refs.filter(r=>r.src===s).length]).filter(x=>x[1]);
 const share=(100*g.n/total).toFixed(1);
 const both=['Android','iOS'].every(os=>g.refs.some(d=>d.src===os));
 return '<details class=issue><summary><div class=row><b>'+(i+1)+'위　'+g.title+'</b><strong>'+g.n+'건 · '+share+'%</strong></div><div class=track><div style="width:'+share+'%"></div></div><small>'+(both?'두 OS 공통 언급　':'')+split.map(([s,n])=>esc(s)+' '+n+'/'+(feed.counts[s]??feed.cafe.threads.length)+'건').join('　')+'　·　'+g.score+'점</small></summary>'+
 '<p>언급 '+g.n+'건 × 영향도 '+g.w+' + 저평점 '+g.low+'건 = '+g.score+'점</p><div class=proposal><h3>개선 실험</h3>'+g.action+'<h3>확인할 지표</h3>'+g.metric+'</div><h3>근거 '+g.n+'건</h3>'+g.refs.map(d=>d.comments?cafeProof(d,g.k):liveProof(d)).join('')+'</details>'
}
let orderByCount=false;
function setRanking(byCount){orderByCount=byCount;drawLive();const panel=document.querySelector?.(".deep");if(panel)panel.open=true}
const caseKeys={"4":"730116ef013038bc488cad12f8b779ef5d096aaa6d9de346533c2b83dbffd1f8","11":"f4842dcaa172b3db4eca3d1d0f696cede3d915de216dacad7c473cd8f9a4552f","20":"cf6239f91b7ca7f4348c394e6664d943cbf2b48f116fcff0ebbccb6fddd21571","37":"c92caa516fc08ef9e7ea4f9f43fab4d167f56e36ded440df4c62cd9858097a37","40":"33b3f67bebfdeb55379d79c927df82e1aaf5ebe43608a7a4d60e8aadd5273d59","48":"3f3521ac395b735c9d301a99ee0b36c1ff923a039170d6503ab6281ff9c6f0b4","54":"de0c588ef6cc7b7a498238a15c4ce96b656aa70c9faaa45d46fa09b202c24aa2","56":"6dc1d7b2260ec41da6e8bea95ef77730db799a6fb26f70b2c859989c77d5e569","57":"adfd742f3e0e26caff02be108e59b7cfda08f174fe565b880f20910c2388c90d","62":"2a592ad40ca041472fa49d4dec0a7f9f8e87a963a0ad7a6c3e43a898ff214555","65":"e52b0dfc61f16a53f27289cc87ed7b1840915c41481ceb2cfdbd9859ee2d0b16","80":"9be881669d6da50e958a94e3a6bacca9c6024b6f1478c032da3c0cf3d33bf4d9","84":"01a60d0175a4ddb6b20740d82a7bac8614625994fcd6e52ce34f2dadce62cfc9","85":"7eefe394098609329081a91d384e3479f75a836a8dd5c8c3c9118a71db94e1de"};
function liveOverview(os,docs,issues,m){
 const byKey=new Map(docs.map(d=>[d.key,d]));
 const get=i=>byKey.get(caseKeys[i]);
 const count=ids=>ids.filter(get).length;
 const board=m?.boards[1], suggestions=m?.boards[0];
 const n=board?.groups.M?.[0]||0;
 const all=os==='전체';
 const choices=count([80,62,84]), access=count([48,54,20]);
 const difficulty=count([11,65,4,57]);
 const evidence=(i,description)=>{
  const d=get(i);
  if(!d)return '';
  return '<section class="proof"><small>'+esc(d.src)+' · '+esc(d.date.slice(0,10))+(d.star?' · '+d.star+'점':'')+' · 요약</small><h3>'+description+'</h3><details><summary>원문 발췌 보기</summary>'+liveProof(d)+'</details></section>'
 };
 const broad=n?'<p>카페 질문 '+board.posts+'건 중 '+n+'건이 장비·해금·다음 목표로 묶였어요. 이 숫자만으로는 장비 추천을 원하는 사람이 몇 명인지 알 수 없어요.</p>':'';
 const cases=[
  evidence(80,'복귀 보상으로 신화 스킬을 하나 고르려는데, 신속과 괴력난신 중 무엇이 나을까요?'),
  evidence(84,'오프라인 보상이 더 좋아 보이는데도 오르를 만들 때까지 자동 사냥을 계속해야 할까요?'),
  evidence(62,'복귀하니 시즌 스킬이 생겼어요. 에테르를 깨려면 세팅을 어떻게 바꿔야 하나요?')
 ].join('');
 const unlock=evidence(48,'상의와 무기 세트를 찾았는데 어디서 얻을 수 있나요?')+evidence(54,'같이 시작한 친구에게는 뜬 패키지가 왜 제 화면에는 안 뜨나요?')+evidence(20,'무기를 모으고 있는데 오르를 만들기까지 보통 얼마나 걸리나요?');
 const battle=evidence(11,'전투력이 올랐는데 전에 깨던 스테이지를 다시 통과하지 못했어요.')+evidence(65,'순조롭게 진행하다가 갑자기 난이도가 뛰었어요.')+evidence(4,'다시 게임을 시작했는데 후반부 성장이 느려요.')+evidence(57,'전투마다 제한 시간이 있어서 스테이지를 깨기 어려워요.');
 const first=all&&get(80)&&access;
 const hero=(title,body)=>'<article class="hero takeaway"><small>최근 30일 · '+os+' · 이번에 확인할 문제</small><h2>'+title+'</h2>'+body+'</article>';
 const section=(title,body)=>'<article class="liveCard"><h2>'+title+'</h2>'+body+'</article>';
 const fightTitle=get(11)?'전투력이 올랐는데 왜 전에 깬 스테이지에서 졌을까요?':get(57)?'제한 시간 때문에 막히는 구간이 있을까요?':'성장이 느려지는 구간은 어디일까요?';
 const diagnosis=get(11)?'먼저 같은 스테이지를 다시 플레이한 기록을 확인해요. 장비와 스킬 구성이 같았는지, 패치 전후에 결과가 달라졌는지 비교해야 해요.':'실패 기록에서 시간 초과와 캐릭터 사망을 나눠요. 특정 구간에서 시간 초과만 급증하는지 확인해요.';
 const fight=difficulty?section(first?'난이도를 낮추기 전, 패배 원인부터 확인해요':'리뷰에서 확인한 상황',battle+'<h3>어떻게 확인할까요?</h3><p>'+diagnosis+'</p><p>같은 조건에서 승률이 급락했다면 전투 계산과 패치 변경점을 점검해요. 시간 초과가 몰린다면 해당 구간의 제한 시간과 적 체력을 먼저 살펴봐요.</p>'):'';
 const lead=issues[0];
 let result='';
 if(first){
  result=hero('복귀 보상으로 신속과 괴력난신 중 뭘 골라야 할까요?',broad+'<p><em>먼저 제안할 실험</em> 복귀 보상에서 스킬을 고를 때, 각 스킬이 어떤 상황에 유리한지 비교해 보여주세요.</p>')+
  section('유저들은 어떤 선택을 앞두고 도움을 구했나요?','<p>공개 커뮤니티에서 살펴본 '+choices+'가지 사례예요. 모두 지금 가진 자원으로 다음에 무엇을 할지 묻고 있어요.</p>'+cases)+
  section('왜 복귀 보상부터 바꿔볼까요?','<p>보상을 하나만 고르는 순간에는 다른 선택을 포기해야 해요. 여기서 유저가 궁금한 건 스킬의 이름보다 내 상황에서 어느 쪽이 더 유용한가예요. 이 제안은 공개 글 한 건에서 출발한 가설이에요. 실제로 몇 명이 선택을 미루는지는 게임 기록으로 확인해야 해요.</p><h3>바꿔볼 내용</h3><p>스킬 두 개를 나란히 놓고 효과가 발동하는 조건과 유리한 전투 상황을 한 줄씩 보여줘요. 예를 들어 보스 한 명을 상대할 때와 여러 적을 자동 사냥할 때를 나눠 설명해요. 실제 효과는 게임 설정값으로 확인하고, 근거가 없으면 추천 표시를 붙이지 않아요.</p><h3>성공을 판단하는 방법</h3><p>복귀 유저를 무작위로 나눠 기존 화면과 비교해요. 보상 화면을 연 사람 중 24시간 안에 스킬을 선택하고 장착한 비율을 봐요. 선택만 빨라지고 장착률이 그대로라면 도움이 됐다고 보기 어려워요.</p>')+
  section('획득처를 찾는 사람에게는 다른 답이 필요해요',unlock+'<p>아이템 상세에서 획득 경로와 아직 충족하지 못한 조건을 보여주는 방안을 검토해요. 패키지는 계정별 노출 조건부터 확인해야 해요.</p><p>위 사례는 공개 글을 요약한 것이며 카페 질문의 세부 분포는 알 수 없어요.</p>')+fight;
 }else if(difficulty){
  result=hero(fightTitle,'<p>'+os+' 공개 자료 '+docs.length+'건에서 살펴본 사례 '+difficulty+'건이에요. 리뷰만으로 난이도 설정에 문제가 있다고 단정할 수는 없어요.</p>')+fight;
 }else if(lead){
  result=hero(lead.title,'<p>'+docs.length+'건 중 '+lead.n+'건에서 언급됐어요. '+lead.action+'</p>');
 }else result=section('반복된 주제를 찾지 못했어요','개별 제보는 아래에서 확인할 수 있어요.');
 if(all&&m){
  result+=section('카페 건의와 질문은 어떻게 다른가요?',(first?'':broad)+'<p>건의 '+suggestions.posts+'건 중 성장·난이도 관련 글은 '+(suggestions.groups.F?.[0]||0)+'건, 콘텐츠·기능 요청은 '+(suggestions.groups.N?.[0]||0)+'건이에요. 질문 수와 기능을 바꿔 달라는 요청 수는 따로 봐야 해요.</p><details><summary>카페 집계 보기 · '+m.start+' ~ '+m.date+'</summary>'+memberPanel(m)+'</details>');
 }
 return result
}
function drawLive(){
 const f=feed,os=['전체','Android','iOS'][stores.indexOf($('source').value)];
 if(!f){$('view').innerHTML='<article>'+(feedError?'최근 보고서를 불러오지 못했습니다. <button onclick="go(6)">기존 분석 보기</button>':'전체 분석 결과를 불러오는 중…')+'</article>';return}
 const normal=f.docs.map(reconcile).filter(d=>os==='전체'||d.src===os);
 const threads=os==='전체'?cafeThreads(f):[];
 const docs=normal.concat(threads);
 const replies=threads.reduce((n,t)=>n+t.comments.length,0);
 const analyzed=docs.length+replies;
 const ranked=rankIssues(docs),repeated=ranked.filter(g=>g.n>=2),single=ranked.filter(g=>g.n===1);
 if(orderByCount)repeated.sort((a,b)=>b.n-a.n||b.score-a.score);
 const stamp=s=>esc(s.slice(0,16).replace('T',' '));
 const errors=Object.entries(f.status).filter(([,v])=>v!=='ok').map(([k,v])=>esc(k)+' ('+esc(v)+')');

 const coverage=Object.entries(f.counts).map(([s,n])=>esc(s)+' '+n+'건').join('　');
 const audit=Object.entries(f.audit).sort().map(([m,a])=>'<section class=row><b>'+esc(m.toUpperCase())+'</b><small>조회 '+esc(a.total)+' · 기간 이전 '+esc(a.older)+' · 최근 '+esc(a.recent)+' · 짧은 글 '+esc(a.short)+'</small></section>').join('');
 $('view').innerHTML=liveOverview(os,docs,ranked.filter(g=>g.n>=2),os==='전체'?memberStats:null)+
 (feedError||Date.now()-Date.parse(f.checked)>36*3600000?'<div class=uncertain>최근 갱신을 확인할 수 없어 마지막 저장본을 표시합니다.</div>':'')+
 (errors.length?'<p>이번 집계에서 빠진 출처 · '+errors.join(', ')+'</p>':'')+
 '<details class="deep" '+(orderByCount?'open':'')+'><summary>공개 자료 전체 순위와 원문 보기</summary>'+
 (threads.length?cafePanel(threads,f.cafe.stats):'')+
 '<article class=liveCard><h2>반복 문제와 요청</h2><p>선택한 글 '+docs.length+'건 기준입니다. 댓글은 원글 단위로 묶습니다. 같은 주제가 양쪽 스토어에서 나와도 원인이 같은지는 별도 확인이 필요합니다.</p><details><summary>우선순위와 AI 분류 기준</summary><p>언급 글 수 × 영향도 + 1–2점 글 수. 접속·결제 장애 등은 3, 진행·조작 불편은 2, 안내·기능 요청은 1을 적용했습니다. 동점은 언급 수 순입니다. 단일 제보는 따로 표시합니다.</p><p>'+esc(f.model)+'이 원문별로 복수 주제를 분류합니다. 이 중 '+docs.filter(d=>d.initial).length+'건은 발췌 검토 또는 언어 표현 확인 후 조정했습니다. 전체 분류 내역에서 전후를 확인할 수 있습니다. 한 글은 같은 주제에 한 번만 집계하며 비율 합이 100%를 넘을 수 있습니다. 질문도 포함해 장애 발생률과는 다릅니다. 개선 실험과 지표는 주제별로 미리 작성한 제안입니다.</p></details>'+
 '<div class=ordering><button onclick="setRanking(false)" aria-pressed="'+!orderByCount+'">우선순위순</button><button onclick="setRanking(true)" aria-pressed="'+orderByCount+'">빈도순</button></div>'+
 (repeated.map((g,i)=>issuePanel(g,i,docs.length)).join('')||'<p>반복 사례 없음</p>')+'</article>'+
 '<article class=liveCard><details><summary>단일 제보 '+single.length+'개 · 별도 검토</summary>'+single.map((g,i)=>issuePanel(g,i,docs.length)).join('')+'</details>'+
 '<details><summary>스토어·기타 커뮤니티 '+normal.length+'건 · 원문 링크</summary>'+normal.map(d=>'<div class=proof><b>'+d.codes.map(k=>plans[k][0]).join(' / ')+'</b>'+(d.initial?'<p>'+d.reason+' · AI 최초 분류 '+d.initial.map(k=>plans[k][0]).join(' / ')+'</p>':'')+liveProof(d)+'</div>').join('')+'</details>'+
 '<details><summary>iOS 수집 내역 · '+f.counts.iOS+'건</summary><p>App Store 공개 글의 작성·수정 시각 기준입니다. 별점만 있는 평가는 포함하지 않습니다. 최근 건수는 ID 중복 제거 전이며 6자 미만 글도 포함합니다.</p>'+audit+'</details>'+
 '<details><summary>자동 갱신 범위와 한계</summary><p>매일 07:17 KST 예정. App Store 16개 지역 최대 10페이지, Google Play 8개 지역 최신 100건씩, 디시인사이드 목록 첫 페이지, Reddit RSS 최신 25건을 조회합니다. 공개 피드에 없는 글은 집계되지 않습니다.</p><p>동일 ID는 한 번만 처리합니다. 긴 글은 나눠 끝까지 분류합니다. 카페 외 자료 중 '+esc(f.fresh)+'건을 새로 분석하고 '+(f.docs.length-f.fresh)+'건은 내용이 같은 이전 결과를 사용했습니다. 화면에는 앞 105자까지 표시합니다. 다른 탭은 2026년 12월 20일 고정 표본입니다.</p></details></article></details>'+
 '<details class="deep"><summary>수집 시각과 출처</summary><p>공개 자료 · '+stamp(f.checked)+' KST<br>'+coverage+'</p><p>선택 범위 AI 분류 '+analyzed+' / '+analyzed+'건 · 공개 카페 댓글 '+replies+'건 포함</p><a target=_blank rel=noopener href="'+workflow+'/runs/'+esc(f.run)+'">실행 기록 ↗</a></details>'
}
