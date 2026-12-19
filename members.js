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
  if(r.ok)memberStats=checkMembers(await r.json())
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
