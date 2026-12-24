"use strict";
// Expression | meaning | grammar span | subject | predicate | tense/mood | structure
const lineNotes = [
`have you got a minute|现在方便聊一下吗|before the team call|you|have got|现在状态|一般疑问句。have 提到主语前，before 短语限定可用时间。
your update on|你对某事的最新说明|just saw|I|saw|过|主谓宾。saw 是 see 的过去式，just 指刚刚。
went in|修复已上线|it's still marked as open|the fix|went in|过|if 引出背景，why 从句中用 be + 过去分词表示被标记。
closed the ticket|关闭工单|haven't|I|haven't closed|完|主谓宾。否定句末用 yet 表示截至目前还没有。
good to go|一切就绪，可以开始|the way I read it|we|are|现|主系表。句首插入语限定为说话人自己的理解。
where you landed|你最终得出的结论|Is that|that|is|现|一般疑问句。where 引导表语从句，内部保留陈述语序。
go quite that far|把话说到那个程度|wouldn't|I|wouldn't go|情|否定陈述。would 让反驳听起来更委婉。
in good shape|状态良好|We're|We|are|现|主系表。介词短语说明状态，on desktop 限定平台。
clear-cut|明确无疑的|a little less|Mobile|is|现|主系表。a little 修饰比较级，缓和判断。
a clean run|一次无异常的完整测试|I thought|I|thought|过|thought 后省略 that，宾语从句以 we 为主语、got 为谓语。
a fresh account|全新账号|did|We|did|过|did 替代上一句的 got a clean run，避免重复。
the total jumps|总价突然升高|when you switch delivery dates|the total|jumps|现|祈使句 + and + 结果。when 从句交代触发条件。
Hang on|等一下|getting charged|the customer|is getting charged|进|选择疑问句。get + 过去分词表示顾客被收费，or 引出另一种解释。
the piece|问题中的这一环|I'm missing|That|is|现|主系表。piece 后省略关系代词 that，后接现在进行时的定语从句。
get as far as|最多能走到|keeps getting declined|I / the test card|can get / keeps|情态动词与一般现在时|but 连接两句。keep doing 表示反复发生，get declined 表示被拒。
what would it take|需要满足什么条件|to get an answer|it|would take|情|特殊疑问句。it 是形式主语，不定式说明要达成的目标。
put in a request|提交申请|I've|I|have put in|完|开头用名词短语回答，后句 have + 过去分词强调申请已提交。
count on|指望，依赖|it coming through|I|wouldn't count on|情|count on 后接动作及其执行者，by ten 表示最迟十点。
Fair enough|有道理，可以接受|I'm going to|I|am going to leave / will flag|将|but 连接两项安排。flag A as B 表示将 A 标记为 B。
a little more explicit|再明确一点|Could you be|you|could be|情|主系表疑问句。could 用于礼貌请求，than 引出比较对象。
went ahead and|接着就做了|saw the date|people|saw / went / scheduled|过|三个过去式共用一个主语，按先后顺序讲述。
Good point|说得有道理|Friday is our target|Friday|is|现|How about 引出建议，后面直接示范主系表句。
hold off on|暂缓某事|until we confirm|you（省略）|hold off|祈|动词原形开头。until 从句用一般现在时指将来的确认动作。
drop a note|发条简短消息|even if I'm still waiting|I|will drop|将|主谓宾。even if 引出让步条件，即使在等卡也会同步。
miss that window|错过那个机会或时段|can still ship|we|can ship|情|if 条件从句用现在时，主句用 can 表示仍可采取的行动。
share a switch|共用同一个开关|We'd have to|They / we|share / would have to hold|一般现在时与假设|先陈述事实，再用 would have to 推测在该条件下必须做的事。
I'm glad|幸好，庆幸|I asked|I|am|现|主系表。glad 后省略 that，过去式 asked 指刚才的提问。
bringing up|在会上提出|the first thing|That|is|现|主系表。thing 后省略 that，定语从句用进行时表示安排。`,
`a sanity check|快速检查有没有明显问题|Could you take|you|could take|情|礼貌请求。前后两个省略句分别引出和限定请求范围。
tie the numbers back to|把数字与原始记录核对|do you need me to|we / you|are talking / do need|现在进行时与一般现在时|when 引出背景，or 连接两个问题。need sb to do 说明任务。
looks fine to me|我看没什么问题|the layout|the layout|looks|现|主系表。look 作系动词，后接形容词 fine。
throwing me off|把我弄糊涂|It's the returns column|the returns column（强调项）|is throwing|进|强调句。去掉 It’s … that 后可还原为 The returns column is throwing me off。
How far back|往前追溯多久|want me to go|you|do want|现|特殊疑问句。want 后接宾语 me 和不定式补足语。
I'd hate to|我可不愿意|we can't explain|we / I|have got / would hate|现在状态与委婉假设|and 连接两句。numbers 后省略关系代词，说明哪些数字无法解释。
had in mind|原本设想的|a bit more involved than|that|is|现|主系表。a bit 修饰比较级，than 从句回顾原先的想法。
up against it|处境紧张，时间不够|I'm covering for|I|am covering / am|现在进行时与一般现在时|so 引出结果。进行时表示临时代班，后句说明当前处境。
was out|当时不在岗|didn't realize|I|didn't realize|过|主谓宾。didn’t 后用原形，后面省略 that 引出宾语从句。
squeeze it in|挤时间做完|if I pulled|there（形式主语）|is|一般现在时与假设|Is there any way … 询问可能性，if + 过去式让提议更委婉。
spot-check|抽查|I could|I|could spot-check|情|主谓宾。could 提出可行方案，by noon 给出截止时间。
vouch for|为准确性担保|I couldn't|I|couldn't vouch for|情|否定陈述。on the back of that 指仅凭前述样本。
pushed the dashboard cleanup to tomorrow|把仪表盘清理推到明天|What if|we|pushed|假设用过去式|What if 引出试探性建议，过去式表达假设。
buy you enough time|给你争取足够的时间|Would that|that|would buy|情|双宾语疑问句。you 是受益者，enough time 是争取到的东西。
promised it to sales|已经答应销售团队|It might|It / Nina|might / promised|情态动词与一般过去时|might 后省略上文的动词短语，but 转向已经作出的承诺。
I'd rather not|我宁愿不做|without checking|I|would rather not move|情|would rather 后接原形。without 是介词，后接动名词。
live with|接受不完美的方案|I can|I|can live with|情|You know what 引出新主意，can 表示可以接受。
explains the gap|解释差额|What I really need|What I really need|is|现|what 从句作主语，that 引导定语从句修饰 example。
In that case|既然如此|can you include|you|can include|情|一般疑问句。include A in B 表示把 A 包含在 B 中。
have a hunch|有个直觉|the order was placed|I|have|现|hunch 后接猜测的内容。we’re grouping 用进行时，was placed 是过去时被动。
went back|钱退了回去|might be using|finance|might be using|情态动词 + 进行式|might 表示推测。day 后的从句说明具体是哪一天。
explain a lot|解释很多疑点|That would|That|would explain|情|主谓宾。would 表示若猜想成立，就说得通。
a couple of orders|几笔订单|and I'll trace|you（省略）/ I|send / will trace|祈使句与一般将来时|祈使句 + and + 结果。send 后接人和物两个宾语。
make it clear|明确说明|needs to be checked|I|will make|将|it 作形式宾语，that 从句补充内容。to be checked 表示需要被核对。
before lunch|午饭前|that I can do|I|can do|情|that 是前置的宾语，正常语序为 I can do that。`,
`send a follow-up|发一封跟进邮件|I'm about to|I|am about to send / am trying|即将发生与现在进行时|and 并列两个动作。try not to do 表示努力避免做某事。
hear the smile|从语气中听出笑意|I can|I|can hear|情|主谓宾。in that one 指刚才那句话，这里带有调侃语气。
still missing|还缺少的|What's|What|is|现|主系表。what 直接作主语，missing 在这里描述缺失的状态。
sign-off on|对某项内容的最终批准|translated copy|省略（承接上句）|省略（承接问句）|名词短语，无独立时态|用名词短语回答上一问。translated 是过去分词，作前置定语。
sent back|把材料发回|half the cells are|They / half the cells|sent / are|一般过去时与一般现在时|but 对比过去发回的动作和眼下的空白状态。
anywhere else|其他地方|Did they leave|they|did leave|过|一般疑问句。did 已表示过去，leave 用原形。
in the first tab|在第一个工作表里|Sometimes|they|put|现|主谓宾加地点。频率副词说明习惯，put 的现在式和过去式同形。
on our end|在我们这边|All I've got|All I’ve got|is|现|含定语从句的 All 作主语，saying 引出消息内容。
changed the headline|改了标题|before we|that|was|过|主系表。before 引出时间从句，说明反馈早于改动。
still stands|仍然有效|whether that approval|the question|is|现|whether 引导表语从句，表达有待确定的事。
the final say|最终决定权|Who's actually got|Who|has got|现在状态|who 作主语。这里 Who’s 展开为 Who has。
That's just it|问题恰恰就在这儿|just|That|is|现|主系表。just 加强语气，it 指前面提到的关键问题。
jump in|主动加入讨论|who was on the original thread|I|copied / think|一般过去时与一般现在时|who 修饰 everyone。现在的判断由 think 引出，后接进行时从句。
take it off the thread|移出群邮件私下沟通|I'd|I|would take|情|主谓宾。would 表示换作我会怎么做，语气更柔和。
speak for the team|代表团队表态|ask who can|you（省略）|send / ask|祈|and 并列两个动词。who 在宾语从句中作主语。
come across like|给人留下某种印象|don't want it to|I|don't want|现|want + 宾语 + 不定式。like 后跟一个描述他人观感的从句。
give her the context|把前因后果告诉她|Then give|you（省略）|give|祈|双宾语。her 指接收者，the context 指要交代的内容。
another round of replies|又一轮邮件往来|you're trying to spare|you（省略）|say|祈|say 后跟宾语从句。spare sb sth 表示让某人免去麻烦。
side by side|并排放在一起|attach|you（省略）|attach|祈|主语省略。句末的方式状语说明如何呈现两个标题。
instead of|改为另一种做法|whether the new wording needs|I|ask|现|介词 of 后接动名词。whether 引出一般疑问句转成的宾语从句。
give her a way out|给她留个余地|if she doesn't own it|you（省略）|give|祈|双宾语加条件从句。own 在职场语境中指负责。
point me in the right direction|指点我该联系谁|if this sits with someone else|you|could point|情|if 从句说明前提，could you 礼貌求助。
gets locked|被锁定，不能再改|tomorrow morning|the page|gets locked|一般现在时被动|get + 过去分词表示状态改变。用现在时说固定的未来安排。
the middle of the night|半夜|It'll be|It|will be|将|主系表。it 表示时间，for them 限定是对方所在的时区。
by the end of their day|对方下班之前|Ask for|you（省略）|ask for|祈|动词短语后接请求的内容。by 表示截止时间。
hear back|收到回复|keep the current headline and log|you（省略）|keep / log|祈|if 从句说明触发条件，两个祈使动词表示要执行的操作。
leave it alone|先维持原样|silence means|silence|means|现|means 后接省略 that 的宾语从句，说明沉默意味着什么。
in writing|以书面形式|want that|I|want|现|主谓宾加宾补。介词短语说明希望结果以何种形式呈现。
close the loop|把处理结果反馈给相关人|once Jo gets back to you|you（省略）|close|祈|once 引导时间从句，用一般现在时表示将来收到回复。
have this conversation again|再讨论一次同一个问题|Otherwise we'll|we|will have|将|otherwise 引出不按前述办法处理时会出现的后果。`,
`sitting here|坐在这儿，占用这个座位|Is anybody|anybody|is sitting|进|一般疑问句。be 动词前置，anybody 作单数主语。
done three laps|转了三圈|I've|I|think|现|前句 cafeteria’s 是 is 的缩写。think 后的宾语从句用现在完成时。
Go for it|请便，坐吧|was just about to|I|was about to head up|过去将来表达|主系表结构。was about to 表示在过去某一刻正准备做某事。
ran into you|偶然碰到你|I'm glad|I|am|现|主系表。glad 后接省略 that 的从句，偶遇用过去式。
in trouble|有麻烦了|Am I|I|am|现|一般疑问句。主语和系动词倒装，介词短语作表语。
how you're finding|你对……感觉如何|wanted to ask|I|wanted|过|用过去式让提问更委婉。how 引导间接问句，内部用陈述语序。
pretty quiet|挺安静的|You were|You|were|过|主系表。pretty 是程度副词，yesterday 锚定过去。
work out|弄明白|spent most of lunch trying|I|spent|过|spend + 时间 + doing。whether 引出当时想弄清的问题。
could've been an email|本来一封邮件就能解决|that could've been|that（指 the one）|could have been|情态动词完成式|省略问句主干，that 引导定语从句。could have been 回看未实现的可能。
a running joke|反复提起的老梗|that's been|that|has been|完|主系表。for 加一段时间，表示这种状态持续至今。
took it literally|按字面理解，当真了|took|I|took|过|主谓宾。literally 作方式状语，修饰 took。
halfway through|进行到一半|before I thought|I|was|过|主系表。through 后接动名词 drafting，before 从句说明转念的时点。
so glad|很庆幸|you didn't send|I|am|现|glad 后的从句陈述过去未发生的动作。didn’t 后用原形。
started the joke|最先开这个玩笑|started|She|started|过|主谓宾。过去式指出最先发起玩笑的人。
get rid of|取消，摆脱|She's been trying|She|has been trying|现在完成进行时|has been doing 表示从过去持续到现在的努力。longer than 用于比较。
slightly better|稍微好一点|makes me feel|That|makes|现|主谓宾补。make + 人 + 动词原形，feel 后接比较级。
just fine|完全没问题|I can follow|I|can follow|情|主谓宾。follow 指跟上讨论，句末短语补充程度。
I'm lost|我就跟不上了|Put me|you（省略）/ I|put / am|祈使句与一般现在时|祈使句 + and + 结果，表达只要换个场合就会发生的事。
took me months|花了我好几个月|It took|It|took|过|It took + 人 + 时间，具体要做的事根据上文省略。
fill you in|补充你错过的背景|nobody thinks to|People / nobody|jump in / thinks|现|and 连接两个分句。nobody 视为单数，谓语加 s。
stop them and ask|打断他们问个清楚|Do you ever|you|do stop / ask|现|一般疑问句。ever 询问是否有过这种情况，两个动词共用 do。
kill the conversation|把天聊死|don't want to|I|don't want|现|否定句。want 后用不定式说明不愿做的事。
what's the story there|这里面有什么故事|My usual line is|My usual line|is|现|主系表。直接引语作表语，演示通常会说的话。
an excuse to|做某事的理由|People love|People|love|现|主谓宾。不定式 to tell 修饰 excuse，说明借机想做什么。
I'm stealing that|这句话我学走了|I'm stealing|I|am stealing|进|主谓宾。用正在发生的动作幽默地表示马上借用。
grabbing coffee|去喝杯咖啡|a few of us are|a few of us|are grabbing|进|进行时表示已安排的活动。a few of us 作复数主语。
come by|顺便过来|if you're around|you|should come by|情|should 提出邀请，if 从句给对方留出选择空间。
a one-on-one|一对一会谈|I've got|I|have got|现在状态|I’d love to 省略重复动作。though 放在句尾表示转折。
wait up for me|特意等我|Don't|you（省略）|don't wait up|否定祈使句|Don’t 加动词原形，for 后说明等谁。
end up|最后落脚在|I'll text you|I|will text|将|text 后接人和消息内容，where 从句用陈述语序。
wind up getting|最后却去吃了|We usually say|We|say / wind up|现|and 连接并列谓语。wind up 后接动名词表示最终结果。
move things around|调整原有安排|I would|that|is|现|meeting 后省略关系代词，定语从句末尾的 for 指向这次会议。`,
`back up a second|退一步，回头再看一下|Before we get|we|can back up|情|before 时间从句在前，主句用 can we 提出建议。
I'm not sure|我不太确定|what we think it does|I|am not|现|主系表。sure 后接从句，其中 does 替代 tells us，避免重复。
the drop in|某项指标的下降|You're talking about|You|are talking|进|用陈述语序加疑问语调，请对方确认所指内容。
went from forty a week to twenty-six|从每周四十降至二十六|went|We|went|过|主谓加范围。from A to B 表示起点和终点。
a pretty meaningful shift|相当显著的变化|That's|That|is|现|主系表。pretty 表示程度，修饰 meaningful。
On the face of it|从表面看|absolutely|省略（承接上句的 that）|省略 is|省略答语|介词短语限定判断范围。absolutely 表示赞同，整句没有显式谓语。
the bottom of the page|页面底部|the day the pilot started|we|moved|过|主谓宾加地点。the day 后的从句说明移动链接的具体日期。
running into|遇到问题|how to reach us|You|think|现|口语疑问句省略 do。think 后的从句中有两个并列谓语，how + 不定式作宾语。
haven't ruled out|还未排除|one explanation we|I|think|现|think 后接判断。explanation 后省略 that，定语从句用现在完成时。
looked at|查看，分析过|Have we|we|have looked at|完|一般疑问句。how many 引出宾语从句，finish 后接动名词。
barely moved|几乎没变化|The completion rate|The completion rate|moved|过|主谓结构。We have 简答上句，barely 表示变化幅度极小。
to be fair|说句公道话|weren't expecting|we|weren't expecting|过去进行时|expect + 宾语 + 不定式。句尾 to 后省略重复的 move。
take some pressure off|减轻一些压力|The whole point was to|The whole point|was|过|主系表。不定式作表语，说明项目的目的。
all for it|完全赞同|by making the instructions clearer|I|am|现|if 从句回顾做法。by + 动名词表示方式，clearer 作宾补。
a different story|另一回事|making help harder to find|that|is|现|条件从句加主系表。make 后接宾语和形容词比较级作补语。
I hear you|我理解你的顾虑|hear|I|hear|现|主谓宾。hear 在此表达理解，说话人未必已经赞同。
struggling with|正在为某事犯难|how much more time|What I’m struggling with|is|现|what 从句作主语，how much 引出表语从句，内部用陈述语序。
pushed this back|把这事推迟|We've already|We|have pushed back|完|主谓宾。already 和 twice 强调截至现在的累计次数。
in place|保留原状|What if we left|we|left / put|假设用过去式|What if 提议尝试一个方案，and 连接两个假设的动作。
over the same stretch of time|在相同的一段时间内|compare the two groups|we（承接上句）|compare|承接建议的动词原形|省略式补充建议，相当于再提议比较两组。over 引出比较时间范围。
get behind that|支持这个提议|assuming we have|I|could get behind|情|主谓宾。assuming 引出同意的前提条件。
a fair caveat|合理的保留意见|That's|That|is|现|主系表。fair 在这里评价该限制条件是否合理。
run the numbers|算一算，核实数据|get someone from analytics to|we|can get|情|get + 人 + to do 表示请人做事。before 引出时间条件。
ask Sam|找 Sam 问问|I can|I|can ask|情|主谓宾。can 后接原形，主动提出由自己去问。
In the meantime|在这期间|that's already lined up|I|do tell|现|特殊疑问句。what 询问告知的内容，team 后的定语从句用现在完成时。
good to go|可以投入使用|Tell them|you（省略）|tell|祈|tell 后接人和省略 that 的宾语从句。copy’s 是 copy is。
holding off on|暂缓处理|It's the placement|we（还原后）|are holding off on|进|强调句。还原为 We’re holding off on the placement of the link。
travel together|一起推进|don't have to|Those decisions|don't have to travel|现|主谓加状语。don’t have to 表示没有必要。
frame that|组织说法，选用措辞|how we|I|want|现|want 后接不定式。about 后的 how 从句作介词宾语。
was inconclusive|没有得出明确结论|are going to assume|people|are going to assume|将|if 从句用现在时。assume 后省略 that，引出听众可能作出的判断。
stick to|坚持，只谈|what we know|we（let’s）|stick to|祈|let’s 后跟动词原形。to 是介词，后接 what 引导的名词性从句。
contacted support|联系了客服|Fewer people|Fewer people|contacted|过|主谓宾。people 可数，用 fewer 表达数量减少。
get started|开始使用，上手|found it easier|We|can't say|情|or 连接两个宾语从句。find it + 形容词 + 不定式中，it 是形式宾语。
fit on a slide|放进一页幻灯片|much harder|That|is|现|主系表。much 修饰比较级，to fit 说明难在哪里。
three weeks from now|从现在算起三周后|it'll save us|it|will save|将|双宾语。us 是受益者，a much longer conversation 是能省去的事。`,
`do you mind if|你介意……吗|we spend|you|do mind|现|一般疑问句。if 引出征求同意的事项，spend time on 表示把时间花在某事上。
I'm curious|我很想知道|how you thought it went|I|am|现|主系表。how 引出间接问句，thought 和 went 回顾昨天的会。
pretty good|相当不错|feeling|I|walked out|过|主谓加伴随状语。现在分词说明走出会议室时的感受。
pushed back on|对某事提出异议|We got through|We / nobody|got through / pushed back|过|and 连接两句。nobody 本身带否定意义。
on top of|充分掌握|You were|You|were|过|主系表。clearly 修饰判断，介词短语说明掌握程度。
the room|在场的人|what you wanted|The part I wasn’t quite sure about|was|过|定语从句修饰 part。what 从句作表语，want sb to do 指期待的行动。
keep the pilot running|让试点继续进行|whether to|I|was looking for|过去进行时|on 后接 whether + 不定式。keep 后接宾语和现在分词作补语。
on the last slide|在最后一页幻灯片上|had|I|had|过|主谓宾加位置。这里 had 是实义动词，表示当时已经放了相关内容。
make that call|做出那个决定|had dropped off|two of the people|had dropped off|过去完成时|by the time 从句给出过去的参照点，离会发生得更早。who 修饰 people。
buried the ask|把核心诉求埋在细节里|were really saying|you|were saying|过去进行时|when 引出当时说的话。主句用进行时追问对方话里的意思。
Pretty much|差不多是这样|if there's|I|wonder|现|if 在 wonder 后意为是否，going on 修饰 something else。
pulled up|调出，打开|Every time someone asked|you|pulled up|过|every time 引出时间从句，过去式描述之前反复发生的动作。
got caught off guard|被问得措手不及|by a question|I|got caught|一般过去时被动|get + 过去分词表示突然陷入某种状态。by 说明触发原因，后面转入现在的反思。
understandable|可以理解的|Which is|Which|is|现|口语中独立说出的补充性定语从句。Which 回指上文整件事。
do any less homework|少做一点准备工作|don't want you to|I|don't want|现|want + 人 + to do。否定词 any 加强语气，homework 在此指会前准备。
in the first ten minutes|在头十分钟里|don't think we need|I|don't think|现|否定转移。否定放在 think 前，意思是觉得我们没必要看完全部内容。
try an opening on you|先讲段开场给你听听|Can I|I|can try|情|一般疑问句。Can I 用来征求对方许可。
holds up|能持续下去|to find out whether|We|need|现|主谓宾。不定式表示目的，whether 从句说明想验证的问题。
approve that extension|批准那次延期|I'm asking you to|I|am asking|进|ask sb to do 表示请人做某事。用进行时明确当下诉求。
where do you go from there|接下来你怎么应对|if we don't give|you|do go|现|外层 if 设定追问场景，内层 if 说明不给延期的假设条件。
wrap up|收尾，结束|we'd be making|I / we|would say / would be making|情态动词与进行式|but 连接回答和潜在后果。would be doing 描绘假设下会发生的事。
the trade-off|需要权衡的利弊|would've wanted|That|is|现|主系表。trade-off 后省略关系代词，would have wanted 指当时本希望听到的内容。
not clear on|对某事还不明白|I'm still|I（定语从句）|am|现|名词短语作口语片段。thing 后省略 that，定语从句说明具体问题。
taking that off my plate|把那项任务从我手上接过去|were you|you|were taking|过去进行时|when 从句提供时间背景，主句用倒装疑问形式询问当时意图。
buying us a little time|为我们争取一点时间|I was|I|was buying|过去进行时|双宾语。us 指受益人，a little time 是争取的资源。
I'd still like|我还是希望|you to write|I|would like|情|would like + 人 + 不定式，语气委婉地说明分工。
make sure|确保，核实|before it goes out|you（省略）/ I|send / will make sure|祈使句与一般将来时|祈使句 + and + 结果。before 从句用现在时表示将来。
lead with|开头先说|in case anyone wants|I|will lead / put / link|将|三个动词共用 will。in case 从句说明附上数据的用意。
for what it's worth|供你参考，不知道是否有帮助|would've thrown|that question about the sample size|would have thrown|情态动词完成式|would have + 过去分词表达过去的假设结果。throw 在此指把人难住。
good to hear|听到这话很欣慰|That's|That|is|现|主系表。不定式说明是什么体验让人觉得好。
get the draft over to you|把草稿发给你|I'll|I|will get|将|主谓宾加方向。by three 表示最晚三点。`,
`take a second look|再仔细看一眼|made you stop|the last time|was|过|when 引导特殊疑问句。time 后跟定语从句，make + 人 + 两个并列动词原形。
worth a gold medal|值得一枚金牌|getting people to do just that|getting people to do just that|is|现|动名词短语作单数主语。get sb to do 表示让某人做某事。
joined other award winners|与其他获奖者一同参加|On Sunday|Wong Weng Kei|joined|过|主谓宾。时间状语前置，for 引出参加的活动。
won awards|获得奖项|who had won|The guests|included|过|who 引导定语从句，过去完成时表示获奖早于会面。
won gold in|在某项目夺金|won|Wong|won|过|主谓宾。won 是 win 的过去式，多个介词短语补充项目、地点和时间。
on a shopping trip|逛街的时候|you've probably seen|You|might not know / have seen|情态动词与现在完成时|but 对比不了解术语和已有的生活经验。probably 放在助动词后。
in the window|在橱窗里|Imagine|you（省略）|imagine|祈|动词原形加宾语。with 短语补充商店的陈列细节。
put it|把它放好|Where would|you|would put|情|特殊疑问句。where 询问地点，would 邀请听者设想。
the wall behind it|它后面的墙|What color would|you|would choose|情|疑问短语 what color 作宾语前置，for 短语说明用途。
stand alone|单独展示|let the coat|you|would add / let|情|or 连接两个选择。let + 宾语 + 动词原形。
catch your eye|吸引你的目光|to catch|A visual merchandiser|makes|现|主谓宾。to 表示目的，catch 和 draw 共用 to。
helped her discover|帮她发现|had helped|Wong|said|过|said 后为宾语从句，用过去完成时表示比赛的影响早于发言。
give new things a try|尝试新事物|who guided her|She|thanked / encouraged|过|who 修饰 experts。两个谓语共用主语，encourage sb to do 表示鼓励某人做某事。
a very different set of tools|一套大不相同的工具|works with|Another medal winner|works|现|主语中心词 winner 为单数，动词加 s。at the meeting 修饰获奖者。
earned silver|获得银牌|earned|Chao Chi Hou|earned|过|主谓宾。for 说明获奖缘由，with 指使用的工具。
one of seven|七个当中的一个|introduced in Shanghai|His event|was|过|主系表。过去分词短语后置修饰 competitions，含被动意义。
no shortcut to|做某事没有捷径|there was|Chao|said|过|said 后接 there be 句型。to 是介词，所以用 mastering。
over time|日积月累，随着时间推移|It takes|It|takes|现|主谓宾。it 承接掌握技能这件事，practice 作不可数名词。
catches your eye|引起你的注意|The next time|you（省略）|try|祈|the next time 引出时间从句，用一般现在时表示下一次发生的事。
comes to mind|浮现在脑海中|which item|you（省略）|look away / see|祈|and 并列两个动作。which item 作宾语从句的主语。
stand out|格外醒目|to make it|the designer|did do|过|what 作宾语，did 后接原形。to 表目的，make 后接宾语和动词原形。`
].map(text=>text.trim().split("\n").map(row=>row.split("|")));
