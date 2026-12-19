"""Read public marketplace feeds and emit anonymized daily counts only."""
from datetime import datetime,timedelta,timezone
from urllib.request import urlopen
from collections import Counter
import hashlib,json,re
from google_play_scraper import reviews,Sort
KST=timezone(timedelta(hours=9))
end=datetime.now(KST)
start=(end-timedelta(days=89)).date()
seen=set()
def collect(source,market,lang):
    token=None
    stats=Counter()
    pages=0
    reason='limit'
    try:
        for page in range(1,11 if source=='apple' else 101):
            if source=='apple':
                url=f'https://itunes.apple.com/{market}/rss/customerreviews/page={page}/id=1635712706/sortby=mostrecent/json'
                with urlopen(url,timeout=12) as response:
                    entries=json.load(response)['feed'].get('entry',[])
                batch=[(datetime.fromisoformat(e['updated']['label']),e['content']['label'],int(e['im:rating']['label'])) for e in entries if 'im:rating' in e]
            else:
                records,token=reviews('com.gear2.growslayer',lang=lang,country=market,sort=Sort.NEWEST,count=100,continuation_token=token)
                batch=[(e['at'].replace(tzinfo=timezone.utc),e['content'],e['score']) for e in records]
            pages+=1
            if not batch:
                reason='empty';break
            for dt,body,rating in batch:
                d=dt.astimezone(KST).date()
                if not start<=d<=end.date() or dt>end or not body:continue
                h=hashlib.sha256(re.sub(r'\s+','',body.lower()).encode()).hexdigest()
                if h in seen:continue
                seen.add(h)
                stats[(str(d),rating)]+=1
            if min(x[0] for x in batch).astimezone(KST).date()<start:
                reason='cutoff';break
            if source=='play' and not getattr(token,'token',None):
                reason='end';break
    except Exception as exc:
        reason=type(exc).__name__
    print('SAMPLE '+json.dumps([source,market,pages,reason,[[d,r,n] for (d,r),n in stats.items()]]),flush=True)
print('STAMP '+end.isoformat())
for m,l in [('kr','ko'),('us','en'),('jp','ja'),('de','de'),('gb','en'),('ca','en'),('au','en'),('in','en')]:
    for s in ['apple','play']:collect(s,m,l)
