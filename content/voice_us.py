"""Build-time US narration. No speech services or runtime model downloads."""
import sys, os, json, hashlib, subprocess as sp, tarfile, re, tempfile
from pathlib import Path

cache = Path(os.getenv('ECHOTRAIL_TTS', str(Path.home()/'.cache/echotrail-us-v1')))
cache.mkdir(parents=True,exist_ok=True)
if not (cache/'py/kokoro_onnx/__init__.py').exists():
    sp.run([sys.executable,'-m','pip','install','--disable-pip-version-check','--target',str(cache/'py'),'kokoro-onnx==0.6.1','onnxruntime==1.32.0','espeakng-loader==0.2.4'],check=True)
sys.path.insert(0,str(cache/'py'))


def asset(package,version,files,digest,name):
    target=cache/name
    if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest()==digest:
        return target
    archive=cache/f'{package}-{version}.tgz'
    if not archive.exists():
        sp.run(['npm','pack','--silent','--ignore-scripts',f'{package}@{version}'],cwd=cache,check=True)
    with tarfile.open(archive) as f:
        raw=b''.join(f.extractfile('package/'+x).read() for x in files)
    if hashlib.sha256(raw).hexdigest()!=digest:
        raise ValueError('Bad voice data: '+package)
    target.write_bytes(raw)
    return target

model=asset('kokoro-q8-shards','1.0.0',[f'kokoro-q8.part{i}.bin' for i in range(6)],'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478','model.onnx')
voice=asset('kokoro-js','1.2.1',['voices/af_heart.bin'],'d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b','af_heart.bin')
# Inference and its children require only local files. Deny new sockets
# before importing the speech runtime, even when running unattended.
import ctypes, errno
lib = ctypes.CDLL("libseccomp.so.2")
lib.seccomp_init.restype = ctypes.c_void_p
policy = ctypes.c_void_p(lib.seccomp_init(0x7fff0000))
if not policy:
    raise RuntimeError("Could not initialize offline rendering")
for name in (b"socket",b"connect"):
    number = lib.seccomp_syscall_resolve_name(name)
    if number < 0 or lib.seccomp_rule_add(policy, 0x50000 | errno.EACCES, number, 0):
        raise RuntimeError("Offline policy unavailable")
if lib.seccomp_load(policy):
    raise RuntimeError("Offline policy could not be applied")
lib.seccomp_release(policy)
import numpy as np, onnxruntime as ort
ort.disable_telemetry_events()
from kokoro_onnx import Kokoro
opts=ort.SessionOptions()
opts.intra_op_num_threads=2
opts.inter_op_num_threads=1
opts.log_severity_level=3
session=ort.InferenceSession(str(model),sess_options=opts,providers=['CPUExecutionProvider'])
with tempfile.NamedTemporaryFile(suffix='.npz') as v:
    np.savez(v.name,af_heart=np.fromfile(voice,dtype='<f4').reshape(-1,1,256))
    tts=Kokoro.from_session(session,v.name)
sr=24000
def narrate(lines,speed,gap,voice_name="af_heart"):
    clips=[]
    for line in lines:
        x,rate=tts.create(line.replace('’',"'").replace('—',', '),voice=voice_name,speed=speed,lang='en-us',trim=False)
        active=np.flatnonzero(np.abs(x)>.002)
        if rate!=sr or not np.isfinite(x).all() or not active.size:
            raise ValueError(line)
        x=x[max(0,active[0]-1800):active[-1]+2500].copy()
        if len(x)<sr*.24 or len(x)>sr*max(4,len(line.split())*1.35):
            raise ValueError('Unexpected duration: '+line)
        # Taper only the outer 6ms. No pitch shifting, time stretch or noise gate.
        x[:144]*=np.linspace(0,1,144)
        x[-144:]*=np.linspace(1,0,144)
        loud=np.sqrt(np.mean(x*x))
        x*=min(.085/max(loud,1e-5),.84/np.max(np.abs(x)))
        clips.append(np.pad(x,(1200,int(gap*sr))))
    cuts=np.cumsum([0]+[len(x) for x in clips])/sr
    return clips,[round(t,5) for t in cuts.tolist()]

def encode(out,x):
    sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','128k',str(out)],input=x.astype('<f4').tobytes(),check=True)

def news():
    item=json.loads(Path('content/daily.json').read_text())
    if not re.fullmatch(r'\d{4}-\d\d-\d\d',item['date']) or not all(x and z for x,z in item['lines']):
        raise ValueError('Check date and translations')
    lines=[x for x,z in item['lines']]
    clips,cuts=narrate(lines,.9,.40)
    if not 111<=cuts[-1]<=130:
        rate=np.clip(.90*(cuts[-1]-.45*len(lines))/(119-.45*len(lines)),.84,1.08)
        clips,cuts=narrate(lines,float(rate),.40)
    # Space phrases for learners without resampling or stretching the waveform.
    if cuts[-1]<117:
        extra=round(min(.41,(117-cuts[-1])/len(lines))*sr)
        clips=[np.pad(c,(0,extra)) for c in clips]
        cuts=[round(t+i*extra/sr,5) for i,t in enumerate(cuts)]
    if not 105<=cuts[-1]<=135:
        raise ValueError('Adjust copy length: '+str(cuts[-1]))
    out=Path('dist/audio/news-'+item['date']+'.mp3')
    directory=out.with_suffix('')
    directory.mkdir(exist_ok=True)
    for j,clip in enumerate(clips):
        encode(directory/f'{j}.mp3',clip)
    encode(out,np.concatenate(clips))
    item.update(cuts=cuts[:-1],duration=cuts[-1],voice='af_heart')
    Path('dist/daily.json').write_text(json.dumps(item,ensure_ascii=False))
    print(out,len(lines),cuts[-1])

def lessons():
    data=json.loads(sp.check_output(['node','-e',"""const fs=require('fs');eval(fs.readFileSync('dist/books.js','utf8')+fs.readFileSync('dist/library.js','utf8')+';console.log(JSON.stringify(data))')"""]))
    for b in data:
        i=b[3]
        speed={'A1':.84,'A2':.88,'B1':.93,'B2':.97}[b[1][:2]]
        clips,cuts=narrate([r[0] for r in b[2]],speed,.38)
        whole=np.concatenate(clips)
        for j,clip in enumerate(clips):
            encode(f'dist/audio/clips/{i}-{j}.mp3',clip)
        encode(f'dist/audio/{i}.mp3',whole)
        b[5]=cuts
        b[7]=[int(np.sqrt(np.mean(a*a))*1500) for a in np.array_split(whole,450)]
        path=Path(f'content/{i}.json')
        meta=json.loads(path.read_text()) if path.exists() else {}
        meta.update(cuts=cuts,peaks=b[7],voice='af_heart')
        path.write_text(json.dumps(meta))
        print(i, b[0],cuts[-1],flush=True)
    Path('dist/books.js').write_text('const data = '+json.dumps(data[:4],ensure_ascii=False,indent=2)+';\n')
    Path('dist/library.js').write_text('data.push(...'+json.dumps(data[4:],ensure_ascii=False,separators=(',',':'))+');\n')
if __name__=='__main__':
    lessons() if '--lessons' in sys.argv else news()

