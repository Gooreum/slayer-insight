import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>fs.readFileSync(p,'utf8')
const m=JSON.parse(read('data/members.json'))
const view={}, ctx=vm.createContext({URL,day:86400000,stores:['','Android','iOS'],$:id=>id==='view'?view:{value:''},m})
const run=s=>vm.runInContext(s,ctx)
for(const p of ['members.js','problems.js','live.js'])run(read(p))
run('memberStats=checkMembers(m)')
assert.equal(run('aggregateOpinions([],m).all'),m.boards.reduce((n,b)=>n+b.posts+b.comments,m.official.comments))
assert.throws(()=>run('checkMembers({...m,method:"legacy"})'))
assert.throws(()=>run('checkMembers({...m,official:{...m.official,comments:-1}})'))
const checked=new Date().toISOString(),start=new Date(Date.now()-365*86400000).toISOString()
const docs=['Android','iOS','Reddit'].map((src,i)=>({src,key:'id'+i,date:checked,version:'1',codes:['Q'],excerpt:'과금 필요 없이 재밌음',url:'https://'+['play.google.com','apps.apple.com','www.reddit.com'][i]+'/?reviewId=1'}))
ctx.f={year:{checked,start:new Date(Date.parse(checked)-365*86400000).toISOString(),docs:docs.slice(0,2),counts:{Android:1,iOS:1},audit:{}},community:{checked,status:{},docs:docs.slice(2)},version:'v',model:'test'}
run('accept(f);drawLive()')
assert.equal(run('aggregateOpinions(annual.docs,null).matched'),0)
for(const change of [{codes:[]},{codes:['Q','H']},{excerpt:''},{key:'id0'},{url:'https://other.invalid'}]){
 ctx.change=change
 assert.throws(()=>run('accept({...f,community:{...f.community,docs:[{...f.community.docs[0],...change}]}})'))
}
if(process.argv[2])ctx.f=JSON.parse(read(process.argv[2]))
run('accept(f);reviewDays=365;drawLive()')
assert.ok(view.innerHTML.includes('전체 의견'))
assert.equal(run('recentStores(annual,365,"전체").length'),ctx.f.year.docs.length)
run('reviewDays=30;drawLive()')
assert.ok(view.innerHTML.includes('카페 댓글'))
const rows=run('aggregateOpinions([],m)')
for(const [pattern,n] of [[/class="cafeSummary"/g,rows.rows.length],[/class="cafeEntry"/g,rows.matched],[/class="reason"/g,rows.matched]])assert.equal((view.innerHTML.match(pattern)||[]).length,n)
for(const row of rows.rows){
 const list=m.summaries[row.k].examples
 assert.equal(list.length,row.n)
 for(const e of list)assert.ok(view.innerHTML.includes(run('esc('+JSON.stringify(e.reason)+')')))
}
for(const change of [a=>a.pop(),a=>a.push(a[0]),a=>a[0].reason='',a=>a[0].board='기타',a=>a[0].text='https://example.com',a=>a[0].id=123]){
 ctx.bad=structuredClone(m)
 change(Object.values(ctx.bad.summaries)[0].examples)
 assert.throws(()=>run('checkMembers(bad)'))
}
run('reviewDays=365;drawLive()')
assert.ok(!view.innerHTML.includes('cafeSummary'))
console.log('OK',rows.matched,rows.rows.map(r=>r.k+r.n))
ctx.y=JSON.parse(read('data/cafe-year.json'))
run('cafeYear=mergeYear(m,y);drawLive()')
assert.ok(view.innerHTML.includes('cafeSummary'))
assert.equal(run('aggregateOpinions([],cafeYear.m).all-aggregateOpinions([],m).all'),ctx.y.blocks.reduce((n,b)=>n+b.posts+b.comments,0))
assert.throws(()=>run('mergeYear(m,{...y,before:y.date})'))
assert.throws(()=>run('mergeYear(m,{...y,blocks:y.blocks.concat(y.blocks)})'))
run('reviewDays=30;drawLive()')
assert.ok(!view.innerHTML.includes('일부 분석'))
const fixture=JSON.parse(JSON.stringify(ctx.y))
const idx=fixture.blocks.findIndex(b=>b.board==='질문')
const first=fixture.blocks.splice(idx,1)[0]
ctx.gap=fixture
assert.equal(run('mergeYear(m,gap).m.boards[1].posts'),run('mergeYear(m,y).m.boards[1].posts')-first.posts)
fixture.blocks.push(first)
assert.equal(run('mergeYear(m,gap).m.boards[1].comments'),run('mergeYear(m,y).m.boards[1].comments'))
first.offset=-1
assert.throws(()=>run('mergeYear(m,gap)'))
first.offset=fixture.targets[1].posts
assert.throws(()=>run('mergeYear(m,gap)'))
