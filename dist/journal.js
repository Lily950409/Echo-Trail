"use strict";
let issue, currentEdition, archiveItems=[], fetchingNews=false, lastNewsCheck=0;
const journalDay=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
function journalShelf(){
 const picks=[20,29,30,24].filter(i=>i!==id).slice(0,3)
 return `<aside class="moreRead"><div class="between"><h2>接下来学什么</h2>${btn('shelf','全部素材 ↗','swap')}</div>
 <div class="picks">${picks.map((n,i)=>btn('pick:'+n,`<i class="tile tile${i}"></i><span>${esc(data[n][0])}<small>${esc(data[n][1])}</small></span>`,'pick')).join('')}</div></aside>`
}
function newsTeaser(){
 return `<span>每日新闻</span><strong>${issue?esc(issue.title):'The Daily Brief'}</strong><small>${issue?issue.date.slice(5).replace('-',' / ')+' · ':''}美式英语 · 约 2 分钟</small>${icon('play',18)}`
}
const newsDate=()=>location.hash.match(/^#news\/(\d{4}-\d\d-\d\d)$/)?.[1];
async function newsJSON(path){
  const response=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('News unavailable');
  return response.json();
}
function validEdition(d){
  return /^\d{4}-\d\d-\d\d$/.test(d.date)&&d.url?.startsWith('https://')&&d.lines?.length&&d.lines.length===d.cuts?.length;
}
function bindArchive(){
  const select=q('#newsArchive');
  if(!select)return;
  const items=[...new Map([issue,...archiveItems,currentEdition].filter(Boolean).map(d=>[d.date,d])).values()]
      .sort((a,b)=>b.date.localeCompare(a.date));
  select.innerHTML=items.map(d=>`<option value="${d.date}" ${currentEdition?.date===d.date?'selected':''}>${d.date===issue?.date?'最新 · ':''}${d.date}　${esc(d.zh)}</option>`).join('');
  select.onchange=()=>{
    if(select.value===issue?.date&&location.hash==='#news')showNews();
    else location.hash=select.value===issue?.date?'news':'news/'+select.value;
  };
}
async function getEdition(force=false){
 if(fetchingNews||(!force&&Date.now()-lastNewsCheck<300000&&issue&&archiveItems.length))return;
 fetchingNews=true;
 const old=issue?.date;
 try{
  const [latest,list]=await Promise.allSettled([newsJSON('daily.json'),newsJSON('news/index.json')]);
  if(Array.isArray(list.value))archiveItems=list.value.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.date));
  const d=latest.value;
  if(!d||!validEdition(d))throw Error();
  issue=d;lastNewsCheck=Date.now();
  if(q('.brief'))q('.brief').innerHTML=newsTeaser();
  if(screenName==='news'&&!newsDate()&&old!==d.date){
    if(activeNews?.isPlaying()||q('.etFocus')||q('.pcQuestion'))say('已有更新，重新进入每日新闻即可收听。');
    else showNews();
  }
 }catch{
   if(!issue&&screenName==='news'&&!newsDate())screen.innerHTML='<section class="workspace">新闻暂时无法加载。'+btn('reloadNews','重新加载','soft')+'</section>';
   else if(force)say('未能获取更新，仍可播放当前一期。');
 }finally{
   fetchingNews=false;bindArchive();
   if(q('#archiveRetry'))q('#archiveRetry').hidden=!!archiveItems.length;
 }
}
let editionRequest=0;
async function showNews(){
  const request=++editionRequest,day=newsDate();
  focusedAudio?.leave();activeNews?.pause();activeNews=null;
  currentEdition=null;
  if(!day&&issue)return displayNews(issue);
  screen.innerHTML='<p role="status">正在加载每日新闻…</p>';
  if(!day)return;
  try{
    const d=await newsJSON('news/'+day+'.json');
    if(!validEdition(d)||d.date!==day)throw Error();
    if(request===editionRequest&&screenName==='news'&&day===newsDate())displayNews(d);
  }catch{
    if(request===editionRequest&&screenName==='news'&&day===newsDate())
       screen.innerHTML='<section class="workspace">这期新闻暂时无法加载。'+btn('news','返回最新一期','soft')+'</section>';
  }
}
// An edition can supply editorial comprehension questions. If it only includes
// bilingual copy, test three different excerpts against other sentences from it.
function newsQuestions(d){
  if(d.quiz?.length && d.quiz.every(item=>Array.isArray(item) && d.lines[item[0]-1] &&
     item[3]?.length===3 && typeof item[3][item[4]]==="string"))return d.quiz;
  const count=d.lines.length, seed=Number(d.date.slice(-2));
  return Array.from({length:Math.min(count,3)},(_,i)=>{
    const j=Math.floor((i+.5)*count/Math.min(count,3));
    const [en,zh]=d.lines[j];
    const others=[...new Set(d.lines.map(l=>l[1]).filter(t=>t!==zh))];
    const options=others.length>=2
      ?[others[(j+seed)%others.length],others[(j+seed+1)%others.length]]
      :[...others];
    const answer=(seed+i*2)%(options.length+1);
    options.splice(answer,0,zh);
    return [j+1,"Which meaning matches the recording?",en,options,answer,zh,true];
  });
}
function displayNews(d){
 currentEdition=d;
 screen.innerHTML=`<article class="newsPage"><section class="edition"><div class="plate" aria-hidden="true"></div><div class="column">
 <div class="kicker">每日新闻　 /　 ${d.date} ${btn('practice','返回学习台 ↗','swap')}</div>
 <div class="archiveBar"><label for="newsArchive">往期新闻</label><select id="newsArchive" aria-label="选择新闻日期"></select>
 <button id="archiveRetry" type="button" data-do="reloadNews" hidden>重载目录</button>
 ${newsDate()?btn('news','最新一期','text'):''}</div>
 <h1>${studyText(d.title,d.zh)}</h1><h2>${esc(d.zh)}</h2>
 <p>美式英语 · 合成播音　${statTime(Math.round(d.duration))}</p>
 <div class="newsTools">${voiceOptions()}${copyTools("news")}</div>
 <div class="newsFullPlayer">
 <div id="deviceBar" hidden><button id="devicePlay" class="round" aria-label="播放新闻">${icon("play")}</button><input type="range" aria-label="新闻进度" min="0" max="1000" value="0" id="deviceSeek"><span id="deviceTime">00:00</span></div>
 <audio id="broadcast" preload="metadata" aria-label="播放新闻" controls src="audio/news-${d.date}.mp3?v=11"></audio>
 </div>
 <div id="newsReplay"></div>
 <div class="tempo">${rates.map(rate=>`<button class="newsSpeed" aria-pressed="${rate===1}" data-rate="${rate}">${rate}×</button>`).join('')}</div>
 <div class="credit">据 <a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">${esc(d.source)} ↗</a> ${esc(d.published)} 报道改写</div>
 ${!newsDate()&&d.date<journalDay()?'<small>当前为最近一期，新一期发布后将自动更新。</small>':''}
 </div></section><section class="newsStudy" aria-label="新闻听力练习">
 <div class="pcModes">${["全文收听","逐句精听","听力测试","地道表达"].map((name,j)=>listenButton("mode:"+j,name,"pcMode")).join("")}</div>
 <div id="pcPanel" hidden></div>
 <details class="script" open><summary>英文原文与中文对照</summary>
 <label><input type="checkbox" checked id="bilingual"> 显示中文</label>
 ${d.lines.map(([en,zh],i)=>`<div class="cue"><button data-cue="${i}" aria-label="从第 ${i+1} 句播放"><time>${statTime(Math.floor(d.cuts[i]))}</time></button><span>${studyText(en,zh)}<small>${esc(zh)}</small></span></div>`).join('')}</details></section></article>`
 bindArchive();
 q('#archiveRetry').hidden=!!archiveItems.length||fetchingNews;
 const player=q('#broadcast')
 player.onerror=()=>say('音频暂时不可用，请刷新重试。')
 player.onended=()=>{practiceDay();say('已听完本期新闻，今天已打卡。')}
 let index=-1;
 const highlight=(t)=>{
  const n=d.cuts.findLastIndex(time=>time<=t)
  index=n;
  all('.pcLine').forEach((el,i)=>el.classList.toggle('pcNow',i===n))
  all('.cue').forEach((el,i)=>el.classList.toggle('current',i===n))
 }
 player.preservesPitch=true
 player.ontimeupdate=()=>{if(player.isConnected && !player.hidden && !activeNews?.hasSentence())highlight(player.currentTime)}
 bindNewsVoice(player,d,highlight)
 q('#voiceSource')?.addEventListener('change',()=>focusedAudio?.changeVoice());
 const panel=q('#pcPanel'), script=q('.newsPage .script');
 const turns=d.lines.map(([en,zh],j)=>[d.cuts[j],String(j+1).padStart(2,"0"),en,zh]);
 const questions=newsQuestions(d);
 state.newsByDate??={};
 if(state.news?.date){
   state.newsByDate[state.news.date]??=state.news;
   delete state.news;
 }
 const progress=state.newsByDate[d.date]??={date:d.date,answers:[]};
 persist();
 const studyNotes=d.studyNotes||(d.date==='2026-12-21'?lineNotes[6]:[]);
 const practice=listeningPractice({
   panel,turns,questions,notes:progress,preferences:progress,news:true,studyNotes,
   hear:j=>activeNews.hear(j),source:j=>'audio/news-'+d.date+'/'+j+'.mp3',
   duration:d.duration,stopFull:()=>activeNews.pause(),openMode:mode
 });
 let sequence=0;
 async function mode(m,target){
   const token=++sequence;
   practice.leave();
   const wasPlaying=activeNews.isPlaying();
   activeNews.pause();
   q('.newsPage').classList.toggle('etStudy',m===1);
   all('.newsPage .pcMode').forEach((b,k)=>b.setAttribute('aria-pressed',String(m===k)));
   script.hidden=m!==0;
   panel.hidden=m===0;
   if((m===1||m===3)&&studyNotes.length!==turns.length){
     panel.innerHTML='<p>正在分析本期新闻…</p>';
     try{await getEnglish()}catch{}
     if(!panel.isConnected||token!==sequence)return;
     turns.forEach((row,j)=>{
       if(!studyNotes[j])try{studyNotes[j]=estimatedNote(row[2])}
       catch{studyNotes[j]=[row[2],row[3],'','待分析','待分析','待分析','本地分析暂不可用，请刷新页面。',true]}
     });
   }
   if(m===1)practice.lines(target??(wasPlaying||index>=0&&player.currentTime>0?index:progress.focus??index),false,wasPlaying);
   else if(m===2)practice.quiz();
   else if(m===3)practice.phrases();
   else panel.innerHTML="";
 }
 q('.newsPage').addEventListener('click',e=>{
   const el=e.target.closest('button[data-pc]');
   if(!el||el.disabled)return;
   const [a,b,k]=el.dataset.pc.split(':');
   if(a==='mode')mode(+b);
   else practice.handle(a,+b,k,el);
 });
 mode(0);
 q('#bilingual').onchange=e=>q('.script').classList.toggle('enOnly',!e.target.checked)
 all('[data-cue]').forEach(el=>el.onclick=()=>{
  activeNews.play(d.cuts[+el.dataset.cue])
 })
 all('.newsSpeed').forEach(el=>el.onclick=()=>{
  activeNews.setRate(+el.dataset.rate)
  all('.newsSpeed').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
 })
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)getEdition()})
setInterval(()=>{if(!document.hidden&&issue?.date!==journalDay())getEdition()},300000)

