const feedUrl='https://raw.githubusercontent.com/Gooreum/slayer-insight/brief-feed/live.json';
const workflow='https://github.com/Gooreum/slayer-insight/actions';
let feed,feedError=false;
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")}
function validateFeed(f){
 const hosts={'Android':'play.google.com',iOS:'apps.apple.com','디시인사이드':'gall.dcinside.com',Reddit:'www.reddit.com'};
 if(!f.isolated||!Number.isFinite(Date.parse(f.checked))||!Number.isFinite(Date.parse(f.analyzed))||!/^\d+$/.test(f.run)||!f.status||f.issues.length!==3)throw Error('metadata');
 for(const d of f.docs){
  const u=new URL(d.url);
  if(!d.excerpt||u.protocol!=='https:'||u.hostname!==hosts[d.src]||!(Date.parse(d.date)<=Date.parse(f.checked)+60000&&Date.parse(d.date)>=Date.parse(f.checked)-30*day))throw Error('source')
 }
 for(const area of ['Android','iOS','커뮤니티']){
  const a=f.issues.find(x=>x.area===area),d=f.docs[a.id];
  if(!d||area!==(d.star?d.src:'커뮤니티')||!['problem','fact','check','action','metric'].every(k=>typeof a[k]==='string'&&a[k].trim()))throw Error('case')
 }
 return f
}
async function loadLive(){
 try{
  const r=await fetch(feedUrl,{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error('fetch');
  feed=validateFeed(await r.json());
  try{localStorage.setItem('brief7',JSON.stringify(feed))}catch{}
 }catch{
  feedError=true;
  try{feed=validateFeed(JSON.parse(localStorage.getItem('brief7')))}catch{}
 }
 if(page===7)drawLive()
}
function liveProof(d){
 return '<section class=proof><div class=row><small>'+esc(d.src)+' · '+esc(d.date.slice(0,10))+(d.star?' · ★ '+esc(d.star)+' · '+esc(d.version||'버전 미상'):' · OS 미확인')+'</small><a target=_blank rel=noopener href="'+esc(d.url)+'">원문 ↗</a></div><blockquote>'+esc(d.excerpt)+'</blockquote></section>'
}
function reviewProposal(a,d){
 const body=d.excerpt;
 const question=/[?？]/.test(body);
 const result={...a, fact:question?'사용자가 아래와 같이 질문했습니다.':a.fact};
 const guide=(problem,check,action,metric)=>({...result,problem,check,action,metric,guide:true});
 if(/update all the time|계속 업데이트|업데이트 반복/i.test(body))
  return guide('업데이트가 반복돼 플레이하기 어렵다는 제보','같은 빌드에서 업데이트 화면이 다시 뜨는지 재현하고, 실행부터 첫 전투까지 걸린 시간을 비교합니다.','이미 받은 파일은 다시 받지 않도록 검증하고, 남은 용량과 재시도 상태를 표시합니다.','동일 빌드에서 업데이트 화면이 두 번 이상 뜬 세션 비율');
 if(/온라인\s*방치/.test(body)&&question)
  return guide('온라인 방치가 꼭 필요한지 묻는 이용자','온라인과 오프라인에서 얻는 보상, 누적 상한, 화면 내 안내를 대조합니다.','오프라인 보상 화면에 두 방식의 차이와 누적 한도를 함께 표시하는 실험을 합니다.','안내 노출 후 같은 주제로 문의한 이용자 비율');
 if(/스킵/.test(body)&&/작아|작고|작음/.test(body))
  return guide(a.problem,'기기 크기별로 첫 터치가 버튼 영역을 벗어나는지 재현합니다.',a.action+' · 시각 크기와 터치 영역을 각각 조정해 비교합니다.','첫 터치 후 2초 안에 같은 버튼을 다시 누른 세션 비율');
 return result
}
function drawLive(){
 const f=feed,os=['전체','Android','iOS'][stores.indexOf($('source').value)];
 if(!f&&feedError){
  drawBrief();
  $('view').innerHTML='<div class=uncertain>자동 분석본에 연결하지 못해 2026년 12월 20일 고정 자료를 표시합니다. <a href="'+workflow+'">실행 내역 ↗</a></div>'+$('view').innerHTML;
  return
 }
 if(!f){
  $('view').innerHTML='<article>최근 분석을 불러오는 중…</article>';return
 }
 const visible=f.issues.filter(a=>os==='전체'||a.area===os).map(a=>reviewProposal(a,f.docs[a.id]));
 const docs=f.docs.filter(d=>os==='전체'||d.src===os);
 const failures=Object.entries(f.status).filter(([,v])=>v!=='ok').map(([k,v])=>esc(k)+' ('+esc(v)+')');
 const stamp=s=>esc(s.slice(0,16).replace('T',' '));
 $('view').innerHTML='<article class="hero heads"><small>자동 브리핑　/　'+esc(f.model)+'</small><h2>'+esc(visible[0].problem)+'</h2><p>수집 '+stamp(f.checked)+' KST<br>AI 분석 '+stamp(f.analyzed)+' KST</p><div class=row><span>'+['Android','iOS','디시인사이드','Reddit'].map(s=>s+' '+esc(f.counts?.[s]??0)+'건').join('　')+'</span><a style="color:white" href="'+workflow+'/runs/'+esc(f.run)+'" target=_blank rel=noopener>실행 기록 ↗</a></div></article>'+
 (feedError||Date.now()-Date.parse(f.checked)>36*3600000?'<div class=uncertain>최신 수집 여부를 확인할 수 없어 마지막 저장본을 표시합니다.</div>':'')+
 (failures.length?'<div class=uncertain>수집 오류 · '+failures.join(', ')+'</div>':'')+
 '<p>최근 30일 수집분에서 '+f.docs.length+'건을 추려 '+f.issues.length+'건을 개별 분석했습니다. 스토어별 최신 저평점(1–2점)과 커뮤니티 최신 글을 우선합니다. 커뮤니티는 전체에서 확인할 수 있습니다. 다른 탭은 2026년 12월 20일 고정 자료입니다.</p>'+
 visible.map(a=>'<article class=liveCard><span class=chip>'+esc(a.area)+'</span><h2>'+esc(a.problem)+'</h2><p>'+esc(a.fact)+'</p>'+liveProof(f.docs[a.id])+'<div class=proposal><small>'+(a.guide?'원문 키워드 기반 검토안 · AI 초안 보완':'AI 제안 · 검증 필요')+'</small><h3>확인할 내용</h3>'+esc(a.check)+'<h3>개선안</h3>'+esc(a.action)+'<h3>효과 지표</h3>'+esc(a.metric)+'</div><details><summary>AI 분석 제목과 개선안 초안</summary><p>'+esc(f.issues.find(x=>x.id===a.id).problem)+'</p>'+esc(f.issues.find(x=>x.id===a.id).action)+'</details></article>').join('')+
 '<article><details><summary>수집 후보 '+docs.length+'건 · 앞부분 발췌</summary>'+docs.map(liveProof).join('')+'</details><p>매일 07:17 KST 수집 예정 · 내용이 바뀌면 재분석합니다. 그룹별 한 건씩 최대 350자를 입력하며 근거 링크와 발췌는 서버가 연결합니다. AI 해석과 개선안은 검증이 필요합니다.</p></article>'
}
