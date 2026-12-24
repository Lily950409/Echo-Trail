from pathlib import Path
import cairosvg, io
from PIL import Image
logo=Path("dist/assets/logo.svg").read_text().split('>',1)[1].split('</svg>')[0].replace('#0ab382','#fff').replace('#089970','#adffda')
svg=f'''<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="g" x2="0.45" y2="1"><stop stop-color="#06b788"/><stop offset="1" stop-color="#00775e"/></linearGradient></defs>
<rect width="100" height="100" fill="url(#g)"/>
<g transform="translate(16.5,18) scale(1.52)" fill="none">{logo}</g></svg>'''
for size in [192,512]:
    dest=f'dist/assets/icon-{size}.png'
    cairosvg.svg2png(bytestring=svg.encode(),write_to=dest,output_width=size,output_height=size)
    if size==512: Image.open(dest).save('/tmp/sdk/win/EchoTrail.ico',sizes=[(s,s) for s in [16,24,32,48,64,128,256]])
