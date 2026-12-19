const scenarios={
 "skill": [
  "M",
  "어떤 스킬을 골라야 전투에 도움이 될지 판단하기 어려워요",
  "복귀 보상이나 시즌 스킬을 선택할 때 효과와 쓰임새를 묻는 글이에요."
 ],
 "find": [
  "M",
  "아이템을 어디서, 언제 얻을 수 있는지 찾고 있어요",
  "획득 경로나 제작 시점, 상품이 열리는 조건에 관한 질문이에요."
 ],
 "daily": [
  "T",
  "매일 반복해야 하는 활동이 부담스럽다는 반응이 있어요",
  "새로운 콘텐츠가 매일 해야 하는 일이 되거나 반복 플레이에 시간이 드는 상황이에요."
 ],
 "offline": [
  "L",
  "인터넷 없이 게임을 하고 싶다는 요청이 있어요",
  "인터넷 연결이 필요한 상황에서 플레이 자체가 어려운 경우예요."
 ],
 "idle": [
  "L",
  "앱을 꺼도 보상이나 효과가 유지되는지 묻고 있어요",
  "접속을 유지해야 할지, 오프라인으로 두어도 될지 결정하려는 질문이에요."
 ],
 "stage": [
  "F",
  "성장 속도가 느려지거나 스테이지를 통과하기 어렵다는 경험이 있어요",
  "진행 속도와 전투 결과에 대한 체감이에요. 실제 난이도 변경 여부는 확인되지 않았어요."
 ],
 "explain": [
  "U",
  "업데이트 설명을 읽고도 이해하기 어렵다는 반응이 있어요",
  "공지나 설명을 보고 내용을 이해하기 어렵거나 추가 설명이 필요하다는 의견이에요."
 ],
 "ad": [
  "K",
  "광고에서 본 게임과 실제 플레이가 다르다고 해요",
  "설치 전 광고로 기대한 경험과 차이가 있다는 리뷰예요."
 ],
 "bug": [
  "E",
  "오류 이후 보상을 제대로 받았는지 묻고 있어요",
  "보상에 관한 유저 제보예요. 실제 지급 여부는 계정 기록을 확인해야 해요."
 ],
 "reward": [
  "E",
  "재화가 부족하거나 얻는 방법을 찾기 어렵다는 글이 있어요",
  "골드와 재료 부족, 재화 획득처와 이벤트 보상에 관한 의견이에요."
 ],
 "launch": [
  "C",
  "버전 확인이나 로그인 단계에서 기다려야 해요",
  "게임에 진입하기 전 멈춤 또는 지연을 경험했다는 리뷰예요."
 ]
};
const checkedCases={
 "2a592ad40ca041472fa49d4dec0a7f9f8e87a963a0ad7a6c3e43a898ff214555": [
  "skill",
  "question",
  "returning"
 ],
 "999e36afdda8b5f4a34a8b7cf72abbda065f194d0f5f090e14e26190d65c2ce8": [
  "skill",
  "question",
  "unknown"
 ],
 "9be881669d6da50e958a94e3a6bacca9c6024b6f1478c032da3c0cf3d33bf4d9": [
  "skill",
  "question",
  "returning"
 ],
 "7b1cb62ae7fb2c56d7c94f5d255ccdee205c76f05c21af73c7bea49e6d708409": [
  "skill",
  "question",
  "unknown"
 ],
 "cf6239f91b7ca7f4348c394e6664d943cbf2b48f116fcff0ebbccb6fddd21571": [
  "find",
  "question",
  "unknown"
 ],
 "3f3521ac395b735c9d301a99ee0b36c1ff923a039170d6503ab6281ff9c6f0b4": [
  "find",
  "question",
  "unknown"
 ],
 "de0c588ef6cc7b7a498238a15c4ce96b656aa70c9faaa45d46fa09b202c24aa2": [
  "find",
  "question",
  "new"
 ],
 "6dc1d7b2260ec41da6e8bea95ef77730db799a6fb26f70b2c859989c77d5e569": [
  "daily",
  "complaint",
  "unknown"
 ],
 "7eefe394098609329081a91d384e3479f75a836a8dd5c8c3c9118a71db94e1de": [
  "daily",
  "complaint",
  "unknown"
 ],
 "8991ebe07789b6cf2d37aed9207e13e5861899ed3ecc5171ec9f0016e07aea8d": [
  "daily",
  "complaint",
  "unknown"
 ],
 "4f7685026fd27d3696b122562044b0f8d448db07a3fbe4ba2ae9644d847678e8": [
  "daily",
  "complaint",
  "unknown"
 ],
 "101f87ad26c68dd54111215f55c7748a2f48dcf8cde76667e679f9bfcb7c9d90": [
  "daily",
  "request",
  "unknown"
 ],
 "412374399b34d529326d2e672da706b635c8d5d327406a129583ca2739cc56bb": [
  "daily",
  "request",
  "unknown"
 ],
 "0d056398090da3a20b026cc0de994aa3e74b5c8f21edef89c1083784eac900a7": [
  "daily",
  "request",
  "unknown"
 ],
 "c92caa516fc08ef9e7ea4f9f43fab4d167f56e36ded440df4c62cd9858097a37": [
  "offline",
  "complaint",
  "unknown"
 ],
 "488c0bb99d5b18e4fe6807e46dc0cd91dcb1ecccb7fffc20f8376aa85ab4c474": [
  "offline",
  "request",
  "unknown"
 ],
 "c5f92f4fc4bb1b7aeda4d613914c740d9c69afc81952d46de1cacb1097f74647": [
  "offline",
  "complaint",
  "unknown"
 ],
 "c7eaa54fc7b2df333ded2165ab3532b21f0718bc2addce4a522bdc3228afa95e": [
  "idle",
  "question",
  "unknown"
 ],
 "01a60d0175a4ddb6b20740d82a7bac8614625994fcd6e52ce34f2dadce62cfc9": [
  "idle",
  "question",
  "unknown"
 ],
 "563f47caee355520cac77f591b326db3a5ef09b39c894f174c3f992dcacd6afb": [
  "idle",
  "question",
  "unknown"
 ],
 "730116ef013038bc488cad12f8b779ef5d096aaa6d9de346533c2b83dbffd1f8": [
  "stage",
  "complaint",
  "unknown"
 ],
 "f4842dcaa172b3db4eca3d1d0f696cede3d915de216dacad7c473cd8f9a4552f": [
  "stage",
  "complaint",
  "unknown"
 ],
 "adfd742f3e0e26caff02be108e59b7cfda08f174fe565b880f20910c2388c90d": [
  "stage",
  "complaint",
  "unknown"
 ],
 "e52b0dfc61f16a53f27289cc87ed7b1840915c41481ceb2cfdbd9859ee2d0b16": [
  "stage",
  "complaint",
  "unknown"
 ],
 "4980cdadbb7cec5e8c1015372167c1da47644697f2f3768447d6022f4b5a1e07": [
  "explain",
  "complaint",
  "unknown"
 ],
 "8a68c25988facefe4cfcec4db66a187dcc93042f07e35fe9031765a1b2218d20": [
  "explain",
  "complaint",
  "unknown"
 ],
 "2cedf8cb816a9cae1d72f718ed3ad1a2ef16002d41a9ca69d8341298f83650df": [
  "explain",
  "request",
  "unknown"
 ],
 "953199053641c09ce3fcebd050e155d29f694c3b32fd51a17b384849fd9475cf": [
  "ad",
  "complaint",
  "unknown"
 ],
 "89ca2bbd653a5612ec46af5c0b73fd0b1decf396aa15d26aaf616fd51fe4c587": [
  "ad",
  "complaint",
  "unknown"
 ],
 "6bf8190eb6761146fdd910d6e97a677eb452b7f11b774ba7dd8580290a84ead4": [
  "bug",
  "report",
  "unknown"
 ],
 "21b8e77290af43ce2f00a9d86dc88f19cf962d222e3a50031013139e7a216c74": [
  "bug",
  "report",
  "unknown"
 ],
 "093658d045d6a1e286d30325be524f2b949b4112c2fc3f94c340a259220d424b": [
  "reward",
  "complaint",
  "unknown"
 ],
 "ce65052ad4e7f844491278150a986f05bc067002e021bb5e62cb2cb7c11aad29": [
  "reward",
  "question",
  "unknown"
 ],
 "da58e119f427ebaf778f95fdcf33d73163083f367d52815a7e0e2c9771422db7": [
  "reward",
  "question",
  "unknown"
 ],
 "0ff9715b870acee0915e10384bbfa7a5d555410d44449baa9fef277e43454719": [
  "reward",
  "request",
  "unknown"
 ],
 "524d4d8f9d13f4916124cb8ab2e4db3382854f24769d8e920a9f81029fb8d80b": [
  "launch",
  "report",
  "unknown"
 ],
 "16cf583af891259817ac80e6a0d4c9bbd790d42317d99e3d896b26fa5793ef47": [
  "launch",
  "report",
  "unknown"
 ]
};
const topicText={
 M:['장비·스킬 선택과 다음 성장 목표','어떤 장비나 스킬을 고를지, 원하는 아이템은 어디서 얻고 다음에는 무엇을 키울지 묻는 내용이에요.'],
 L:['오프라인 플레이·방치 보상','인터넷 없이 플레이할 수 있는지, 앱을 꺼도 효과와 보상이 유지되는지에 관한 의견이에요.'],
 E:['재화 획득과 보상 지급','골드와 재료가 부족하다는 의견, 재화 획득처와 보상 지급에 관한 질문이 포함돼요.'],
 U:['기능과 스킬 설명','공지나 스킬 설명을 읽고도 효과와 작동 방식을 이해하기 어렵다는 반응이에요.'],
 F:['성장 정체·스테이지 난이도','성장 속도가 느려지거나 전투력이 올라도 스테이지를 통과하기 어렵다는 경험이에요.'],
 H:['과금 부담','유료 상품 가격과 결제 부담에 관한 의견이에요.'],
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
 function publicItem(d,s,board){
  const id=(checkedCases[d.key]||d.problem)?.[0];
  const code=Object.hasOwn(scenarios,id)?scenarios[id][0]:d.codes?.find(k=>Object.hasOwn(topicText,k));
  add(code,s,1,d,board)
 }
 for(const d of docs){
  if(!d.comments){publicItem(d,origins.indexOf(d.src));continue}
  // Member totals cover all non-notice posts on the two boards.
  if(!d.official&&m)continue;
  const board=d.official?2:Number(d.board)===35?0:1;
  if(!d.official)publicItem({...d,codes:d.postCodes||d.codes},4,board);
  for(const c of d.comments)publicItem(c,5,board)
 }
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
  '<p>'+description+'</p>'+
  (r.refs.length?'<details><summary>공개 원문 발췌 '+r.refs.length+'건</summary>'+r.refs.map(liveProof).join('')+'</details>':'')+
  '<a class="backtop" href="#distribution">통계로 돌아가기 ↑</a></article>'
 }
 return '<div id="distribution">'+figures+summary+'</div>'+
 (m?'<small>회원 카페 '+esc(m.start)+' ~ '+esc(m.date)+' · 건의와 질문은 주제별 합계를 사용했어요. 댓글은 본문과 별도로 분류했어요. 공지 본문은 제외하고 댓글만 포함했어요.</small>':os==='전체'?'<p>회원 카페 집계를 불러오지 못해 공개 자료만 보여줘요.</p>':'')+
 rows.map(card).join('')
}
