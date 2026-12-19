import unittest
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
