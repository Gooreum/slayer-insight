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
const intents={question:'질문',request:'건의',report:'오류 제보',complaint:'불편'};
function problemReport(os,docs,m){
 const buckets=new Map();
 const add=(d,parent)=>{
  const data=checkedCases[d.key]||d.problem;
  if(!Array.isArray(data))return;
  const [id,type,who]=data;
  if(!Object.hasOwn(scenarios,id)||!Object.hasOwn(intents,type))return;
  if(!buckets.has(id))buckets.set(id,[]);
  buckets.get(id).push({d,parent,type,who});
 };
 for(const d of docs){
  if(!d.official)add(d,null);
  for(const c of d.comments||[])add(c,d.url||d.key);
 }
 const posts=a=>a.filter(x=>!x.parent).length;
 const sorted=[...buckets].sort((a,b)=>posts(b[1])-posts(a[1])||b[1].length-a[1].length);
 const repeat=sorted.filter(([,a])=>a.length>1);
 function card([id,a]){
  const [code,title,description]=scenarios[id];
  const threads=new Set(a.filter(x=>x.parent).map(x=>x.parent)).size;
  const n=posts(a),r=a.length-n;
  const counts=[n?'리뷰·글 '+n+'건':'',r?'게시글 '+threads+'개에 달린 댓글 '+r+'건':''].filter(Boolean).join(' · ');
  const tags=Object.entries(intents).map(([k,label])=>[label,a.filter(x=>x.type===k).length]);
  for(const [key,label] of [['new','신규 명시'],['returning','복귀 명시']])tags.push([label,a.filter(x=>x.who===key).length]);
  const sources=[...new Set(a.map(x=>x.d.src))].map(s=>esc(s)+' '+a.filter(x=>x.d.src===s).length);
  const example=a.find(x=>/[가-힣]/.test(x.d.excerpt))||a[0];
  return '<article class="liveCard"><small>'+counts+'</small><h2>'+title+'</h2><p>'+description+'</p>'+
   '<div class="proof"><blockquote>“'+esc(example.d.excerpt)+'”</blockquote><small>'+esc(example.d.src)+' · '+esc(example.d.date.slice(0,10))+' · 원문 발췌</small></div>'+
   '<p>'+tags.filter(x=>x[1]).map(x=>x.join(' ')).join(' · ')+'</p>'+
   '<details><summary>근거 확인　'+sources.join(' · ')+'</summary>'+a.map(x=>liveProof(x.d)).join('')+'</details>'+
   '<details><summary>개선 아이디어</summary><p>'+({skill:'선택하기 전에 보스전과 자동 사냥에서 각 스킬이 어떻게 쓰이는지 비교해 보여줘요.',idle:'앱 종료 후 유지되는 효과와 사라지는 효과를 구분해 안내해요.',offline:'게임 설치 전에 인터넷 연결이 필요한지 안내해요.',find:'아이템을 눌렀을 때 획득 경로와 아직 충족하지 않은 조건을 표시해요.',bug:'보상 대상 조건과 지급 내역을 직접 확인할 수 있게 해요.',launch:'버전 확인과 로그인에 걸리는 시간을 따로 측정해 지연 구간을 찾아요.'}[id]||plans[code][2])+'</p></details></article>';
 }
 const lead=repeat[0];
 const extra=sorted.filter(([,a])=>a.length===1);
 return '<article class="hero takeaway"><small>최근 30일 · '+os+' · 공개 자료</small><h2>'+(lead?'두 번 이상 나온 어려움 '+repeat.length+'가지':'반복된 어려움을 더 확인해야 해요')+'</h2>'+
 repeat.slice(0,3).map(([id,a])=>'<p>'+scenarios[id][1]+' <em>('+[posts(a)?'글 '+posts(a):'',a.length>posts(a)?'댓글 '+(a.length-posts(a)):''].filter(Boolean).join(' · ')+')</em></p>').join('')+
 '<small>리뷰와 게시글이 많은 순서예요. 동률이면 댓글 수를 봐요. 한 사람이 여러 번 쓸 수 있어요.</small></article>'+
 repeat.map(card).join('')+
 (extra.length?'<details class="deep"><summary>한 번만 나온 사례 '+extra.length+'개</summary>'+extra.map(card).join('')+'</details>':'')+
 (m?'<article class="liveCard"><h2>회원 카페에서 많이 묻는 주제</h2><p>카페 질문 '+m.boards[1].posts+'건 중 '+(m.boards[1].groups.M?.[0]||0)+'건이 장비·해금·다음 목표에 관한 질문이에요. 세부 상황별 건수는 확인되지 않아 위 집계와 분리했어요.</p><details><summary>건의·질문·댓글 통계 보기</summary>'+memberPanel(m)+'</details></article>':'')+
 '<details class="deep"><summary>어떤 글을 묶었나요?</summary><p>공개 글과 댓글에서 구체적인 상황이 확인되는 사례를 한 건당 한 가지로 분류해요. 단순 감상과 분류 기준에 없는 사례는 아래 전체 자료에서 확인할 수 있어요. 댓글은 의견 수이며 독립된 사건 수를 뜻하지 않아요. 신규·복귀 여부는 직접 밝힌 경우만 표시해요. 같은 기준의 이전 기간 자료가 없어 증감은 표시하지 않아요.</p></details>';
}
