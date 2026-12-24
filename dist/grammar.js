"use strict";
const skills = Object.create(null);
// Each row pairs one grammar concept with transfer tasks. The first alternative
// inside braces is the key. Options are shuffled when a round is drawn.
const practiceLines = `be|主系表|用 be 连接主语和身份、状态或位置，注意主谓一致。|My shoes {are/is/am} wet.|I {am/is/are} ready for lunch.|The road {is/am/are} closed today.|Our suppliers {are/is/am} local.|The invoice {is/are/am} overdue.
third|第三人称单数|一般现在时里，第三人称单数主语后的实义动词通常加 s 或 es。|My brother {washes/wash/washing} the car every week.|This bus {goes/go/going} to the airport.|Mia {teaches/teach/teaching} art on Fridays.|The courier {collects/collect/collecting} parcels daily.|Our app {sends/send/sending} a reminder every week.
there|There be 句型|there 后面的 be 要与后置的名词保持数的一致。|There {are/is/am} four keys in the drawer.|There {was/were/be} a concert here yesterday.|There {is/are/am} still some water in the bottle.|There {are/is/was} several errors in this file.|There {is/are/were} a new deadline.
other|两者中的另一个|提到两个对象时，常用 one 指一个，the other 指剩下的那个。|I have two tickets. One is mine and {the other/others/the others} is yours.|Of the two bikes, one is green and {the other/others/other} is black.|There are two doors. One is open and {the other/the others/others} is locked.|We tested two designs. One worked and {the other/the others/others} failed.|There are two bids. One is local and {the other/the others/others} is from abroad.
some|不可数名词|不可数名词前可以用 some 或 a little，不能直接用 a、an 或 many。|We need {some/many/a} advice.|Could I have {a little/a few/an} milk?|She gave me {some/a few/many} useful information.|Can you send us {some/many/an} feedback?|We ordered {some/a few/many} new equipment.
ing|现在进行时|用 am、is 或 are 加现在分词，表示此刻正在发生的动作。|Listen! Someone is {singing/sing/sings} upstairs.|The children {are/is/am} painting right now.|I am {writing/wrote/write} a message at the moment.|The team is {testing/test/tested} the new site now.|Two managers {are/is/am} talking at the moment.
article|不定冠词|首次提到单个可数事物时常用 a 或 an，取决于下一个音素。|We waited for {an/a/some} hour.|She works at {a/an/many} university.|I need {an/a/many} umbrella.|We need {an/a/many} honest answer.|He works for {a/an/many} European company.
at|时间介词|具体钟点和 noon、midnight 前通常用 at。|The show begins {at/on/in} six.|We arrived {at/in/on} midnight.|The desk closes {at/on/during} half past five.|The interview starts {at/in/on} noon.|Please join the call {at/in/on} nine.
plural|可数名词复数|大于一的整数后用可数名词复数，注意不规则形式。|We need three {boxes/box/boxs}.|She bought two {loaves/loaf/loafs} of bread.|Five {children/child/childs} are playing outside.|Our office has three {branches/branch/branchs}.|Two {companies/company/companys} submitted bids.|Two {women/woman/womans} led the workshop.|We visited three {cities/citys/city}.|The baby has four {teeth/tooth/tooths}.|We received six {replies/replys/reply}.|The team needs two {analyses/analysis/analysises}.
freq|频率副词|often、usually 等频率副词常放在实义动词前、be 动词后。|My neighbors {often visit/often visits/visits often} on Sundays.|The train {is usually late/usually late/are usually late}.|He {usually takes/usually take/take usually} the stairs.|She {usually reviews/usually review/usually reviewing} orders at noon.|Our prices {are often/is often/often be} lower in May.
modal|情态动词|can、could、should、might、would 和 will 等情态动词后用动词原形。|You should {check/checked/to check} the address.|Our guests might {arrive/arrived/arriving} early.|The nurse can {help/helps/to help} you.|This change will {save/saves/saved} time.|We must {reduce/reduced/reducing} costs.|He could {join/joins/joined} the call.
parallel|并列谓语|and 连接同一主语在同一时间的两个动作时，注意动词形式并列。|Yesterday Ben opened the letter and {read/reads/reading} it aloud.|My aunt walks to the market and {buys/buy/buying} fruit every day.|We packed our bags and {left/leave/leaving} last night.|We reviewed the draft and {sent/send/sending} it yesterday.|The system checks the order and {prints/print/printing} a label.
past|一般过去时|发生在已结束的过去时间里的动作，用动词过去式。|They {visited/visit/visiting} Rome last May.|Yesterday the class {finished/finishes/finish} early.|He {started/start/starting} a new job two days ago.|The team {launched/launch/launching} the site yesterday.|We {closed/close/closing} the deal last week.
inf|动词不定式|to 加动词原形可作补语，也可表示目的。|We decided {to leave/leave/left} early.|I called {to confirm/confirmed/to confirming} the date.|She plans {to study/studying/studied} abroad.|They agreed {to pay/paying/paid} in advance.|I hope {to finish/finishing/finished} before the deadline.
compare|比较级|比较两个对象时可用比较级，常与 than 连用，不重复使用 more 和 -er。|This route is {safer/safest/more safer} than the other one.|Today feels {colder/cold/coldest} than yesterday.|This option is {more useful/most useful/useful} than the first one.|Sales are {higher/high/highest} than last quarter.|This design is {more effective/most effective/effective} than the old one.
because|原因状语从句|because 后接完整分句来说明原因，because of 后一般接名词性成分。|I stayed home {because/because of/due to} I felt sick.|We were late {because/because of/despite} the bridge was closed.|The lights went out {because/due to/because of} a cable broke.|We issued a refund {because/because of/due to} the package was damaged.|I called {because/because of/despite} I needed approval.
ask|动词加宾语和不定式|ask someone to do 表示请某人做某事，否定形式为 ask someone not to do。|Mia asked us {to wait/waiting/waited} outside.|They asked him {not to park/not parking/did not park} here.|I asked the clerk {to repeat/repeated/repeating} the price.|She asked the vendor {to confirm/confirming/confirmed} the quote.|We asked the client {not to sign/not signing/not signed} yet.
pastperfect|过去完成时|两个过去的时间之间，较早已经发生的动作可用 had 加过去分词。|By the time I got to the gate, the plane had {left/leave/leaving}.|She had already {written/wrote/write} the letter when I called.|Before we met, he had {seen/saw/see} my work.|By noon the buyer had {withdrawn/withdrew/withdraw} the offer.|Before the meeting began, we had {made/make/making} a decision.
pastcont|过去进行时|过去某个时刻正在发生的动作，用 was 或 were 加现在分词。|They {were/was/are} eating when the phone rang.|At nine last night I was {driving/drove/drive} home.|She {was/were/is} sleeping when the storm began yesterday.|We {were/was/are} testing the form when it crashed.|The new hire was {taking/took/takes} notes when I walked in.
irregular|不规则动词过去式|叙述已发生的事时要用过去式，特别注意不规则动词的变化。|Yesterday she {bought/buy/buying} a new coat.|Last week they {went/gone/go} to the museum.|We {took/taken/take} a taxi last night.|They {sold/sell/solded} fifty units yesterday.|Our client {chose/chosen/choose} the blue version last week.
double|双宾语|give、show、offer 等可以先接人再接物，代词作宾语要用宾格。|Could you show {us/we/our} the way?|The guide gave {him/he/his} a map.|My coach offered {me/I/my} a ride.|The designer showed {them/they/their} the prototype.|The bank offered {us/our/we} a loan.
look|感官动词|look 后可直接跟形容词。要表达看起来像某物，名词前常用 like。|That cloud looks {like/likes/likely} a whale.|You look {happy/happily/happiness} today.|The old house looks {like/as if it/likes} a castle.|The new logo looks {like/likes/liked} a leaf.|This proposal looks {promising/promisingly/promise}.
time|时间状语从句|when、before、after、until 等可引出时间从句。主句表达将来时，从句一般用现在时。|I will text you when the train {arrives/will arrive/arriving}.|Please wait until the light {turns/will turn/turning} green.|We will call before the store {closes/will close/closing}.|We will pay once the package {arrives/will arrive/arriving}.|I will send the file after she {reviews/will review/reviewing} it.
used|过去的习惯|used to 加动词原形表示过去常做的事情或曾有的状态。|My parents used to {live/living/lived} by the sea.|I used to {wear/wore/wearing} glasses.|This building used to {be/was/being} a library.|Our store used to {close/closed/closing} early.|This team used to {handle/handled/handling} returns.
indirect|间接问句|疑问词引导宾语从句时，通常采用主语在前、谓语在后的陈述语序。|Do you know {where the exit is/where is the exit/where the exit be}?|I wonder {why she left/why did she leave/why she did left}.|Could you tell me {when the shop opens/when does the shop open/when the shop open}?|Do you know {when the pilot starts/when does the pilot start/when the pilot start}?|The client asked {how much it cost/how much did it cost/how much it costing}.
prepger|介词后接动名词|介词后若用动词表示动作，常用 -ing 形式。by 表示方式，without 表示没有做某事。|He improved by {practicing/practice/practiced} daily.|She left without {saying/say/said} goodbye.|Thanks for {bringing/bring/brought} the snacks.|Instead of {driving/drive/drove}, we walked.|We cut costs by {sharing/share/shared} an office.|Please check the totals before {submitting/submitted/submit} the form.
relative|定语从句|从句修饰前面的名词。作主语的关系词要和先行词对应，人可用 who，物可用 which。|The nurse {who/which/where} helped me was very kind.|The key {that/who/where} opens this door is missing.|The cyclists who train here {are/is/be} very fast.|The client {who/which/where} called yesterday is here.|The report {that/who/where} explains the loss is ready.
perfect|现在完成时|用 have 或 has 加过去分词，把过去发生的事与现在联系起来。|She has already {eaten/ate/eat} lunch.|We {have/has/are} lived here since June.|Our coach has {chosen/chose/choose} a new captain.|We have {sent/send/sending} the revised offer.|She {has/have/is} managed this account for years.
super|最高级|在一组对象中选出程度最高者，用最高级，名词前通常加 the。|This is the {tallest/taller/tall} tree in town.|Of all the routes, this is the {shortest/shorter/short}.|She is the {most experienced/more experienced/experienced most} pilot on our team.|This is the {largest/larger/large} order of the year.|That was the {most expensive/more expensive/expensive most} option of all.
if|真实条件句|表达将来可能实现的条件时，if 从句常用一般现在时，主句可用 will。|If it {rains/will rain/raining} tomorrow, we will stay in.|I will call if the parcel {arrives/will arrive/arriving}.|If the bus {is/will be/be} late, we will walk.|If the client {agrees/will agree/agreeing}, we will begin.|If sales {rise/will rise/rising}, we will expand.
gerund|动名词作主语|一个动作整体作主语时，可以使用动名词短语，谓语通常用单数。|{Reading/Read/Reads} aloud improves my rhythm.|Saving a little every day {makes/make/making} a difference.|{Walking/Walk/Walks} to work saves time.|{Testing/Test/Tests} the site takes two days.|Checking each field {reduces/reduce/reducing} errors.
passive|被动语态|主语承受动作时，用 be 的相应形式加过去分词。情态动词后用 be 原形。|The letters were {sent/send/sending} on Monday.|All bags must {be checked/checking/checked} at the gate.|The window was {broken/broke/break} by a ball.|All returns must {be approved/approved/approving} by a manager.|The issue was {reported/report/reporting} yesterday.
although|让步状语从句|although 表示尽管，引出与主句形成反差的事实，通常不再配 but。|{Although/Despite/In spite of} it was cold, the lake was still crowded.|{Although/Despite/In spite of} she felt tired, she kept dancing.|{Although/Despite/In spite of} the route was longer, we arrived first.|{Although/Despite/In spite of} costs rose, prices stayed flat.|{Although/Despite/In spite of} the offer was generous, she declined.
suggest|建议类虚拟语气|suggest、recommend 等表示建议时，that 从句可用动词原形，也可用 should 加原形。|The doctor recommended that he {rest/rests/resting} today.|They proposed that the fee {be/is/being} reduced.|We suggested that Mia {take/takes/taking} a break.|We recommend that the supplier {replace/replaces/replacing} the part.|The panel proposed that the trial {be/is/being} extended.
what|主语从句|what 在从句中充当成分，整个从句再作主句的主语。|{What/That/Which it} we need is a quiet room.|{What/That/It} surprised everyone was the price.|{What/That/It} she said changed my mind.|{What/That/It} we promised was a full refund.|{What/That/It} the buyer needs is more time.
inversion|过去虚拟条件句倒装|把 If ... had done 的 if 省略时，had 提到主语前。主句用 would、could 或 might have 加过去分词。|{Had/Did/Have} I known the address, I would have visited.|Had she {taken/took/take} a taxi, she might have arrived earlier.|{Had/Did/Has} the gate been open, we could have gone in.|{Had/Did/Have} we waited, we would have missed the deadline.|Had sales {fallen/fell/fall}, we might have closed.
having|完成式分词短语|Having 加过去分词表示这个动作先于主句动作发生，两个动作的逻辑主语要一致。|Having {finished/finish/finishing} the exam, I left.|Having {seen/saw/see} the film, Maya knew the ending.|Having {written/wrote/writing} the report, we went home.|Having {signed/sign/signing} the deal, we celebrated.|Having {spoken/spoke/speak} to the vendor, I changed the order.
thirdif|过去虚拟条件句|与过去事实相反时，if 从句用 had 加过去分词，主句用 would 或 could have 加过去分词。|If we had booked earlier, we would have {paid/pay/paying} less.|If I {had/have/would} known, I would have called.|If he had left earlier, he could {have caught/caught/have catch} the bus.|If we had tested earlier, we might have {found/find/finding} the bug.|If she {had/has/would} called, I would have joined.
themore|关联比较级|the 加比较级的两部分表达一种程度随另一种程度而变化。|The earlier we leave, the {sooner/soon/soonest} we will arrive.|The more you practice, the {easier/easy/easiest} it gets.|The higher we climbed, the {colder/cold/coldest} it became.|The larger the order, the {lower/low/lowest} the unit price.|The longer we wait, the {more/most/much} it will cost.
on|方位介词|表示物体在某个表面上时，常用 on。|There is a sticker {on/into/through} the lid.|A clock hangs {on/into/onto} the wall.|The keys are lying {on/onto/into} the table.|The logo is printed {on/into/through} the box.|Your notes are {on/onto/into} my desk.
present|一般现在时|表示习惯时，主语为 I、you 或复数，实义动词用原形。|We {walk/walks/walking} to class every day.|My cousins {play/plays/playing} tennis on weekends.|I usually {read/reads/reading} before bed.|Our stores {open/opens/opening} at ten every day.|I {check/checks/checking} my inbox every morning.
so|因果连接|so 引出前一事实产生的结果。先找原因，再看后面的动作。|The bus broke down, {so/because/although} we had to walk.|I was hungry, {so/unless/although} I made a sandwich.|The room was dark, {so/unless/although} I switched on the light.|Demand grew, {so/unless/although} we hired more staff.|The file was too large, {so/unless/although} I sent a link.
few|数量表达|a few 修饰可数名词复数，a little 修饰不可数名词。|I have a {few/little/much} questions.|We still have a {little/few/many} time.|She invited a {few/little/much} friends.|We need a {little/few/many} more time.|I have a {few/little/much} suggestions.
that|陈述型宾语从句|动词后可用 that 引出一个陈述事实的分句，分句采用陈述语序。|She said that {the room was empty/was the room empty/the room empty was}.|We believe {that/what it/which it} the plan will work.|I noticed that {the door was open/was the door open/the door open was}.|They confirmed that {the shipment was late/was the shipment late/the shipment late was}.|We heard that {the bid was accepted/was the bid accepted/the bid accepted was}.
prep|介词短语|介词后面可以接名词或代词。如果用人称代词，需要宾格。|Please sit next to {me/I/my}.|A gift came from {them/they/their}.|The seat behind {us/we/our} is empty.|Please share the link with {us/we/our}.|The client asked for {her/she/hers}.
noun|名词与句子成分|名词可以做主语或宾语，形容词后常接名词作为中心词。|We made a quick {decision/decide/decisive}.|The long {discussion/discuss/discussing it} ended at noon.|I need your {advice/advise/advisable}.|The sudden {arrival/arrive/arrived} surprised us.|Thank you for your {patience/patient/patiently}.|The client requested a {refund/refundable/refunded}.|We need written {approval/approve/approved}.
adj|形容词与副词|形容词可修饰名词或作表语，修饰动作往往要用副词。|She speaks very {clearly/clear/clarity}.|It is a {quiet/quietly/quietness} street.|The cake tastes {good/goodness/beautifully}.|He drove {carefully/careful/care}.|The instructions were {clear/clearly/clarity}.|The team worked {efficiently/efficient/efficiency}.|The final report was {accurate/accurately/accuracy}.`;
for (const row of practiceLines.split("\n")) {
  const [code, title, tip, ...items] = row.split("|");
  skills[code] = {
    title,
    tip,
    items: items.map((s) => {
      const m = s.match(/\{(.+?)\}/),
        options = m[1].split("/");
      return [s.replace(m[0], "____"), options[0], options];
    }),
  };
}

const originalTopics = [
  "irregular irregular parallel article parallel that present ing",
  "plural other present present there on",
  "time pastperfect prep prepger few modal prepger",
  "used although suggest modal pastperfect relative inversion",
];
originalTopics.forEach((line, i) =>
  line.split(" ").forEach((code, j) => {
    data[i][2][j][6] = code;
  }),
);
function grammarFor(row) {
  if (row[6] && skills[row[6]]) return [row[6]];
  const s = row[0].toLowerCase(),
    tags = row[5] || "",
    found = [];
  const has = (test, k) => {
    if (test) found.push(k);
  };
  has(/^had .+,/.test(s), "inversion");
  has(/\bif\b.*\bhad\b.*\b(would|could|might) have\b/.test(s), "thirdif");
  has(/^having /.test(s), "having");
  has(/\b(suggest|recommend|insist|propose)\w* that\b/.test(s), "suggest");
  has(/\bused to /.test(s), "used");
  has(
    /\b(had) \w+(ed|en)\b|\bhad (been|left|gone|made|seen|done|got)\b/.test(s),
    "pastperfect",
  );
  has(
    /\b(have|has) (already |just |never )?(\w+(ed|en)|been|left|gone|made|seen|done|got)\b/.test(
      s,
    ),
    "perfect",
  );
  has(/\b(am|are|is|was|were|be) \w+(ed|en)\b/.test(s), "passive");
  has(/\b(although|though)\b/.test(s), "although");
  has(/\bif\b/.test(s) && !found.includes("thirdif"), "if");
  has(/\b(can|could|should|may|might|will|would|must)\b/.test(s), "modal");
  has(/\b(by|without|of|for|before|after|in) \w+ing\b/.test(s), "prepger");
  has(/\b(was|were) \w+ing\b/.test(s), "pastcont");
  has(/\b(is|am|are) \w+ing\b/.test(s), "ing");
  has(/\bthere (is|are|was|were)\b/.test(s), "there");
  has(/\b(because)\b/.test(s), "because");
  has(/\bthan\b/.test(s), "compare");
  has(/\b(who|which)\b/.test(s), "relative");
  has(/\b(said|know|think|knew|believe|noticed) that\b/.test(s), "that");
  has(/\b(when|before|after|until|while)\b/.test(s), "time");
  has(/\b(often|usually|rarely|always)\b/.test(s), "freq");
  has(/标动/.test(tags) && s.includes("to "), "inf");
  has(
    /\b(yesterday|last week|last year)\b/.test(s) ||
      (/\b\w+ed\b/.test(s) && !found.length),
    "past",
  );
  has(/\b(went|got|saw|came|took|ran|bought|gave)\b/.test(s), "irregular");
  has(/\b(a|an)\b/.test(s), "article");
  has(/系/.test(tags), "be");
  has(/数名/.test(tags) && !/\bone\b/.test(s), "plural");
  has(/\b(he|she|it) \w+s\b/.test(s) && !found.includes("be"), "third");
  has(
    /^(i|we|you|they) \w+/.test(s) && /代动/.test(tags) && !found.length,
    "present",
  );
  has(/介/.test(tags), "prep");
  has(/[形副]/.test(tags), "adj");
  has(/[名专]/.test(tags), "noun");
  return found.length ? found : ["noun"];
}
let recentPrompts = new Set();
function questions(rows) {
  if (!rows.length) return [];
  const priority = new Set(rows.map((r) => grammarFor(r)[0])),
    byConcept = new Map(),
    strings = new Set(rows.map((r) => clean(r[0]).join(" ")));
  for (const [i, row] of rows.entries())
    for (const code of grammarFor(row)) {
      if (!byConcept.has(code)) byConcept.set(code, []);
      byConcept.get(code).push(i);
    }
  const isBusiness = data.some((t) => t[3] >= 12 && t[2] === rows);
  const groups = shuf([...byConcept])
    .sort((a, b) => Number(priority.has(b[0])) - Number(priority.has(a[0])))
    .map(([code, indices], position) => {
      const { title, tip, items } = skills[code];
      const focus = isBusiness && position < 3,
        work = new Set(items.slice(-2).map((q) => q[0]));
      return shuf(items)
        .filter(([s, k]) => !strings.has(clean(s.replace("____", k)).join(" ")))
        .sort(
          (a, b) =>
            2 *
              (Number(recentPrompts.has(a[0])) -
                Number(recentPrompts.has(b[0]))) +
            Number(work.has(b[0]) === focus) -
            Number(work.has(a[0]) === focus),
        )
        .map(([s, k, opts]) => [
          s,
          k,
          shuf(opts),
          tip,
          shuf(indices)[0],
          title,
          code,
          items.findIndex((x) => x[0] === s),
        ]);
    });
  const batch = [];
  while (batch.length < 5 && groups.some((g) => g.length)) {
    for (const group of groups)
      if (group.length && batch.length < 5) batch.push(group.shift());
  }
  // An upload may itself contain examples from the bank.
  if (batch.length < 5) {
    const [code, ids] = byConcept.entries().next().value;
    const { items, title, tip } = skills[code];
    const starters = [
      "In the diary",
      "At the office",
      "On the radio",
      "In the classroom",
      "In the letter",
    ];
    while (batch.length < 5) {
      const [s, k, options] = items[batch.length % items.length];
      batch.push([
        starters[batch.length] + ", the message reads, “" + s + "”",
        k,
        shuf(options),
        tip,
        ids[0],
        title,
        code,
        batch.length % items.length,
      ]);
    }
  }
  recentPrompts = new Set(batch.map((q) => q[0]));
  return batch;
}
function challengeView() {
  const [line, key, opts, why, i, name] = quiz[quizI],
    done = chosen !== null;
  const correct = opts[chosen] === key;
  return (
    '<div class="between"><h2>语法挑战　' +
    (quizI + 1) +
    ' / 5</h2><span class="pill">新情境</span></div><h3>' +
    esc(line) +
    '</h3><div class="row choices">' +
    opts
      .map(
        (o, n) =>
          '<button class="' +
          (!done ? "" : o === key ? "primary" : n === chosen ? "bad" : "") +
          '" data-do="answer:' +
          n +
          '" ' +
          (done ? "disabled" : "") +
          ">" +
          esc(o) +
          "</button>",
      )
      .join("") +
    "</div>" +
    (done
      ? '<div class="explain"><strong>' +
        (correct ? "答对啦！" : "正确答案是 " + esc(key)) +
        "　" +
        esc(name) +
        "</strong><p>" +
        esc(why) +
        "</p><b>" +
        esc(line.replace("____", key)) +
        '</b><p class="qzh">' +
        esc(quizChinese[quiz[quizI][6]][quiz[quizI][7]]) +
        "</p><small>原文第 " +
        (i + 1) +
        " 句</small>" +
        bilingual(i) +
        "</div>"
      : "<p>用短文中学到的语法，选出最合适的表达。</p>") +
    '<div class="between end">' +
    btn("notes", "返回解析", "text") +
    (done
      ? btn("nextq", quizI === 4 ? "看结果" : "下一题", "primary")
      : '<button class="primary" disabled>' +
        (quizI === 4 ? "看结果" : "下一题") +
        "</button>") +
    "</div>"
  );
}
