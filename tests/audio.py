import numpy as np,json,subprocess,concurrent.futures,pathlib,sys
path=pathlib.Path('dist/audio')
def decode(f):
 raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-f','s16le','-ac','1','-ar','24000','pipe:1'])
 a=np.frombuffer(raw,dtype='<i2')
 assert len(a)>3200 and np.max(np.abs(a.astype('int32')))>1500,f
 return a
def verify(i):
 a=decode(path/(str(i)+'.mp3')); meta=json.load(open('content/'+str(i)+'.json'))
 assert abs(len(a)-24000*meta['cuts'][-1])<24
 assert a.max()<32767 and a.min()>-32768,i
 for j,(x,y) in enumerate(zip(meta['cuts'],meta['cuts'][1:])):
  ref=a[round(24000*x):round(24000*y)]
  b=decode(path/'clips'/(str(i)+'-'+str(j)+'.mp3'))
  assert abs(len(ref)-len(b))<720,(i,j)
  n=min(len(ref),len(b))-10
  coef=max(np.corrcoef(ref[4:n],b[4+k:n+k])[0,1] for k in range(-4,5))
  assert coef>.96,(i,j,coef)
def term(f):
 a=decode(f)
 if len(a)>72000 or len(a)<6900:print(f,len(a))
with concurrent.futures.ThreadPoolExecutor(6) as pool:
 list(pool.map(verify,range(36)))
 print('36 full articles and',len(list((path/'clips').glob('*.mp3'))),'clips verified',flush=True)
 d=json.load(open("dist/daily.json"))
 assert d['voice']=='af_heart'
 news=decode(path/('news-'+d['date']+'.mp3'))
 assert abs(len(news)/24000-d['duration'])<.01
 assert news.max()<32767 and news.min()>-32768
 assert len(d['lines'])==len(d['cuts']) and d['cuts'][0]==0
 for start,end in zip(d['cuts'],d['cuts'][1:]+[d['duration']]):
  part=news[round(start*24000):round(end*24000)]
  assert np.max(abs(part))>1500 and np.max(abs(part[:400]))<200 and np.max(abs(part[-400:]))<200
 print('News verified:',d['date'],d['duration'],len(d['lines']),'segments',flush=True)
 words=list((path/'words').glob('*.mp3'));assert len(words)==600
 list(pool.map(term,words));print('All 600 audio files contain decodable sound')

