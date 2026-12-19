const topicText={
 M:['장비·스킬 선택과 다음 성장 목표','어떤 장비나 스킬을 고를지, 원하는 아이템은 어디서 얻고 다음에는 무엇을 키울지 묻는 내용이에요.'],
 L:['오프라인 플레이·방치 보상','인터넷 없이 플레이할 수 있는지, 앱을 꺼도 효과와 보상이 유지되는지에 관한 의견이에요.'],
 E:['재화 획득과 보상 지급','골드와 재료가 부족하다는 의견, 재화 획득처와 보상 지급에 관한 질문이 포함돼요.'],
 U:['기능과 스킬 설명','기능이나 스킬이 어떤 조건에서 어떻게 작동하는지 묻는 글이에요.'],
 F:['성장 정체·스테이지 난이도','성장 속도가 느려지거나 전투력이 올라도 스테이지를 통과하기 어렵다는 경험이에요.'],
 H:['과금 부담','가격이 너무 비싸거나 돈을 써야만 진행할 수 있다는 불만이에요. 단순 구매 질문과 추천은 제외해요.'],
 V:['채팅·이용 제한','서버 채팅 이용과 제재 기준에 관한 내용이에요.'],
 N:['콘텐츠·이벤트 요청','새 콘텐츠, 이벤트 일정, 기존 기능 변경을 요청하는 글이에요.'],
 C:['멈춤·종료·로딩 지연','게임이 멈추거나 화면이 늦게 열리는 현상에 관한 제보예요.'],
 T:['반복 플레이 부담','매일 해야 하는 활동의 수와 반복 플레이에 걸리는 시간에 관한 의견이에요.'],
 G:['뽑기·강화 확률','뽑기나 강화에 성공할 확률을 묻거나 결과에 의문을 제기한 내용이에요.'],
 D:['조작과 화면 가독성','버튼을 누르기 어렵거나 화면을 보기 불편하다는 의견이에요.'],
 B:['로그인·계정 이용','로그인 조건이나 계정 관리에 관한 내용이에요.'],
 J:['광고 시청과 보상','광고를 보는 과정이나 시청 후 보상에 관한 내용이에요.'],
 K:['광고와 실제 게임의 차이','설치 전 광고에서 본 내용과 실제 플레이가 다르다는 리뷰예요.'],
 A:['업데이트 오류','패치 또는 버전 확인 단계에서 게임에 들어가지 못한 사례예요.'],
 I:['결제·환불','결제 처리나 상품 지급, 환불에 관한 제보예요.'],
 O:['번역·언어 지원','게임 내 번역이나 지원 언어에 관한 의견이에요.']
};
const origins=['Android','iOS','디시인사이드','Reddit','카페 글','카페 댓글'];
function aggregateOpinions(docs,m){
 const topics=new Map(),totals=origins.map(()=>0);
 function add(k,s,n,ref,board){
  if(s<0||!n)return;
  totals[s]+=n;
  if(!Object.hasOwn(topicText,k))return;
  if(!topics.has(k))topics.set(k,{k,n:0,counts:origins.map(()=>0),refs:[],boards:[[0,0],[0,0],[0,0]]});
  const row=topics.get(k);
  row.n+=n;row.counts[s]+=n;
  if(ref)row.refs.push(ref);
  if(s>=4)row.boards[board][s-4]+=n;
 }
 for(const d of docs)add(d.codes[0],origins.indexOf(d.src),1,d);
 for(const [k,n] of Object.entries(m?.official.replyGroups||{}))add(k,5,n,null,2);
 m?.boards.forEach((b,i)=>{
  for(const [k,[posts]] of Object.entries(b.groups))add(k,4,posts,null,i);
  for(const [k,replies] of Object.entries(b.replyGroups))add(k,5,replies,null,i)
 });
 const rows=[...topics.values()].sort((a,b)=>b.n-a.n||a.k.localeCompare(b.k));
 return {rows,totals,all:totals.reduce((a,b)=>a+b,0),matched:rows.reduce((a,b)=>a+b.n,0)}
}
function problemReport(os,docs,m){
 const {rows,totals,all,matched}=aggregateOpinions(docs,m);
 const legend=counts=>counts.map((n,i)=>n?'<span><i class="source'+i+'"></i>'+origins[i]+' <b>'+n+'</b></span>':'').join('');
 const bar=(r,max)=>'<div class="volume" aria-hidden="true">'+r.counts.map((n,i)=>n?'<i class="source'+i+'" style="width:'+n/max*100+'%"></i>':'').join('')+'</div>';
 const metrics=[['전체 의견',all+'건'],['주제 해당 의견',matched+'건'],['주제 수',rows.length+'개']];
 const figures='<div class="figures">'+metrics.map(([t,n])=>'<div>'+t+'<strong>'+n+'</strong></div>').join('')+'</div>';
 const chartRow=r=>'<a class="volumeRow" href="#topic-'+r.k+'"><span>'+topicText[r.k][0]+'</span><b>'+r.n+'건</b>'+bar(r,rows[0].n)+'<div class="origins">'+legend(r.counts)+'</div></a>';
 const summary='<article class="distribution"><h2>많이 언급된 주제</h2><small>주제를 누르면 설명과 출처를 볼 수 있어요.</small>'+
 rows.slice(0,5).map(chartRow).join('')+
 (rows.length>5?'<details><summary>나머지 '+(rows.length-5)+'개 주제 보기</summary>'+rows.slice(5).map(chartRow).join('')+'</details>':'')+
 (!rows.length?'<p>분류된 의견이 없어요.</p>':'')+
 '<div class=origins>'+legend(totals)+'</div><small>전체 중 '+(all-matched)+'건은 칭찬·단순 반응·기타 의견으로 주제별 집계에서 제외했어요. 글과 댓글은 각각 한 건이며 인원 수와 달라요.</small></article>';
 function card(r){
  const [label,description]=topicText[r.k];
  const boards=r.boards.map(([p,c],i)=>p+c?['건의','질문','공지'][i]+' '+[p?'글 '+p+'건':'',c?'댓글 '+c+'건':''].filter(Boolean).join(' · '):'').filter(Boolean);
  return '<article class="liveCard topic" id="topic-'+r.k+'"><div class="row"><h2>'+label+'</h2><strong>'+r.n+'건</strong></div>'+
  bar(r,r.n)+'<div class="origins">'+legend(r.counts)+'</div>'+
  (boards.length?'<small>카페 합계 '+(r.counts[4]+r.counts[5])+'건　'+boards.join(' / ')+'</small>':'')+
  (cafeSummary(m,r.k)||'<p>'+description+'</p>')+
  (r.refs.length?'<details><summary>분류 근거 · 공개 원문 '+r.refs.length+'건</summary>'+r.refs.map(liveProof).join('')+'</details>':'')+
  '<a class="backtop" href="#distribution">통계로 돌아가기 ↑</a></article>'
 }
 return '<div id="distribution">'+figures+summary+'</div>'+
 (m?'<small>회원 카페 '+esc(m.start)+' ~ '+esc(m.date)+' · 회원 전용 글은 근거를 대조한 뒤 익명으로 요약해요. 주제별 건수에는 질문과 건의도 포함돼요. 댓글은 본문과 별도로 분류했어요. 공지 본문은 제외하고 댓글만 포함했어요.</small>':os==='전체'?'<p>회원 카페 집계를 불러오지 못해 공개 자료만 보여줘요.</p>':'')+
 rows.map(card).join('')
}
