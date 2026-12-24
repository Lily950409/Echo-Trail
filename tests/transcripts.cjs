const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const env=vm.createContext({document:{addEventListener(){}},state:{office:{last:0}}});
const run=src=>vm.runInContext(src,env);
for (const f of ['books','learn','library','sentences','office/tracks','office/series','assets/lesson-words','notes','transcript'])run(fs.readFileSync('dist/'+f+'.js','utf8'));
const parse=f=>JSON.parse(fs.readFileSync('dist/'+f+'.json'));
const index=parse('news/index');
assert.deepEqual(parse('daily'),parse('news/'+index[0].date));
assert.equal(index.length,new Set(index.map(d=>d.date)).size);
for(const {date} of index){
  env.currentEdition=parse('news/'+date);
  assert.equal(env.currentEdition.date,date);
  for(const bilingual of [false,true]){
    const copy=run('formatFullText(copyLines("news"),'+bilingual+')');
    assert.equal(copy,env.currentEdition.lines.map(([en,zh])=>bilingual?en+'\n'+zh:en).join(bilingual?'\n\n':'\n'));
  }
}
let count=0;
for(const [i,sentences] of run('officeSentences').entries()){
  env.state.office.last=i;
  const copy=run('formatFullText(copyLines("podcast"),true)');
  assert(copy.includes(sentences[0][2])&&copy.includes(sentences.at(-1)[2]));
  for (const [j,[time,who,en,zh]] of sentences.entries()){
    env.line=en;env.zh=zh;
    const html=run('studyText(line,zh,lineNotes['+i+']['+j+'])');
    const words=run('line.match(/[a-z0-9]+(?:[’\x27][a-z0-9]+)*/gi)');
    assert.equal([...html.matchAll(/data-token=/g)].length,words.length);
    for(const w of words){
      const entry=run('lessonWords')[w.toLowerCase().replaceAll('’',"'")];
      assert(entry?.[0]&&entry[1],w);
    }
    count++;
  }
}
assert(!run('studyText(\'<img src=x> bad\')').includes('<img'));
assert.equal(run('data.length'),36);
console.log('Verified',count,'podcast sentences,',index.length,'dated editions and both copy formats.');
