const officeSentences=[
 [
  [
   0.0,
   "Maya",
   "Hey, Ben, have you got a minute before the team call?",
   "嗨，Ben，团队会议前有空聊一分钟吗？",
   "0-0",
   0
  ],
  [
   2.85,
   "Maya",
   "I just saw your update on the checkout fix.",
   "我刚看到你更新了结账问题的修复进度。",
   "0-1",
   0
  ],
  [
   5.4988,
   "Ben",
   "Yeah. If you're wondering why it's still marked as open, the fix went in last night.",
   "有。你是想问为什么单子还没关吗？昨晚修复就上了。",
   "1-0",
   1
  ],
  [
   10.6388,
   "Ben",
   "I just haven't closed the ticket yet.",
   "我还没把工单关掉。",
   "1-1",
   1
  ],
  [
   12.9657,
   "Maya",
   "Right. See, the way I read it, we're good to go on Friday.",
   "嗯。照我的理解，咱们周五可以上线了。",
   "2-0",
   2
  ],
  [
   16.2457,
   "Maya",
   "Is that where you landed, too?",
   "你这边也是这个结论吗？",
   "2-1",
   2
  ],
  [
   18.1725,
   "Ben",
   "I wouldn't go quite that far.",
   "我还不敢这么说。",
   "3-0",
   3
  ],
  [
   20.0225,
   "Ben",
   "We're in good shape on desktop.",
   "电脑端情况不错。",
   "3-1",
   3
  ],
  [
   22.1825,
   "Ben",
   "Mobile's a little less clear-cut.",
   "手机端就没那么明朗了。",
   "3-2",
   3
  ],
  [
   24.4063,
   "Maya",
   "I thought we got a clean run on mobile yesterday.",
   "我还以为昨天手机端已经完整跑通了。",
   "4",
   4
  ],
  [
   27.26,
   "Ben",
   "We did, on a fresh account.",
   "是跑通了，用的是新账号。",
   "5-0",
   5
  ],
  [
   29.28,
   "Ben",
   "Try it with a saved address and a discount code, though, and the total jumps when you switch delivery dates.",
   "但如果有保存的地址，又用了优惠码，一切换送货日期，金额就会突然变高。",
   "5-1",
   5
  ],
  [
   36.1501,
   "Maya",
   "Hang on. Is the customer actually getting charged more, or is it just what we're showing on the page?",
   "等一下。顾客实际会被多扣钱，还是只有页面显示有问题？",
   "6",
   6
  ],
  [
   42.2265,
   "Ben",
   "That's the piece I'm missing.",
   "这个我还没弄清楚。",
   "7-0",
   7
  ],
  [
   44.1465,
   "Ben",
   "I can get as far as the payment screen, but the test card keeps getting declined.",
   "我能走到支付页，但测试卡一直被拒。",
   "7-1",
   7
  ],
  [
   49.3365,
   "Maya",
   "Okay, so what would it take to get an answer before we talk to the regional leads?",
   "好，那在我们和区域负责人沟通之前，得做些什么才能把这个问题搞清楚？",
   "8",
   8
  ],
  [
   54.2437,
   "Ben",
   "A working card and about half an hour. I've put in a request.",
   "得有张能用的卡，再给我半小时左右。我已经提交申请了。",
   "9-0",
   9
  ],
  [
   58.3737,
   "Ben",
   "I wouldn't count on it coming through by ten, though.",
   "不过别指望十点前一定能批下来。",
   "9-1",
   9
  ],
  [
   61.232,
   "Maya",
   "Fair enough. I'm going to leave Friday on the calendar, but I'll flag the payment check as outstanding.",
   "行。周五先留在排期里，不过我会注明支付验证还没完成。",
   "10",
   10
  ],
  [
   67.2074,
   "Ben",
   "Could you be a little more explicit than that?",
   "能不能说得再明确些？",
   "11-0",
   11
  ],
  [
   69.7174,
   "Ben",
   "Last time, people saw the date and went ahead and scheduled the emails.",
   "上次大家一看到日期，就把邮件排上了。",
   "11-1",
   11
  ],
  [
   74.5533,
   "Maya",
   "Good point. How about, Friday is our target.",
   "有道理。这样说行吗？周五是目标日期。",
   "12-0",
   12
  ],
  [
   77.7033,
   "Maya",
   "Please hold off on customer communications until we confirm the final charge.",
   "请等我们确认最终扣款金额，再向顾客发消息。",
   "12-1",
   12
  ],
  [
   82.8277,
   "Ben",
   "That works. I'll drop a note in the channel either way at noon, even if I'm still waiting on the card.",
   "可以。中午不管有没有结果，我都会在群里说一声，哪怕还在等卡。",
   "13",
   13
  ],
  [
   89.5748,
   "Maya",
   "And if we miss that window, we can still ship the desktop change separately, right?",
   "要是错过了这个时间点，电脑端的改动还是能单独上线的，对吧？",
   "14",
   14
  ],
  [
   94.2662,
   "Ben",
   "Actually, no. They share a switch. We'd have to hold both.",
   "其实不行。两端用的是同一个开关，要推迟就得一起推迟。",
   "15",
   15
  ],
  [
   98.0633,
   "Maya",
   "Well, I'm glad I asked.",
   "幸好问了一句。",
   "16-0",
   16
  ],
  [
   99.7833,
   "Maya",
   "That's the first thing I'm bringing up on the call.",
   "待会儿开会我第一个就说这事。",
   "16-1",
   16
  ]
 ],
 [
  [
   0.0,
   "Ben",
   "Maya, quick favor. Could you take a look at the new report before lunch? Just a sanity check.",
   "Maya，帮个小忙。午饭前能看一眼新报表吗？大致看看有没有明显问题就行。",
   "0",
   0
  ],
  [
   6.2622,
   "Maya",
   "Sure. When you say a sanity check, are we talking about the layout, or do you need me to tie the numbers back to the orders?",
   "可以。你说大致看看，是只看版面，还是得把数字跟订单一一核对？",
   "1",
   1
  ],
  [
   13.1308,
   "Ben",
   "Well, the layout looks fine to me.",
   "嗯，版面我看着没问题。",
   "2-0",
   2
  ],
  [
   15.3208,
   "Ben",
   "It's the returns column that's throwing me off.",
   "让我困惑的是退货那一栏。",
   "2-1",
   2
  ],
  [
   18.4327,
   "Maya",
   "Got it. How far back do you want me to go?",
   "明白。你想让我往前查多久？",
   "3",
   3
  ],
  [
   20.8538,
   "Ben",
   "Ideally, the whole quarter. We've got a review with finance at two, and I'd hate to walk in with numbers we can't explain.",
   "最好整个季度。两点要跟财务过一遍，我可不想带着一堆解释不清的数字进会议室。",
   "4",
   4
  ],
  [
   28.8594,
   "Maya",
   "Okay, that's a bit more involved than I had in mind.",
   "好，这比我原来想的复杂些。",
   "5-0",
   5
  ],
  [
   32.0494,
   "Maya",
   "I'm covering for Nina this morning, so I'm already up against it.",
   "今天上午我还要替 Nina 顶班，时间已经很紧了。",
   "5-1",
   5
  ],
  [
   35.9815,
   "Ben",
   "Oh, I didn't realize she was out.",
   "哦，我都不知道她今天不在。",
   "6-0",
   6
  ],
  [
   38.4515,
   "Ben",
   "Is there any way you could squeeze it in if I pulled the raw data for you?",
   "如果我先帮你把原始数据导出来，你能挤点时间做吗？",
   "6-1",
   6
  ],
  [
   42.7635,
   "Maya",
   "That would help. I could spot-check last week's orders by noon.",
   "那会有帮助。中午前我能抽查上周的订单。",
   "7-0",
   7
  ],
  [
   46.7235,
   "Maya",
   "I couldn't vouch for the quarter on the back of that, though.",
   "不过光凭这点样本，我没法保证整个季度的数据都对。",
   "7-1",
   7
  ],
  [
   49.5021,
   "Ben",
   "What if we pushed the dashboard cleanup to tomorrow?",
   "要是把仪表盘的清理工作挪到明天呢？",
   "8-0",
   8
  ],
  [
   52.3221,
   "Ben",
   "Would that buy you enough time?",
   "这样腾出的时间够吗？",
   "8-1",
   8
  ],
  [
   54.4895,
   "Maya",
   "It might, but Nina already promised it to sales.",
   "有可能，但 Nina 已经答应销售了。",
   "9-0",
   9
  ],
  [
   57.5495,
   "Maya",
   "I'd rather not move that without checking with them first.",
   "我不想事先不跟他们确认就改时间。",
   "9-1",
   9
  ],
  [
   60.6223,
   "Ben",
   "Right. You know what? I can live with a sample.",
   "对。这样吧，抽样我可以接受。",
   "10-0",
   10
  ],
  [
   63.6823,
   "Ben",
   "What I really need is one example that explains the gap.",
   "我真正需要的是一个能解释差额的例子。",
   "10-1",
   10
  ],
  [
   67.272,
   "Maya",
   "In that case, can you include the refund date in the export?",
   "那你导出时能把退款日期也带上吗？",
   "11-0",
   11
  ],
  [
   70.792,
   "Maya",
   "I have a hunch we're grouping returns by the day the order was placed.",
   "我有个猜测，咱们可能是按下单日期给退货分组的。",
   "11-1",
   11
  ],
  [
   74.8229,
   "Ben",
   "Oh, and finance might be using the day the money actually went back.",
   "噢，财务那边可能用的是钱实际退回去的日期。",
   "12-0",
   12
  ],
  [
   79.1829,
   "Ben",
   "That would explain a lot.",
   "这样很多事就说得通了。",
   "12-1",
   12
  ],
  [
   80.9769,
   "Maya",
   "Exactly. Send me both dates and I'll trace a couple of orders across the month end.",
   "正是。两个日期都发给我，我会跟一下几笔跨月的订单。",
   "13",
   13
  ],
  [
   85.8145,
   "Ben",
   "Done. And I'll make it clear in the meeting that the full quarter still needs to be checked.",
   "没问题。会上我也会说清楚，整个季度的数据还需要核对。",
   "14",
   14
  ],
  [
   90.9276,
   "Maya",
   "Perfect. Now that I can do before lunch.",
   "好，这样的范围，我午饭前就能做完。",
   "15",
   15
  ]
 ],
 [
  [
   0.0,
   "Maya",
   "Ben, I'm about to send a follow-up to the regional team, and I'm trying really hard not to start it with, as I mentioned in my last three emails.",
   "Ben，我正要给区域团队发封跟进邮件，努力忍住没用“正如我在前三封邮件里说过的”开头。",
   "0",
   0
  ],
  [
   8.78,
   "Ben",
   "Yeah, I can hear the smile in that one.",
   "嗯，隔着屏幕都听得出你那礼貌的微笑。",
   "1-0",
   1
  ],
  [
   10.99,
   "Ben",
   "What's still missing?",
   "还差什么？",
   "1-1",
   1
  ],
  [
   12.3189,
   "Maya",
   "The sign-off on the translated copy.",
   "翻译文案还没最终确认。",
   "2-0",
   2
  ],
  [
   14.8189,
   "Maya",
   "They sent back the spreadsheet on Tuesday, but half the cells are blank.",
   "他们周二把表格发回来了，可一半的格子都是空的。",
   "2-1",
   2
  ],
  [
   19.041,
   "Ben",
   "Did they leave comments anywhere else?",
   "他们有没有在别的地方留意见？",
   "3-0",
   3
  ],
  [
   21.291,
   "Ben",
   "Sometimes they put everything in the first tab.",
   "有时候他们会把所有东西都写在第一个工作表里。",
   "3-1",
   3
  ],
  [
   24.1729,
   "Maya",
   "I checked. All I've got is a message from Jo saying, looks good on our end.",
   "我看过了。手上只有 Jo 的一条消息，说他们那边看起来没问题。",
   "4-0",
   4
  ],
  [
   28.8429,
   "Maya",
   "And that was before we changed the headline.",
   "而且那还是我们改标题之前的事。",
   "4-1",
   4
  ],
  [
   31.3305,
   "Ben",
   "Right, so the question is whether that approval still stands.",
   "对，所以现在的问题是上次的批准还算不算数。",
   "5-0",
   5
  ],
  [
   34.9405,
   "Ben",
   "Who's actually got the final say over there?",
   "他们那边到底谁能拍板？",
   "5-1",
   5
  ],
  [
   37.9655,
   "Maya",
   "That's just it.",
   "问题就在这儿。",
   "6-0",
   6
  ],
  [
   39.0155,
   "Maya",
   "I copied everyone who was on the original thread, and now I think they're all waiting for somebody else to jump in.",
   "原邮件里所有人我都抄送了，现在感觉大家都在等别人出来说话。",
   "6-1",
   6
  ],
  [
   45.6528,
   "Ben",
   "I'd take it off the thread for a minute.",
   "我会先跳出那串邮件。",
   "7-0",
   7
  ],
  [
   47.8228,
   "Ben",
   "Send Jo a message and ask who can speak for the team.",
   "单独给 Jo 发条消息，问谁能代表团队表态。",
   "7-1",
   7
  ],
  [
   51.4981,
   "Maya",
   "I don't want it to come across like I'm going around her manager.",
   "我可不想给人感觉我在绕过她的经理。",
   "8",
   8
  ],
  [
   55.114,
   "Ben",
   "Then give her the context.",
   "那就把前因后果告诉她。",
   "9-0",
   9
  ],
  [
   56.834,
   "Ben",
   "Say you're trying to spare everyone another round of replies.",
   "说你不想让大家再来回发一轮邮件。",
   "9-1",
   9
  ],
  [
   60.494,
   "Ben",
   "And attach the two headlines, side by side.",
   "把两个版本的标题也并排列出来。",
   "9-2",
   9
  ],
  [
   63.8207,
   "Maya",
   "So instead of asking for an update, I ask whether the new wording needs another review.",
   "也就是说，不泛泛地问进度，直接问新措辞要不要再审一遍。",
   "10",
   10
  ],
  [
   68.8303,
   "Ben",
   "Exactly. And give her a way out if she doesn't own it.",
   "对。要是这事不归她负责，也给她留点余地。",
   "11-0",
   11
  ],
  [
   72.2703,
   "Ben",
   "Something like, if this sits with someone else, could you point me in the right direction?",
   "比如说，如果由其他同事负责，能告诉我该找谁吗？",
   "11-1",
   11
  ],
  [
   77.1606,
   "Maya",
   "What about a deadline? The page gets locked tomorrow morning, our time.",
   "截止时间怎么说？页面按我们这边时间明早就要锁定。",
   "12-0",
   12
  ],
  [
   81.4206,
   "Maya",
   "It'll be the middle of the night for them.",
   "那时候他们正是半夜。",
   "12-1",
   12
  ],
  [
   83.3365,
   "Ben",
   "Ask for a reply by the end of their day.",
   "请他们今天下班前回复。",
   "13-0",
   13
  ],
  [
   86.0665,
   "Ben",
   "If we don't hear back, keep the current headline and log the change for next week.",
   "如果没回音，就保留现在的标题，把修改排到下周。",
   "13-1",
   13
  ],
  [
   91.0236,
   "Maya",
   "So silence means we leave it alone.",
   "也就是说，没回复就不改。",
   "14-0",
   14
  ],
  [
   93.1036,
   "Maya",
   "I want that in writing.",
   "这一点我要写清楚。",
   "14-1",
   14
  ],
  [
   94.8545,
   "Ben",
   "Yeah. And once Jo gets back to you, close the loop on the original thread.",
   "对。等 Jo 回复你，记得回到原邮件里同步结果。",
   "15-0",
   15
  ],
  [
   99.7745,
   "Ben",
   "Otherwise we'll have this conversation again on Monday.",
   "不然下周一咱俩还得再聊一遍。",
   "15-1",
   15
  ]
 ],
 [
  [
   0.0,
   "Ben",
   "Is anybody sitting here?",
   "这儿有人坐吗？",
   "0-0",
   0
  ],
  [
   1.62,
   "Ben",
   "The cafeteria's packed, and I think I've done three laps with this sandwich.",
   "食堂挤满了人，我拿着三明治大概已经转了三圈了。",
   "0-1",
   0
  ],
  [
   6.1848,
   "Maya",
   "Go for it. I was just about to head up.",
   "坐吧。我刚准备上楼。",
   "1-0",
   1
  ],
  [
   8.4348,
   "Maya",
   "Actually, I'm glad I ran into you.",
   "其实碰见你正好。",
   "1-1",
   1
  ],
  [
   10.8231,
   "Ben",
   "Uh-oh. Am I in trouble?",
   "糟了，我惹什么麻烦了？",
   "2",
   2
  ],
  [
   12.6708,
   "Maya",
   "No, no. I wanted to ask how you're finding the new team.",
   "没没。我想问问你觉得新团队怎么样。",
   "3-0",
   3
  ],
  [
   16.1308,
   "Maya",
   "You were pretty quiet at lunch yesterday.",
   "昨天吃饭你挺安静的。",
   "3-1",
   3
  ],
  [
   18.5056,
   "Ben",
   "Honestly? I spent most of lunch trying to work out whether everyone was joking about the Friday meeting.",
   "说实话？昨天吃饭的时候，我大半天都在琢磨大家说周五那场会，到底是不是开玩笑。",
   "4",
   4
  ],
  [
   24.7267,
   "Maya",
   "The one that could've been an email?",
   "那场“发封邮件就能解决”的会？",
   "5-0",
   5
  ],
  [
   26.3067,
   "Maya",
   "Yeah, that's been a running joke for about a year.",
   "对，这个梗大家说了快一年了。",
   "5-1",
   5
  ],
  [
   29.3667,
   "Ben",
   "See, I took it literally.",
   "你看，我当真了。",
   "6-0",
   6
  ],
  [
   31.1167,
   "Ben",
   "I was halfway through drafting a note to the organizer before I thought, maybe give it a week.",
   "我都给组织者写了一半建议了，才想着，要不先等一周看看。",
   "6-1",
   6
  ],
  [
   36.9896,
   "Maya",
   "Oh, I'm so glad you didn't send that.",
   "哎呀，还好你没发。",
   "7-0",
   7
  ],
  [
   39.2896,
   "Maya",
   "She started the joke.",
   "这个玩笑就是她最先开的。",
   "7-1",
   7
  ],
  [
   40.6896,
   "Maya",
   "She's been trying to get rid of that meeting longer than any of us.",
   "她比咱们所有人都更早想取消那场会。",
   "7-2",
   7
  ],
  [
   43.9441,
   "Ben",
   "That makes me feel slightly better.",
   "那我稍微好受些了。",
   "8-0",
   8
  ],
  [
   45.9641,
   "Ben",
   "It's funny, I can follow a budget discussion just fine.",
   "说来也怪，预算讨论我完全跟得上。",
   "8-1",
   8
  ],
  [
   49.8541,
   "Ben",
   "Put me at a lunch table and I'm lost.",
   "一坐到午餐桌旁，我就蒙了。",
   "8-2",
   8
  ],
  [
   52.5557,
   "Maya",
   "It took me months.",
   "我也花了好几个月才适应。",
   "9-0",
   9
  ],
  [
   53.7657,
   "Maya",
   "People jump in halfway through a story and nobody thinks to fill you in.",
   "大家聊起旧事从半截开始，没人想起来要给你补背景。",
   "9-1",
   9
  ],
  [
   57.8777,
   "Ben",
   "Do you ever just stop them and ask?",
   "你会直接打断他们问吗？",
   "10-0",
   10
  ],
  [
   60.0077,
   "Ben",
   "I don't want to kill the conversation.",
   "我又不想把天聊死。",
   "10-1",
   10
  ],
  [
   62.1706,
   "Maya",
   "All the time. My usual line is, wait, what's the story there?",
   "经常啊。我一般说，等等，这里面有什么故事？",
   "11-0",
   11
  ],
  [
   66.3406,
   "Maya",
   "People love an excuse to tell the whole thing again.",
   "大家巴不得找个理由从头再讲一遍。",
   "11-1",
   11
  ],
  [
   69.1647,
   "Ben",
   "I'm stealing that.",
   "这句我学走了。",
   "12-0",
   12
  ],
  [
   70.5447,
   "Ben",
   "Hey, a few of us are grabbing coffee downstairs after the all-hands.",
   "对了，全员会后我们几个人要去楼下买咖啡。",
   "12-1",
   12
  ],
  [
   74.9147,
   "Ben",
   "You should come by if you're around.",
   "你有空也来啊。",
   "12-2",
   12
  ],
  [
   77.1175,
   "Maya",
   "I'd love to. I've got a one-on-one right after, though.",
   "我挺想去的，不过会后紧接着有个一对一。",
   "13-0",
   13
  ],
  [
   80.1375,
   "Maya",
   "Don't wait up for me.",
   "你们不用等我。",
   "13-1",
   13
  ],
  [
   81.4193,
   "Ben",
   "No worries. I'll text you where we end up.",
   "没事，到时候我发消息告诉你我们最后去哪儿了。",
   "14-0",
   14
  ],
  [
   84.4393,
   "Ben",
   "We usually say coffee and somehow wind up getting dumplings.",
   "我们通常说是喝咖啡，最后不知怎么就吃上饺子了。",
   "14-1",
   14
  ],
  [
   88.4949,
   "Maya",
   "Now, see, that's a meeting I would move things around for.",
   "你看，这种“会”我倒是愿意挪挪日程去参加。",
   "15",
   15
  ]
 ],
 [
  [
   0.0,
   "Maya",
   "Before we get too far into the rollout plan, can we back up a second?",
   "在深入讨论推广计划之前，能不能先往回退一步？",
   "0-0",
   0
  ],
  [
   3.94,
   "Maya",
   "I'm not sure the pilot tells us what we think it does.",
   "我不确定试点结果能支持我们现在的判断。",
   "0-1",
   0
  ],
  [
   6.8246,
   "Ben",
   "You're talking about the drop in support tickets?",
   "你指的是客服工单减少吗？",
   "1-0",
   1
  ],
  [
   9.6546,
   "Ben",
   "We went from forty a week to twenty-six.",
   "从每周四十张降到了二十六张。",
   "1-1",
   1
  ],
  [
   12.3246,
   "Ben",
   "That's a pretty meaningful shift.",
   "这个变化可不小。",
   "1-2",
   1
  ],
  [
   14.4079,
   "Maya",
   "On the face of it, absolutely.",
   "光看数字，当然是。",
   "2-0",
   2
  ],
  [
   16.4079,
   "Maya",
   "But we also moved the help link to the bottom of the page the day the pilot started.",
   "可就在试点启动当天，我们也把帮助链接移到了页面底部。",
   "2-1",
   2
  ],
  [
   21.4399,
   "Ben",
   "You think people are still running into the same issues and just can't figure out how to reach us?",
   "你觉得大家碰到的问题跟以前一样，只不过找不到联系我们的入口？",
   "3",
   3
  ],
  [
   27.1232,
   "Maya",
   "I think that's one explanation we haven't ruled out.",
   "我觉得这种可能性还没排除。",
   "4-0",
   4
  ],
  [
   30.2232,
   "Maya",
   "Have we looked at how many people actually finished setting up their accounts?",
   "我们看过最终完成账号设置的人数吗？",
   "4-1",
   4
  ],
  [
   34.1189,
   "Ben",
   "We have. The completion rate barely moved.",
   "看过了。完成率几乎没变。",
   "5-0",
   5
  ],
  [
   37.1289,
   "Ben",
   "But to be fair, we weren't expecting it to.",
   "不过说句公道话，我们原本也没指望它变化。",
   "5-1",
   5
  ],
  [
   39.8589,
   "Ben",
   "The whole point was to take some pressure off support.",
   "整个项目就是为了减轻客服压力。",
   "5-2",
   5
  ],
  [
   43.1045,
   "Maya",
   "Sure, and if we did that by making the instructions clearer, I'm all for it.",
   "对。如果我们是通过把说明写清楚来减轻压力，我完全支持。",
   "6-0",
   6
  ],
  [
   47.4245,
   "Maya",
   "If we did it by making help harder to find, that's a different story.",
   "可要是因为大家更难找到帮助，那就是另一回事了。",
   "6-1",
   6
  ],
  [
   51.5009,
   "Ben",
   "I hear you.",
   "我明白你的顾虑。",
   "7-0",
   7
  ],
  [
   52.6609,
   "Ben",
   "What I'm struggling with is how much more time we can reasonably ask for.",
   "我纠结的是，再要求延长多久才算合理。",
   "7-1",
   7
  ],
  [
   57.2109,
   "Ben",
   "We've already pushed this back twice.",
   "我们已经把这事推迟两次了。",
   "7-2",
   7
  ],
  [
   59.5681,
   "Maya",
   "What if we left the new instructions in place and put the help link back where it was, just for half the people in the pilot?",
   "要不保留新说明，只对一半试点用户把帮助链接放回原来的位置呢？",
   "8",
   8
  ],
  [
   66.4406,
   "Ben",
   "And compare the two groups over the same stretch of time.",
   "然后在同一个时间段比较两组。",
   "9-0",
   9
  ],
  [
   69.7306,
   "Ben",
   "I could get behind that, assuming we have enough traffic to learn anything.",
   "只要流量足够得出有意义的结论，我可以支持。",
   "9-1",
   9
  ],
  [
   74.485,
   "Maya",
   "That's a fair caveat.",
   "这个前提提得合理。",
   "10-0",
   10
  ],
  [
   76.015,
   "Maya",
   "Can we get someone from analytics to run the numbers before we put a date on it?",
   "我们能不能先找分析团队算一下，再定日期？",
   "10-1",
   10
  ],
  [
   79.9913,
   "Ben",
   "I can ask Sam.",
   "我可以问问 Sam。",
   "11-0",
   11
  ],
  [
   81.4113,
   "Ben",
   "In the meantime, what do I tell the team that's already lined up their launch materials?",
   "那这期间，已经备好上线物料的团队那边，我怎么说？",
   "11-1",
   11
  ],
  [
   86.5686,
   "Maya",
   "Tell them the copy's good to go.",
   "告诉他们文案可以用了。",
   "12-0",
   12
  ],
  [
   88.5486,
   "Maya",
   "It's the placement of the link we're holding off on.",
   "我们暂缓的是链接位置的调整。",
   "12-1",
   12
  ],
  [
   91.2786,
   "Maya",
   "Those decisions don't have to travel together.",
   "这两件事不必绑在一起做决定。",
   "12-2",
   12
  ],
  [
   94.1038,
   "Ben",
   "Okay, but I want to be careful about how we frame that.",
   "好，不过措辞得注意。",
   "13-0",
   13
  ],
  [
   97.5338,
   "Ben",
   "If we say the pilot was inconclusive, people are going to assume the writing didn't work.",
   "如果说试点没有定论，大家会以为改文案没效果。",
   "13-1",
   13
  ],
  [
   103.4398,
   "Maya",
   "Then let's stick to what we know.",
   "那就只说确定的事。",
   "14-0",
   14
  ],
  [
   105.2598,
   "Maya",
   "Fewer people contacted support.",
   "联系客服的人少了。",
   "14-1",
   14
  ],
  [
   107.4698,
   "Maya",
   "We can't yet say which change drove that, or whether people found it easier to get started.",
   "现在还不能断言是哪项改动造成的，也不能说用户上手更容易了。",
   "14-2",
   14
  ],
  [
   112.7577,
   "Ben",
   "That's a much harder sentence to fit on a slide.",
   "这句话想塞进一张幻灯片可难多了。",
   "15",
   15
  ],
  [
   115.596,
   "Maya",
   "It is. But it'll save us a much longer conversation three weeks from now.",
   "是啊，但这样三周后咱们就能省去一场更长的解释。",
   "16",
   16
  ]
 ],
 [
  [
   0.0,
   "Ben",
   "Maya, do you mind if we spend the first part of our one-on-one on yesterday's review?",
   "Maya，咱们一对一的前半段聊聊昨天的评审会，可以吗？",
   "0-0",
   0
  ],
  [
   5.0,
   "Ben",
   "I'm curious how you thought it went.",
   "我想听听你自己感觉怎么样。",
   "0-1",
   0
  ],
  [
   7.4366,
   "Maya",
   "Honestly, I walked out feeling pretty good.",
   "说实话，我出来的时候感觉挺好。",
   "1-0",
   1
  ],
  [
   9.8766,
   "Maya",
   "We got through everything, and nobody pushed back on the recommendation.",
   "该讲的都讲完了，也没人反对那个建议。",
   "1-1",
   1
  ],
  [
   13.954,
   "Ben",
   "You were clearly on top of the details.",
   "细节你显然都掌握得很好。",
   "2-0",
   2
  ],
  [
   16.554,
   "Ben",
   "The part I wasn't quite sure about was what you wanted the room to do with them.",
   "我有点没弄明白的是，你希望在场的人拿这些信息做什么。",
   "2-1",
   2
  ],
  [
   20.857,
   "Maya",
   "I was looking for a decision on whether to keep the pilot running.",
   "我想请大家决定试点要不要继续。",
   "3-0",
   3
  ],
  [
   24.047,
   "Maya",
   "I had that on the last slide.",
   "最后一页我写了。",
   "3-1",
   3
  ],
  [
   26.0938,
   "Ben",
   "You did. By the time we got there, though, two of the people who could actually make that call had dropped off.",
   "确实写了。不过等我们讲到那儿时，有两位真正能做决定的人已经离会了。",
   "4",
   4
  ],
  [
   32.4569,
   "Maya",
   "So when you said I could be a little more selective with the data, you were really saying I buried the ask.",
   "所以你说我可以在数据上做点取舍，其实是说，我把要大家决定的事藏得太深了。",
   "5",
   5
  ],
  [
   37.8752,
   "Ben",
   "Pretty much. And I wonder if there's something else going on.",
   "差不多。而且我在想，是不是还有别的原因。",
   "6-0",
   6
  ],
  [
   41.5252,
   "Ben",
   "Every time someone asked about a number, you pulled up another tab.",
   "每次有人问起某个数字，你就会再打开一个标签页。",
   "6-1",
   6
  ],
  [
   45.759,
   "Maya",
   "Yeah, I know. A couple of months ago I got caught off guard by a question about the sample size, and I guess I overcorrected.",
   "嗯，我知道。几个月前，有人问样本量，把我问得措手不及。我估计后来有点矫枉过正了。",
   "7",
   7
  ],
  [
   53.234,
   "Ben",
   "Which is understandable.",
   "这可以理解。",
   "8-0",
   8
  ],
  [
   54.934,
   "Ben",
   "I don't want you to do any less homework.",
   "我并不希望你少做准备。",
   "8-1",
   8
  ],
  [
   57.154,
   "Ben",
   "I just don't think we need to see all of it in the first ten minutes.",
   "只是觉得没必要在头十分钟就把所有功课都展示给我们看。",
   "8-2",
   8
  ],
  [
   61.1398,
   "Maya",
   "Can I try an opening on you?",
   "能帮我听个开场吗？",
   "9-0",
   9
  ],
  [
   62.9298,
   "Maya",
   "We need another two weeks to find out whether the drop in complaints holds up.",
   "我们还需要两周，才能判断投诉量的下降能否持续。",
   "9-1",
   9
  ],
  [
   67.0698,
   "Maya",
   "I'm asking you to approve that extension today.",
   "希望大家今天批准延期。",
   "9-2",
   9
  ],
  [
   70.0678,
   "Ben",
   "Much better. Now, if I say, what happens if we don't give you the two weeks, where do you go from there?",
   "好多了。现在如果我问，要是不给你这两周会怎么样，你接下来怎么答？",
   "10",
   10
  ],
  [
   76.34,
   "Maya",
   "I'd say we could wrap up on Friday, but we'd be making a permanent change based on what might just be a quiet week.",
   "我会说，周五就能收尾，但这么一来，我们可能仅仅因为碰巧有一周比较清静，就做出一项长期改动。",
   "11",
   11
  ],
  [
   82.7446,
   "Ben",
   "There you go. That's the trade-off I would've wanted to hear yesterday.",
   "就是这个。昨天我想听到的正是这层取舍。",
   "12",
   12
  ],
  [
   86.8686,
   "Maya",
   "Okay. One thing I'm still not clear on.",
   "好。还有件事我没搞清楚。",
   "13-0",
   13
  ],
  [
   89.4186,
   "Maya",
   "When you jumped in and offered to send a summary, were you taking that off my plate?",
   "你当时插话说可以发一份总结，是打算帮我把这件事接过去吗？",
   "13-1",
   13
  ],
  [
   93.7527,
   "Ben",
   "I was buying us a little time.",
   "我是想给我们争取点时间。",
   "14-0",
   14
  ],
  [
   95.7927,
   "Ben",
   "I'd still like you to write it.",
   "我还是希望由你来写。",
   "14-1",
   14
  ],
  [
   97.6727,
   "Ben",
   "Send me a draft before it goes out, and I'll make sure the right people are on it.",
   "发出去之前先给我一版草稿，我来确认该收到的人都在收件人里。",
   "14-2",
   14
  ],
  [
   102.4608,
   "Maya",
   "Got it. I'll lead with the decision, put the two options underneath, and link to the data in case anyone wants to dig in.",
   "明白。我先写要做的决定，下面列两种选择，再放上数据链接，方便想深挖的人查看。",
   "15",
   15
  ],
  [
   109.5212,
   "Ben",
   "Sounds good. And for what it's worth, that question about the sample size would've thrown me, too.",
   "可以。也不知道这话对你有没有帮助，上次那个样本量的问题，换成我也会被问住。",
   "16",
   16
  ],
  [
   115.2594,
   "Maya",
   "That's actually really good to hear.",
   "听你这么说我真的安心多了。",
   "17-0",
   17
  ],
  [
   117.1794,
   "Maya",
   "I'll get the draft over to you by three.",
   "三点前我把草稿发给你。",
   "17-1",
   17
  ]
 ]
];
