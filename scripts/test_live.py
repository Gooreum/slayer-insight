import unittest, tempfile, os
from unittest.mock import patch
import evidence as e

class TestEvidence(unittest.TestCase):
 def test_review(self):
  with patch.object(e,'ask',side_effect=['H1','Y','overpriced']):
   self.assertEqual(e.classify('좋아요. 가격이 너무 비싸요.'),('H','가격이 너무 비싸요.'))
  with patch.object(e,'ask',side_effect=['H0','N']):
   self.assertEqual(e.classify('무과금도 충분해요')[0],'R')
  with patch.object(e,'ask',side_effect=['H0','Y','other']):
   self.assertEqual(e.classify('가격도 쌈!')[0],'R')
  with patch.object(e,'ask',return_value='Q0') as ask:
   self.assertEqual(e.classify('재미있어요')[0],'Q')
   self.assertEqual(ask.call_count,1)
 def test_no_partial(self):
  with tempfile.TemporaryDirectory() as tmp:
   old=os.getcwd()
   try:
    os.chdir(tmp)
    e.write('source.json',dict(year=dict(docs=[dict(key='a',body='가격이 너무 비싸요')]),community=dict(docs=[])))
    for results in [{},{'a':['H','없는 문구']},{'a':['Z','가격이']}]:
     e.write('result0.json',results)
     with self.assertRaises((KeyError,ValueError)):e.publish()
     self.assertFalse(os.path.exists('evidence.json'))
   finally:os.chdir(old)
if __name__=='__main__':unittest.main()
