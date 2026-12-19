let memberStats;
const memberNames=['건의','질문'];
function checkMembers(m){
 if(!/^\d{4}-\d\d-\d\d$/.test(m.date)||!Array.isArray(m.boards)||m.boards.length!==2)throw Error('invalid snapshot')
 for(const b of m.boards){
  let posts=0,replies=0;
  for(const [key,pair] of Object.entries(b.groups)){
   if(!Object.hasOwn(plans,key)||!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isSafeInteger)||pair[0]<1||pair[1]<0)throw Error('invalid group');
   posts+=pair[0];replies+=pair[1]
  }
  if(!posts||posts>15||posts!==b.posts||replies!==b.comments||!Number.isSafeInteger(b.excluded)||b.excluded<0)throw Error('coverage')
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
 return '<article class="liveCard members"><small>네이버 카페 회원 게시판　·　'+esc(m.date)+' 별도 집계</small><h2>건의·질문 '+total('posts')+'건과 댓글 '+total('comments')+'건</h2>'+
 m.boards.map((b,i)=>{
  const list=Object.entries(b.groups).sort((a,b)=>b[1][0]-a[1][0]||b[1][1]-a[1][1]);
  return '<details '+(i?'open':'')+'><summary>'+memberNames[i]+' '+b.posts+'건 · 댓글 '+b.comments+'건</summary>'+list.map(([k,[n,c]])=>{
   const [name,,action,metric]=plans[k];
   return '<details class=issue><summary><div class=row><b>'+name+'</b><strong>'+n+'건 · '+Math.round(n*100/b.posts)+'%</strong></div><div class=track><div style="width:'+100*n/b.posts+'%"></div></div><small>해당 글에 달린 댓글 '+c+'건</small></summary><div class=proposal><h3>개선 실험</h3>'+action+'<h3>확인할 지표</h3>'+metric+'</div></details>'
  }).join('')+'<a href="https://cafe.naver.com/f-e/cafes/30457160/menus/'+(i?18:35)+'?viewType=L" target=_blank rel=noopener>'+memberNames[i]+' 게시판 열기 ↗</a></details>'
 }).join('')+'<p>각 게시판 최신 일반 글을 주제 하나씩으로 분류했습니다. 댓글 수는 대화량이며 찬성표가 아닙니다. 내용이 없거나 가려진 댓글 '+total('excluded')+'건은 제외했습니다. 공개 자료 순위와 별도이며 회원 글 원문은 표시하지 않습니다.</p></article>'
}
