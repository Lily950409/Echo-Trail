"""Build independent sentence clips from manually selected pauses within each turn.
A leading digit on a cut counts the sentences to keep together before the pause."""
import json, re, subprocess as sp
from pathlib import Path
cuts = """
2.85 2:5.14 2:3.28 1.85,4.01 - 2.02 - 1.92 - 2:4.13 - 2.51 2:3.15 - - - 1.72
- - 2.19 - - 3.19 2.47 2:3.96 2.82 3.06 3:3.06 3.52 4.36 - - -
- 2.21 2.50 2.25 2:4.67 3.61 1.05 2.17 - 1.72,5.38 - 2:3.44 2:4.26 2.73 2.08 2:4.92
1.62 2:2.25 - 2:3.46 - 1.58 1.75 2.30,3.70 2.02,5.91 1.21 2.13 2:4.17 1.38,5.75 2:3.02 2:3.02 -
3.94 2.83,5.50 2.00 - 3.10 2:3.01,5.74 4.32 1.16,5.71 - 3.29 1.53 1.42 1.98,4.71 3.43 1.82,4.03 - -
5.00 2.44 2.60 3.19 - - 2:3.65 - 1.70,3.92 1.79,5.93 - - - 2:2.55 2.04,3.92 - - 1.92
""".strip().splitlines()
# Chinese boundaries that don't align to punctuation.
fix={2:"有。你是想问为什么单子还没关吗？昨晚修复就上了。|我还没把工单关掉。",4:"我还不敢这么说。|电脑端情况不错。|手机端就没那么明朗了。",10:"得有张能用的卡，再给我半小时左右。我已经提交申请了。|不过别指望十点前一定能批下来。",13:"有道理。这样说行吗？周五是目标日期。|请等我们确认最终扣款金额，再向顾客发消息。",28:"对。这样吧，抽样我可以接受。|我真正需要的是一个能解释差额的例子。",41:"我会先跳出那串邮件。|单独给 Jo 发条消息，问谁能代表团队表态。",46:"截止时间怎么说？页面按我们这边时间明早就要锁定。|那时候他们正是半夜。",63:"我挺想去的，不过会后紧接着有个一对一。|你们不用等我。",64:"没事，到时候我发消息告诉你我们最后去哪儿了。|我们通常说是喝咖啡，最后不知怎么就吃上饺子了。",72:"对。如果我们是通过把说明写清楚来减轻压力，我完全支持。|可要是因为大家更难找到帮助，那就是另一回事了。"}
episodes=[]; seq=0
for num,spec in enumerate(cuts,1):
 base=Path('dist/office')/f'{num:02}'
 d=json.loads(base.with_suffix('.json').read_text())
 pcm=sp.check_output(['ffmpeg','-v','error','-i',str(base)+'.mp3','-ar','24000','-ac','1','-f','s16le','-'])
 entries=[]
 for j,((start,name,en,zh),specs) in enumerate(zip(d['turns'],spec.split(),strict=True)):
  seq+=1
  es=re.split(r'(?<=[.!?]) ',en); zs=re.findall(r'[^。？！]+[。？！]?',zh)
  stop=d['turns'][j+1][0] if j+1<len(d['turns']) else d['duration']
  pos=start
  for k,p in enumerate(([] if specs=='-' else specs.split(','))+['end']):
   count,end=(99,stop) if p=='end' else (int(p.split(':')[0]) if ':' in p else 1,round(start+float(p.split(':')[-1]),4))
   english=' '.join(es[:count]); chinese=fix[seq].split('|')[k] if seq in fix else ''.join(zs[:count])
   assert english and chinese and end>pos,(seq,english,chinese)
   es,zs=es[count:],zs[count:]
   key=str(j) if specs=='-' else f'{j}-{k}'
   if specs!="-":
    data=pcm[2*round(pos*24000):2*round(end*24000)]
    sp.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','112k',str(base/(key+'.mp3'))],input=data,check=True)
   entries.append([pos,name,english,chinese.replace("来回回一轮邮件","来回发一轮邮件"),key,j])
   print(num,len(entries),english,chinese,flush=True)
   pos=end
 episodes.append(entries)
Path('dist/sentences.js').write_text('const officeSentences='+json.dumps(episodes,ensure_ascii=False,indent=1)+';\n')
