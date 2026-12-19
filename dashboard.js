const fmt=(n,j)=>n.toLocaleString('ko-KR',{maximumFractionDigits:j?2:0})+units[j];
const badge='<span class="tag sim">시뮬레이션 · 내부 데이터 없음</span>';
function spark(j,s){
 const a=s.map(x=>x.v[j]),min=Math.min(...a),max=Math.max(...a);
 const pts=a.map((v,i)=>i*240/(a.length-1)+','+(49-44*(v-min)/(max-min||1))).join(' ');
 return '<svg width="100%" height="56" viewBox="0 0 240 56" preserveAspectRatio="none" aria-label="일별 추이"><polygon points="0,56 '+pts+' 240,56" fill="currentColor" opacity=".08"/><polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
}
function cards(date,n){
 let s=periods(series,date,n).flat();
 return '<div class=cards>'+compare(date,n).map(({label,a,b,delta,flag},j)=>'<article class="'+(flag?'warn':'')+'"><div class=row><small>'+label+'</small><b>'+(delta>0?'+':'')+delta.toFixed(1)+'%</b></div><strong>'+fmt(b,j)+'</strong>'+spark(j,s)+'<small>이전 평균 '+fmt(a,j)+(flag?' · 조사 필요':'')+'</small></article>').join('')+'</div>'
}
function overview(){
 let end=series.at(-1).d,date=iso(time(end)-6*day),alerts=compare(date,7).filter(k=>k.flag);
 let hits=rows.filter(x=>x.r&&x.t===3);
 return '<article class=hero><small>운영 브리핑　/　데모 기준일 '+end+'</small><h2>'+ (hits.length?'성장 속도에 대한 의견부터 살펴보세요':'선택한 공개 사례를 검토하세요')+'</h2><p>필터에 해당하는 공개 사례 '+rows.length+'건 중 성장·보상 관련 불편 및 제안은 '+hits.length+'건입니다. '+(hits.length?'선별 표본에서 발견한 조사 후보입니다.':'조건을 변경해 다른 사례를 확인하세요.')+'</p><button onclick="active='+(hits.length?3:active)+';go(0)">이슈 조사 →</button> <button onclick="go(5)">분석 질문하기</button></article><div class=row><h2>플레이 지표</h2>'+badge+'</div><p>12월 13–19일 평균과 직전 7일 평균의 상대 변화 · 가상 추이 14일</p>'+cards(date,7)+'<article><h3>자동 탐지 · '+alerts.length+'개 지표</h3>'+alerts.map(k=>'<div class=note>'+k.label+'　'+k.delta.toFixed(1)+'%　</div>').join('')+'<small>불리한 방향으로 8% 이상 변한 지표를 표시합니다. 정체율과 오류율은 상승, 나머지는 하락 기준입니다. 재화 수급비는 획득량 ÷ 소비량입니다. 공개 리뷰와의 인과관계는 확인할 수 없습니다.</small></article>';
}
let releaseIndex=5,span=7;
function updates(){
 let [ver,d,log]=releases[releaseIndex],sets=periods(rows,d,span);
 return '<article><div class=row><select aria-label="업데이트" onchange="releaseIndex=+this.value;render()">'+releases.map(([v,date],j)=>'<option value='+j+(j===releaseIndex?' selected':'')+'>'+date+' · '+v+'</option>').reverse().join('')+'</select><select aria-label="기간" onchange="span=+this.value;render()">'+[3,7,14].map(n=>'<option value='+n+(span===n?' selected':'')+'>전후 '+n+'일</option>').join('')+'</select></div><h2>'+log+'</h2><a href="https://apps.apple.com/us/app/slayer-legend/id1635712706" target=_blank rel=noopener>미국 App Store 업데이트 내역 ↗</a><p>연도가 생략된 날짜는 2026년으로 해석했습니다. 리뷰의 앱 버전은 알 수 없어 작성일로만 나눴습니다. 날짜 미상 '+rows.filter(x=>!time(x.d)).length+'건 제외.</p></article><div class=split>'+sets.map((s,j)=>'<article><b>'+(j?'출시일 이후':'출시 전')+' · '+s.length+'건</b><p>'+iso(time(d)+(j-1)*span*day)+' ~ '+iso(time(d)+(j*span-1)*day)+'</p>'+(s.map(row).join('')||'해당 기간에 수집된 사례 없음')+'</article>').join('')+'</div><p>소규모 표본이므로 업데이트 효과는 판단할 수 없습니다.</p>'+badge+'<p>같은 기간의 가상 지표 · 전후 평균과 상대 증감률</p>'+cards(d,span)
}
function analyst(){
 return '<article><h2>근거 기반 질의</h2><p>한국어 요약·주제 검색과 규칙 기반 집계를 사용합니다. 브라우저에 호환 AI 모델이 이미 설치된 경우 추가 가설을 생성할 수 있습니다.</p><form class=filters onsubmit="event.preventDefault();answer()"><input id=ask aria-label="분석 질문" placeholder="성장 정체와 관련된 의견은?" maxlength=250 required><button class=primary>분석</button></form><div class=row>'+['성장 정체','계정 복구','화면 멈춤','복귀'].map(q=>'<button onclick="answer(this.textContent)">'+q+'</button>').join('')+'</div><div id=reply aria-live=polite></div></article>'
}
function answer(q){
 if(q)$('ask').value=q;
 const hits=findEvidence($('ask').value,rows),el=$('reply');
 if(!hits.length){el.textContent='일치하는 근거가 없습니다. 검색어나 필터를 변경하세요.';return}
 let shown=hits.slice(0,5),t=shown[0].t;
 el.innerHTML='<div class=note>관련 사례 '+hits.length+'건 · 이용 차질 '+count(hits,2)+'건 · 개선 의견 '+count(hits,1)+'건 · 긍정 '+count(hits,0)+'건</div><b>첫 번째 근거와 연결된 조사 가설</b><p>'+topics[t][2]+'</p><button onclick="active='+t+';go(2)">실험 설계</button> <button id=gen>기기 AI로 가설 생성</button><p id=answerText></p><h3>검색 근거 · 최대 5건</h3>'+shown.map(row).join('');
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
