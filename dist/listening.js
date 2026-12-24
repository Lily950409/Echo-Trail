"use strict";
// Both programmes use the same sentence list, dictation and listening quiz.
// Rows are [start, speaker, English, Chinese]. Quiz evidence is one-based.
const listenButton=(key,label,css="pcText",aria="")=>
  `<button type="button" data-pc="${key}" class="${css}"${aria?' aria-label="'+aria+'" title="'+aria+'"':''}>${label}</button>`;
const replay=n=>listenButton('hear:'+(n-1),icon('volume-2',17)+' 原声回听');

let focusedAudio=null;
const moodNames={现:"一般现在时",过:"一般过去时",完:"现在完成时",将:"一般将来时",进:"现在进行时",情:"情态动词 + 原形",祈:"祈使句"};
function explainLine(n){
  if(!n)return '<p>正在分析句子…</p>';
  const [phrase,meaning,grammar,subject,verb,mood,structure,autoNote]=n;
  return `<div class="etExplain"><div class="etUsage"><b class="etIdiom">${esc(phrase)}</b> ${esc(meaning)}</div>
    <h3>句子分析 ${autoNote?'<small>自动分析 · 仅供参考</small>':''}</h3>
    <dl><div><dt>主语</dt><dd>${esc(subject)}</dd></div><div><dt>谓语</dt><dd>${esc(verb)}</dd></div>
    <div><dt>时态与语气</dt><dd>${esc(moodNames[mood]||mood)}</dd></div></dl>
    <p><b>句子结构</b>　${esc(structure)}</p></div>`;
}
// Future news issues can supply their own seven-column study notes.
// For unannotated editions use the same local English tagger as the lesson editor.
function estimatedNote(en){
  const row=auto(en),tags=row[5],words=en.match(/[\p{L}\d’']+/gu)||[];
  const group=row[3].match(/“([^”]+)” ([^ ·]+)/);
  const sub=row[2].match(/“([^”]+)” 可能是主语/);
  const pred=row[2].match(/“([^”]+)” 是可能的谓语/);
  const v=tags.search(/[动系助]/),start=Math.max(v,0);
  const p=pred?.[1]||words[start]||'';
  const tense=/^(will|shall)\b/.test(p)?'将':/^(can|may|might|could|would|should|must)\b/.test(p)?'情':
    /^(has|have|had) .+/.test(p)?(p.startsWith('had')?'过去完成时':'完'):
    /^(is|are|am|was|were) .*ing$/.test(p)?(/^(was|were)/.test(p)?'过去进行时':'进'):
    /^(was|were|did|said|had|took|made|went|saw|grew|came|got|found|rose|fell|won|\w+ed)\b/.test(p)?'过':'现';
  const picked=group&&en.toLowerCase().includes(group[1])?group[1]:words.slice(start,start+3).join(' ');
  return [picked,group&&picked===group[1]?group[2]:'重点搭配 · 结合译文理解',p,sub?.[1]||'结合上下文判断',p,tense,row[2],true];
}

function listeningPractice({panel,turns,questions,notes,preferences,hear,news=false,studyNotes,source,duration,extras=[],stopFull,openMode,onSentence}){
  const drafts=new Map(),passed=new Set(notes.correct||[]);
  let writing=-1, current=0, loop=false, track=null, reader=null, offset=0, recording=null, playMine=null;
  let clipUrl=null,url=null,epoch=0,recTimer,rate=preferences.focusRate||preferences.rate||1;
  const $=s=>panel.querySelector(s);
  const noteAt=j=>studyNotes?.[j];
  const legend='<div class="etLegend"><span class="etIdiom">地道表达</span><span class="etGrammar">重点语法</span></div>';
  function setPracticeStatus(){
    const done=notes.shadowed||[];
    const msg=$('#etCount');
    if(msg)msg.textContent='已跟读 '+done.length+' / '+turns.length;
  }
  function resetMic(){
    epoch++;clearTimeout(recTimer);
    if(recording){
      recording.onstop=null;
      if(recording.state!=='inactive')recording.stop();
      recording.stream.getTracks().forEach(t=>t.stop());
      recording=null;
    }
    playMine?.pause(); playMine=null;
    if(url)URL.revokeObjectURL(url);
    url=null;
  }
  function isOn(){return !!(reader?.active||track&&!track.paused)}
  function timeLimit(){return (turns[current+1]?.[0]??duration)-turns[current][0]}
  function clock(t){
    const bar=$('#etSeek');
    if(!bar)return;
    const max=reader?timeLimit():(track?.duration||timeLimit());
    bar.max=max;bar.value=Math.min(max,t);
    $('#etTime').textContent=statTime(t)+' / '+statTime(Math.ceil(max));
  }
  function drawPlay(){
    const b=$('[data-pc="toggleClip"]');
    if(b)b.innerHTML=icon(isOn()?'pause':'play',18)+(isOn()?'暂停':'播放');
  }
  function pause(){
    reader?.stop();track?.pause();playMine?.pause();drawPlay();
    if(recording?.state==='recording')recording.stop();
  }
  function leave(){
    pause();resetMic();
    if(track){track.onpause=track.onended=track.ontimeupdate=track.onplay=track.onloadedmetadata=null;track.removeAttribute('src');track.load()}
    if(clipUrl)URL.revokeObjectURL(clipUrl);
    clipUrl=null;reader=track=null;offset=0;writing=-1;
    if(focusedAudio===session)focusedAudio=null;
  }
  const session={pause,leave,changeVoice(){if(isOn())start(true);else{reader=null;offset=0;clock(0)}}};
  function finish(){
    if(!reader && track && !track.ended && !track.paused)return;
    offset=0;clock(0);drawPlay();
    if(loop&&focusedAudio===session)start(true);
  }
  function start(restart=false){
    if(focusedAudio!==session)return;
    stopFull();pause();
    if(restart)offset=0;
    if(news&&q('#voiceSource')?.value==='device'){
      reader=new DeviceReader([turns[current][2]],[0,timeLimit()]);
      reader.play(offset,rate,{progress(t){offset=t;clock(t)},end:finish,failed(){
        reader=null;offset=0;q('#voiceSource').value='file';q('#voiceSource').onchange();
        say('设备美音不可用，已切换到内置配音。');start(true);
      }});drawPlay();return;
    }
    reader=null;
    const media=track;
    if(media.readyState)media.currentTime=offset;
    media.playbackRate=rate;
    media.play().catch(e=>{if(media===track&&e.name!=='AbortError'){drawPlay();say('本句播放失败，请点重听重试。')}});
    drawPlay();
  }
  function mark(){
    const done=notes.shadowed??=[];
    if(!done.includes(current)){done.push(current);practiceDay();persist()}
    const b=$('[data-pc="done"]');
    if(b){b.textContent='已跟读 ✓';b.setAttribute('aria-pressed','true')}
    setPracticeStatus();
  }
  async function record(){
    if(recording){if(recording.state==='recording')recording.stop();return}
    pause();resetMic();
    const key=epoch,b=$('[data-pc="record"]'),mine=$('[data-pc="mine"]');
    mine.disabled=true;b.disabled=true;b.textContent='准备中';
    let stream;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(epoch!==key){stream.getTracks().forEach(t=>t.stop());return}
      pause();
      const rec=recording=new MediaRecorder(stream),parts=[];
      rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      rec.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop());clearTimeout(recTimer);
        if(epoch!==key)return;
        recording=null;b.textContent='重新录音';b.classList.remove('recording');
        if(!parts.length){say('没有录到声音，请重试。');return}
        url=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));
        playMine=new Audio(url);mine.disabled=false;mark();
        playMine.onpause=playMine.onended=()=>mine.textContent='回听录音';
      };
      rec.start();b.disabled=false;b.textContent='停止录音';b.classList.add('recording');
      recTimer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},60000);
    }catch{
      stream?.getTracks().forEach(t=>t.stop());
      if(epoch===key){recording=null;b.disabled=false;b.textContent='录音跟读';say('无法录音，请检查浏览器麦克风权限。也可以直接跟读并手动标记。')}
    }
  }
  function list(){
    if(onSentence)return "";
    return `<details class="etIndex"><summary>全部字幕 · 选句</summary><div class="pcLines ${preferences.chinese?'both':''}">${turns.map(([s,name,en,zh],j)=>`<div class="pcLine ${current===j?'pcNow':''}"><div class="pcQuote"><button data-pc="line:${j}" aria-label="听第 ${j+1} 句"><strong>${j+1}<time>${statTime(s)}</time></strong></button><span>${studyText(en,zh,noteAt(j))}<small>${esc(zh)}</small></span></div>${listenButton('write:'+j,'听写','pcText','听写第 '+(j+1)+' 句')}</div>`).join('')}</div></details>`;
  }
  function phrases(){
    leave();
    panel.innerHTML=`<div class="pcLineHead"><strong>逐句表达 · ${turns.length} 句</strong>${legend}</div>`+
      turns.map(([time,name,en,zh],j)=>{
        const n=noteAt(j),extra=extras.find(([no,p])=>turns[j][5]===no-1&&en.toLowerCase().includes(p.toLowerCase()));
        return `<section class="pcPhrase"><div class="etPhraseHead"><span>${j+1}　${statTime(time)} · ${esc(name)}</span>${replay(j+1)}${listenButton('jump:'+j,'跟读')}</div>
        <div class="etText">${studyText(en,zh,n)}</div><p>${esc(zh)}</p><p><b class="etIdiom">${esc(n?.[0])}</b>　${esc(n?.[1])}</p>
        ${extra?`<p>${esc(extra[2])}</p><blockquote>${studyText(extra[3])}</blockquote>`:''}
        <details><summary>句子分析</summary>${explainLine(n)}</details></section>`;
      }).join('');
  }
  function lines(index,write=false,play=false){
    leave();stopFull();
    current=Math.max(0,Math.min(turns.length-1,index??0));
    const j=current,[s,name,en,zh]=turns[j],n=noteAt(j),done=notes.shadowed?.includes(j);
    notes.focus=j;persist();
    focusedAudio=session;
    writing=write?j:-1;
    onSentence?.(j,write);
    const prev=j===0?'<button class="etMove" disabled>上一句</button>':listenButton((write?'write:':'line:')+(j-1),'上一句','etMove');
    const next=j+1===turns.length?listenButton('mode:2',news?'听力测试':'听力测验','etMove etNext'):listenButton((write?'write:':'line:')+(j+1),'下一句','etMove etNext');
    const sub=`<div class="etSub"><div class="etText" lang="en">${studyText(en,zh,n)}</div><div class="etZh" ${preferences.chinese||write?'':'hidden'}>${esc(zh)}</div></div>`;
    panel.innerHTML=`<section class="etFocus">
      <div class="etHead"><div class="etTabs">${listenButton('read:'+j,'看字幕跟读',write?'':'chosen')}${listenButton('write:'+j,'听写',write?'chosen':'')}</div>
      <label ${write?'hidden':''}><input id="pcChinese" type="checkbox" ${preferences.chinese?'checked':''}> 中文对照</label></div>
      <div class="etPosition"><span>${news?'新闻':esc(name)} · 第 ${j+1} / ${turns.length} 句</span><span id="etCount"></span></div>
      <div class="etAudio">${listenButton('toggleClip',icon('play',18)+'播放','etMain')}
      <input type="range" id="etSeek" aria-label="本句进度" min="0" step="0.01" value="0" max="${timeLimit()}"><span id="etTime"></span></div>
      <div class="etTools">${listenButton('hear:'+j,icon('volume-2',17)+'重听')}${listenButton('repeat',icon('repeat-1',17)+'单句循环')}
      <select id="etRate" aria-label="本句语速">${[.8,1,1.25,1.5].map(x=>`<option value="${x}" ${x===rate?'selected':''}>${x}×</option>`).join('')}</select></div>
      ${write?`<textarea aria-label="${news?'新闻':'播客'}听写" id="pcInput" rows="3" maxlength="700" placeholder="写下你听到的内容，忽略大小写和标点。"></textarea>`:sub}
      <div class="etActions">${prev}${write?listenButton('check:'+j,'检查答案','etMain'):listenButton('done',done?'已跟读 ✓':'完成跟读','etMain')}${next}</div>
      ${write?`<div role="status" id="pcFeedback"></div><details id="etReveal"><summary>查看原文与解析</summary>${legend}${sub}${explainLine(n)}</details>`:
        `<div class="etRecord">${listenButton('record',icon('mic',17)+'录音跟读')}${listenButton('mine','回听录音')}<small>录音仅本句可用</small></div>
          <div class="etHint">${legend}<span id="etLoopText">${loop?"正在循环本句":"播完停在本句"}</span></div>${explainLine(n)}`}
      ${list()}</section>`;
    track=new Audio();const media=track;
    media.preload='metadata';media.src=source(j);
    media.ontimeupdate=media.onloadedmetadata=()=>{if(track===media&&!reader&&!media.ended){offset=media.currentTime;clock(offset)}};
    media.onplay=media.onpause=drawPlay;media.onended=finish;
    // A few servers do not support HTTP range requests. Enable scrubbing from a
    // local object URL when the small original clip has no seekable ranges.
    media.oncanplaythrough=async()=>{
      if(track!==media||media.seekable.length||clipUrl||!URL.createObjectURL)return;
      media.oncanplaythrough=null;
      try{
        const response=await fetch(source(j));
        if(!response.ok)return;
        const blob=await response.blob();
        if(track!==media||reader||media.ended)return;
        const pos=media.currentTime,run=!media.paused;
        clipUrl=URL.createObjectURL(blob);media.src=clipUrl;media.playbackRate=rate;
        media.currentTime=pos;
        if(run)media.play().catch(()=>{if(track===media)drawPlay()});
      }catch{/* Original clip is still playable. */}
    };
    clock(0);setPracticeStatus();
    $('[data-pc="repeat"]').setAttribute('aria-pressed',String(loop));
    $('#pcChinese').onchange=e=>{
      preferences.chinese=e.target.checked;$('.etZh').hidden=!preferences.chinese;
      $('.pcLines')?.classList.toggle('both',preferences.chinese);persist();
    };
    $('#etRate').onchange=e=>{
      rate=preferences.focusRate=+e.target.value;media.playbackRate=rate;persist();if(reader?.active)start();
    };
    const bar=$('#etSeek');
    let resume=false;
    bar.oninput=()=>{
      resume=resume||isOn();pause();offset=+bar.value;
      if(!reader)media.currentTime=offset;
      clock(offset);
    };
    bar.onchange=()=>{if(resume)start();resume=false};
    if($('.etIndex'))$('.etIndex').ontoggle=e=>{
      if(!e.target.open)return;
      const active=$('.pcNow'),index=$('.pcLines');
      if(active)index.scrollTop=active.offsetTop-index.offsetTop;
    };
    if(write){
      const input=$('#pcInput'),check=$('[data-pc^="check:"]');
      input.value=drafts.get(j)||"";
      input.oninput=()=>{
        drafts.set(j,input.value);$('#pcFeedback').textContent='';
        check.disabled=!clean(input.value).length;$('.etNext').classList.remove('go');
      };
      input.oninput();
      input.onkeydown=e=>{
        if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
          e.preventDefault();if($('.etNext.go'))$('.etNext').click();else check.click();
        }
      };
      if(passed.has(j)&&compare(en,input.value).correct)feedback(j,check,false);
      input.focus({preventScroll:true});
    }else $('[data-pc="mine"]').disabled=true;
    if(play)start(true);
    const box=panel.getBoundingClientRect();
    if(box.top<0||box.top>Math.max(60,innerHeight-490))panel.previousElementSibling.scrollIntoView({block:'start'});
  }
  function feedback(j,el,notify=true){
    const result=compare(turns[j][2],$('#pcInput').value);
    $('#pcFeedback').innerHTML=result.correct?'<b>完全正确！</b>'+listenButton('read:'+j,'看字幕跟读'):`<p>听对 ${result.n} / ${clean(turns[j][2]).length} 个词</p><div class="errorwords">${result.html}</div>`;
    if(result.correct){
      el.disabled=true;$('.etNext').classList.add('go');$('#etReveal').open=true;
      if(notify){passed.add(j);notes.correct=[...passed];celebrate();practiceDay();persist();$('.etNext').focus({preventScroll:true})}
    }
  }
  function quiz() {
    writing=-1;
    const answered=notes.answers;
    const total=questions.filter((item,j)=>answered[j]===item[4]).length;
    const finished=answered.filter(Number.isInteger).length===questions.length;
    const title=finished?'答对 '+total+' / '+questions.length+' 题':news?'听力测试 · 共 '+questions.length+' 题':'听懂弦外之音';
    panel.innerHTML=`<div class="pcLineHead"><strong role="status">${title}</strong>${listenButton('reset','重新答题')}</div>`+
      questions.map(([n,en,zh,choices,answer,why,listenFirst],j)=>{
        const done=Number.isInteger(answered[j]);
        return `<section class="pcQuestion"><h3>${j+1}. ${studyText(en,listenFirst&&!done?"":zh)}</h3>
          ${listenFirst?replay(n):''}
          ${choices.map((x,k)=>`<button class="pcAnswer ${done&&k===answer?'good':done&&k===answered[j]?'wrong':''}" ${done?'disabled':''} data-pc="answer:${j}:${k}">${'ABC'[k]}　${esc(x)}${done&&k===answer?' ✓':done&&k===answered[j]?' ×':''}</button>`).join('')}
          ${done?`<p role="status"><b>${answered[j]===answer?'答对了':'正确答案 '+ 'ABC'[answer]}</b>　${listenFirst?studyText(zh,why):esc(zh)}</p><p>${esc(why)}</p>${listenFirst?'':replay(n)}`:''}</section>`;
      }).join('');
  }
  function handle(a,j,k,el){
    switch(a){
      case 'hear':if(focusedAudio===session)start(true);else hear(j);break;
      case 'write':lines(j,true,true);break;
      case 'read':case 'line':lines(j,false,true);break;
      case 'jump':openMode(1,j);if(!isOn())start(true);break;
      case 'toggleClip':if(isOn())pause();else start();break;
      case 'repeat':loop=!loop;el.setAttribute('aria-pressed',String(loop));if($('#etLoopText'))$('#etLoopText').textContent=loop?'正在循环本句':'播完停在本句';if(loop&&!isOn())start(true);break;
      case 'record':record();break;
      case 'mine':if(playMine.paused){pause();playMine.currentTime=0;playMine.play().catch(()=>say('无法回听，请重新录音。'));el.textContent='暂停录音'}else playMine.pause();break;
      case 'done':mark();break;
      case 'check':feedback(j,el);break;
      case 'reset':notes.answers=[];persist();quiz();break;
      case 'answer':{
        if(Number.isInteger(notes.answers[j]))return;
        notes.answers[j]=+k;
        if(+k===questions[j][4])celebrate();
        persist();
        const top=el.getBoundingClientRect().top;
        quiz();
        const updated=panel.querySelector('[data-pc="answer:'+j+':'+k+'"]');
        window.scrollBy(0,updated.getBoundingClientRect().top-top);
        break;
      }
    }
  }
  return {lines,quiz,phrases,handle,leave,get writing(){return writing},get current(){return current}};
}
