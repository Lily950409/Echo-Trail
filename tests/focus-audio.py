"""Verify cut metadata against original audio and transcripts."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,subprocess
import numpy as np
def decode(file):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(file),'-ac','1','-ar','24000','-f','s16le','-']),dtype='<i2')
data=json.loads(Path('dist/sentences.js').read_text().split('=',1)[1].strip().strip(';'))
for i,rows in enumerate(data,1):
 base=Path(f'dist/office/{i:02}')
 track=json.loads(base.with_suffix('.json').read_text())
 full=decode(base.with_suffix('.mp3'))
 assert ' '.join(x[2] for x in rows)==' '.join(x[2] for x in track['turns'])
 def check(j):
  start=round(rows[j][0]*24000)
  end=round(rows[j+1][0]*24000) if j+1<len(rows) else len(full)
  part=decode(base/(rows[j][4]+'.mp3'))
  n=min(end-start,len(part))
  assert abs(end-start-len(part))<50,(i,j)
  assert max(np.corrcoef(full[start+3:start+n-3],part[3+k:n-3+k])[0,1] for k in (-1,0,1))>.97,(i,j)
  if j and rows[j][5]==rows[j-1][5]:
   assert np.abs(full[start-960:start+960]).max()<500,(i,j,'not a pause')
 with ThreadPoolExecutor(4) as pool:list(pool.map(check,range(len(rows))))
 print(i,len(rows),'verified',flush=True)
