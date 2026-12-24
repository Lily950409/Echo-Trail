from pathlib import Path
import pefile,struct,zipfile
work=Path('/tmp/sdk')
pe=pefile.PE(str(work/'win/EchoTrail.exe'))
assert pe.FILE_HEADER.Machine==0x8664 and pe.OPTIONAL_HEADER.Subsystem==2
item=next(e for e in pe.DIRECTORY_ENTRY_RESOURCE.entries if e.id==10).directory.entries[0].directory.entries[0].data.struct
s=pe.get_data(item.OffsetToData,item.Size)
assert s==(work/'win/EchoTrail.html').read_bytes()
print('Windows GUI 64-bit program, embedded resource verified',len(s))
with zipfile.ZipFile(work/'out/EchoTrail-Android.apk') as f:
    assert not f.testzip()
    assert f.read('assets/index.html')==(work/'android/assets/index.html').read_bytes()
    for i in f.infolist():
        if i.compress_type==0:
            f.fp.seek(i.header_offset+26)
            assert (i.header_offset+30+sum(struct.unpack('<HH',f.fp.read(4))))%4==0
print('APK integrity, alignment and embedded file verified')
src=Path('tests/learning.cjs').read_text()
src=src.replace('const dom = new JSDOM(load("index.html"),',r'''const scripts=[];
const html=fs.readFileSync(process.argv[2],'utf8').replace(/<script>([\s\S]*?)<\/script>/g,(_,s)=>{scripts.push(s);return ""});
const dom = new JSDOM(html,''')
src=src.replace('for (const tag of w.document.scripts)','for (const tag of scripts)').replace('run(load(tag.src.split("/").at(-1).split("?")[0]));','run(tag);').replace('run(load("assets/english.js"));','''for(const [file,b64] of Object.entries(run('audioFiles')))assert(fs.readFileSync("dist/"+file).equals(Buffer.from(b64,"base64")));
console.log("All offline sound files verified");''')
src=src.replace('assert(run("audio.src").endsWith("24-" + i + ".mp3"));','assert.equal(run("audio.src"),run("localAudio")("audio/clips/24-"+i+".mp3"));')
src=src.replace('assert(urls[0].size > 900000);','assert(urls.some(x=>x.size>900000));')
src=src[:src.index('  click("offline");')]+'''
  w.HTMLDialogElement.prototype.showModal??=function(){this.open=true};
  w.HTMLDialogElement.prototype.close??=function(){this.open=false};
  w.EchoBackup={save(s){w.s=s}};
  click("device");elm("#transferOut").click();
  const b=JSON.parse(w.s);
  assert.equal(b.records[24].best,100);
  assert.equal(b.book,24);
  run("state.records[24].best=3");
  const inp=elm("#transferFile");
  Object.defineProperty(inp,"files",{value:[{size:333,text:async()=>w.s}]});
  await inp.onchange();
  assert.equal(run('state.records[24].best'),3);
  elm("#transferMsg button").click();
  assert.equal(run('state.records[24].best'),100);
  assert.throws(()=>run("decodeTransfer")({...b,book:12345}));
  console.log("Export, import confirmation, restoration and bad input checks passed",w.EchoPackage);
'''+src[src.index("  w.close();"):]
(work/'check.cjs').write_text(src)
