let memberStats;
const memberNames=['건의','질문'];
function checkMembers(m){
 if(!/^\d{4}-\d\d-\d\d$/.test(m.date)||!Array.isArray(m.boards)||m.boards.length!==2)throw Error('invalid snapshot')
 if(![m.start,m.date].every(d=>typeof d==='string'&&new Date(d).toISOString().slice(0,10)===d)||Date.parse(m.date)-Date.parse(m.start)!==29*86400000)throw Error('period');
 for(const b of m.boards){
  let classified=0;
  for(const [key,n] of Object.entries(b.replyGroups)){
   if(!Object.hasOwn(plans,key)||!Number.isSafeInteger(n)||n<1)throw Error('reply group');
   classified+=n
  }
  if(classified!==b.comments||b.listedComments!==b.comments+b.excluded||!Number.isSafeInteger(b.pages)||b.pages<1)throw Error('reply coverage');
  let posts=0,replies=0;
  for(const [key,pair] of Object.entries(b.groups)){
   if(!Object.hasOwn(plans,key)||!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isSafeInteger)||pair[0]<1||pair[1]<0)throw Error('invalid group');
   posts+=pair[0];replies+=pair[1]
  }
  if(posts!==b.posts||replies!==b.comments||!Number.isSafeInteger(b.excluded)||b.excluded<0)throw Error('coverage')
 }
 return m
}
async function fetchMembers(){
 try{
  const r=await fetch('data/members.json',{cache:'no-store'});
  if(r.ok)memberStats=checkMembers(await r.json())
 }catch{}
}
function memberPanel(m){
 const total=k=>m.boards.reduce((s,b)=>s+b[k],0);
 return '<article class="liveCard members"><small>네이버 카페 회원 게시판　·　30일 별도 집계<br>'+esc(m.start)+' ~ '+esc(m.date)+' KST</small><h2>건의·질문 '+total('posts')+'건과 댓글 '+total('comments')+'건</h2>'+
 m.boards.map((b,i)=>{
  const list=Object.entries(b.groups).sort((a,b)=>b[1][0]-a[1][0]||b[1][1]-a[1][1]);
  return '<details '+(i?'open':'')+'><summary>'+memberNames[i]+' '+b.posts+'건 · 댓글 '+b.comments+'건</summary><p>목록 '+b.pages+'페이지 확인 · 댓글 '+b.listedComments+'건 중 '+b.excluded+'건 제외</p><details><summary>댓글 자체의 주제별 빈도</summary>'+Object.entries(b.replyGroups).sort((a,b)=>b[1]-a[1]).map(([k,n])=>'<p>'+plans[k][0]+' · '+n+'건</p>').join('')+'</details>'+list.map(([k,[n,c]])=>{
   const [name,,action,metric]=plans[k];
   return '<details class=issue><summary><div class=row><b>'+name+'</b><strong>'+n+'건 · '+Math.round(n*100/b.posts)+'%</strong></div><div class=track><div style="width:'+100*n/b.posts+'%"></div></div><small>해당 글에 달린 댓글 '+c+'건</small></summary><div class=proposal><h3>개선 실험</h3>'+(action||'추가 사례 확인 후 판단')+'<h3>확인할 지표</h3>'+(metric||'미정')+'</div></details>'
  }).join('')+'<a href="https://cafe.naver.com/f-e/cafes/30457160/menus/'+(i?18:35)+'?viewType=L" target=_blank rel=noopener>'+memberNames[i]+' 게시판 열기 ↗</a></details>'
 }).join('')+'<p>공지 제외 일반 글은 대표 주제별로, 댓글·답글은 별도로 분류했습니다. 표시 댓글 '+total('listedComments')+'건을 대조했습니다. 댓글 수는 대화량이며 찬성표가 아닙니다. 내용이 없거나 가려진 댓글 '+total('excluded')+'건은 제외했습니다. 공개 자료 순위와 별도이며 회원 글 원문은 표시하지 않습니다.</p></article>'
}
