"use strict";
const clean = (t) =>
    t
      .toLowerCase()
      .replace(/[’']/g, "")
      .match(/[\p{L}\d]+/gu) || [],
  esc = (t) =>
    String(t ?? "").replace(
      /[&<>"']/g,
      (x) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[x],
    ),
  shuf = (arr) => {
    let a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
function compare(line, input) {
  let a = clean(line),
    b = clean(input),
    d = Array.from(
      { length: a.length + 1 },
      () => new Uint16Array(b.length + 1),
    );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] =
        a[i - 1] === b[j - 1]
          ? d[i - 1][j - 1] + 1
          : Math.max(d[i - 1][j], d[i][j - 1]);
  let i = a.length,
    j = b.length,
    parts = [],
    lost = [],
    n = d[i][j];
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1]) {
      parts.push(a[--i]);
      j--;
    } else if (i && (!j || d[i - 1][j] >= d[i][j - 1])) {
      lost.push(a[--i]);
      parts.push("<u>____</u>");
    } else parts.push("<del>" + b[--j] + "</del>");
  }
  return {
    n,
    lost,
    correct: a.length === n && b.length === n,
    html: parts.reverse().join(" "),
    rate: n / Math.max(a.length, b.length, 1),
  };
}
const pos = {
  名: "名词",
  动: "动词",
  形: "形容词",
  副: "副词",
  专: "专有名词",
  代: "代词",
  限: "限定词",
  物: "物主限定词",
  介: "介词",
  标: "不定式标记",
  引: "引导词",
  连: "连词",
  助: "助动词",
  系: "系动词",
  数: "数词",
  序: "序数词",
  待: "待判断",
};
const groups = {
  名: "school city room kitchen coffee book tea desk pen cat dog house home office train bus street station birthday day week night afternoon evening time breakfast lunch dinner family children money year weather car food friend class teacher water garden village beach rain music world life game people phone month tomorrow language lesson children students",
  物: "my his her our their your its",
  代: "i you he it she they we them me him us someone anyone one everyone each nothing something nobody somebody who myself",
  介: "of for on in by about from with into through over around at after before during without under up between to",
  系: "is am are was were been being be",
  限: "a an this that these those the any each every some many all both no",
  连: "and or so nor but when while if because though although unless whether until since as than",
  助: "could should would might will shall may must can do does did has have had",
  形: "new good bad kind old small beautiful young little nice true great happy big hard important easy quiet late early long short different",
  副: "again too also very really often then today yesterday always now never not only sometimes already still together just even almost usually there here",
  动: "go went make makes made see saw sit love like likes want wants enjoy takes take took read feel felt eat ate play plays get gets got work works learn study start find found said say help look give tell run come know think live speak try keep listen write need become walk walks drink wake begin spend call use arrive watch buy bring send stop travel laugh wait understand lead hope meet leave talk hear",
};
let dict = Object.create(null);
for (let [p, ws] of Object.entries(groups))
  for (let word of ws.split(" ")) dict[word] = p;
for (let [, , entries] of data)
  for (let [line, , , , , tags] of entries)
    clean(line).forEach((w, i) => (dict[w] ??= tags[i]));

const mapTag = {
  ADJ: "形",
  ADP: "介",
  ADV: "副",
  AUX: "助",
  CCONJ: "连",
  DET: "限",
  INTJ: "叹",
  NOUN: "名",
  NUM: "数",
  PART: "标",
  PRON: "代",
  PROPN: "专",
  SCONJ: "连",
  VERB: "动",
};
Object.assign(pos, { 叹: "感叹词", 标: "小品词" });
let modelReady;
function getEnglish() {
  if (!modelReady)
    modelReady = new Promise((ok, no) => {
      const js = document.createElement("script");
      js.src = "assets/english.js";
      js.onload = ok;
      js.onerror = () => {
        modelReady = null;
        no(Error("英文分析工具没有加载成功，请稍后再试。"));
      };
      document.head.appendChild(js);
    });
  return modelReady;
}
function tagLine(line) {
  let entities = englishTokens(line).flatMap((s) => s.tokens),
    tags = [];
  const text = clean(line);
  let offset = 0,
    words = Array.from(line.matchAll(/[\p{L}\d’']+/gu)).filter(
      (m) => clean(m[0]).length,
    );
  for (let [raw, p] of entities) {
    let at = line.indexOf(raw, offset);
    if (at < 0) continue;
    offset = at + raw.length;
    if (!mapTag[p]) continue;
    let i = words.findIndex((m) => m.index <= at && m.index + m[0].length > at);
    if (i < 0 || tags[i]) continue;
    tags[i] = mapTag[p];
  }
  return text.map((w, i) => {
    if (
      /^(my|his|our|their|your|its)$/.test(w) ||
      (w === "her" && tags[i + 1] === "名")
    )
      return "物";
    if (
      /^(is|am|are|was|were|be|been)$/.test(w) &&
      tags[i + 1] !== "动" &&
      !(tags[i + 1] === "副" && tags[i + 2] === "动")
    )
      return "系";
    if (/^(have|had|has)$/.test(w) && "数限物名".includes(tags[i + 1]))
      return "动";
    return tags[i] || dict[w] || "待";
  });
}
const today = (offset = 0, date = new Date()) => {
  const local = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + offset,
    12,
  );
  return [
    local.getFullYear(),
    String(local.getMonth() + 1).padStart(2, "0"),
    String(local.getDate()).padStart(2, "0"),
  ].join("-");
};
const due = (item, date = today()) => !item.done && item.next <= date;
function missed(word, when = new Date()) {
  word.n = (word.n || 0) + 1;
  word.done = false;
  word.rank = 0;
  word.next = today(1, when);
}
function remember(word, when = new Date()) {
  if (!due(word, today(0, when))) return;
  word.rank++;
  word.done = word.rank >= 3;
  word.next = word.done ? null : today(word.rank === 1 ? 2 : 4, when);
}
function auto(line) {
  let ws = clean(line),
    tags = tagLine(line);
  for (let i = 0; i < tags.length; i++) {
    if (tags[i] === "待" && tags[i - 1] === "介" && ws[i - 1] !== "to")
      tags[i] = "名";
    if (ws[i] === "to") {
      if (
        /^(school|bed|church|workplace|london|paris|college|university|town|hospital|class)$/.test(
          ws[i + 1],
        )
      )
        tags[i + 1] = "名";
      tags[i] = tags[i + 1] === "动" ? "标" : "介";
    }
    if (ws[i] === "that" && tags[i + 1] === "代") tags[i] = "连";
    if (tags[i] === "待" && ["限", "物", "形", "数"].includes(tags[i - 1]))
      tags[i] = "名";
    if (tags[i] === "待" && ["助", "代", "标"].includes(tags[i - 1]))
      tags[i] = "动";
    if (
      ["has", "have", "had"].includes(ws[i]) &&
      ["数", "限", "形", "物"].includes(tags[i + 1])
    )
      tags[i] = "动";
    if (tags[i] === "待" && tags[i + 1] === "系") tags[i] = "名";
  }
  let v = tags.findIndex((x) => "动系助".includes(x)),
    points = [],
    phrases = [];
  const quote = (i, end) => "“" + ws.slice(i, end).join(" ") + "”";
  if (v >= 0) {
    let j = v + 1;
    while (
      j < tags.length &&
      (tags[j] === "动" ||
        tags[j] === "助" ||
        (tags[j] === "副" && tags[j + 1] === "动"))
    )
      j++;
    let start = v - 1;
    while (start >= 0 && tags[start] === "副") start--;
    if (start >= 0) {
      while (start > 0 && "形限物数".includes(tags[start - 1])) start--;
      points.push(quote(start, v) + " 可能是主语部分");
    }
    points.push(quote(v, j) + " 是可能的谓语部分");
    if (tags[v] === "系" && j === v + 1)
      points.push("留意系动词后描述身份或状态的表语");
    if (j < tags.length && "限物形名代专数".includes(tags[j])) {
      let z = j + 1;
      while (z < tags.length && "限物形名代专数".includes(tags[z])) z++;
      points.push(
        quote(j, z) + (tags[v] === "系" ? " 作表语" : " 可能是宾语或补足成分"),
      );
    }
    if (/^(is|am|are|was|were|be|been)$/.test(ws[v]) && /ing$/.test(ws[j - 1]))
      points.push("be + 现在分词表示进行");
    if (["has", "had", "have"].includes(ws[v]) && j > v + 1)
      points.push("have + 过去分词通常表示完成");
    if (/^(could|should|can|would|might|will|must)$/.test(ws[v]))
      points.push("情态动词后接动词原形");
    if (/ed$/.test(ws[v]))
      points.push("注意规则动词的过去式与过去分词都可能以 -ed 结尾");
  }
  tags.forEach((p, i) => {
    if (p === "连") points.push("判断 " + ws[i] + " 连接的是成分还是分句");
    if (p === "介" && ws[i + 1]) {
      let j = i + 2;
      while (j < tags.length && "形限物数".includes(tags[j - 1])) j++;
      phrases.push(quote(i, j) + " 介词短语");
    }
    if (p === "标" && ws[i] === "to") phrases.push(quote(i, i + 2) + " 不定式");
    if (p === "形" && tags[i + 1] === "名")
      phrases.push(quote(i, i + 2) + " 形容词修饰名词");
  });
  return [
    line,
    "",
    points.join("。") || "请结合上下文判断主语与谓语。",
    phrases.join(" · "),
    "",
    tags.join(""),
  ];
}
function signal(buf) {
  const x = buf.getChannelData(0),
    sr = buf.sampleRate,
    k = Math.round(sr * 0.025),
    energy = [],
    zc = [];
  for (let i = 0; i < x.length; i += k) {
    let sum = 0,
      cross = 0;
    for (let j = i; j < i + k && j < x.length; j++) {
      sum += x[j] * x[j];
      if (x[j] * x[j + 1] < 0) cross++;
    }
    energy.push(Math.sqrt(sum / k));
    zc.push(cross / k);
  }
  let sorted = [...energy].sort((a, b) => a - b),
    peak = sorted[Math.floor(0.92 * sorted.length)],
    floor = sorted[Math.floor(0.1 * sorted.length)];
  let gate = Math.max(0.001, 0.067 * peak, Math.min(0.25 * peak, 1.7 * floor)),
    cuts = [],
    voice = 0,
    peaks = 0,
    run = 0,
    hold = 0,
    first = -1,
    last = -1;
  for (let j = 0; j < energy.length; j++) {
    if (energy[j] < gate) {
      run++;
      continue;
    }
    if (first < 0) first = j;
    last = j;
    if (run >= 5) cuts.push([(j - run / 2) * 0.025, run * 0.025]);
    if (
      energy[j] > 0.32 * peak &&
      energy[j] > energy[j - 1] &&
      energy[j] >= energy[j + 1] &&
      j - hold >= 4
    ) {
      peaks++;
      hold = j;
    }
    run = 0;
    voice++;
  }
  return {
    cuts,
    span: (last - first + 1) * 0.025,
    voiced: voice * 0.025,
    peaks,
    valid: voice > 12 && peak > 0.001 && floor < peak * 0.66,
  };
}
function split(buf, rows) {
  let g = signal(buf).cuts,
    d = buf.duration,
    marks = [0],
    lengths = rows.map((r) => r[0].length ** 0.45 * clean(r[0]).length ** 0.55),
    sum = lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < rows.length - 1; i++) {
    let s = marks.at(-1),
      expected = ((d - s) * lengths[i]) / sum,
      target = s + expected,
      cost = (a) => Math.abs(a[0] - target) - Math.min(1, a[1]) * 2;
    let best = g
      .filter(
        (a) =>
          Math.abs(a[0] - target) < Math.min(2, expected * 0.5) &&
          a[0] < d - 0.12 * (rows.length - i - 1),
      )
      .sort((a, b) => cost(a) - cost(b))[0];
    marks.push(+(best ? best[0] : target).toFixed(2));
    sum -= lengths[i];
  }
  return [...marks, d];
}
