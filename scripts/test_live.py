import unittest,json
from unittest.mock import patch,Mock
from datetime import timedelta
import live

class Checks(unittest.TestCase):
 def setUp(self):
  live.rows.clear()
 def test_input(self):
  def add(days,text):
   live.add('Android',live.now-timedelta(days=days),text,'https://play.google.com',2)
  add(31,'과거 리뷰입니다')
  add(-1,'미래 리뷰입니다')
  add(1,'제보 010-1234-5678 여기')
  add(2,'제보 010-1234-5678  여기')
  self.assertEqual(len(live.rows),1)
  self.assertNotIn('010',next(iter(live.rows.values()))['body'])
 @patch('live.requests.post')
 def test_isolated(self,post):
  docs=[dict(src=s,star=n,body=t) for s,n,t in [('Android',5,'oneAAA'),('Android',1,'twoBBB'),('iOS',2,'threeCCC'),('디시인사이드',None,'fourDDD')]]
  post.return_value.json.return_value={'response':json.dumps(dict.fromkeys(['problem','fact','check','action','metric'],'점검')|{'id':'999'})}
  cases=live.analyze(docs)
  self.assertEqual([a['id'] for a in cases],[1,2,3])
  for call,case in zip(post.call_args_list,cases):
   prompt=call.kwargs['json']['prompt']
   self.assertEqual([i for i,d in enumerate(docs) if d['body'] in prompt],[case['id']])
 @patch('live.requests.post')
 def test_incomplete_output(self,post):
  post.return_value.json.return_value={'response':'{"id":"99"}'}
  with self.assertRaises(ValueError):
   live.analyze([dict(src='Android',star=1,body='오류')])
 @patch('live.stores')
 @patch('live.dc')
 @patch('live.reddit')
 def test_empty(self,*_):
  with self.assertRaises(ValueError):live.collect()

if __name__=='__main__':unittest.main()
