"use strict";
// Keep personal text on the device. Public lessons can also use online system voices.
// Invalidate older cached narration without affecting local blob URLs.
const voiceFile = path => path.startsWith("audio/") && !path.startsWith("audio/words/") ? path+"?voice=11" : path;
const speechEngine = window.speechSynthesis;
speechEngine?.getVoices?.(); // Start platform voice discovery before the first play.
let unavailableVoice = new Set();
function usVoices(localOnly) {
  return (speechEngine?.getVoices?.() || []).filter(v =>
    /^en[-_]US\b/i.test(v.lang) && (!localOnly || v.localService));
}
function isAutoRead(t) {
  return !!t[4] && (t[9] === "generated" || (t[9]==null && t[4].name==="EchoTrail-US.wav"));
}
function voiceOptions(upload=false) {
  if (!speechEngine || !window.SpeechSynthesisUtterance) return "";
  const key = upload ? "localVoice" : "publicVoice";
  const device = !unavailableVoice.has(key) && (state[key] ?? (upload && usVoices(true).length > 0));
  const stored = upload ? "内置配音" : "美式女声";
  return '<label class="voiceChoice">' + icon("volume-2",16) +
    '<select id="voiceSource" aria-label="朗读声音" data-key="'+key+'">' +
    '<option value="file"'+ (!device?' selected':'')+'>'+stored+'</option>' +
    '<option value="device"'+ (device?' selected':'')+'>设备美音</option></select></label>';
}
function rememberVoice(select) {
  unavailableVoice.delete(select.dataset.key);
  state[select.dataset.key] = select.value === "device";
  persist();
}

// Translate the speech engine's sentence boundaries back to our recording timeline.
// Stale completion events from cancel() must never unlock the next exercise.
class DeviceReader {
  constructor(lines, cuts, localOnly=false) {
    this.lines=lines;
    this.cuts=cuts;
    this.localOnly=localOnly;
    this.position=0;
    this.serial=0;
    this.active=false;
  }
  stop(){
    this.serial++;
    clearTimeout(this.watch);
    clearInterval(this.timer);
    if(this.active){
      this.active=false;
      speechEngine.cancel();
    }
    this.utter=null;
  }
  play(from,rate,handlers){
    this.stop();
    this.position=from;
    const id=++this.serial;
    const fail=()=>{
      if(this.serial!==id)return;
      this.stop();
      handlers.failed(this.position);
    };
    const voices=usVoices(this.localOnly);
    if(!voices.length && (this.localOnly || speechEngine.getVoices().length)){
      fail(); return;
    }
    const voice=voices.find(v=>/natural|neural|premium|enhanced/i.test(v.name)) ||
      voices.find(v=>v.default) || voices[0];
    const speakLine=index=>{
      if(id!==this.serial)return;
      if(index>=this.lines.length){
        this.active=false;
        this.stop();
        handlers.end();
        return;
      }
      const start=this.cuts[index],end=this.cuts[index+1];
      const line=this.lines[index];
      let offset=Math.floor((this.position-start)/(end-start)*line.length);
      while(offset>0 && !/\s/.test(line[offset-1]))offset--;
      const text=line.slice(offset).trim();
      if(!text){this.position=end; speakLine(index+1);return}
      const u=this.utter=new SpeechSynthesisUtterance(text);
      const current=()=>id===this.serial && this.utter===u;
      u.lang="en-US";
      if(voice)u.voice=voice;
      u.rate=rate*.94;
      const base=start+(end-start)*offset/line.length;
      let started=false;
      u.onstart=()=>{
        if(!current())return;
        started=true;
        clearTimeout(this.watch);
        this.watch=setTimeout(fail,Math.max(18000,(end-base)*3500/rate));
        const at=performance.now();
        handlers.start?.();
        this.timer=setInterval(()=>{
          if(!current())return;
          this.position=Math.min(end-.02,base+(performance.now()-at)*rate/1000);
          handlers.progress(this.position,index);
        },80);
      };
      u.onerror=()=>{if(current())fail()};
      u.onend=()=>{
        if(!current())return;
        if(!started){fail();return}
        clearTimeout(this.watch);
        clearInterval(this.timer);
        this.position=end;
        this.utter=null;
        handlers.progress(end,index);
        this.watch=setTimeout(()=>speakLine(index+1),index+1===this.lines.length?0:160/rate);
      };
      this.active=true;
      this.watch=setTimeout(fail,4000);
      try{speechEngine.speak(u)}catch{fail()}
    };
    let i=this.cuts.findIndex(x=>x>from);
    speakLine(i<0 ? this.lines.length : Math.max(0,i-1));
  }
}
let activeNews=null;
function bindNewsVoice(media,d,highlight) {
  const menu=q("#voiceSource");
  const reader=new DeviceReader(d.lines.map(l=>l[0]),d.cuts.concat(d.duration));
  const player=q("#deviceBar"), toggle=q("#devicePlay"), bar=q("#deviceSeek");
  let pos=0,rate=1;
  const native=()=>menu?.value==="device";
  const clip=new Audio();
  let sentence=-1, singleReader=null;
  function stopSentence(){
    sentence=-1;
    clip.pause();
    singleReader?.stop();
    singleReader=null;
  }
  function hear(j){
    pause();
    sentence=j;
    highlight(d.cuts[j]);
    if(!native()){
      clip.src="audio/news-"+d.date+"/"+j+".mp3";
      clip.playbackRate=rate;
      clip.play().catch(e=>{
        if(e.name!=="AbortError" && sentence===j){
          stopSentence();say("本句音频暂时不可用，请重试。");
        }
      });
      return;
    }
    const length=(d.cuts[j+1]??d.duration)-d.cuts[j];
    singleReader=new DeviceReader([d.lines[j][0]],[0,length]);
    singleReader.play(0,rate,{
      progress(){},
      end:stopSentence,
      failed(){
        unavailableVoice.add(menu.dataset.key);
        menu.value="file";
        switchUI();
        say("设备美音不可用，已切换为美式女声。");
        hear(j);
      }
    });
  }
  clip.onended=()=>{if(clip.ended)stopSentence()};
  media.onplay=()=>{if(!media.paused)stopSentence()};
  function progress(t) {
    pos=t;
    bar.value=String(Math.round(t*1000/d.duration));
    q("#deviceTime").textContent=statTime(Math.floor(t));
    highlight(t);
  }
  function pause(){
    stopSentence();
    media.pause();
    reader.stop();
    toggle.innerHTML=icon("play");
    toggle.setAttribute("aria-label","播放新闻");
  }
  function switchUI(){
    media.hidden=native();
    player.hidden=!native();
  }
  function play(t){
    if(t>=d.duration-.02)t=0;
    pause();
    if(!native()){
      media.currentTime=t;
      media.playbackRate=rate;
      media.play().catch(e=>{if(e.name!=="AbortError")say("请在播放器中点播放。")});
      return;
    }
    progress(t);
    toggle.innerHTML=icon("pause");
    toggle.setAttribute("aria-label","暂停新闻");
    reader.play(t,rate,{
      progress,
      end(){pause();progress(d.duration);media.onended()},
      failed(at){
        unavailableVoice.add(menu.dataset.key);
        menu.value="file";
        switchUI();
        say("设备美音不可用，已切换为美式女声。");
        play(at);
      }
    });
  }
  if(menu)menu.onchange=()=>{
    const j=sentence;
    const wasPlaying=reader.active||!media.paused;
    const t=media.hidden?pos:media.currentTime;
    pause();rememberVoice(menu);switchUI();
    if(j>=0)hear(j);
    else if(wasPlaying)play(t);
    else if(native())progress(t);
    else media.currentTime=t;
  };
  toggle.onclick=()=>reader.active?pause():play(pos);
  bar.oninput=()=>{
    const t=Number(bar.value)*d.duration/1000;
    stopSentence();
    if(reader.active)play(t);else progress(t);
  };
  switchUI();
  activeNews={pause,play,hear,stopSentence,hasSentence:()=>sentence>=0,isPlaying:()=>sentence>=0||reader.active||!media.paused,
    setRate(n){
      rate=n;
      media.playbackRate=n;
      clip.playbackRate=n;
      if(singleReader)hear(sentence);
      else if(reader.active)play(pos);
    }};
}

function practiceReader(t, i, duration) {
  if(t[4] && !isAutoRead(t))return null;
  if(!speechEngine || !window.SpeechSynthesisUtterance)return null;
  return new DeviceReader(i>=0?[t[2][i][0]]:t[2].map(l=>l[0]),i>=0?[0,duration]:t[5],isAutoRead(t));
}
function readPractice(p) {
  p.reader.play(p.offset,speed,{
    start(){ if(part===p)audio.onplaying?.() },
    progress(t){ if(part===p){p.offset=t;draw()} },
    end(){ if(part===p)onEnd() },
    failed(t){
      if(part!==p)return;
      unavailableVoice.add(p.reader.localOnly ? "localVoice" : "publicVoice");
      p.useDevice=false;
      if(q("#voiceSource"))q("#voiceSource").value="file";
      say("设备美音不可用，已切换为内置配音。");
      seekTo(t);
      startAudio();
    }
  });
}

