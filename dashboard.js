function avg(a){return a.length?(a.reduce((n,x)=>n+x.star,0)/a.length).toFixed(2):'—'}
function low(a){return a.length?(count(a,2)*100/a.length).toFixed(1)+'%':'—'}
function selectPeriod(n){$('year').value=n===90?'':String(n);render()}
function overview(){
 const n=+$('year').value||90;
 const sample=rows.filter(x=>x.t!==5);
 const days=Array.from({length:n},(_,i)=>iso(time(cutoff)-(n-i-1)*day));
 const counts=days.map(d=>rows.filter(x=>x.d===d)),max=Math.max(1,...counts.map(a=>a.length));
 const chart=counts.map((a,i)=>'<button class="column" title="'+days[i]+' · '+a.length+'건" aria-label="'+days[i]+' '+a.length+'건" onclick="daily(this)" style="height:'+Math.max(2,100*a.length/max)+'%;background:linear-gradient(to top,#ce5e43 '+(100*count(a,2)/(a.length||1))+'%,#199989 0)"></button>').join('');
 const latest=rows[0]?.d??'없음';
 const compareCards=[7,30,90].map(k=>{
 const a=recent(baseRows,k);
 return '<button onclick="selectPeriod('+k+')" aria-pressed="'+(k===n)+'"><small>최근 '+k+'일 · '+a.length+'건</small><strong>★ '+avg(a)+'</strong><small>1–2점 '+count(a,2)+'건 · '+low(a)+'</small></button>'
 }).join('');
 const total=k=>[...community[k].slice(-n)].reduce((a,b)=>a+Number(b),0);
 const posts=[
 ['12-19','Reddit','카르마 선택지가 열리는 조건을 묻는 글','https://www.reddit.com/r/SlayerLegend/comments/1yol593/'],
 ['12-17','Reddit','다이아를 어디에 먼저 쓸지 묻는 글','https://www.reddit.com/r/SlayerLegend/comments/1ymua8p/'],
 ['12-16','디시인사이드','온라인 방치가 필수인지 묻는 글','https://gall.dcinside.com/mgallery/board/view/?id=slayer&no=4508'],
 ['12-12','디시인사이드','광고 제거 구매 후 오르 제작까지의 기간 질문','https://gall.dcinside.com/mgallery/board/view/?id=slayer&no=4506']
 ].filter(([d])=>days.includes('2026-'+d));
 return '<article class=hero><small>최근 '+n+'일　/　'+days[0]+' – '+cutoff+'</small><h2>'+rows.length+'건 중 1–2점 '+count(rows,2)+'건 · '+low(rows)+'</h2><p>마지막 리뷰 '+latest+'　·　키워드 분류 '+sample.length+'건, 미분류 '+(rows.length-sample.length)+'건</p><button onclick="go(1)">최신순 보기 →</button> <button onclick="go(4)">업데이트 비교</button></article>'+
 '<div class="cards periods">'+compareCards+'</div><article><h2>날짜별 리뷰 수</h2><small>주황은 1–2점, 초록은 3–5점입니다. 막대를 눌러 날짜를 확인하세요.</small><div class=chart>'+chart+'</div><div class=row><small>'+days[0]+'</small><b id=dayInfo></b><small>'+cutoff+'</small></div><p>같은 종료일을 기준으로 비교한 누적 표본입니다. 12월 20일은 부분 집계입니다.</p></article>'+
 '<article style="margin-top:16px"><h2>커뮤니티에서 나온 질문</h2><p>최근 '+n+'일 · Reddit '+total('reddit')+'건 · 국내 갤러리 일반글 '+total('dc')+'건</p><small>OS 구분 없이 기간만 적용한 게시물 수입니다. 평점 집계와 별개이며 아래는 제목을 요약한 사례입니다.</small>'+posts.map(([d,s,t,u])=>'<section><a target=_blank rel=noopener href="'+u+'">'+d+' · '+s+'　'+t+' ↗</a></section>').join('')+
 '<div class=note><b>확인할 가설</b><br>새 기능의 해금 조건을 찾기 어려운지 확인해 보세요. 카르마 최초 노출 후 도움말 열람률과 첫 선택 완료율을 함께 살펴볼 수 있습니다.</div></article>'
}
function daily(btn){$('dayInfo').textContent=btn.title}
let releaseIndex=5,span=7;
function updates(){
 const [ver,d,log]=releases[releaseIndex];
 const android=rows.filter(x=>x.os==='Android');
 const versionsPanel=$('source').value==='App Store'?'':'<article><h2>Android · 버전별 리뷰</h2><p>출시일을 확인할 수 없어 리뷰에 기재된 버전별로 집계했습니다.</p>'+([...new Set(android.map(x=>x.ver))].map(v=>{
 const group=android.filter(x=>x.ver===v);
 return '<details><summary>'+v+' · '+group.length+'건 · 1–2점 '+count(group,2)+'건</summary>'+group.map(row).join('')+'</details>'
 }).join('')||'해당 리뷰가 없습니다.')+'</article>';
 if($('source').value==='Google Play')return versionsPanel;
 const sets=periods(rows.filter(x=>x.os==='iOS'),d,span);
 const from=iso(time(cutoff)-((+$('year').value||90)-1)*day);
 return versionsPanel+'<article><h2>iOS · 출시 전후 리뷰</h2><div class=row><select aria-label="업데이트" onchange="releaseIndex=+this.value;render()">'+releases.map(([v,date],j)=>'<option value='+j+(j===releaseIndex?' selected':'')+'>'+date+' · '+v+'</option>').reverse().join('')+'</select><select aria-label="기간" onchange="span=+this.value;render()">'+[3,7,14].map(n=>'<option value='+n+(span===n?' selected':'')+'>전후 '+n+'일</option>').join('')+'</select></div><h2>'+log+'</h2><a href="https://apps.apple.com/us/app/slayer-legend/id1635712706" target=_blank rel=noopener>미국 App Store 업데이트 내역 ↗</a><p>iOS 출시일 기준입니다. 700.1.1은 Apple 조회 API로 확인했고 앞선 버전의 연도는 2026년으로 해석했습니다. 현재 필터에 해당하는 리뷰만 비교합니다.</p></article><div class=split>'+sets.map((s,j)=>{
 let first=iso(time(d)+(j-1)*span*day),last=iso(time(d)+(j*span-1)*day);
 const partial=first<from||last>=cutoff;
 first=first<from?from:first;last=last>cutoff?cutoff:last;
 return '<article><b>'+(j?'출시일 이후':'출시 전')+' · '+s.length+'건</b><p>'+(first>last?'선택 기간 밖':first+' ~ '+last+(partial?' · 부분 집계':''))+'</p><h2>★ '+avg(s)+'　/　1–2점 '+low(s)+'</h2><small>해당 버전 표기 '+s.filter(x=>x.ver===ver).length+'건 · 버전 미상 '+s.filter(x=>x.ver==='미상').length+'건</small>'+s.map(row).join('')+'</article>'
 }).join('')+'</div><p>작성 시점과 실제 업데이트 적용 시점은 다를 수 있습니다. 이 비교만으로 인과관계를 판단할 수 없습니다.</p>'
}
function analyst(){
 return '<article><h2>근거 기반 질의</h2><p>주제 키워드 검색과 규칙 기반 집계를 사용합니다. 브라우저에 호환 AI 모델이 이미 설치된 경우 추가 가설을 생성할 수 있습니다.</p><form class=filters onsubmit="event.preventDefault();answer()"><input id=ask aria-label="분석 질문" placeholder="성장와 관련된 의견은?" maxlength=250 required><button class=primary>분석</button></form><div class=row>'+['성장','계정 복구','기술 오류','콘텐츠'].map(q=>'<button onclick="answer(this.textContent)">'+q+'</button>').join('')+'</div><div id=reply aria-live=polite></div></article>'
}
function answer(q){
 if(q)$('ask').value=q;
 const hits=findEvidence($('ask').value,rows),el=$('reply');
 if(!hits.length){el.textContent='일치하는 근거가 없습니다. 검색어나 필터를 변경하세요.';return}
 let shown=hits.slice(0,5),t=shown[0].t;
 el.innerHTML='<div class=note>관련 사례 '+hits.length+'건 · 1–2점 '+count(hits,2)+'건 · 3점 '+count(hits,1)+'건 · 4–5점 '+count(hits,0)+'건</div><b>첫 번째 주제의 조사 예시 · 원문 확인 필요</b><p>'+topics[t][2]+'</p><button onclick="active='+t+';go(2)">실험 설계</button> <button id=gen>기기 AI로 가설 생성</button><p id=answerText></p><h3>검색 근거 · 최대 5건</h3>'+shown.map(row).join('');
 $('gen').onclick=()=>generate(shown,$('answerText'))
}
async function generate(items,out){
 let session;
 try{
 if(!globalThis.LanguageModel||await LanguageModel.availability()!=='available')throw Error();
 out.textContent='기기에서 분석 중…';
 session=await LanguageModel.create();
 let result=JSON.parse(await session.prompt('Return only JSON {"hypothesis":"one qualitative hypothesis in Korean without digits","ids":["R01"]}. Use only provided review IDs, no metrics. Data: '+JSON.stringify(items.map(({id,x})=>({id,x})))));
 if(!Array.isArray(result.ids)||!result.ids.length||!result.ids.every(id=>items.some(x=>x.id===id))||typeof result.hypothesis!=='string'||/\d/.test(result.hypothesis))throw Error();
 out.textContent='검증 전 AI 가설 · '+result.hypothesis+' ('+result.ids.join(', ')+')'
 }catch{out.textContent='기기 모델을 사용할 수 없거나 근거 검증에 실패했습니다. 위의 분류 결과와 아래 근거를 확인하세요.'}finally{session?.destroy()}
}
