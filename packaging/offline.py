from pathlib import Path
import base64, re, json, html
out=Path('/tmp/sdk')
d=Path("dist")
def encoded(f):return base64.b64encode(f.read_bytes()).decode()
media={str(f.relative_to(d)):encoded(f) for f in sorted((d/'audio').rglob('*.mp3'))}
print(len(media),'mp3 files')
def inline(text):
    for f,m in [('assets/logo.svg','image/svg+xml'),('assets/nunito.woff2','font/woff2'),('assets/park.webp','image/webp')]:
        text=text.replace(f,'data:'+m+';base64,'+encoded(d/f))
    return text
page=(d/'index.html').read_text()
scripts=re.findall(r'<script defer src="([^"?]+)',page)
page=re.sub(r'<link\b[^>]*>|<script defer[^>]*></script>', '',page)
page=page.replace("</head>",'<link rel="icon" href="data:image/png;base64,'+encoded(d/'assets/icon-192.png')+'"><style>'+inline((d/'style.css').read_text())+'</style></head>')
js=['''window.EchoPackage="%%SYSTEM%%";
const audioFiles='''+json.dumps(media,separators=(',',':'))+''';
const offlineCache=new Map();
function localAudio(path){
 if(!offlineCache.has(path)){
   const s=atob(audioFiles[path]), b=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
   offlineCache.set(path,URL.createObjectURL(new Blob([b],{type:"audio/mpeg"})));
 }
 return offlineCache.get(path);
}
''']
for name in ['assets/english.js',*scripts]:
    code=inline((d/name).read_text())
    code=re.sub(r'function getEnglish\(\) \{.*?\n\}', 'function getEnglish(){return Promise.resolve()}',code,flags=re.S)
    if name in ['app.js','shelf.js','microphone.js']:
        code=re.sub(r'(\x60audio/[^\x60]+\.mp3\x60|"audio/" \+ (?:id|file) \+ "\.mp3")',r'localAudio(\1)',code)
    if name=='microphone.js':
        code=code.replace('function micHelp() {','''function micHelp() {
 if(window.EchoPackage)return '<details class="micHelp"><summary>无法录音？</summary><p>'+(window.EchoPackage==="Android"?"请在系统的应用设置中允许 EchoTrail 使用麦克风，检查系统麦克风开关并关闭其他录音应用。":"请在 Windows 隐私设置中允许桌面应用使用麦克风，同时检查 Edge 或 Chrome 的麦克风权限。")+'也可以在第五关选择已有录音。</p></details>';
''')
    assert '</script' not in code.lower(),name
    js.append(code)
page=page.replace('</body>','<template id="notices">'+html.escape((d/'assets/licenses.txt').read_text())+'</template>\n'+'\n'.join('<script>'+i+'</script>' for i in js)+'</body>')
for platform,dest in [('Windows','win/EchoTrail.html'),('Android','android/assets/index.html')]:
    (out/dest).write_text(page.replace('%%SYSTEM%%',platform))

