// AI-assisted editorial snapshot. Counts and individual links are resolved at load time.
let evidence, cases, chosen=0;
function joinEvidence(bundle,records){
 const links=new Map(data.map(x=>[x.rid,x]));
 const result={};
 for(const [key,item] of Object.entries(bundle.entries)){
   const record=links.get(item.rid);
   if(item.rid&&!record)throw Error('Missing ID: '+key);
   const ref={...item,...record};
   if(!ref.summary||!recent([ref],90).length||!['www.reddit.com','gall.dcinside.com','play.google.com','apps.apple.com'].includes(new URL(ref.url).hostname))throw Error('Invalid evidence');
   result[key]=ref;
 }
 if(new Set(Object.values(result).map(r=>r.url)).size!==Object.keys(result).length)throw Error('Duplicate link');
 for(const c of bundle.issues)if(!c.refs.length||c.refs.some(k=>!result[k]))throw Error('Missing evidence');
 return result;
}
function evidenceBlock(ref){
 const meta=ref.star?' · ★ '+ref.star+' · '+ref.ver:'';
 return '<section class=proof><div class=row><small>'+(ref.os||'OS 미확인')+' · '+ref.source+' · '+ref.d+meta+'</small><a target=_blank rel=noopener href="'+ref.url+'">원문 ↗</a></div>'+
 (ref.excerpt?'<blockquote lang="auto">“'+ref.excerpt+'”</blockquote>':'')+'<div>'+ref.summary+'</div></section>'
}
function issueText(c){
 return [c.area,c.title,c.priority+' / '+c.team,'관찰',c.fact,'확인되지 않은 부분',c.limit,'검증',c.check,'제안',c.action,'측정',c.metric,c.guard,'공개 근거',...c.refs.map(k=>{const r=evidence[k];return r.d+' '+(r.os||'OS 미확인')+' · '+r.source+' · '+r.summary+'\n'+r.url})].join('\n\n')
}
function choose(i){
 chosen=i;drawBrief();
 if(innerWidth<851)$('caseDetail').scrollIntoView({block:'start'})
}
function drawBrief(){
 const src=$('source').value,os=src==='App Store'?'iOS':src?'Android':'전체';
 const sample=data.filter(x=>!src||x.source===src);
 const visible=cases.map((a,i)=>i).filter(i=>!src||cases[i].area===os||cases[i].area==='공통 기획').sort((i,j)=>Number(cases[i].area==='공통 기획')-Number(cases[j].area==='공통 기획'));
 if(!visible.includes(chosen))chosen=visible[0];
 const c=cases[chosen],refs=c.refs.map(k=>evidence[k]);
 const panel=visible.map(i=>{const a=cases[i];return '<button class=caseBtn onclick="choose('+i+')" aria-pressed="'+(chosen===i)+'"><span class="chip p'+i+'">'+a.priority+'</span><small> '+a.area+' · '+a.label+'</small><b>'+a.title+'</b><small>근거 '+a.refs.length+'건　↗</small></button>'}).join('');
 const weekly=recent(sample,7).filter(x=>x.star<=2);
 const linked=Object.values(evidence).filter(x=>!src||x.source===src);
 const matched=linked.filter(x=>x.rid);
 const covered=weekly.filter(x=>matched.some(t=>t.id===x.id));
 $('view').innerHTML='<article class="hero heads"><small>AI 원문 분석　 /　 2026.12.20　·　공개 자료 기반</small><h2>'+(os==='Android'?'버전 확인 단계에서 접속이 막히는지 확인하세요':os==='iOS'?'스토리 스킵 버튼의 터치 영역을 점검하세요':'Android는 접속 단계, iOS는 스킵 버튼을 먼저 확인하세요')+'</h2><p>'+os+' · 최근 7일 리뷰 '+recent(sample,7).length+'건　·　1–2점 '+weekly.length+'건 중 '+covered.length+'건의 원문을 연결했습니다.</p><div class=row><span>90일 표본　Android 236건　·　iOS 20건　｜　수집량이 달라 건수로 품질을 비교할 수 없습니다.</span><button onclick="go(3)">평점 데이터 보기 →</button></div></article>'+
 '<div class=briefGrid><aside><h2>검토할 문제 '+visible.length+'개</h2><small>스토어 기준으로 제보를 구분했습니다. 공통 기획 3건은 양쪽에서 검토할 제안으로, 다른 플랫폼 근거도 함께 표시합니다. OS 미확인 제보는 전체에서 볼 수 있습니다.</small>'+panel+'</aside>'+
 '<article id=caseDetail><div class=row><span class="chip p'+chosen+'">'+c.priority+'</span><small>'+c.area+' · '+c.team+'</small></div><h2>'+c.title+'</h2><p>'+c.why+'</p><h3>원문에서 확인한 내용</h3>'+c.fact+
 '<div class=uncertain><b>판단을 보류한 부분</b><br>'+c.limit+'</div><details open><summary>근거 '+refs.length+'건 · 발췌와 요약</summary>'+refs.map(evidenceBlock).join('')+'</details>'+
 '<div class=proposal><h3>먼저 확인할 것</h3>'+c.check+'<h3>개선안</h3>'+c.action+'<h3>효과를 볼 지표</h3><b>'+c.metric+'</b><p>'+c.guard+'</p></div>'+
 '<button class=primary onclick="save(\'slayer-issue-'+(chosen+1)+'.txt\',issueText(cases[chosen]))">근거가 포함된 업무 메모 저장 ↓</button></article></div>'+
 '<article><details><summary>분석 범위와 원문 연결 방식</summary><p>2026년 12월 20일 App Store 20건은 최신순 피드의 리뷰 ID로 연결했습니다. Google Play 한국어·영어 최신순 첫 20건씩을 읽고, 구체적인 사례와 반대 의견 14건을 문구로 대조해 수집 당시 ID와 연결했습니다. 같은 문구가 여러 번 나온 경우 날짜를 대조했습니다. 리뷰 날짜는 한국 시간 기준이라 스토어 표시와 하루 차이가 날 수 있습니다. 개별 링크가 목록으로 열리면 발췌문을 참고하세요.</p><p>최근 Reddit 6건, 디시인사이드 2건은 제목·본문·댓글을 함께 검토했습니다. 질문과 댓글은 한 사례로 세고 댓글 내용은 공식 규칙으로 간주하지 않았습니다. 90일 집계의 256건 전부를 AI로 읽은 것은 아닙니다. 이 브리핑은 사전 분석본입니다. 측정 지표는 제안이며 실제 내부 실험 결과는 없습니다.</p><a href="https://github.com/Gooreum/slayer-insight/actions/runs/50512342281" target=_blank rel=noopener>리뷰 ID 대조 기록 ↗</a></details>'+
 '<details><summary>연결된 원문 · '+os+' '+linked.length+'건</summary>'+linked.sort((a,b)=>b.d.localeCompare(a.d)).map(evidenceBlock).join('')+'</details></article>';
}
