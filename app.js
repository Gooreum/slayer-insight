async function start(){
const [records,releases,community,bundle]=await Promise.all(['reviews','releases','community','brief'].map(async file=>{const r=await fetch('data/'+file+'.json?v=6');if(!r.ok)throw Error(file);return r.json()}));
window.data=normalize(records);window.releases=releases;window.community=community;
verify(data);
evidence=joinEvidence(bundle,records);cases=bundle.issues;versions();
for(const item of Object.values(evidence))if(item.rid){let x=data.find(x=>x.id===item.id);x.x=item.summary+' · '+x.x;x.quote=item.excerpt}
render()
}

const markets={kr:'한국',us:'미국',jp:'일본',au:'호주',de:'독일',ca:'캐나다',gb:'영국',in:'인도'};
const topics=[
['계정·접속','다시 접속하는 과정에서 어디가 막힐까?','신규 가입과 기존 계정 복구를 분리해 조사하세요. 기기 변경과 업데이트 후 인증 실패는 별도 경로입니다.','기기 변경 → 연동 시도 → 기존 캐릭터 로드 성공 여부를 OS와 로그인 수단별로 비교','기기 변경 유저에게 기존 계정 찾기를 먼저 표시','연동 실패율','신규 가입 완료율',8,6],
['안내·조작','선택 직전에 필요한 정보가 보일까?','재료 오사용과 던전 입장 전 정보 부족은 각각 별도 검증이 필요합니다.','재료 사용 직후 복구 문의와 던전 입장 직후 이탈을 기능별로 집계','희귀 재료 소모 직전 다른 제작 용도와 잔여량 표시','소모 후 문의율','제작 완료율',4,3],
['기술 오류','어느 단계에서 플레이가 끊길까?','앱 실행, 업데이트, 광고 재생은 각각 다른 장애 경로입니다. 현재 버전에서 재현되는지 먼저 확인하세요.','OS·빌드·광고 SDK별 재생 시작, 비정상 종료, 보상 지급 로그 대조','테스트 환경에서 수정 검증 후 일부 기기에 광고 재생 복구 로직 적용','광고 중단 비율','중복 지급률',5,3],
['성장·보상','성장 부담은 언제 커질까?','초반 만족도와 장기 플레이의 반복 부담을 나눠 보세요.','가입 주차별 강화 시도 간격과 재화 부족 직후 세션 종료율 비교','강화에 필요한 재화와 획득 경로를 함께 안내','부족 직후 종료율','일평균 플레이 시간',20,17],
['콘텐츠·몰입','복귀한 유저는 다음 목표를 찾을까?','진행도별 콘텐츠 해금이 복귀 부담을 낮추는지 확인할 수 있습니다.','30일 이상 미접속자의 복귀 첫 세션 목표 달성과 다음 날 재방문 비교','복귀 직후 현재 진행도에 맞는 목표 하나를 노출','다음 날 미접속률','튜토리얼 건너뛰기 비율',42,39],['미분류','원문을 먼저 검토하세요','키워드만으로는 주제를 특정할 수 없습니다.','원문과 문의 분류를 대조','두 명의 검토자가 독립 분류','분류 불일치율','검토 시간',10,8]];
const $=id=>document.getElementById(id), types=['4–5점','3점','1–2점'],colors=['#118475','#be740d','#cf4555'];
let baseRows=[],page=7, active=-1, rows=[], groups=[],scope=-1;
for(let [k,v] of Object.entries(markets))$('market').add(new Option(v,k));
const count=(a,r)=>a.filter(x=>x.r===r).length;
const tag=r=>'<span class=tag style="color:'+colors[r]+';background:'+colors[r]+'12">'+types[r]+'</span>';
function row(x){return '<section><div class=row><small>'+x.id+' · '+x.os+' · '+x.source+' · '+markets[x.m]+' · '+(x.d.length===5?'연도 미표기 ':'')+x.d+'</small>'+tag(x.r)+'</div><small>★ '+x.star+' · 버전 '+x.ver+'</small><p>'+x.x+'</p>'+(x.quote?'<blockquote>'+x.quote+'</blockquote>':'')+'<div class=row><small>'+topics[x.t][0]+'</small><a target=_blank rel=noopener href="'+x.url+'">스토어 ↗</a></div></section>'}
function go(n,s=-1){page=n;scope=s;render();$('tabs').scrollIntoView({block:'start'})}
function focusTopic(i){active=i;render();if(innerWidth<761)$('detail').scrollIntoView()}
function reset(){for(let id of ['market','tone','q','source','year','version'])$(id).value='';active=scope=-1;chosen=0;versions();render()}
const stores=['','Google Play','App Store'];
function versions(){
 $('version').innerHTML='<option value="">전체 버전</option>';
 for(const v of [...new Set(data.filter(x=>!$('source').value||x.source===$('source').value).map(x=>x.ver))].sort().reverse())$('version').add(new Option(v,v))
}
function switchOS(i){
 $('source').value=stores[i];active=scope=chosen=-1;versions();render()
}
function render(){

 $('platforms').innerHTML=['전체','Android','iOS'].map((name,i)=>'<button aria-pressed="'+($('source').value===stores[i])+'" onclick="switchOS('+i+')">'+name+'</button>').join('');
 baseRows=data.filter(x=>(!$("source").value||x.source===$("source").value)&&(!$("version").value||x.ver===$("version").value)&&(!$('market').value||x.m===$('market').value)&&(!$('tone').value||x.r===+$('tone').value)&&x.x.toLowerCase().includes($('q').value.trim().toLowerCase()));
 rows=recent(baseRows,+$("year").value||90);
 groups=topics.map((t,i)=>({i,a:rows.filter(x=>x.t===i)})).filter(g=>g.a.length).sort((a,b)=>count(b.a,2)-count(a.a,2)||count(b.a,1)-count(a.a,1)||b.a.length-a.a.length);
 if(!groups.some(g=>g.i===active))active=(groups.find(g=>g.i!==5)||groups[0])?.i??-1;
 $('tabs').innerHTML=(page===7?[7,6]:[7,6,3,1,4,0,2,5]).map(i=>'<button aria-pressed="'+(page===i)+'" onclick="go('+i+')">'+['키워드','리뷰','가상 실험','평점 추이','업데이트','검색','지난 분석','핵심 요약'][i]+'</button>').join('');
 $('filters').hidden=$('stats').hidden=page>=6;
 $('archive').hidden=$('notes').hidden=page===7;
 if(page===7){drawLive();return}
 if(page===6){drawBrief();return}
 $('stats').innerHTML=['선택 리뷰','1–2점','3점','4–5점'].map((v,i)=>'<div><small>'+v+'</small><b style="color:'+(i?colors[3-i]:'#152c45')+'">'+(i?count(rows,3-i):rows.length)+'건</b></div>').join('');
 if(page===4){$('view').innerHTML=updates();return}
 if(page===3){$('view').innerHTML=overview();return}
 if(!rows.length){$('view').innerHTML='<article>조건에 맞는 리뷰가 없습니다. <button onclick="reset()">전체 보기</button></article>';return}
 if(page===5){$('view').innerHTML=analyst();return}
 if(active===5&&page===2){$('view').innerHTML='<article>미분류 데이터는 먼저 원문을 확인하세요. <button onclick="go(1,5)">미분류 보기</button> <button onclick="active=groups.find(g=>g.i!==5)?.i??5;render()">분류된 주제로 이동</button></article>';return}
 const a=rows.filter(x=>x.t===active),[name,title,hyp,log,idea,metric,guard,b,e]=topics[active];
 const choice='<select aria-label="주제" onchange="focusTopic(+this.value)">'+groups.map(g=>'<option value='+g.i+(active===g.i?' selected':'')+'>'+topics[g.i][0]+'</option>').join('')+'</select>';
 if(page===0){
 let max=Math.max(...groups.map(g=>g.a.length));
 $('view').innerHTML='<div class=split><article><h2>조사 우선순위</h2><small>1–2점 건수순 · 미분류는 원문 검토가 필요합니다.</small><div class=legend>'+[2,1,0].map(tag).join(' ')+'</div>'+groups.map(({i,a})=>'<button class=bar aria-pressed="'+(i===active)+'" onclick="focusTopic('+i+')"><div class=row><b>'+topics[i][0]+'</b><small>'+a.length+'건</small></div><div class=track>'+[2,1,0].map(r=>'<i style="width:'+100*count(a,r)/max+'%;background:'+colors[r]+'"></i>').join('')+'</div></button>').join('')+'</article><article id=detail><small>'+name+'　/　조사 가설 · 키워드 기반 검토 예시</small><h2>'+title+'</h2><div class=legend>'+[...new Set(a.map(x=>markets[x.m]))].join(' · ')+'　'+a.length+'건<br>'+[2,1,0].map(r=>tag(r)+' '+count(a,r)+'건').join('　')+'</div><p>'+hyp+'</p><div class=note><b>확인할 로그</b><br>'+log+'</div>'+a.slice().sort((x,y)=>y.r-x.r).slice(0,2).map(row).join('')+'<div class=row><button onclick="go(1,active)">근거 '+a.length+'건 보기</button><button class=primary onclick="go(2)">실험 설계 →</button></div></article></div><article id=matrix><h2>지역·언어별 주제 분포</h2><p>숫자를 눌러 해당 근거를 확인하세요. 색이 진할수록 표본 건수가 많습니다.</p><table><tr><th>스토어</th>'+['계정','안내','오류','성장','몰입'].map(t=>'<th>'+t+'</th>').join('')+'</tr>'+Object.keys(markets).filter(m=>rows.some(x=>x.m===m)).map(m=>'<tr><th>'+markets[m]+'</th>'+topics.map((t,i)=>{let n=rows.filter(x=>x.m===m&&x.t===i).length;return '<td>'+(n?'<button style="background:rgba(42,185,160,'+Math.min(.8,n*.19)+')" onclick="cell(\''+m+'\','+i+')">'+n+'</button>':'·')+'</td>'}).join('')+'</tr>').join('')+'</table></article>';
 }else if(page===1){
 let list=rows.filter(x=>scope<0||scope===x.t);
 $('view').innerHTML='<article><div class=row><h2>'+(scope<0?'전체 주제':topics[scope][0])+' · '+list.length+'건</h2><div class=row>'+(scope<0?'':'<button onclick="go(1)">주제 해제</button>')+'<button onclick="download()">CSV 저장</button></div></div>'+list.map(row).join('')+'</article>';
 }else{
 $('view').innerHTML='<div class=split><article id=detail>'+choice+'<h2>'+title+'</h2><p>'+hyp+'</p><h3>01　먼저 확인할 데이터</h3><p>'+log+'</p><h3>02　실험군에 적용할 변경</h3><p>'+idea+'</p><h3>03　함께 볼 지표</h3><p>'+guard+'</p><button onclick="go(1,active)">근거 '+a.length+'건</button></article><article><small>가상 시나리오 · 실제 내부 데이터 없음</small><h2>'+metric+' 변화</h2><p>각 그룹에 같은 수의 유저를 무작위로 배정한다고 가정합니다.</p>'+[['base','대조군 (%)',b,0,100,.1],['trial','실험군 (%)',e,0,100,.1],['size','그룹당 인원',1000,100,20000,100]].map(([id,l,v,m,M,s])=>'<label for='+id+'>'+l+'　<b id='+id+'V></b></label><input oninput="calc()" type=range id='+id+' min='+m+' max='+M+' step='+s+' value='+v+'>').join('')+'<div id=out class=note aria-live=polite></div><small>예상 인원은 반올림합니다. 실제 효과나 통계적 유의성을 뜻하지 않습니다.</small><p></p><button class=primary onclick="brief()">실험 계획서 저장 ↓</button> <button onclick="render()">기본값</button></article></div>';calc()
 }}
function cell(m,i){$('market').value=m;active=i;go(1,i)}
function calc(){let [b,t,n]=['base','trial','size'].map(k=>+($(k+'V').textContent=$(k).value)),d=+(t-b).toFixed(1);$('out').innerHTML='<b class=num>'+(d>0?'+':'')+d+'%p</b><br>대조군 '+Math.round(n*b/100)+'명 → 실험군 '+Math.round(n*t/100)+'명<br>예상 '+Math.round(n*Math.abs(d)/100)+'명 '+(d>0?'증가':d<0?'감소':'차이')}
function save(file,txt){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:file.endsWith('csv')?'text/csv':'text/plain'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function download(){save('reviews.csv',['ID,OS,출처,지역,표기일,주제,별점,버전,키워드,URL',...rows.filter(x=>scope<0||scope===x.t).map(x=>[x.id,x.os,x.source,markets[x.m],x.d,topics[x.t][0],String(x.star),x.ver,x.x,x.url].map(v=>'"'+v.replaceAll('"','""')+'"').join(','))].join('\n'))}
function brief(){let [n,t,h,l,i,m,g]=topics[active];save('experiment.txt',[n,t,h,'사전 확인 '+l,'실험군 '+i,'핵심 지표 '+m,'보호 지표 '+g,'가상 시나리오 · 실제 결과 아님','그룹별 '+$('size').value+'명, 대조군 '+$('base').value+'%, 실험군 '+$('trial').value+'%',$('out').innerText,'참고 사례 · 과거 선별 표본',...rows.filter(x=>x.t===active).map(x=>x.id+' '+markets[x.m]+' '+x.d+' '+x.x)].join('\n'))}
for(let id of ['market','tone','q','source','year','version'])$(id).oninput=()=>{active=scope=-1;render()};
$('clear').onclick=reset;start().then(loadLive).catch(e=>{$('view').textContent='데이터 로딩 실패 · 새로고침해 주세요.';console.error(e)})

