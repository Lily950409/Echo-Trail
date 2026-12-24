"use strict";
// Keep the source sentence intact for copying and for repeated words in a line.
// Wrap whole tokens only, even where the two annotation ranges overlap.
function studyText(en,zh="",note,context=note){
  const ranges=[note?.[0],note?.[2]].map(p=>{
    const start=p?en.toLowerCase().indexOf(p.toLowerCase()):-1;
    return start<0?null:[start,start+p.length];
  });
  let j=0;
  const text=en.split(/([\p{L}\d]+(?:['’][\p{L}\d]+)*)/gu);
  let offset=0;
  return '<span class="wordSource" lang="en" data-zh-text="'+esc(zh)+'" data-expression="'+esc(context?.[0])+'" data-gloss="'+esc(context?.[1])+'">'+text.map((part,n)=>{
    const start=offset;offset+=part.length;
    const cls=ranges.map((r,i)=>r&&start<r[1]&&offset>r[0]?['etIdiom','etGrammar'][i]:'').filter(Boolean).join(' ');
    if(n%2)return '<button type="button" class="tapWord '+cls+'" data-token="'+j+++'">'+esc(part)+'</button>';
    return cls&&part?'<span class="'+cls+'">'+esc(part)+'</span>':esc(part);
  }).join('')+'</span>';
}
function copyTools(source,both=true){
  return '<span class="copyTools" data-copy-from="'+source+'"><button type="button" data-copy="en" title="复制英文全文"><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/></svg>复制全文</button>'+
    (both?'<button type="button" data-copy="both">复制双语</button>':'')+'</span>';
}
function copyLines(source){
  if(source==='book')return rows;
  if(source==='podcast')return officeTracks[state.office.last].turns.map(([,name,en,zh])=>[name+': '+en,zh]);
  if(source==='news')return currentEdition.lines;
  if(source==='terms')return termSearch().map(w=>[w.en,w.cn]);
  if(source==='vocab')return validWords().map(w=>[w.w,lessonWords[w.w]?.[1]]);
  if(source==='draft'){
    const inputs=all('.zhCut');
    return draft[2].map((r,i)=>[r[0],inputs[i]?.value??r[1]]);
  }
  if(source.startsWith('video-')){
    const x=videoLessons[Number(source.slice(6))];
    return [[x[7],x[8]]];
  }
  if(source.startsWith('example-'))return [[officeSeries[+source.slice(8)].sample]];
  return [];
}
function formatFullText(lines,both){
  return lines.map(([en,zh])=>both&&zh?en+'\n'+zh:en).join(both?'\n\n':'\n');
}
async function copyPassage(b){
  const text=formatFullText(copyLines(b.closest('.copyTools').dataset.copyFrom),b.dataset.copy==='both');
  if(!text)return say("暂无可复制的正文。");
  try{
    await navigator.clipboard.writeText(text);
  }catch{
    const area=document.createElement('textarea');
    area.value=text;area.readOnly=true;
    area.setAttribute('aria-label','全文');
    const host=b.closest('dialog')||document.body;
    host.append(area);area.select();
    let copied=false;
    try{copied=document.execCommand('copy')}catch{}
    area.remove();
    if(!copied){
      const box=document.createElement('dialog');
      box.className='manualCopy';
      box.innerHTML='<div class="between"><h2>请复制已选中的全文</h2><button type="button">关闭</button></div>';
      box.querySelector('button').onclick=()=>box.close();
      box.onclose=()=>box.remove();
      box.append(area);document.body.append(box);box.showModal();area.focus();area.select();
      return;
    }
  }
  if(!b.isConnected)return;
  b.dataset.copied='true';
  const label=b.dataset.copy==='both'?'已复制双语全文':'已复制英文全文';
  say(label);
  clearTimeout(b.resetLabel);
  b.resetLabel=setTimeout(()=>delete b.dataset.copied,1600);
}
document.addEventListener('click',event=>{
  const word=event.target.closest('.tapWord'),copy=event.target.closest('button[data-copy]');
  if(!word&&!copy)return;
  event.preventDefault();event.stopPropagation();
  if(copy)return void copyPassage(copy);
  if(micController?.active)return say('请先结束录音。');
  const line=word.closest('.wordSource');
  const {expression,gloss,zhText}=line.dataset;
  const match=expression&&clean(expression).includes(clean(word.textContent)[0]);
  lookup(null,[line.textContent,zhText,match?gloss:"",match?expression:""],Number(word.dataset.token));
},true);
