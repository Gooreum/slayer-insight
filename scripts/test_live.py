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
  docs=[dict(url=str(i),body=t) for i,t in enumerate(['oneAAA','twoBBB','threeCCC','fourDDD'])]
  post.return_value.json.return_value={'response':'{"codes":["A","A","C"],"problem":"launch","intent":"report","audience":"unknown"}'}
  self.assertEqual(live.analyze(docs),4)
  for call,doc in zip(post.call_args_list,docs):
   prompt=call.kwargs['json']['prompt']
   self.assertEqual([d['excerpt'] for d in docs if d['excerpt'] in prompt],[doc['excerpt']])
   self.assertEqual(doc['problem'],['launch','report','unknown'])
   self.assertEqual(doc['codes'],['A','C'])
 @patch('live.requests.post')
 def test_incomplete_output(self,post):
  post.return_value.json.return_value={'response':'["Z"]'}
  with self.assertRaises(ValueError):live.analyze([dict(url='x',body='오류')])
 @patch('live.classify',return_value=(['Q'],None))
 def test_chunks(self,fn):
  docs=[dict(body='a'*3200,url='x')]
  live.analyze(docs)
  self.assertEqual(sum(len(c.args[0]) for c in fn.call_args_list),3200)
  self.assertEqual(live.analyze([dict(body='a'*3200,url='x')],{'docs':docs}),0)
 @patch('live.stores')
 @patch('live.dc')
 @patch('live.reddit')
 def test_empty(self,*_):
  with self.assertRaises(ValueError):live.collect()

if __name__=='__main__':unittest.main()
