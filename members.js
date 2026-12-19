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
 return m
}
async function fetchMembers(){
 try{
  const r=await fetch('data/members.json',{cache:'no-store'});
  if(r.ok)memberStats=checkMembers(await r.json())
 }catch{}
}
