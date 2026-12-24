"use strict";
let section = "all",
  query = "",
  scene = "",
  limit = 12,
  drill = null;
const wordAudio = new Audio();
const companyBooks = () => data.slice(12, 36);
const subject = (t) => t[1].split(" · ")[1];
const defaultZh = ["公园散步", "两只小猫", "演讲的第一分钟", "更安静的会议"];
const allTerms = glossary.flatMap((group, g) =>
  group.map(([en, cn, key], index) => ({
    en,
    cn,
    key,
    code: g * 25 + index,
    article: g + 12,
  })),
);
function playTerm(file, el) {
  wordAudio.pause();
  for (const b of all(".sounding")) b.classList.remove("sounding");
  if (el) el.classList.add("sounding");
  wordAudio.onended = () => el?.classList.remove("sounding");
  wordAudio.src = voiceFile("audio/" + file + ".mp3");
  wordAudio.play().catch((e) => {
    if (e.name !== "AbortError") {
      el?.classList.remove("sounding");
      say("音频未加载，请重试。");
    }
  });
}
function matches(t) {
  return (
    (filter === "全部" || t[1].startsWith(filter)) &&
    (!scene || scene === String(t[3]))
  );
}
function termSearch() {
  let x = query.trim().toLowerCase();
  return allTerms
    .filter(
      (w) =>
        matches(data[w.article]) &&
        (!x ||
          [w.en, w.cn, subject(data[w.article])].some((s) =>
            s.toLowerCase().includes(x),
          )),
    )
    .sort(
      (a, b) =>
        Number(b.en.toLowerCase() === x || b.cn === x) -
        Number(a.en.toLowerCase() === x || a.cn === x),
    );
}
function readingList() {
  let x = query.trim().toLowerCase();
  return (
    section === "custom"
      ? customs
      : section === "business"
        ? companyBooks()
        : [...data, ...customs]
  ).filter(
    (t) =>
      matches(t) &&
      matchesProgress(t) &&
      (!x ||
        [
          t[0],
          t[1],
          t[8] || defaultZh[t[3]],
          ...t[2].map((r) => r[0] + " " + r[1]),
          ...(glossary[t[3] - 12] || []).map((r) => r[0] + " " + r[1]),
        ].some((s) => s?.toLowerCase().includes(x))),
  );
}
function shelfHead() {
  const sections = [
    ["all", "全部短文"],
    ["business", "商务英语"],
    ["words", "商务词库"],
    ["custom", "我的素材"],
  ];
  const isWork = ["business", "words"].includes(section);
  return (
    '<div class="page-title between"><h1>素材库</h1>' +
    button("import", "导入素材", "upload", "primary") +
    "</div>" +
    '<div class="library-tabs">' +
    sections
      .map(([key, name]) =>
        btn("section:" + key, name, section === key ? "here" : "else"),
      )
      .join("") +
    "</div>" +
    (isWork
      ? '<div class="work-intro">' +
        icon(section === "words" ? "book-marked" : "library-big", 29) +
        "<div><strong>" +
        (section === "words" ? "商务词库" : "商务英语") +
        "</strong><small>" +
        (section === "words"
          ? "600 个单词与搭配，点读发音或直接听写。"
          : "24 个职场场景，每篇配 25 个主题词和五关练习。") +
        "</small></div></div>"
      : "") +
    '<div class="findline"><label>' +
    icon("search") +
    '<input id="searchLib" type="search" aria-label="搜索素材" placeholder="' +
    (section === "words"
      ? "搜中英文，例如 UAT、现金流"
      : "搜索标题、场景或关键词") +
    '" value="' +
    esc(query) +
    '"></label>' +
    (isWork
      ? '<select aria-label="商务场景" id="scene"><option value="">全部场景</option>' +
        companyBooks()
          .filter((t) => filter === "全部" || t[1].startsWith(filter))
          .map(
            (t) =>
              '<option value="' +
              t[3] +
              '" ' +
              (scene === String(t[3]) ? "selected" : "") +
              ">" +
              t[1].slice(0, 2) +
              " · " +
              subject(t) +
              "</option>",
          )
          .join("") +
        "</select>"
      : "") +
    "</div>" +
    (section === "custom"
      ? ""
      : '<div class="tabs filters">' +
        ["全部", "A1", "A2", "B1", "B2"]
          .map((v) => btn("filter:" + v, v, filter === v ? "chosen" : ""))
          .join("") +
        "</div>")
  );
}
function bookItem(t) {
  const n = t[3],
    s = state.records[n],
    work = !!glossary[n - 12];
  return (
    '<article class="workspace book ' +
    (s?.done ? "completedBook" : practiced(s) ? "practicedBook" : "") +
    '"><div class="between">' +
    tag(t) +
    (t[4]
      ? tool("remove:" + n, "trash-2", "删除素材")
      : work
        ? btn("topic:" + n, "词表 · 25", "text")
        : "") +
    "</div>" +
    studyStatus(s) +
    "<h2>" +
    esc(t[0]) +
    "</h2><small>" +
    esc(t[8] || defaultZh[n] || "自定义短文") +
    "</small>" +
    meta(t) +
    '<div class="entry between"><small>' +
    (s?.done
      ? finishedLabel(s)
      : practiced(s)
        ? "第 " + (s.s + 1) + " 关 · " + steps[s.s]
        : "未开始") +
    "</small>" +
    button(
      "pick:" + n,
      s?.done ? "再次练习" : practiced(s) ? "继续练习" : "开始练习",
      s?.done ? "rotate-ccw" : "play",
    ) +
    "</div></article>"
  );
}
function wordItem(w) {
  const t = data[w.article],
    phrase = " " + clean(w.en).join(" ") + " ";
  const j = t[2].findIndex((r) =>
    (" " + clean(r[0]).join(" ") + " ").includes(phrase),
  );
  return (
    '<article class="workspace term"><div class="term-top">' +
    tool("hear:" + w.code, "volume-2", "听读 " + esc(w.en), "round") +
    "<div><b>" +
    studyText(w.en,w.cn) +
    "</b><small>" +
    esc(w.cn) +
    '</small></div></div><div class="between"><span>' +
    t[1] +
    "</span>" +
    btn("pick:" + w.article, "同主题短文", "text") +
    "</div>" +
    (j < 0
      ? ""
      : "<details><summary>查看原句</summary><p>" +
        studyText(t[2][j][0],t[2][j][1]) +
        "</p>" +
        button("example:" + w.article + "-" + j, "听原句", "volume-2", "text") +
        "</details>") +
    "</article>"
  );
}
function shelfResults() {
  const words = section === "words",
    list = words ? termSearch() : readingList();
  if (!list.length)
    return (
      '<div class="workspace center"><h3>' +
      (section === "custom" && !customs.length
        ? "还没有导入自己的素材"
        : "没有找到匹配的内容") +
      "</h3>" +
      (section === "custom" && !customs.length
        ? button("import", "导入英文原文", "plus", "primary")
        : btn("resetFind", "清除筛选", "soft")) +
      "</div>"
    );
  const more = list.length - limit;
  return (
    '<div class="between resultcount"><small>共 ' +
    list.length +
    (words ? " 个词条" : " 篇短文") +
    "</small>" +
    (words ? copyTools("terms")+button("wordDrill", "词汇听写", "headphones", "primary") : "") +
    "</div>" +
    '<div class="' +
    (words ? "wordgrid" : "booklist") +
    '">' +
    list
      .slice(0, limit)
      .map(words ? wordItem : bookItem)
      .join("") +
    "</div>" +
    (more > 0
      ? '<div class="row end">' +
        btn(
          "more",
          "再看 " +
            Math.min(words ? 24 : 12, more) +
            (words ? " 个词条" : " 篇短文"),
          "soft",
        ) +
        "</div>"
      : "")
  );
}
function showShelf() {
  return (
    shelfHead() +
    (["all","business"].includes(section) ? button("podcast","职场播客　·　B2–C1 双人对话 　↗","mic-vocal","pcShelfLink") : "") +
    (section === "words" ? "" : progressTabs()) +
    '<div id="libraryResults">' +
    shelfResults() +
    "</div>"
  );
}
function updateList() {
  wordAudio.pause();
  limit = section === "words" ? 24 : 12;
  if (q("#libraryResults")) q("#libraryResults").innerHTML = shelfResults();
}
function askWord() {
  const w = drill.items[drill.index];
  if (!w) {
    popup(
      "词汇听写完成",
      "<h3>首次听对 " +
        drill.correct +
        " / " +
        drill.items.length +
        " 个</h3><p>" +
        (drill.missed.length
          ? "再巩固一下 " + drill.missed.map((t) => esc(t.en)).join(" · ")
          : "这一轮全对！") +
        '</p><div class="row">' +
        (drill.missed.length ? btn("wordRetry", "重练错词", "soft") : "") +
        btn("close", "回到词库", "primary") +
        "</div>",
    );
    return;
  }
  drill.help = false;
  popup(
    "词汇听写　" + (drill.index + 1) + " / " + drill.items.length,
    "<p>" +
      subject(data[w.article]) +
      " · 听发音，写出单词或搭配。</p>" +
      button("hear:" + w.code, "再听一次", "volume-2", "soft") +
      '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" id="wordAnswer" aria-label="词汇听写" placeholder="输入英文"><div id="wordFeedback" role="status"></div><div id="wordControls" class="between">' +
      btn("wordHint", "查看答案", "text") +
      btn("wordCheck", "检查答案", "primary") +
      "</div>",
  );
  q("#wordAnswer").focus();
  playTerm("words/" + w.key);
}
function shelfAction(a, v, el) {
  switch (a) {
    case "progress":
      progressFilter = v;
      limit = 12;
      render(false);
      break;
    case "section":
      progressFilter = "any";
      section = v;
      filter = "全部";
      scene = query = "";
      limit = v === "words" ? 24 : 12;
      render(false);
      break;
    case "resetFind":
      progressFilter = "any";
      filter = "全部";
      query = scene = "";
      render(false);
      break;
    case "filter":
      filter = v;
      scene = "";
      limit = section === "words" ? 24 : 12;
      render(false);
      break;
    case "topic":
      section = "words";
      scene = v;
      query = "";
      filter = "全部";
      limit = 25;
      render();
      break;
    case "more":
      limit += section === "words" ? 24 : 12;
      q("#libraryResults").innerHTML = shelfResults();
      break;
    case "hear":
      playTerm("words/" + allTerms[+v].key, el);
      break;
    case "example":
      playTerm("clips/" + v, el);
      break;
    case "wordDrill":
      drill = {
        items: shuf(termSearch()).slice(0, 10),
        index: 0,
        correct: 0,
        missed: [],
      };
      askWord();
      break;
    case "wordRetry":
      drill = { items: shuf(drill.missed), index: 0, correct: 0, missed: [] };
      askWord();
      break;
    case "wordNext":
      drill.index++;
      askWord();
      break;
    case "wordHint":
    case "wordCheck": {
      const w = drill.items[drill.index],
        ans = q("#wordAnswer"),
        tip = q("#wordFeedback");
      if (!ans || ans.disabled) break;
      if (a === "wordHint") {
        drill.help = true;
        tip.textContent = w.en + " · " + w.cn;
        ans.focus();
        break;
      }
      if (!ans.value.trim()) {
        tip.textContent = "请先填写答案。";
        ans.focus();
        break;
      }
      if (!compare(w.en, ans.value).correct) {
        drill.help = true;
        tip.textContent = "再听一次，检查拼写与词序。";
        ans.focus();
        break;
      }
      if (drill.help) drill.missed.push(w);
      else drill.correct++;
      practiceDay();
      celebrate();
      ans.disabled = true;
      tip.textContent = "正确！ " + w.en + " · " + w.cn;
      q("#wordControls").innerHTML = btn(
        "wordNext",
        drill.index + 1 === drill.items.length ? "查看成绩" : "下一个",
        "primary",
      );
      q("[data-do=wordNext]").focus();
      break;
    }
    default:
      return false;
  }
  return true;
}
document.addEventListener("input", (e) => {
  if (e.target.id === "searchLib") {
    query = e.target.value;
    updateList();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "scene") {
    scene = e.target.value;
    updateList();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing && e.target.id === "wordAnswer") {
    e.preventDefault();
    q("[data-do=wordCheck]")?.click();
  }
});
document
  .querySelector("dialog")
  .addEventListener("close", () => wordAudio.pause());
window.addEventListener("pagehide", () => wordAudio.pause());
