"""Create timed, two-speaker workplace listening episodes from original dialogue."""
from voice_us import asset,narrate,encode,np,sr,Path,json,sys
male=asset('kokoro-js','1.2.1',['voices/am_michael.bin'],'1d1f21dd8da39c30705cd4c75d039d265e9bc4a2a93ed09bc9e1b1225eb95ba1','am_michael.bin')
ben=np.fromfile(male,dtype='<f4').reshape(-1,1,256)
for arg in sys.argv[1:]:
    n=int(arg)
    key=f'{n:02d}'
    turns=[]; chunks=[]; start=0
    script=Path(f'content/office/{key}.txt').read_text().strip().splitlines()
    for j,line in enumerate(script):
        en,cn=line.split('|')
        woman=(j+n)%2==1
        gap=[.18,.10,.24,.14,.08,.15][j%6] if j+1<len(script) else .45
        speed=[.98,1.0,1.01,1.02,1.03,1.04][n-1]+(.015 if not woman else 0)
        clips,_=narrate([en],speed,gap,'af_heart' if woman else ben)
        clip=clips[0]
        turns.append([round(start/sr,4),'Maya' if woman else 'Ben',en,cn])
        chunks.append(clip)
        start+=len(clip)
        print(key,j,round(len(clip)/sr,2),round(start/sr,2),flush=True)
    output=Path(f'dist/office/{key}')
    output.mkdir(exist_ok=True)
    for j,chunk in enumerate(chunks):
        encode(output/f'{j}.mp3',chunk)
    encode(output.with_suffix('.mp3'),np.concatenate(chunks))
    output.with_suffix('.json').write_text(json.dumps(dict(duration=round(start/sr,4),turns=turns),ensure_ascii=False))

