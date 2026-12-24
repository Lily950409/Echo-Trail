import numpy as np,onnxruntime as ort,subprocess,hashlib,json,time,sys,re
from kokoro_onnx import Kokoro
from pathlib import Path
options=ort.SessionOptions()
options.intra_op_num_threads=3
options.inter_op_num_threads=1
options.log_severity_level=3
session=ort.InferenceSession('model.onnx',sess_options=options)
k=Kokoro.from_session(session,'voices.npz')
out=Path('dist/audio/')
def write(x,file):
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','24000','-ac','1','-i','pipe:0','-b:a','64k',str(file)],input=np.int16(x*30000).tobytes(),check=True)
def render(line,voice,speed,word=False):
 samples,sr=k.create(line,voice=voice,speed=speed,lang='en-gb' if voice.startswith('b') else 'en-us')
 ind=np.flatnonzero(abs(samples)>.004)
 samples=samples[max(0,ind[0]-1700):ind[-1]+2600]
 return np.concatenate([np.zeros(1600),samples*(.85/max(abs(samples))),np.zeros(2100 if word else 11000)])
def words():
 groups=[]
 for i,line in enumerate(Path('content/terms.txt').read_text().strip().splitlines()):
  g=[]
  for x in line.split('|'):
   en,cn=re.fullmatch(r'([^\u4e00-\u9fff]+)([\u4e00-\u9fff].*)',x).groups()
   key=hashlib.sha1(en.encode()).hexdigest()[:10]
   g.append([en,cn,key])
   f=out/'words'/(key+'.mp3')
   if f.exists() and f.stat().st_size>1300:continue
   line={'resume':'résumé','UAT':'U. A. T.','ROI':'R. O. I.','KPI':'K. P. I.','B2B':'B to B','B2C':'B to C','SEO':'S. E. O.','IPO':'I. P. O.'}.get(en,en)
   z=render(line+'.','af_heart',.91,True)
   if len(z)>24000*3.6:print('long:',en,len(z)/24000)
   write(z,f)
  print(i,len(g),round(time.time()-start),flush=True)
  groups.append(g)
 if len(groups)>=24:
  Path('dist/terms.js').write_text('const glossary='+json.dumps(groups,ensure_ascii=False)+';')
  return True
def stories():
 records=Path('content/stories.txt').read_text().strip().split('@')[1:]
 for i,s in enumerate(records,4):
  head,*rows=s.strip().splitlines()
  lines=[x.split('|')[0] for x in rows]
  if len(lines)!=6:continue
  ident=hashlib.md5(str(lines).encode()).hexdigest()
  meta=Path('content/'+str(i)+'.json')
  if meta.exists() and json.loads(meta.read_text())['ident']==ident:continue
  voice=['af_heart','am_michael','bf_emma','af_bella','bm_george','af_sarah'][i%6]
  speed={'A1':.81,'A2':.86,'B1':.91,'B2':.96}[head[:2]]
  parts=[];cuts=[0]
  for j,line in enumerate(lines):
   seg=render(line,voice,speed)
   parts.append(seg);cuts.append(round(sum(len(x) for x in parts)/24000,4))
   write(seg,out/'clips'/f'{i}-{j}.mp3')
  sound=np.concatenate(parts)
  write(sound,out/f'{i}.mp3')
  meta.write_text(json.dumps({'ident':ident,'cuts':cuts,'peaks':[int(np.sqrt(np.mean(chunk**2))*1500) for chunk in np.array_split(sound,450)]}))
  print(i,head,cuts[-1],round(time.time()-start),flush=True)
 return len(records)==32 and Path('content/35.json').exists()
start=time.time()
while time.time()-start<1800:
 if (words if sys.argv[1]=='words' else stories)():break
 time.sleep(5)
