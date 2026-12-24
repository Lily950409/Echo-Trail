"use strict";
const officeSeries = [
  {
    title:"Are We Good to Go?",zh:"周五到底能不能上线？",level:"B2",scene:"上线评审",
    listen:"留意两人对周五的理解，以及 Ben 究竟承诺了什么。",
    phrases:[
      [4,"I wouldn't go quite that far.","温和地踩刹车。认可一部分进展，但认为对方下结论太早。","I wouldn't go quite that far. We've only tested it on one device."],
      [10,"I wouldn't count on it","提醒对方别把还没定的事当成排期依据。","We might hear back today, but I wouldn't count on it."],
      [13,"hold off on","请对方暂缓某项行动，后面常加名词或动名词。","Could you hold off on sending the announcement?"]
    ],
    quiz:[
      [4,"How does Ben feel about Friday?","Ben 对周五上线是什么态度？",["He wants to cancel the release.","He needs more evidence before committing.","He has already approved it."],1,"他只确认了电脑端情况不错，对手机端仍有保留。"],
      [14,"What can Maya count on at noon?","中午 Maya 一定能等到什么？",["A status update, even without a result.","A working test card.","An email to customers."],0,"either way 指不管卡有没有下来，都会先同步进度。"],
      [16,"Why can't they ship desktop on its own?","为什么不能单独发布电脑端？",["The leads are unavailable.","The desktop fix failed.","Both versions use the same switch."],2,"两端共用一个开关。最后追问这句，才知道原先的备选方案不可行。"]
    ],
    reply:"你是 Maya。用两句话向区域团队说明周五的安排，并提醒大家先别发通知。",
    sample:"Friday is still our target, pending a final payment check. Please hold off on customer emails until you hear from us."
  },
  {
    title:"Just a Quick Favor",zh:"帮个小忙，怎么变成查一季度的账？",level:"B2",scene:"协商工作量",
    listen:"听听 Maya 怎么问清任务范围，又怎样在不伤关系的情况下缩小范围。",
    phrases:[
      [2,"When you say","接住对方含糊的说法，再给出两种具体解释。","When you say done, do you mean built or tested?"],
      [8,"I couldn't vouch for","表示自己没有足够依据为某件事背书。","I can confirm the totals, but I couldn't vouch for the breakdown."],
      [11,"I can live with","接受一个不完美但可行的方案。","I can live with a rough estimate for now."]
    ],
    quiz:[
      [2,"Why does Maya ask about the layout?","Maya 为什么问到版面？",["She wants to redesign the report.","She needs to clarify the scope.","She knows the layout is wrong."],1,"她在确认对方口中的快速检查究竟需要多少工作。"],
      [10,"Why is she reluctant to move the dashboard work?","她为什么不愿直接推迟仪表盘的工作？",["She dislikes the finance team.","The report is already final.","Sales has already been promised a delivery."],2,"Nina 对销售已有承诺。Maya 不想未经确认就替她改期。"],
      [14,"What has Maya agreed to do by lunch?","Maya 答应午饭前做什么？",["Trace a few orders around month end.","Verify the entire quarter.","Move the meeting with finance."],0,"最终只追查几笔跨月订单。日期口径不同仍是待验证的猜测。"]
    ],
    reply:"同事让你临时检查一整套流程。你今晚只能抽查，试着给出一个有边界的承诺。",
    sample:"I can spot-check the main flow tonight. I wouldn't want to sign off on the whole thing until we've tested the exceptions."
  },
  {
    title:"Still Waiting on Sign-Off",zh:"邮件追了三次，谁能拍板？",level:"B2+",scene:"跨区协作",
    listen:"谁要联系谁？时间按哪边算？如果没有回复，默认怎么处理？",
    phrases:[
      [6,"still stands","用来确认之前的承诺或批准是否仍然有效。","Does the original approval still stand after that change?"],
      [9,"come across like","担心自己的行为会给别人留下某种印象。","I don't want to come across like I'm rushing you."],
      [16,"close the loop","把最终结果同步给最初参与讨论的人。","I'll close the loop with everyone once we have a date."]
    ],
    quiz:[
      [5,"Why isn't Jo's message enough?","为什么 Jo 的留言还不够？",["She reviewed an earlier headline.","She sent it to the wrong person.","She had rejected the translation."],0,"她说没问题时标题还没改，新版本是否也获批并不确定。"],
      [12,"What is Ben suggesting?","Ben 建议采取什么行动？",["Copy more managers.","Ask Jo to identify the right owner if needed.","Send the same reminder again."],1,"先缩小沟通范围，直接找 Jo 确认，必要时由她指路。"],
      [14,"What if the team doesn't respond by the end of their day?","如果对方当地下班前没有回复呢？",["Publish the new wording.","Cancel the whole page.","Keep the existing headline and revisit next week."],2,"没回复就沿用原版，并把新改动排到下周。"]
    ],
    reply:"写一句给 Jo 的跟进消息，带上截止时间和无人回复时的处理方式。",
    sample:"Could you confirm the revised headline by the end of your day? Otherwise we'll keep the current one for now."
  },
  {
    title:"Is Anybody Sitting Here?",zh:"午餐桌上的玩笑，我差点当真了",level:"B2+",scene:"同事闲聊",
    listen:"留意玩笑、邀请和婉拒。两个人说的 meeting 每次都是同一场会吗？",
    phrases:[
      [2,"I'm glad I ran into you.","偶然碰见同事时自然地转入正题。","I'm glad I ran into you. How did the interview go?"],
      [12,"What's the story there?","没听懂熟人之间的梗，用好奇的口吻请人补背景。","Wait, what's the story there? I think I missed that one."],
      [16,"move things around","挪动原有日程，往往暗示自己很想参加。","Let me see if I can move a few things around."]
    ],
    quiz:[
      [8,"What's ironic about Ben's draft message?","Ben 差点发出去的建议，巧在哪里？",["He had forgotten to invite Maya.","He had organized the meeting himself.","The organizer was already making the same joke."],2,"会议组织者自己就是最想取消例会的人，那个梗也是她起的。"],
      [12,"What does Maya do when she misses a reference?","Maya 没听懂别人提及的旧事时会怎样？",["Ask for the backstory.","Change the subject to work.","Pretend she remembers."],0,"她用一句自然的追问，让讲故事的人补上前情。"],
      [16,"What does Maya mean by the last meeting?","最后 Maya 所说的那场会指什么？",["Her one-on-one.","The informal get-together over dumplings.","The Friday meeting."],1,"她把吃饺子打趣成值得腾时间的会，并没有正式确认出席。"]
    ],
    reply:"同事聊起你不知道的办公室旧梗。试着接一句，再问问后来怎么样了。",
    sample:"Wait, what's the story there? I joined right after that. What happened in the end?"
  },
  {
    title:"What the Pilot Really Proved",zh:"工单少了，就能说改版成功吗？",level:"C1",scene:"数据与异议",
    listen:"把观察到的变化、对原因的猜测、以及最终可以采取的行动分开听。",
    phrases:[
      [3,"On the face of it","先承认表面上的结论，再引出被忽视的因素。","On the face of it, the numbers look great."],
      [5,"haven't ruled out","没有排除这种可能，但也没有认定它是原因。","We haven't ruled out a tracking issue."],
      [10,"I could get behind that","有条件地表示支持。留意紧接着的 assuming。","I could get behind that, assuming we can keep the cost down."]
    ],
    quiz:[
      [3,"What makes it hard to explain the drop in tickets?","为什么很难解释工单数量下降？",["Two changes went live together.","The survey was anonymous.","No one counted support requests."],0,"文案和帮助入口的位置同时改变，无法直接判断谁造成了变化。"],
      [10,"What condition does Ben attach to his support?","Ben 表示支持的前提是什么？",["An immediate global launch.","Enough traffic for a useful comparison.","A promise to rewrite all the copy."],1,"他支持做对照，但前提是流量足够得出有用的结论。"],
      [13,"Which recommendation best reflects their discussion?","哪项建议最符合两人的讨论？",["Keep the help link hidden everywhere.","Roll back both changes immediately.","Use the new copy but pause the wider link move."],2,"文案可以继续使用。帮助链接是否应该换位置，还需要单独验证。"]
    ],
    reply:"老板想把工单下降归功于文案优化。先认可数据，再提出另一种解释和验证办法。",
    sample:"The decline is encouraging, but we changed two things at once. Could we test the link placement separately before we credit the copy?"
  },
  {
    title:"Reading Between the Lines",zh:"经理说你准备得很充分，然后呢？",level:"C1",scene:"一对一反馈",
    listen:"听懂表扬之后真正的改进建议，以及经理说可以帮忙后，谁仍然负责交付。",
    phrases:[
      [6,"I buried the ask.","真正需要对方决定的事，淹没在背景信息里了。","I buried the ask in the last paragraph. I'll move it up."],
      [8,"I got caught off guard","某个意料之外的问题让自己一时没有准备。","I got caught off guard when they asked about costs."],
      [14,"taking that off my plate","确认别人是帮忙，还是把任务整个接过去。","Are you taking that off my plate, or should I still draft it?"]
    ],
    quiz:[
      [5,"What was Ben's main concern about the review?","Ben 最关心的评审会问题是什么？",["Maya had not prepared enough data.","The decision came up after key people had left.","Maya had asked for too much time."],1,"问题在于提出请求的时机。关键决策人已经离会。"],
      [12,"What trade-off does Maya make explicit?","Maya 说清楚了哪一层取舍？",["Finish sooner or get stronger evidence.","Write a memo or hold a meeting.","Send the draft to finance or sales."],0,"可以周五结束，但可能仅凭偶然清淡的一周做长期决定。"],
      [15,"Who owns the follow-up?","会后的总结由谁负责？",["Ben writes it and sends it without review.","They wait for the next review meeting.","Maya drafts it and Ben checks the recipients."],2,"Ben 说他在争取时间，写草稿依然归 Maya，Ben 帮忙核对收件人。"]
    ],
    reply:"如果是你主持下次评审，试着用两句话开场，让决策人第一分钟就知道你需要什么。",
    sample:"I'm asking for two more weeks of testing. We can close on Friday, but we'd risk acting on a short-term dip in complaints."
  }
];
