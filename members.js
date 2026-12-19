let memberStats;
const memberNames=['건의','질문'];
function checkMembers(m){
 if(!/^\d{4}-\d\d-\d\d$/.test(m.date)||!Array.isArray(m.boards)||m.boards.length!==2)throw Error('invalid snapshot')
 if(![m.start,m.date].every(d=>typeof d==='string'&&new Date(d).toISOString().slice(0,10)===d)||Date.parse(m.date)-Date.parse(m.start)!==29*86400000)throw Error('period');
 if(m.method!=='llm-evidence-v1'||!m.official)throw Error('method');
 for(const b of [...m.boards,m.official]){
  let classified=0;
  for(const [key,n] of Object.entries(b.replyGroups)){
   if(!Object.hasOwn(plans,key)||!Number.isSafeInteger(n)||n<1)throw Error('reply group');
   classified+=n
  }
  if(classified!==b.comments||b.listedComments!==b.comments+b.excluded||!Number.isSafeInteger(b.excluded)||b.excluded<0)throw Error('reply coverage');
  if(b===m.official)continue;
  if(!Number.isSafeInteger(b.pages)||b.pages<1)throw Error("pages");
  let posts=0,replies=0;
  for(const [key,pair] of Object.entries(b.groups)){
   if(!Object.hasOwn(plans,key)||!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isSafeInteger)||pair[0]<1||pair[1]<0)throw Error('invalid group');
   posts+=pair[0];replies+=pair[1]
  }
  if(posts!==b.posts||replies!==b.comments||!Number.isSafeInteger(b.excluded)||b.excluded<0)throw Error('coverage')
 }
 checkSummaries(m);return m
}
async function fetchMembers(){
 try{
  const r=await fetch('data/members.json',{cache:'no-store'});
  if(r.ok)memberStats=checkMembers(await r.json());
  cafeYear=null;
  const y=await fetch('data/cafe-year.json',{cache:'no-store'});
  if(y.ok&&memberStats)cafeYear=mergeYear(memberStats,await y.json())
 }catch{}
}

function checkSummaries(m){
 const rows=aggregateOpinions([],m).rows;
 if(!m.summaries||Object.keys(m.summaries).length!==rows.length)throw Error('topic coverage');
 const safe=s=>typeof s==='string'&&s.trim().length>=8&&s.length<=180&&!/[<>@#“”"\n]|https?:|www\.|\d{5}|네이버\.미|답글쓰기|작성자|닉네임/i.test(s);
 for(const {k,boards} of rows){
  const list=m.summaries[k]?.examples;
  if(!Array.isArray(list))throw Error('missing entries');
  const remaining=boards.map(pair=>pair.slice());
  for(const e of list){
   const i=['건의','질문','공지'].indexOf(e.board),j=['글','댓글'].indexOf(e.source);
   if(i<0||j<0||--remaining[i][j]<0)throw Error('unexpected source');
   if(Object.keys(e).sort().join()!=='board,kind,reason,source,text'||!['불편','질문','건의','의견'].includes(e.kind)||!safe(e.text)||!safe(e.reason)||e.text===e.reason)throw Error('invalid entry');
  }
  if(remaining.flat().some(Boolean))throw Error('incomplete topic')
 }
}
function cafeSummary(m,k){
 const list=m?.summaries[k]?.examples;
 if(!list)return '';
 return '<section class="cafeSummary"><h3>카페 의견 '+list.length+'건 <small>AI 익명 요약</small></h3>'+
 ['글','댓글'].map(source=>{
  const entries=list.filter(e=>e.source===source);
  if(!entries.length)return '';
  return '<details '+(entries.length<=4?'open':'')+'><summary>'+(source==='글'?'게시글':'댓글')+' '+entries.length+'건 · 요약과 분류 근거</summary>'+
  '<ol>'+entries.map((e,i)=>'<li class="cafeEntry"><div><b>'+esc(e.kind)+'</b><small>'+esc(e.board)+' 게시판 · '+source+' '+(i+1)+'</small></div><p>'+esc(e.text)+'</p><div class="reason"><b>분류 근거</b> '+esc(e.reason)+'</div></li>').join('')+'</ol></details>'
 }).join('')+'</section>'
}

let cafeYear;
function mergeYear(base,y){
 if(y.date!==base.date||y.before!==base.start||Date.parse(y.date)-Date.parse(y.start)!==364*86400000)throw Error('annual boundary');
 const m=JSON.parse(JSON.stringify(base));
 m.start=y.start;
 const covered=[new Set(),new Set()];
 const offsets=[0,0],listed=[0,0],nat=n=>Number.isSafeInteger(n)&&n>=0;
 for(const block of y.blocks){
  const {board,offset,posts,comments,examples}=block,i=memberNames.indexOf(board),b=m.boards[i];
  if(!b||!nat(offset)||offset+posts>y.targets[i].posts||![posts,comments,block.listed].every(nat)||!posts||comments>block.listed)throw Error('block');
  for(let j=offset;j<offset+posts;j++){
   if(covered[i].has(j))throw Error('duplicate coverage');
   covered[i].add(j);
  }
  offsets[i]+=posts;listed[i]+=block.listed;
  const rest=[posts,comments];
  function add(k,j,n){
   if(!n)return;
   if(j)b.replyGroups[k]=(b.replyGroups[k]||0)+n;
   else (b.groups[k]??=[0,0])[0]+=n;
  }
  for(const {k,...e} of examples){
   const j=['글','댓글'].indexOf(e.source);
   if(!Object.hasOwn(topicText,k)||e.board!==board||j<0||--rest[j]<0)throw Error('item');
   add(k,j,1);
   (m.summaries[k]??={examples:[]}).examples.push(e);
  }
  rest.forEach((n,j)=>add('R',j,n));
  b.posts+=posts;b.comments+=comments;b.listedComments+=block.listed;b.excluded+=block.listed-comments;
 }
 checkSummaries(m);
 const fmt=n=>n.toLocaleString('ko-KR');
 const progress=m.boards.map((b,i)=>{
  const t=y.targets[i];
  if(!nat(t.posts)||!nat(t.listed)||offsets[i]>t.posts||listed[i]>t.listed)throw Error('annual coverage');
  if(offsets[i]===t.posts&&listed[i]!==t.listed)throw Error('incomplete replies');
  return memberNames[i]+'글 '+fmt(b.posts)+' / '+fmt(base.boards[i].posts+t.posts)+'건 · 유효 댓글 '+fmt(b.comments)+'건 (목록 대조 '+fmt(b.listedComments)+' / '+fmt(base.boards[i].listedComments+t.listed)+'건)';
 });
 const complete=y.targets.every((t,i)=>offsets[i]===t.posts);
 return {m,notice:'<article><b>카페 1년 자료 · '+(complete?'건의·질문 분석 완료':'일부 분석')+'</b><p>'+progress.join('<br>')+'</p>게시글 작성일 기준으로 분석한 글과 댓글만 아래 통계에 포함했어요. 공지 댓글은 최근 30일분 '+m.official.comments+'건만 포함했어요. 다른 커뮤니티는 제외했어요.</article>'};
}
