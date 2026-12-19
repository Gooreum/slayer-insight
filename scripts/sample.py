"""Read public marketplace feeds and emit anonymized daily counts only."""
from datetime import datetime,timedelta,timezone
from urllib.request import urlopen
from collections import Counter
import hashlib,json,re
from google_play_scraper import reviews,Sort
from match_sources import link
KST=timezone(timedelta(hours=9))
end=datetime.now(KST)
start=(end-timedelta(days=89)).date()
seen=set()
rules=[
'로그인|계정|복구|연동|login|log in|sign in|account|recover|アカウント|ログイン|konto',
'설명|버튼|메뉴|화면 구성|가독|튜토리얼|tutorial|interface|button|inventory|guide|confus|menu|\\bui\\b|チュートリアル',
'멈|오류|꺼져|튕|렉이|버그|접속|crash|freeze|freezing|bug|stuck on loading|disconnect|起動|落ち|absturz',
'성장|재화|보상|과금|뽑기|다이아|강화|결제|광고|grind|reward|progress|pay|p2w|f2p|level|diamond|upgrade|gems|ads|課金|広告|werbung',
'이벤트|캐릭터|콘텐츠|스토리|길드|복귀|업데이트|컨텐츠|content|event|story|guild|update|returning|イベント']
def tags(body):
    return [i for i,rule in enumerate(rules) if re.search(rule,body,re.I)]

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
                batch=[(datetime.fromisoformat(e['updated']['label']),e['content']['label'],int(e['im:rating']['label']),e['id']['label'],e.get('im:version',{}).get('label')) for e in entries if 'im:rating' in e]
            else:
                records,token=reviews('com.gear2.growslayer',lang=lang,country=market,sort=Sort.NEWEST,count=100,continuation_token=token)
                batch=[(e['at'].replace(tzinfo=timezone.utc),e['content'],e['score'],e['reviewId'],e.get('reviewCreatedVersion')) for e in records]
            pages+=1
            if not batch:
                reason='empty';break
            for dt,body,rating,rid,ver in batch:
                d=dt.astimezone(KST).date()
                if not start<=d<=end.date() or dt>end or not body:continue
                h=hashlib.sha256(re.sub(r'\s+','',body.lower()).encode()).hexdigest()
                if h in seen:continue
                seen.add(h)
                link(body,rid)
                stats[(str(d),rating)]+=1
                if not re.fullmatch('[0-9a-zA-Z.-]+',str(rid)):continue
                print('ITEM '+json.dumps([source,market,str(d),rating,str(rid),ver if ver and re.fullmatch('[0-9.]+',ver) else '',tags(body)]))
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
try:
    with urlopen('https://itunes.apple.com/lookup?id=1635712706&country=us',timeout=12) as r:
        x=json.load(r)['results'][0]
    print('REL '+json.dumps([x['version'],x['currentVersionReleaseDate'],x['releaseNotes'][:380]]))
except Exception as exc:print('RELERR',type(exc).__name__)
try:
    from xml.etree import ElementTree as ET
    with urlopen('https://www.reddit.com/r/SlayerLegend/new/.rss?limit=100',timeout=12) as r:
        root=ET.fromstring(r.read())
    for e in root.findall('{*}entry'):
        d=datetime.fromisoformat(e.findtext('{*}published')).astimezone(KST).date()
        if start<=d<=end.date():print('COMM '+json.dumps([str(d),e.find('{*}link').get('href'),tags(e.findtext('{*}title'))]))
except Exception as exc:print('REDDITERR',str(exc)[:60])
try:
    from bs4 import BeautifulSoup
    for page in range(1,11):
        with urlopen('https://gall.dcinside.com/mgallery/board/lists/?id=slayer&page='+str(page),timeout=12) as r:
            soup=BeautifulSoup(r.read(),'html.parser')
        dates=[]
        for tr in soup.select('tr.ub-content'):
            no=tr.select_one('.gall_num')
            if not no or not no.get_text(strip=True).isdigit():continue
            tm=tr.select_one('.gall_date').get('title','')[:10]
            if not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}',tm):continue
            dates.append(tm)
            if str(start)<=tm<=str(end.date()):print('DC '+json.dumps([tm,no.get_text(strip=True),tags(tr.select_one('.gall_tit').get_text())]))
        print('DCPAGE',page,len(dates))
        if not dates or max(dates)<str(start):break
        import time
        time.sleep(1)
except Exception as exc:print('DCERR',str(exc)[:60])
