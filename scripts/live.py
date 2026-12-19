import re, time, requests
from datetime import datetime,timedelta,timezone
from bs4 import BeautifulSoup
from google_play_scraper import reviews,Sort
KST=timezone(timedelta(hours=9))
now=datetime.now(KST)
rows={}
status={}
def fetch(url):
 r=requests.get(url,headers={'User-Agent':'SlayerInsight/1.0 (+https://github.com/Gooreum/slayer-insight)'},timeout=15)
 r.raise_for_status()
 return r
def add(src,stamp,body,url,star=None,version=None):
 d=stamp.astimezone(KST)
 if not now-timedelta(days=30)<=d<=now or not body:return
 body=re.sub(r'https?://\S+|[\w.+-]+@[\w.-]+|(?:\+82|01[016789])[- .\d]{8,14}', '[삭제]',body)
 body=' '.join(body.split())
 if not body:return
 key=(src,url.split('reviewId=')[-1])
 row=dict(src=src,date=d.isoformat(timespec='seconds'),body=body,url=url,star=star,version=version)
 if key not in rows or rows[key]['date']<row['date']:rows[key]=row
def dc():
 root='https://gall.dcinside.com/mgallery/board/'
 seen=set()
 for index in range(1,101):
  page=BeautifulSoup(fetch(root+'lists/?id=slayer&page='+str(index)).content,'html.parser')
  before=len(seen)
  reached=False
  for tr in page.select('tr.ub-content'):
   no=tr.select_one('.gall_num')
   if not no or not no.get_text(strip=True).isdigit():continue
   stamp=tr.select_one('.gall_date').get('title','')
   if not stamp:continue
   dt=datetime.fromisoformat(stamp).replace(tzinfo=KST)
   if dt<now-timedelta(days=30):reached=True;continue
   url=root+'view/?id=slayer&no='+no.get_text(strip=True)
   if url in seen:continue
   seen.add(url)
   time.sleep(1)
   body=BeautifulSoup(fetch(url).content,'html.parser').select_one('.write_div')
   if body and body.get_text(strip=True):
    add('디시인사이드',dt,tr.select_one('.gall_tit').get_text(' ',strip=True)+' '+body.get_text(' ',strip=True),url)
 
  if reached or not page.select('tr.ub-content'):return
  if len(seen)==before:raise ValueError('repeated DC page')
 raise ValueError('DC limit')

def reddit():
 from xml.etree import ElementTree as ET
 feed=ET.fromstring(fetch('https://www.reddit.com/r/SlayerLegend/new/.rss?limit=100').content)
 for e in feed.findall('{*}entry'):
  content=BeautifulSoup(e.findtext('{*}content') or '','html.parser')
  body=content.get_text(' ',strip=True).split('submitted by')[0].strip()
  url=e.find('{*}link').get('href')
  if body and url.startswith('https://www.reddit.com/r/SlayerLegend/comments/'):
   add('Reddit',datetime.fromisoformat(e.findtext('{*}published')),e.findtext('{*}title')+' '+body,url)
