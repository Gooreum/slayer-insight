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
function drawLive(){
 const f=feed,os=['전체','Android','iOS'][stores.indexOf($('source').value)];
 if(!f&&feedError){
  drawBrief();
  $('view').innerHTML='<div class=uncertain>자동 분석본에 연결하지 못해 2026년 12월 20일 고정 자료를 표시합니다. <a href="'+workflow+'">실행 내역 ↗</a></div>'+$('view').innerHTML;
  return
 }
 if(!f){
  $('view').innerHTML='<article>'+(feedError?'자동 분석본을 불러오지 못했습니다. <a href="'+workflow+'">실행 내역 ↗</a> <button onclick="go(6)">12월 20일 분석 보기</button>':'최근 분석을 불러오는 중…')+'</article>';return
 }
 const visible=f.issues.filter(a=>os==='전체'||a.area===os);
 const docs=f.docs.filter(d=>os==='전체'||d.src===os);
 const failures=Object.entries(f.status).filter(([,v])=>v!=='ok').map(([k,v])=>esc(k)+' ('+esc(v)+')');
 const stamp=s=>esc(s.slice(0,16).replace('T',' '));
 $('view').innerHTML='<article class="hero heads"><small>자동 브리핑　/　'+esc(f.model)+'</small><h2>'+esc(visible[0].problem)+'</h2><p>수집 '+stamp(f.checked)+' KST<br>AI 분석 '+stamp(f.analyzed)+' KST</p><div class=row><span>'+['Android','iOS','디시인사이드','Reddit'].map(s=>s+' '+f.docs.filter(d=>d.src===s).length+'건').join('　')+'</span><a style="color:white" href="'+workflow+'/runs/'+esc(f.run)+'" target=_blank rel=noopener>실행 기록 ↗</a></div></article>'+
 (feedError||Date.now()-Date.parse(f.checked)>36*3600000?'<div class=uncertain>최신 수집 여부를 확인할 수 없어 마지막 저장본을 표시합니다.</div>':'')+
 (failures.length?'<div class=uncertain>수집 오류 · '+failures.join(', ')+'</div>':'')+
 '<p>최근 30일 공개 글 중 스토어별 최신 1–2점 리뷰를 우선하고, 커뮤니티는 가장 최근 글을 분석합니다. 커뮤니티는 전체에서 확인할 수 있습니다. 다른 탭은 2026년 12월 20일 고정 자료입니다.</p>'+
 visible.map(a=>'<article class=liveCard><span class=chip>'+esc(a.area)+'</span><h2>'+esc(a.problem)+'</h2><p>'+esc(a.fact)+'</p>'+liveProof(f.docs[a.id])+'<div class=proposal><h3>확인할 내용</h3>'+esc(a.check)+'<h3>개선안</h3>'+esc(a.action)+'<h3>효과 지표</h3>'+esc(a.metric)+'</div></article>').join('')+
 '<article><details><summary>수집 후보 '+docs.length+'건 · 앞부분 발췌</summary>'+docs.map(liveProof).join('')+'</details><p>매일 07:17 KST 수집 예정 · 내용이 바뀌면 재분석합니다. 그룹별 한 건씩 최대 350자를 입력하며 근거 링크와 발췌는 서버가 연결합니다. AI 해석과 개선안은 검증이 필요합니다.</p></article>'
}
