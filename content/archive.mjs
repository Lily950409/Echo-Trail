// Archive the rendered edition (including cue points), never the unvoiced draft.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,statSync,renameSync} from 'node:fs';
const dir='dist/news';
const read=path=>JSON.parse(readFileSync(path,'utf8'));
function save(path,value){
  writeFileSync(path+'.tmp',JSON.stringify(value,null,2)+'\n');
  renameSync(path+'.tmp',path);
}
function validate(d){
  if(!/^\d{4}-\d\d-\d\d$/.test(d.date)||!d.lines?.length||d.cuts?.length!==d.lines.length||
     !d.title||!d.zh||!d.url?.startsWith('https://')||!d.duration) throw Error('Incomplete news edition');
  const audio='dist/audio/news-'+d.date;
  if(!statSync(audio+'.mp3').size)throw Error('Empty audio: '+d.date);
  d.lines.forEach(([en,zh],j)=>{
    if(!en||!zh||!(d.cuts[j]>=0&&d.cuts[j]<d.duration)||j&&d.cuts[j]<=d.cuts[j-1]||
       !statSync(audio+'/'+j+'.mp3').size)throw Error('Invalid cue: '+d.date+' #'+j);
  });
}
mkdirSync(dir,{recursive:true});
const current=read('dist/daily.json');
validate(current);
save(dir+'/'+current.date+'.json',current);
const editions=readdirSync(dir).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse().map(f=>{
  const d=read(dir+'/'+f);
  if(d.date+'.json'!==f)throw Error('Archive date mismatch: '+f);
  validate(d);
  const {date,title,zh}=d;
  return {date,title,zh};
});
save(dir+'/index.json',editions);
console.log('Verified news archive:',editions.length,'editions');
