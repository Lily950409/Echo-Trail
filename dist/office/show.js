"use strict";
// The episode catalogue is separate from study.book so leaving the podcast
// can always return to a half-finished dictation.
const office = (() => {
  let dispose = null, current = null;
  const n2 = n => String(n).padStart(2,"0");
  const recap = () => state.office ??= {last:0,records:{},rate:1};
  const themes = [
    ["#9dbac3","#274d60","#ffdfb4"],["#e4b9a1","#6d4038","#fff2cd"],
    ["#afc6b9","#264e48","#fbdfa9"],["#e7c675","#68422f","#fff6e4"],
    ["#b0b7d1","#343e64","#ffe1bd"],["#d9b3ad","#673d4a","#f9ebd0"]
  ];
  function cover(i,small=false) {
    const [paper,ink,sun]=themes[i];
    const bars=[7,16,26,12,32,60,37,42,20,11,26,68,96,62,32,16,40,65,53,24,9,18,34,26,11,8];
    return `<svg class="pcCover" aria-hidden="true" viewBox="0 0 300 300">
    <rect width="300" height="300" fill="${paper}"/>
    <circle cx="${i%2?198:105}" cy="176" r="75" fill="${sun}"/>
    <path d="M0 208 Q66 108 148 188 T300 165 V300 H0Z" fill="${ink}" opacity=".22"/>
    <path d="M0 230 Q60 146 153 203 T300 184 V300 H0Z" fill="${ink}"/>
    <path d="M0 270 Q112 172 196 246 Q254 291 300 251 V300 H0Z" fill="${paper}" opacity=".25"/>
    ${bars.map((h,k)=>`<rect x="${19+k*10.35}" y="${171-h*.5}" height="${h}" width="4.8" rx="2.4" fill="${k<13?ink:'#fffaf2'}"/>`).join("")}
    ${small?'':`<g fill="${ink}" font-size="41" font-weight="bold" font-family="Georgia,serif" letter-spacing="-1.3"><text x="20" y="47">Between</text><text x="20" y="86">Meetings</text></g>
    <g fill="#fffaf2" font-size="13" font-weight="bold" letter-spacing="2" font-family="Arial"><text x="20" y="277">ECHOTRAIL</text><text x="229" y="277">E${n2(i+1)}</text></g>`}
    </svg>`;
  }
  const rec = i => recap().records[i]??={at:0,heard:false,answers:[]};
  function route() {
    const hash=location.hash.match(/^#podcast(?:\/([1-6]))?$/);
    return hash ? Number(hash[1] || 0) : null;
  }
  function leave(){ dispose?.(); dispose=null; current=null; }
  function show(){
    leave();
    const num=route();
    let i=num ? num-1 : recap().last;
    if(!officeSeries[i])i=0;
    const episode=officeSeries[i], track=officeTracks[i], notes=rec(i),{turns,duration}=track;
    recap().last=i;
    const mp3="office/"+n2(i+1)+".mp3";
    const buttons=listenButton, sentences=officeSentences[i];
    function transcript(){
      return `<aside id="pcTranscript" aria-label="全部字幕">
        <div class="pcSideHead"><h2>全部字幕</h2>${copyTools("podcast")}</div>
        <div class="subOptions"><label><input type="checkbox" id="subZh" ${recap().subZh?'checked':''}> 中文对照</label>
        <label><input type="checkbox" id="followSub" checked> 自动跟随</label>
        <button id="hideSubs" type="button" aria-expanded="true">隐藏字幕</button></div>
        <div id="subBody" class="${recap().subZh?'dual':''}">
        <p>点单词查词，点时间定位到原声。</p>
        <div id="subScroll" tabindex="0" aria-label="本期对话">
        ${sentences.map(([t,name,en,zh],j)=>`<div class="subRow">
          <button class="subTime" data-pc="cue:${j}" aria-label="播放第 ${j+1} 句，${statTime(t)}">${esc(name)}<time>${statTime(t)}</time></button>
          <div>${studyText(en,zh,null,lineNotes[i][j])}<small>${esc(zh)}</small></div>
          ${buttons('write:'+j,'听写','subWrite','听写第 '+(j+1)+' 句')}
        </div>`).join("")}</div></div>
        <div id="blindHint" hidden>字幕已隐藏，专心听本期对话。</div>
      </aside>`;
    }
    function shelf(){
      return officeSeries.map((e,j)=>{
        const past=rec(j);
        const status=past.heard?'已听完':past.at>0?'听至 '+statTime(past.at):statTime(Math.round(officeTracks[j].duration));
        return `<button data-pc="episode:${j}" class="pcEpisode" ${i===j?'aria-current="true"':''}>
        ${cover(j,true)}<span><small>${n2(j+1)}　${e.level} · ${e.scene}　${status}</small>
        <b>${e.title}</b><span>${e.zh}</span></span></button>`;
      }).join("");
    }
    screen.innerHTML=`<div id="officePod">
      <div class="pcMast"><span>职场播客　 /　 BETWEEN MEETINGS</span>${buttons("list","选集　"+n2(i+1)+" / 06　↓","pcListJump")}</div>
      <div class="pcGrid"><article>
        <div class="pcLead">${cover(i)}
          <div class="pcInfo"><div class="pcEyebrow">EP. ${n2(i+1)}　 ·　 ${episode.level}　 ·　 ${episode.scene}</div>
          <h1>${studyText(episode.title,episode.zh)}</h1><h2>${episode.zh}</h2>
          <div class="pcHosts">Maya &amp; Ben　 /　 双人美式合成配音</div>
          </div>
        </div>
        <section class="pcPlayer" aria-label="播客播放器">
          <audio id="pcAudio" preload="metadata"></audio>
          <div class="pcTime"><span id="pcElapsed">00:00</span><input type="range" min="0" max="1000" step="1" value="0" id="pcSeek" aria-label="播客进度"><span>${statTime(Math.round(duration))}</span></div>
          <div class="pcTransport">
            <select aria-label="播客语速" id="pcSpeed">${[.8,1,1.25,1.5].map(n=>`<option value="${n}" ${recap().rate===n?'selected':''}>${showSpeed(n)}</option>`).join("")}</select>
            ${buttons("prev",icon("skip-back",21),"pcRound","上一句")}${buttons("play",icon("play",27),"pcPlay","播放播客")}${buttons("next",icon("skip-forward",21),"pcRound","下一句")}
            ${buttons("loop",icon("repeat-1",21),"pcRound","单句循环")}
            <a href="${mp3}" download="Between-Meetings-${n2(i+1)}.mp3" aria-label="下载本期 MP3" title="下载本期 MP3">${icon("download")}</a>
          </div>
          <div class="pcStatus"><span id="pcWho"></span>${buttons("restart","从头听")}<label><input type="checkbox" id="pcAuto" ${recap().auto?'checked':''}> 连播</label></div>
          <small role="status" id="pcMsg"></small>
        </section>
        <div class="pcModes">${["全文跟读","逐句精听","听力测验","地道表达","开口接话"].map((t,j)=>buttons("mode:"+j,t,"pcMode")).join("")}</div>
        <div id="pcPanel"></div>
      </article>
      ${transcript()}</div>
      <section id="pcShelf"><div class="pcSideHead"><h2>本季选集</h2><span id="pcCount"></span><div class="stripNav">${buttons('backList',icon('skip-back',16),'pcRound','向前浏览选集')}${buttons('moreList',icon('skip-forward',16),'pcRound','向后浏览选集')}</div></div><div id="pcList">${shelf()}</div></section></div>`;
    const rootEl=q("#officePod"), audioEl=q("#pcAudio"),panel=q("#pcPanel");
    const seek=q("#pcSeek"), clip=new Audio(), controller=new AbortController();

    const source=j=>"office/"+n2(i+1)+"/"+sentences[j][4]+".mp3";
    const subtitles=all(".subRow"), scroller=q("#subScroll"),body=q("#subBody"),follow=q("#followSub");
    let highlighted=-1,hiddenSubs=false;
    function highlight(j,force=false){
      if(highlighted===j&&!force)return;
      subtitles[highlighted]?.removeAttribute("aria-current");
      highlighted=j;
      const row=subtitles[j];
      if(!row)return;
      row.setAttribute("aria-current","true");
      if(follow.checked&&!body.hidden){
        const offset=row.offsetTop-scroller.scrollTop;
        if(force||offset<0||offset+row.offsetHeight>scroller.clientHeight-12)
          scroller.scrollTop=Math.max(0,row.offsetTop-(scroller.clientHeight-row.offsetHeight)*.35);
      }
    }
    function visibility(hide){
      body.hidden=hide;
      q('#blindHint').hidden=!hide;
      q('#hideSubs').textContent=hide?'显示字幕':'隐藏字幕';
      q('#hideSubs').setAttribute('aria-expanded',String(!hide));
      if(!hide)highlight(highlighted,true);
    }
    q('#hideSubs').onclick=()=>{hiddenSubs=!body.hidden;visibility(hiddenSubs)};
    q('#subZh').onchange=e=>{
      body.classList.toggle("dual",recap().subZh=e.target.checked);
      highlight(highlighted,true);persist();
    };
    follow.onchange=()=>highlight(highlighted,true);
    function locateEpisode(){
      const row=q('#pcList'),button=row.querySelector('[aria-current]');
      row.scrollLeft=Math.max(0,button.offsetLeft-(row.clientWidth-button.offsetWidth)/2);
    }
    function showSentence(j,write){
      if(body.hidden!==(write||hiddenSubs))visibility(write||hiddenSubs);
      highlight(j);
    }
    const practice=listeningPractice({panel,turns:sentences,questions:episode.quiz,notes,preferences:recap(),
      hear:j=>mode===3?playSentence(j):hear(j),studyNotes:lineNotes[i],extras:episode.phrases,
      source,duration,stopFull:pause,openMode:showMode,onSentence:showSentence});
    function playSentence(j,repeat=false){
      pause();clipIndex=j;clip.loop=repeat;
      position=sentences[j][0];clip.src=source(j);paint(position);start(clip);
    }
    let manuallyPositioned=false;
    let at=0, old=-1, mode=0, lastStored=-1, clipIndex=-1;
    let position=notes.at>0 && notes.at<duration-.25?notes.at:0;
    let fullURL=null, ready=false, pending=false, dragging=false, resume=false, raf=0;
    const active=()=>current===transport;
    const transport={pause,playFrom};
    current=transport;
    const msg=s=>q("#pcMsg").textContent=s;
    const timeAt=t=>Math.max(0,sentences.findLastIndex(row=>row[0]<=t+.002));
    const playing=()=>pending || !audioEl.paused || !clip.paused;
    function speed(){
      const rate=Number(q('#pcSpeed').value);
      audioEl.playbackRate=clip.playbackRate=recap().rate=rate;
    }
    function progress(){
      q("#pcCount").textContent=Object.values(recap().records).filter(r=>r.heard).length+" / 6 已听完";
    }
    function save(force=false){
      if(!active() || dragging || clipIndex!==-1)return;
      if(!force && Math.floor(position/3)===lastStored)return;
      lastStored=Math.floor(position/3);
      notes.at=position>=duration-.05?0:position;
      persist();
    }
    function paint(t){
      if(!active())return;
      const now=Math.max(0,Math.min(duration,t));
      at=timeAt(now);
      q('#pcElapsed').textContent=statTime(now);
      if(!dragging)seek.value=Math.round(1000*now/duration);
      seek.setAttribute("aria-valuetext",statTime(now)+" / "+statTime(Math.round(duration)));
      if(mode!==1)highlight(at);
      if(at!==old){
        old=at;
        q('#pcWho').textContent=sentences[at][1]+'　·　第 '+(at+1)+' / '+sentences.length+' 句';

        q('[data-pc="prev"]').disabled=at===0;
        q('[data-pc="next"]').disabled=at===sentences.length-1;
      }
    }
    function tick(){
      if(!active()||dragging)return;
      if(clipIndex>=0)paint(position+(clip.ended?0:clip.currentTime));
      else if(ready && !audioEl.seeking){
        position=audioEl.currentTime;
        paint(position);save();
      }
    }
    function frame(){
      if(!active()||!playing()||dragging)return;
      tick();
      raf=requestAnimationFrame(frame);
    }
    function buttonState(){
      if(!active())return;
      const on=playing(),b=q('[data-pc="play"]');
      b.innerHTML=icon(on?'pause':'play',27);
      b.title=on?'暂停播客':practice.writing>=0?'重听当前句':'播放播客';
      b.setAttribute("aria-label",b.title);
      q('[data-pc="loop"]').setAttribute('aria-pressed',String(clip.loop));
      cancelAnimationFrame(raf);
      if(on && !pending && !dragging)raf=requestAnimationFrame(frame);
    }
    function pause(){
      if(pending)msg("");
      pending=false;
      audioEl.pause();clip.pause();
      buttonState();
    }
    function start(media){
      if(media===audioEl)manuallyPositioned=true;
      msg("");speed();
      media.play().catch(err=>{
        if(err.name!=="AbortError"&&active()){
          msg("播放未启动，请再点一次播放。");buttonState();
        }
      });
      buttonState();
    }
    // Never rely on HTTP byte-range support. The entire episode is under 2 MB.
    // Keep user seeks made while the download is in flight until metadata arrives.
    async function loadEpisode(){
      try{
        if(typeof URL.createObjectURL==="function"){
          const res=await fetch(mp3,{signal:controller.signal});
          if(!res.ok)throw Error();
          const blob=await res.blob();
          if(!active())return;
          fullURL=URL.createObjectURL(blob);
        }
      }catch(err){
        if(!active()||err.name==="AbortError")return;
      }
      audioEl.src=fullURL||mp3;
      if(audioEl.readyState>=1)loaded();
    }
    function loaded(){
      if(!active()||ready)return;
      ready=true;
      if(clipIndex>=0)return;
      audioEl.currentTime=position;
      if(pending){pending=false;start(audioEl)}
    }
    function playFrom(t,autoplay=true){
      manuallyPositioned=true;
      pause();
      clipIndex=-1;clip.loop=false;
      position=Math.max(0,Math.min(duration,t));
      paint(position);save(true);
      if(ready){
        audioEl.currentTime=position;
        if(autoplay)start(audioEl);
      }else if(autoplay){
        pending=true;msg("正在加载本期音频…");
      }
      buttonState();
    }
    // One file per turn. Natural media end guarantees silence even in background tabs.
    function hear(j){
      pause();
      clipIndex=timeAt(turns[j][0]);clip.loop=false;
      position=turns[j][0];
      clip.src="office/"+n2(i+1)+"/"+j+".mp3";
      paint(position);start(clip);
    }
    function step(j){
      if(mode===1)practice.lines(j,practice.writing>=0,true);
      else playFrom(sentences[j][0]);
    }
    function togglePlay(){
      if(playing()){pause();return}
      if(clipIndex>=0 && (!clip.ended || practice.writing>=0 || mode===1)){
        if(clip.ended)playSentence(clipIndex);
        else start(clip);
      }else if(practice.writing>=0)playSentence(practice.writing);
      else playFrom(position>=duration-.05?0:position);
    }
    function openEpisode(j,auto=false){
      if(i===j && !auto){rootEl.scrollIntoView({block:"start"});return}
      leave();
      history.replaceState(null,"",location.pathname+location.search+"#podcast/"+(j+1));
      show();
      window.scrollTo(0,0);
      if(auto)current.playFrom(0);
    }
    function ended(){
      if(!active()||clipIndex>=0||dragging)return;
      position=duration;paint(duration);
      notes.at=0;notes.heard=true;
      practiceDay();persist();progress();q("#pcList").innerHTML=shelf();locateEpisode();
      if(recap().auto && i+1<officeSeries.length)openEpisode(i+1,true);
      else msg("已听完本期，今天已打卡。");
    }
    function showMode(m,target,write=false){
      const wasPlaying=playing(), from=position;
      practice.leave();
      rootEl.classList.toggle('etStudy',m===1);
      if(m===1)pause();
      if(mode===1&&m===0)playFrom(sentences[practice.current][0],false);
      if(clipIndex>=0)playFrom(position,false);
      mode=m;
      if(m!==1){
        visibility(hiddenSubs||m===2);
        paint(position);
      }

      all(".pcMode").forEach((el,k)=>el.setAttribute('aria-pressed',String(m===k)));
      if(m===0){
        panel.innerHTML=`<div class="pcPrompt"><strong>带着问题听</strong><p>${episode.listen}</p>
          ${buttons('mode:2','听完了，测一下　→')}</div>`;
      }else if(m===1){
        const idx=target??(wasPlaying||manuallyPositioned||notes.focus==null?sentences.findLastIndex(r=>r[0]<=from+.002):notes.focus);
        manuallyPositioned=false;practice.lines(idx,write,wasPlaying||write);
      }else if(m===2){
        practice.quiz();
      }else if(m===3){
        practice.phrases();
      }else{
        panel.innerHTML=`<section class="pcPrompt"><strong>换你来回答</strong><p>${episode.reply}</p>
        <details><summary>说完再看参考回答</summary><blockquote>${studyText(episode.sample)}</blockquote>${copyTools("example-"+i,false)}</details></section>`;
      }
      buttonState();
    }
    rootEl.onclick=e=>{
      const el=e.target.closest("button[data-pc]");
      if(!el||el.disabled)return;
      const [a,b,k]=el.dataset.pc.split(':'),j=+b;
      switch(a){
        case "cue":
          if(mode===1)practice.lines(j,false,true);
          else playFrom(sentences[j][0]);
          break;
        case "write":
          if(mode!==1)showMode(1,j,true);
          else practice.lines(j,true,true);break;
        case "backList":case "moreList":
          q("#pcList").scrollBy({left:(a==="backList"?-1:1)*q("#pcList").clientWidth*.82,behavior:"smooth"});break;
        case "episode":openEpisode(j);break;
        case "list":q("#pcShelf").scrollIntoView({block:"start"});break;
        case "play":togglePlay();break;
        case "restart":if(practice.writing>=0)showMode(1);playFrom(0);break;
        case "next":step(at+1);break;
        case "prev":step(at-1);break;
        case "loop":
          if(clip.loop){clip.loop=false;buttonState()}
          else playSentence(at,true);
          break;
        case "mode":showMode(j);break;
        default:practice.handle(a,j,k,el);
      }
    };
    audioEl.onloadedmetadata=loaded;
    audioEl.onpause=()=>{buttonState();save(true)};
    audioEl.onended=ended;
    audioEl.ontimeupdate=clip.ontimeupdate=tick;
    clip.onended=()=>{if(active() && clipIndex>=0){paint(position);buttonState()}};
    clip.onpause=audioEl.onplay=clip.onplay=buttonState;
    audioEl.onerror=()=>{
      if(!active())return;
      pending=false;buttonState();
      if(clipIndex<0)msg("音频载入失败，请刷新页面，或下载本期 MP3。");
    };
    clip.onerror=()=>{if(active()&&clipIndex>=0)msg("本句音频暂时不可用，请再点一次回听。")};
    // The thumb owns the displayed time during a drag. Commit just once on release.
    seek.onpointerdown=()=>{
      resume=playing();dragging=true;pause();
    };
    seek.oninput=()=>{
      const t=duration*Number(seek.value)/1000;
      if(dragging)paint(t);
      else commit(t,playing());
    };
    function commit(t,run){
      dragging=false;
      if(practice.writing>=0)showMode(1);
      playFrom(t,run);
    }
    seek.onchange=seek.onpointerup=seek.onpointercancel=seek.onlostpointercapture=()=>{
      if(dragging)commit(duration*Number(seek.value)/1000,resume);
    };
    q('#pcSpeed').onchange=()=>{speed();persist()};
    q('#pcAuto').onchange=e=>{recap().auto=e.target.checked;persist()};
    dispose=()=>{
      practice.leave();
      save(true);cancelAnimationFrame(raf);controller.abort();
      for(const media of [audioEl,clip]){
        media.onplay=media.onpause=media.onended=media.ontimeupdate=media.onerror=media.onloadedmetadata=null;
        media.pause();media.removeAttribute('src');media.load();
      }
      if(fullURL)URL.revokeObjectURL(fullURL);
    };
    locateEpisode();speed();paint(position);progress();showMode(0);persist();loadEpisode();
  }
  return {show,route,leave,pause(){current?.pause()}};
})();
