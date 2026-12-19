const cafeName='네이버 카페';
function cafeSignal(c){
 const x=c.excerpt;
 const rules=[
 ['T',/숙제|소탕 가능|할게 너무 많|오래 쳐다봐야/],
 ['U',/이해 못|한글인데 어렵|복잡해지|난잡할|설명글|효과를 읽어봐도/],
 ['L',/무접속|오프라인|온라인인가/],
 ['E',/버그.*보상|보상.*누락/],
 ['N',/업뎃 어디|패키지 추가|상시구매|콜라보|이벤트 안내 어디|용협|협곡은요|순차적으로 푸는|냅둬줘/]
 ];
 const tags=rules.filter(([,r])=>r.test(x)).map(([k])=>k);
 const base=reconcile(c);
 const codes=tags.length?tags:base.codes.filter(k=>k!=='O'||/번역|언어|한글화/.test(x)).filter(k=>k!=='A'||/업데이트.*(반복|오류|멈)|패치.*(멈|반복)/.test(x)).filter(k=>k!=='M'||/어떻게|[?？]|알려/.test(x));
 if(!codes.length)codes.push('R');
 return codes.join()===c.codes.join()?base:{...c,codes,initial:c.codes,reason:'한국어 표현 검토'}
}
function cafeThreads(f){
 const items=f.cafe?.threads||[];
 const seen=new Set();
 return items.map(t=>{
  if(!/^https:\/\/m\.cafe\.naver\.com\/slayergear2\/\d+$/.test(t.url)||seen.has(t.url)||!Array.isArray(t.comments))throw Error('Cafe URL');
  seen.add(t.url);
  for(const r of [t,...t.comments]){
   if(r.url!==t.url||r.src!==cafeName||!r.excerpt||!r.codes?.length||!r.codes.every(k=>Object.hasOwn(plans,k))||!(Date.parse(r.date)<=Date.parse(f.checked)&&Date.parse(r.date)>=Date.parse(f.checked)-30*day))throw Error('Cafe evidence')
  }
  const comments=t.comments.map(cafeSignal);
  const post=reconcile(t);
  const signals=t.official?comments:[post,...comments];
  return {...post,comments,postCodes:post.codes,codes:[...new Set(signals.flatMap(x=>x.codes).filter(k=>plans[k][1]))],signals}
 })
}
function cafeProof(t,k){
 const matched=t.comments.filter(c=>!k||c.codes.includes(k));
 return '<section class=proof><div class=row><small>네이버 카페 · '+(t.official?'운영진 공지':'유저 글')+' · '+esc(t.date.slice(0,10))+'</small><a target=_blank rel=noopener href="'+esc(t.url)+'">원문 ↗</a></div><b>'+esc(t.title)+'</b><p>'+esc(t.excerpt.slice(t.excerpt.startsWith(t.title)?t.title.length:0))+'</p>'+
 (k&&!t.official&&t.postCodes.includes(k)?'<small>본문에서 언급</small>':'')+
 (matched.length?'<details '+(k?'open':'')+'><summary>'+(k?'관련 ':'')+'댓글 '+matched.length+'건</summary>'+matched.map(c=>'<blockquote>'+esc(c.codes.every(k=>k==='R')?'구체적인 문제 미확인 · 원문에서 보기':c.excerpt)+'</blockquote><small>'+esc(c.date.slice(0,10))+' · '+c.codes.map(code=>plans[code][0]).join(' / ')+(c.initial?' · 검토 전 '+c.initial.map(code=>plans[code][0]).join(' / '):'')+'</small>').join('')+'</details>':'')+'</section>'
}
function cafePanel(threads,stats){
 const mentions=Object.entries(plans).filter(([,v])=>v[1]).map(([k,[title]])=>{
  const replies=threads.flatMap(t=>t.comments).filter(c=>c.codes.includes(k)).length;
  const posts=threads.filter(t=>t.codes.includes(k)).length;
  return {title,posts,replies}
 }).filter(g=>g.posts).sort((a,b)=>b.posts-a.posts||b.replies-a.replies);
 const breakdown=mentions.map(g=>'<section class=row><b>'+g.title+'</b><small>글 '+g.posts+'개 · 댓글 '+g.replies+'개</small></section>').join('');
 const n=threads.reduce((sum,t)=>sum+t.comments.length,0);
 return '<article class=liveCard><details><summary>네이버 카페 · 본문 '+threads.length+'건과 댓글 '+n+'건</summary><p>공개 공지와 건의·질문 게시판의 최신 일반 글 각 4개까지 확인합니다. 로그인 필요 '+esc(stats.login)+'건 · 기간 외 또는 날짜 미확인 '+esc(stats.old)+'건 · 접근 오류 '+esc(stats.failed)+'건 · 댓글 확인 제한 '+esc(stats.partial)+'건</p><p>운영진 본문은 배경 정보입니다. 같은 글의 여러 댓글이 같은 주제를 언급해도 순위에는 1건으로 반영합니다. 댓글 링크는 원 게시글로 연결됩니다. 한국어 댓글은 AI 분류 뒤 숙제·공략·보상 등 발췌 표현을 규칙으로 대조합니다. 닉네임은 따로 수집하지 않으며, 이미지·스티커 등 본문 텍스트가 없는 댓글은 빠질 수 있습니다.</p><h3>카페에서 나온 주제</h3>'+ (breakdown||'<p>구체적인 문제로 분류된 의견이 없습니다.</p>')+'<h3>공개 본문과 댓글</h3>'+threads.map(t=>cafeProof(t)).join('')+'</details></article>'
}
