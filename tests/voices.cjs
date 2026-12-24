const {JSDOM}=require("jsdom"), fs=require("node:fs"), vm=require("node:vm"),assert=require('node:assert/strict');
const file=p=>fs.readFileSync("dist/"+p,"utf8");
const dom=new JSDOM(file('index.html'),{url:"https://example.org",runScripts:'outside-only'});
const w=dom.window,run=s=>vm.runInContext(s,dom.getInternalVMContext());
const q=s=>w.document.querySelector(s),click=a=>q('[data-do="'+a+'"]').click();
const change=v=>{
  q('#voiceSource').value=v;
  q('#voiceSource').dispatchEvent(new w.Event('change',{bubbles:true}));
};
const tick=ms=>new Promise(r=>setTimeout(r,ms));
const spoken=[],played=[];
const voices=[{name:'Online Natural',lang:'en-US',localService:false},{name:'Local',lang:'en-US',localService:true}];
w.HTMLElement.prototype.scrollIntoView=()=>{};
Object.assign(w,{
 scrollTo(){},scrollBy(){},TextDecoder,TextEncoder,fetch:async()=>({ok:true,json:async()=>JSON.parse(file('daily.json'))}),
 SpeechSynthesisUtterance:class {constructor(t){this.text=t}},
 speechSynthesis:{getVoices:()=>voices,cancel(){},speak(u){spoken.push(u);u.onstart()}}
});
w.HTMLMediaElement.prototype.play=async function(){played.push(this.src)};
w.HTMLMediaElement.prototype.pause=function(){};
w.HTMLMediaElement.prototype.load=function(){this.currentTime=0};
for(const script of w.document.scripts)run(file(new URL(script.src).pathname.slice(1)));
(async()=>{
  await tick(20);
  assert.equal(q('#voiceSource').value,'file');
  click("play");assert(played.at(-1).includes("audio/0.mp3"));
  change('device');assert.equal(spoken.at(-1).text,run('rows[0][0]'));
  const stale=spoken.at(-1);
  click('go:1');
  stale.onend();
  assert.equal(spoken.at(-1).text,run('rows[0][0]'));
  run("study.n=2;render();startAudio()");
  assert.equal(spoken.at(-1).text,run('rows[2][0]'));
  const before=spoken.length;
  spoken.at(-1).onend();await tick(220);
  assert.equal(spoken.length,before);assert.equal(run("playing"),false);
  click("again");assert.equal(spoken.at(-1).text,run('rows[2][0]'));
  click('news');await tick(20);
  const d=JSON.parse(file('daily.json'));
  assert(q('#broadcast').hidden);q('[data-cue="4"]').click();
  assert.equal(spoken.at(-1).text,d.lines[4][0]);
  q('[data-rate="1.25"]').click();assert.equal(spoken.at(-1).rate,1.25*.94);
  spoken.at(-1).onend();await tick(210);assert.equal(spoken.at(-1).text,d.lines[5][0]);
  const last=spoken.at(-1);
  change('file');assert(!q('#broadcast').hidden);last.onend();
  assert.equal(played.at(-1),q('#broadcast').src);
  change("device");q('#devicePlay').click();
  spoken.at(-1).onerror();assert(!q('#broadcast').hidden);
  const pc=key=>q('[data-pc="'+key+'"]');
  pc('mode:1').click();
  assert.equal(w.document.querySelectorAll('.pcLine').length,d.lines.length);
  pc('write:4').click();
  assert(played.at(-1).endsWith('news-'+d.date+'/4.mp3'));
  q('#pcInput').value=d.lines[4][0];q('#pcInput').oninput();
  pc('check:4').click();assert(q('#pcFeedback').textContent.includes('正确'));
  pc('write:5').click();assert(played.at(-1).endsWith('/5.mp3'));
  change('device');pc('hear:5').click();
  assert.equal(spoken.at(-1).text,d.lines[5][0]);
  const number=spoken.length;
  spoken.at(-1).onend();await tick(210);
  assert.equal(spoken.length,number);
  pc('mode:2').click();
  d.quiz.forEach((item,i)=>pc('answer:'+i+':'+item[4]).click());
  assert(q('#pcPanel').textContent.includes('3 / 3'));
  pc('hear:'+(d.quiz[1][0]-1)).click();
  assert.equal(spoken.at(-1).text,d.lines[d.quiz[1][0]-1][0]);
  pc('reset').click();assert(!q('.pcAnswer.good'));
  const quiz=run('newsQuestions({...issue,quiz:undefined})');
  assert.equal(quiz.length,3);
  quiz.forEach(([n,en,zh,c,a])=>assert.equal(c[a],d.lines[n-1][1]));
  click('practice');assert.equal(run('study.n'),2);
  run('pauseAudio();new DeviceReader(["A private text."],[0,2],true).play(0,1,{progress(){}})');
  assert.equal(spoken.at(-1).voice.localService,true);
  assert.equal(run('practiceReader([null,null,null,null,{name:"my.mp3"}],0,1)'),null);
  console.log('Device voice switch, native fallback, cancellation, clip boundaries, private text, user audio and news passed');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close());

