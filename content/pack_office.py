import json
from pathlib import Path
d=Path('dist/office')
tracks=[json.loads((d/f'{i:02d}.json').read_text()) for i in range(1,7)]
(d/'tracks.js').write_text("const officeTracks="+json.dumps(tracks,ensure_ascii=False)+";\n")
print('Total seconds',sum(t['duration'] for t in tracks),'turns',sum(len(t['turns']) for t in tracks))
