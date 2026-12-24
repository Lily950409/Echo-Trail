"""Cut existing recordings at the original narration boundaries, without new TTS."""
import json
from pathlib import Path
import subprocess as sp

def split(source, starts, duration):
    directory = source.with_suffix('')
    directory.mkdir(exist_ok=True)
    pcm = sp.check_output(['ffmpeg','-v','error','-i',str(source),'-ar','24000','-ac','1','-f','f32le','-'])
    for j,(a,b) in enumerate(zip(starts, starts[1:]+[duration])):
        part = pcm[round(24000*a)*4:round(24000*b)*4]
        sp.run(['ffmpeg','-v','error','-y','-ar','24000','-ac','1','-f','f32le','-i','-','-c:a','libmp3lame','-b:a','128k',str(directory/f'{j}.mp3')],input=part,check=True)
    print(source,len(starts))

if __name__ == '__main__':
    for path in sorted(Path('dist/office').glob('*.json')):
        episode = json.loads(path.read_text())
        split(path.with_suffix('.mp3'),[line[0] for line in episode['turns']],episode['duration'])
    d = json.loads(Path('dist/daily.json').read_text())
    split(Path(f"dist/audio/news-{d['date']}.mp3"),d['cuts'],d['duration'])
