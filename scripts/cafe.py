"""Only visible, logged-out Naver Cafe pages. No accounts or browser profiles."""
import re,time,hashlib
from datetime import datetime,timedelta
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
def date(text,zone):
 m=re.search(r'\d{4}\.\d{2}\.\d{2}\.\s*\d\d:\d\d',text)
 return datetime.strptime(m[0],'%Y.%m.%d. %H:%M').replace(tzinfo=zone) if m else None
def clean(text):
 return ' '.join(re.sub(r'https?://\S+|[\w.+-]+@[\w.-]+|(?:\+82|01[016789])[- .\d]{8,14}|@[\w가-힣]+','[삭제]',text.replace('\u200b','')).split())
def read_comments(p):
 return p.locator('.comment_item').evaluate_all("""els=>els.map(e=>[e.querySelector('.comment_content')?.innerText||'',e.querySelector('.comment_footer')?.innerText||'']).filter(x=>x[0])""")
def collect(now):
 stats=dict(listed=0,login=0,failed=0,old=0,partial=0)
 threads=[]
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,channel='chrome')
  p=browser.new_page(locale='ko-KR',timezone_id='Asia/Seoul')
  p.set_default_timeout(10000)
  links={}
  for board in [35,18]:
   try:
    p.goto(f'https://cafe.naver.com/f-e/cafes/30457160/menus/{board}?viewType=L',wait_until='domcontentloaded',timeout=25000)
    sel='a[href*="/articles/"]'
    p.locator(sel).first.wait_for(state='attached')
    found=p.locator(sel).evaluate_all("""els=>els.filter(e=>e.innerText.trim()&&!e.href.includes('commentFocus')).map(e=>[e.href,e.innerText.trim()])""")
    n=0
    for url,title in found:
     match=re.search('/30457160/articles/([0-9]+)',url)
     if not match:continue
     aid=match[1]
     official=bool(re.search('업데이트.*안내|진행 상황 공유|패치 안내|점검 안내',title))
     if not official and (n>=4 or re.search('수칙|제재에 관한 안내|감사 편지',title)):continue
     if not official:n+=1
     links[aid]=(title,official,board)
   except Exception as ex:stats['failed']+=1;print('CHECK board',board,type(ex).__name__,flush=True)
  stats['listed']=len(links)
  print('CHECK cafe links',len(links),flush=True)
  p=browser.new_page(**pw.devices['Pixel 7'],locale='ko-KR',timezone_id='Asia/Seoul')
  p.set_default_timeout(12000)
  for aid,(title,official,board) in links.items():
   comments=[]
   url='https://m.cafe.naver.com/slayergear2/'+aid
   try:
    time.sleep(1)
    response=p.goto(url,wait_until='domcontentloaded',timeout=25000)
    p.wait_for_function("()=>location.hostname==='nid.naver.com'||document.querySelector('.se-viewer,.ArticleSectionLoggerContent .content,.ArticleContentWrap .content')?.innerText?.trim().length>0")
    if urlparse(p.url).hostname!='m.cafe.naver.com':
     stats['login']+=1;continue
    dt=date(p.locator('.date').first.inner_text(),now.tzinfo)
    if not dt or not now-timedelta(days=30)<=dt<=now:stats['old']+=1;continue
    body=clean(p.locator('.se-viewer, .ArticleSectionLoggerContent .content, .ArticleContentWrap .content').first.inner_text())
    if not body:continue
    official=official or '카페매니저' in p.locator('body').inner_text()[:190]
    thread=dict(src='네이버 카페',url=url,date=dt.isoformat(),body=clean(title)+' '+body,title=clean(title)[:90],official=official,board=board,comments=[])
    threads.append(thread)
    p.locator('.ArticleComment, .comment_item').first.wait_for(state='attached',timeout=5000)
    comments=read_comments(p)
    more=p.get_by_role('link',name='다음 댓글 더보기')
    if more.count():
     more.first.click()
     p.wait_for_function("n=>document.querySelectorAll('.comment_content').length>n",arg=len(comments))
     for _ in range(10):
      if not p.get_by_text('다음 댓글 더보기',exact=True).count():break
      n=len(read_comments(p))
      p.get_by_text('다음 댓글 더보기',exact=True).first.click()
      p.wait_for_function("n=>document.querySelectorAll('.comment_content').length>n",arg=n)
     comments=read_comments(p)
   except Exception as exc:
    if 'nid.naver.com' in p.url:stats['login']+=1;continue
    if not threads or threads[-1]['url']!=url:
     stats['failed']+=1;print('CHECK skip',aid,type(exc).__name__,urlparse(p.url).hostname,p.title()[:45],len(p.locator('body').inner_text()),str(exc).splitlines()[0][:100],flush=True);continue
    stats['partial']+=1

   for i,(msg,footer) in enumerate(comments):
    stamp=date(footer,now.tzinfo)
    text=clean(msg)
    if not stamp or not text or not dt<=stamp<=now or '삭제된 댓글' in text:continue
    thread['comments'].append(dict(src='네이버 카페',url=url+'#comment-'+str(i),date=stamp.isoformat(),body=text))
   print('CHECK cafe',aid,len(body),len(thread['comments']),flush=True)
  browser.close()
 print('RESULT cafe',stats,len(threads),sum(len(t['comments']) for t in threads),flush=True)
 return dict(stats=stats,threads=threads)
