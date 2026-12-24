const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict");
const load=(name,key)=>vm.runInNewContext(fs.readFileSync('dist/'+name+'.js','utf8')+';'+key);
const groups=load('sentences','officeSentences'), notes=load('notes','lineNotes');
const d=JSON.parse(fs.readFileSync("dist/daily.json"));
if(d.date==="2026-12-21")groups.push(d.lines.map(row=>[0,"",...row]));
for(let [i,rows] of groups.entries()){
 assert.equal(notes[i].length,rows.length)
 for(let [j,[time,name,line,zh,key]] of rows.entries()){
  let note=notes[i][j]
  assert(note.length===7&&note.every(Boolean)&&zh)
  for(let k of [0,2])assert(line.toLowerCase().includes(note[k].toLowerCase()),line+' '+note[k])
  if(key)assert(fs.existsSync('dist/office/0'+(i+1)+'/'+key+'.mp3'))
 }
 console.log(i+1,rows.length,'annotated clips')
}
