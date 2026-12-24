"use strict";
// Only instantiate an external player on request. Nothing is downloaded or rehosted.
const videoLessons=[
 ['职场','LeeAnn Renninger','The Secret to Giving Great Feedback','如何给出有效反馈','BV13j411q7bK','wtl5UrrgU8c','听她怎样在提出反馈之前，先确认对方愿意听。','Would now be a good time to go over the report?','现在方便一起过一下报告吗？','a good time to','用疑问句征求同意，给对方留出选择时间的余地。'],
 ['职场','Julia Dhar','How to Disagree Productively and Find Common Ground','有分歧时，如何找到共识','BV1Rt411U7ae','phgjouv0BUA','留意演讲者怎样把对观点的质疑和对人的评价分开。','We agree on the goal, even if we see different ways to get there.','即使方法不同，我们的目标是一致的。','agree on','先说共同目标，再用 even if 引出分歧。'],
 ['TED','Julian Treasure','How to Speak So That People Want to Listen','怎样说话，让人愿意听','BV13x411t79M','eIho2S0ZahI','选一句示范，模仿他说话的音高、速度和停顿。','Let me pause here so you can take a closer look.','我在这里停一下，方便大家仔细看。','take a closer look','so 引出停顿的目的。试着在 here 后面停一拍。'],
 ['TED','Kelly McGonigal','How to Make Stress Your Friend','如何与压力做朋友','BV1iD4y1S73H','RcGyVTAoXEU','听开场时她如何请听众回想自己的经历，再引入主题。','Think back to the last time you spoke in front of a crowd.','想想你上次在一群人面前讲话是什么时候。','Think back to','用祈使句邀请听众回忆。time 后面接具体情境。'],
 ['名人演讲','Barack Obama','A Message for America’s Students','奥巴马的开学演讲','BV1vs411H757','8ZZ6GrzWkw0','留意他怎样从自己的上学经历过渡到对学生的期待。','It’s up to each of us to take the next step.','迈出下一步，要靠我们每个人自己。','up to each of us','用 each 强调每个人。试着在 us 后短暂停顿。'],
 ['名人演讲','Steve Jobs','Stanford Commencement Address','乔布斯在斯坦福大学的毕业演讲','BV1GRxcejEZj','UF8uR6Z6KLc','听他怎样结束一段个人经历，再说出自己从中学到的事。','Looking back, I can see why that choice mattered.','现在回想起来，我明白了那个选择为什么重要。','Looking back','用分词短语从讲故事自然地切换到回顾和反思。']
];
function showVideos(){
  let idx=0,category='全部';
  const link=(x,source)=>source==='b'?'https://www.bilibili.com/video/'+x[4]+'/':'https://www.youtube.com/watch?v='+x[5];
  function draw(){
    const x=videoLessons[idx];
    screen.innerHTML=`<div id="etVideo"><div class="pcMast">视频精听　 /　 SPEAKING ROOM</div>
      <div class="pcGrid"><article><div id="etFrame"><div class="etPoster"><div>${esc(x[1])}</div><h1>${studyText(x[2],x[3])}</h1>
      <button data-stream="b" class="etMain">${icon('play',19)}播放视频</button></div></div>
      <div class="etSources"><button data-stream="b">B 站播放</button><button data-stream="y">YouTube 播放</button>
      <a href="${link(x,'b')}" target="_blank" rel="noopener noreferrer">打开 B 站</a><a href="${link(x,'y')}" target="_blank" rel="noopener noreferrer">官方原片</a></div>
      <small>视频由外部平台提供，字幕和进度由原播放器控制。无法加载时可切换来源或打开原片。</small>
      <h2>${esc(x[3])}</h2><p><b>带着问题听</b>　${esc(x[6])}</p>
      <section class="etVideoPractice"><b>迁移练习 · 自拟例句</b>
      <div class="etText">${studyText(x[7],x[8],[x[9],'',''])}</div><p>${esc(x[8])}</p><p>${esc(x[10])}</p>${copyTools("video-"+idx)}</section></article>
      <aside><div class="etFilters">${['全部','职场','TED','名人演讲'].map(v=>`<button data-kind="${v}" aria-pressed="${category===v}">${v}</button>`).join('')}</div>
      ${videoLessons.map((v,i)=>category!=='全部'&&v[0]!==category?'':`<button class="etVideoRow" data-lesson="${i}" aria-pressed="${i===idx}"><span>${icon('play',20)}</span><span><small>${i<4?'TED':v[0]} · ${esc(v[1])}</small><strong>${esc(v[3])}</strong></span></button>`).join('')}</aside></div></div>`;
    q('#etVideo').onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.kind){
        category=b.dataset.kind;
        if(category!=='全部'&&x[0]!==category)idx=videoLessons.findIndex(v=>v[0]===category);
        draw();
      }else if(b.dataset.lesson!=null){
        idx=Number(b.dataset.lesson);draw();q('#etFrame').scrollIntoView({block:'nearest'});
      }else if(b.dataset.stream){
        const url=b.dataset.stream==='b'?'https://player.bilibili.com/player.html?bvid='+x[4]+'&page=1&autoplay=1&danmaku=0':'https://www.youtube-nocookie.com/embed/'+x[5]+'?autoplay=1&cc_load_policy=1&cc_lang_pref=en';
        q('#etFrame').innerHTML=`<iframe title="${esc(x[2])}" src="${esc(url)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
        all('.etSources button').forEach(el=>el.setAttribute('aria-pressed',String(b.dataset.stream===el.dataset.stream)));
      }
    };
  }
  draw();
}
