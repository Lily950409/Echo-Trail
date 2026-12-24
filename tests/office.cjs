const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),cp=require('child_process')
const file=path=>fs.readFileSync('dist/'+path,'utf8')
const dom=new JSDOM(file("index.html"),{url:'https://example.org/#podcast/3',runScripts:"outside-only"})
const w=dom.window,run=js=>vm.runInContext(js,dom.getInternalVMContext()),q=s=>w.document.querySelector(s)
Object.assign(w,{scrollTo(){},scrollBy(){},TextEncoder,TextDecoder,requestAnimationFrame(){return 1},cancelAnimationFrame(){}})
w.HTMLElement.prototype.scrollIntoView=()=>{}
const media=w.HTMLMediaElement.prototype
let playing=null
Object.defineProperties(media,{readyState:{get:()=>4},paused:{get(){return playing!==this}}})
media.play=async function(){playing=this;this.onplay?.()}
media.pause=function(){if(playing===this){playing=null;this.onpause?.()}}
media.load=function(){}
w.fetch=async()=>({ok:false})
for(let script of w.document.scripts)run(file(new URL(script.src).pathname.slice(1)))
const pc=k=>q('[data-pc="'+k+'"]')
const lines=run("officeSentences"),transcripts=run("officeTracks"),meta=run("officeSeries")
assert.equal(transcripts.length,6)
assert(q("#pcAudio").src.endsWith("03.mp3"))
let total=0
for(const [i,t] of transcripts.entries()){
  const e=meta[i];pc("episode:"+i).click()
  const mp3=q('#pcAudio').src
  const raw=cp.execFileSync('ffmpeg',['-loglevel','error','-i','dist'+new URL(mp3).pathname,'-f','s16le','-ar','24000','-ac','1','pipe:1'],{maxBuffer:10000000})
  assert(Math.abs(raw.length/48000-t.duration)<.01)
  for(const [j,[time,name,en,zh]] of t.turns.entries()){
    assert(en&&zh&&name!==t.turns[j-1]?.[1])
    const end=t.turns[j+1]?.[0]??t.duration
    assert(end>time)
    let peak=0
    for(let s=Math.floor(time*24000);s<Math.floor(end*24000)-1;s++)peak=Math.max(peak,Math.abs(raw.readInt16LE(s*2)))
    assert(peak>3000 && peak<32767)
    total++
  }
  for(const [n,s] of e.phrases)assert(t.turns[n-1][2].toLowerCase().includes(s.toLowerCase()),s)
  assert.equal(w.document.querySelectorAll(".subRow").length,lines[i].length)
  pc('play').click();assert(playing)
  pc('next').click();assert.equal(q('#pcAudio').currentTime,lines[i][1][0])
  pc('mode:1').click();pc('write:2').click()
  assert(pc('check:2').disabled)
  q('#pcInput').value=lines[i][2][2];q('#pcInput').oninput()
  pc('check:2').click();assert(q('#pcFeedback').textContent.includes('正确'))
  pc('mode:2').click()
  for(const [j,[n,en,zh,c,a]] of e.quiz.entries()){
    assert(t.turns[n-1]);pc('answer:'+j+':'+a).click()
    assert(q('#pcPanel').textContent.includes(zh))
  }
  assert.equal(w.document.querySelectorAll('.pcAnswer.good').length,3)
  pc('mode:3').click();assert.equal(w.document.querySelectorAll('.pcPhrase').length,lines[i].length)
  pc('mode:4').click();assert(q('#pcPanel').textContent.includes(e.sample))
  pc('restart').click();pc('play').click()
  console.log(i+1,t.duration,'seconds,',t.turns.length,'turns;',t.turns.map(a=>a[2]).join(" ").split(" ").length,'words')
}
pc('next').click();q('[data-do="practice"]').click()
assert(!playing);q('[data-do="podcast"]').click()
assert.equal(q('#pcAudio').currentTime,lines.at(-1)[1][0])
pc('mode:2').click();assert(q('#pcPanel').textContent.includes('3 / 3'))
w.history.pushState(null, "", "#podcast/1")
w.dispatchEvent(new w.HashChangeEvent("hashchange"))
assert(q("#pcAudio").src.endsWith("01.mp3"))
pc("restart").click()
const firstAudio=q("#pcAudio")
firstAudio.currentTime=transcripts[0].turns[1][0]+0.1
firstAudio.ontimeupdate()
pc("loop").click()
assert(playing.loop && playing.src.endsWith('office/01/1-0.mp3'))
assert(firstAudio.paused)
pc('mode:1').click()
pc('cue:3').click()
assert(!playing.loop && playing.src.endsWith('office/01/1-1.mp3'))
pc('write:4').click()
assert(playing.src.endsWith('office/01/2-0.mp3'))
pc('hear:4').click()
assert(playing.src.endsWith('office/01/2-0.mp3'))
pc('mode:1').click()
pc('write:27').click()
const last=playing
assert(last.src.endsWith('office/01/16-1.mp3'))
last.pause();last.onended()
assert(!playing && !q('#pcCount').textContent.includes('1 / 6'))
pc('mode:0').click()
pc('restart').click()
const seek=q('#pcSeek')
seek.onpointerdown()
seek.value=700
seek.oninput()
firstAudio.ontimeupdate()
assert.equal(seek.value,'700')
seek.onchange()
assert.equal(playing,firstAudio)
assert.equal(firstAudio.currentTime,transcripts[0].duration*.7)
pc('play').click()
seek.onpointerdown();seek.value=300;seek.oninput();seek.onpointerup()
assert(!playing)
assert(Math.abs(firstAudio.currentTime-transcripts[0].duration*.3)<.001)
pc('play').click()
assert(playing===firstAudio)
q("#pcAuto").click()
firstAudio.onended()
assert(q("#pcAudio").src.endsWith("02.mp3"))
assert(playing)
assert(q("#pcCount").textContent.includes("1 / 6"))
console.log(total,'turns; direct URL, playlist, scores, playback state, dictation and private progress passed')
w.close()
