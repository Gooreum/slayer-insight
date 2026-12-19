"""Rolling public store archive. No account or author fields."""
from live import now,KST,fetch,topics,model,instruction,reviews,Sort
from datetime import datetime,timezone,timedelta
from pathlib import Path
from collections import Counter
import json,requests,re,hashlib,time,os
import numpy as np

start=now-timedelta(days=365)
rows={}
audit={}
def collect(src,m,lang):
 token=None
 seen=set()
 reason='limit'
 recent=0
 for page in range(1,11 if src=='iOS' else 101):
  for retry in range(3):
   try:
    if src=='iOS':
     feed=fetch(f'https://itunes.apple.com/{m}/rss/customerreviews/page={page}/id=1635712706/sortby=mostrecent/json').json()['feed']
     batch=[(datetime.fromisoformat(e['updated']['label']),e['content']['label'],int(e['im:rating']['label']),e['id']['label'],e.get('im:version',{}).get('label')) for e in feed.get('entry',[]) if 'im:rating' in e]
    else:
     records,next_token=reviews('com.gear2.growslayer',lang=lang,country=m,sort=Sort.NEWEST,count=100,continuation_token=token)
     batch=[(e['at'].replace(tzinfo=timezone.utc),e['content'],e['score'],e['reviewId'],e.get('reviewCreatedVersion')) for e in records]
    if not batch and retry<1:time.sleep(1);continue
    break
   except Exception:
    if retry==2:raise
    time.sleep(2)
  if not batch:reason='empty';break
  ids={b[3] for b in batch}
  if ids<=seen:reason='repeat';break
  seen.update(ids)
  for dt,body,star,rid,v in batch:
   if not start<=dt<=now or not body or not re.fullmatch('[a-zA-Z0-9.-]+',str(rid)):continue
   body=' '.join(re.sub(r'https?://\S+|[\w.+-]+@[\w.-]+|(?:\+82|01[016789])[- .\d]{8,14}', '[삭제]',body).split())
   if not body:continue
   recent+=1
   url=f'https://apps.apple.com/{m}/app/id1635712706?see-all=reviews&reviewId={rid}' if src=='iOS' else f'https://play.google.com/store/apps/details?id=com.gear2.growslayer&gl={m}&reviewId={rid}'
   date=dt.astimezone(KST).isoformat(timespec='seconds')
   key=hashlib.sha256((model+instruction+url+body).encode()).hexdigest()
   if (src,rid) not in rows or date>rows[src,rid]['date']:
    rows[src,rid]=dict(key=key,date=date,src=src,star=star,version=v,url=url,body=body)
  if min(b[0] for b in batch)<start:reason='cutoff';break
  if src=='Android':
   token=next_token
   if not getattr(token,'token',None):reason='end';break
 audit[src+' '+m]=[page,reason,recent]
 print('MARKET',src,m,page,reason,recent,flush=True)

encoder='embeddinggemma:300m'
def embed(inputs):
 out=[]
 for i in range(0,len(inputs),32):
  r=requests.post('http://127.0.0.1:11434/api/embed',json=dict(model=encoder,input=inputs[i:i+32],truncate=False),timeout=240)
  r.raise_for_status()
  out.extend(r.json()['embeddings'])
 if len(out)!=len(inputs):raise ValueError('incomplete embeddings')
 arr=np.asarray(out)
 return arr/np.linalg.norm(arr,axis=1,keepdims=True)

def analyze(docs):
 labels={**topics,'Q':'I love this game! Great fun, good game, awesome graphics and enjoyable gameplay. Highly recommend it.','R':'No specific feedback, greetings, unrelated, emoji, random words','P':'I dislike this game, bad game, disappointing'}
 anchors=embed(['task: classification | query: '+v for v in labels.values()])
 pending=[];owners=[]
 for i,d in enumerate(docs):
  body=d.pop('body')
  d['excerpt']=body[:105]
  for pos in range(0,len(body),500):
   pending.append('task: classification | query: '+body[pos:pos+500]);owners.append(i)
 scores=embed(pending)@anchors.T
 if not np.isfinite(scores).all():raise ValueError('score')
 best={}
 for i,s in zip(owners,scores):
  if i not in best or s.max()>best[i].max():best[i]=s
 for i,d in enumerate(docs):
  d['codes']=[list(labels)[int(best[i].argmax())]]
 print('ANALYZED',len(docs),Counter(d['codes'][0] for d in docs),flush=True)

if __name__=='__main__':
 for m,l in [('kr','ko'),('us','en'),('jp','ja'),('de','de'),('gb','en'),('ca','en'),('au','en'),('in','en')]+[(m,None) for m in 'tw hk fr br th id ph vn'.split()]:
  for src in (['iOS','Android'] if l else ['iOS']):
   try:collect(src,m,l)
   except Exception as e:
    audit[src+' '+m]=[0,type(e).__name__,0]
    print('FAILED',src,m,type(e).__name__,flush=True)
 docs=sorted(rows.values(),key=lambda d:d['date'],reverse=True)
 counts=Counter(d['src'] for d in docs)
 print('COUNTS',counts,flush=True)
 if not all(counts[s] for s in ['Android','iOS']) or len({d['key'] for d in docs})!=len(docs):raise ValueError('coverage')
 analyze(docs)
 data=dict(checked=now.isoformat(),start=start.isoformat(),docs=docs,counts=counts,audit=audit,model=encoder,run=os.environ['GITHUB_RUN_ID'])
 Path('year.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
