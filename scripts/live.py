import os,json,requests
from bs4 import BeautifulSoup
from concurrent.futures import ThreadPoolExecutor
def check(url):
 try:
  r=requests.get(url,headers={'User-Agent':'SlayerInsight/1.0 (+https://github.com/Gooreum/slayer-insight)'},timeout=15)
  soup=BeautifulSoup(r.content,'html.parser')
  print('RESULT',url,r.status_code,len(r.content),len(soup.select('entry, tr.ub-content, .gall-detail-lst li, article')),str(soup.title)[:75])
 except Exception as e:print('ERROR',type(e).__name__)
with ThreadPoolExecutor(5) as pool:
 list(pool.map(check,['https://www.reddit.com/r/SlayerLegend/new/.rss?limit=25','https://www.reddit.com/r/SlayerLegend/new/','https://gall.dcinside.com/mgallery/board/lists/?id=slayer','https://m.dcinside.com/board/slayer','https://game.naver.com/lounge/Slayer_Legend/home','https://www.reddit.com/r/SlayerLegend/new.json?limit=25']))
for model in ['openai/gpt-4.1-mini','openai/gpt-4o-mini']:
 r=requests.post('https://models.github.ai/inference/chat/completions',headers={'Authorization':'Bearer '+os.environ['GH_TOKEN']},json={'model':model,'messages':[{'role':'user','content':'Say OK'}]},timeout=45)
 print('RESULT',model,r.status_code,r.text[:120])
 if r.ok:break
