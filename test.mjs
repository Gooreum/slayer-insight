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
console.log('OK')
assert.equal((view.innerHTML.match(/class="cafeSummary"/g)||[]).length,Object.keys(m.summaries).length)
for(const patch of [{reason:'https://example.com'},{examples:[]},{examples:[{source:'글',kind:'질문',text:'테스트를 위한 예시 문장입니다.'}]}]){
 ctx.patch=patch
 assert.throws(()=>run('checkMembers({...m,summaries:{...m.summaries,H:{...m.summaries.H,...patch}}})'))
}
run('reviewDays=365;drawLive()')
assert.ok(!view.innerHTML.includes('cafeSummary'))
