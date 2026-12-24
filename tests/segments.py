"""Check every practice clip against its own interval, including the final one."""
import json
from pathlib import Path
from subprocess import check_output
from concurrent.futures import ThreadPoolExecutor
import numpy as np

def audio(path):
    raw=check_output(['ffmpeg','-v','error','-i',str(path),'-ac','1','-ar','24000','-f','s16le','-'])
    return np.frombuffer(raw,dtype='<i2')

def verify(path,starts,duration):
    full=audio(path.with_suffix('.mp3'))
    assert abs(len(full)-24000*duration)<20
    def check(j):
        start,end=starts[j],starts[j+1] if j+1<len(starts) else duration
        part=full[round(start*24000):round(end*24000)]
        clip=audio(path/f'{j}.mp3')
        n=min(len(part),len(clip))
        # MP3 gapless decoding may leave up to 47 padding samples at 24 kHz.
        assert abs(len(part)-len(clip))<48,(path,j)
        if len(part)!=len(clip):
            assert max(abs(clip[n:]).max(initial=0),abs(part[n:]).max(initial=0))<200,(path,j)
        assert np.max(abs(clip))>1500 and max(np.corrcoef(part[3:n-3],clip[3+k:n-3+k])[0,1] for k in (-1,0,1))>.98,(path,j)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(check,range(len(starts))))
    print(path,len(starts),'clips matched')

for p in sorted(Path('dist/office').glob('*.json')):
    d=json.loads(p.read_text())
    verify(p.with_suffix(''),[row[0] for row in d['turns']],d['duration'])
d=json.loads(Path('dist/daily.json').read_text())
verify(Path('dist/audio/news-'+d['date']),d['cuts'],d['duration'])
