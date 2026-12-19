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
 for(const {k,counts} of rows){
  const item=m.summaries[k];
  if(!safe(item?.reason)||!Array.isArray(item.examples)||item.examples.length>5)throw Error('reason');
  for(const e of item.examples){
   if(!['글','댓글'].includes(e.source)||!['불편','질문','건의','의견'].includes(e.kind)||!safe(e.text))throw Error('summary');
  }
  for(const [i,s] of ['글','댓글'].entries()){
   const n=item.examples.filter(e=>e.source===s).length;
   if(n>counts[4+i]||!!n!==!!counts[4+i])throw Error('source mismatch');
  }
 }
}
function cafeSummary(m,k){
 const item=m?.summaries[k];
 if(!item)return '';
 return '<section class="cafeSummary"><h3>카페 의견 <small>AI 익명 요약 · 대표 사례</small></h3>'+
 item.examples.map(e=>'<div><b>'+esc(e.source)+' · '+esc(e.kind)+'</b><span>'+esc(e.text)+'</span></div>').join('')+
 '<p><strong>분류 근거</strong> '+esc(item.reason)+'</p></section>'
}
