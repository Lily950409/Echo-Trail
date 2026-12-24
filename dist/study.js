"use strict";
const rowWords = (s) => s.match(/[\p{L}\d]+(?:['’][\p{L}\d]+)*/gu) || [];
let translations = true,
  extraWordList;
const wordBox = document.createElement("dialog");
wordBox.id = "wordBox";
document.body.appendChild(wordBox);
function lexButton(w, i, j, mark = undefined, tag = "") {
  const grade =
    mark === undefined
      ? ""
      : mark === null
        ? "unknown"
        : mark
          ? "passWord"
          : "retryWord";
  const desc =
    mark === undefined
      ? ""
      : mark === null
        ? "，未评测"
        : mark
          ? "，读准"
          : "，需重练或漏读";
  return (
    '<button type="button" class="lookup ' +
    grade +
    '" data-do="lookup:' +
    i +
    "-" +
    j +
    '" aria-label="' +
    esc(w + desc) +
    '">' +
    esc(w) +
    (tag ? "<small>" + esc(tag) + "</small>" : "") +
    "</button>"
  );
}
function englishLine(i, marks) {
  let j = 0;
  return rows[i][0]
    .split(/([\p{L}\d]+(?:['’][\p{L}\d]+)*)/gu)
    .map((s, k) => (k % 2 ? lexButton(s, i, j++, marks?.[j - 1]) : esc(s)))
    .join("");
}
function chineseLine(i) {
  const value = rows[i][1];
  return (
    '<span class="translation" data-zh="' +
    i +
    '">' +
    (value ? esc(value) : "暂未添加译文") +
    (book[4]
      ? btn("translate:" + i, value ? "编辑" : "添加译文", "editZh")
      : "") +
    "</span>"
  );
}
function bilingual(i, marks) {
  return (
    '<div class="bilingual" lang="en">' +
    englishLine(i, marks) +
    chineseLine(i) +
    "</div>"
  );
}
function textTools() {
  return (
    '<div class="textTools"><small>点英文单词查词</small>' +
    button(
      "toggleZh",
      translations ? "隐藏译文" : "显示译文",
      "book-open-text",
      "text",
    ) +
    "</div>"
  );
}
function full(marks) {
  let cursor = 0;
  return (
    textTools() +
    rows
      .map((r, i) => {
        const count = rowWords(r[0]).length;
        const line = bilingual(i, marks?.slice(cursor, cursor + count));
        cursor += count;
        return line;
      })
      .join("")
  );
}
function toggleChinese() {
  translations = !translations;
  root.classList.toggle("englishOnly", !translations);
  all('[data-do="toggleZh"]').forEach(
    (b) =>
      (b.innerHTML =
        icon("book-open-text") + (translations ? "隐藏译文" : "显示译文")),
  );
}
const grammarUse = {
  名: "名词，可作主语或宾语。留意前面的限定词和单复数。",
  动: "动词，结合主语和时间判断动词形式。",
  形: "形容词，常放在名词前或系动词后。",
  副: "副词，常用来说明动作的方式、时间或程度。",
  代: "代词，结合上下文找出它指代的人或事物。",
  限: "限定词，用在名词或名词短语前。",
  介: "介词，后接名词、代词或动名词。",
  连: "连词，用来连接词、短语或分句。",
  助: "助动词，配合主要动词构成时态、语态或语气。",
  系: "系动词，后接表语，说明主语的身份或状态。",
  物: "物主限定词，放在名词前说明所属关系。",
};
const usage = {
  a: "放在以辅音音素开头的单数可数名词前，泛指一个。",
  an: "放在以元音音素开头的单数可数名词前。",
  the: "指双方都知道或前面已提到的事物，也可用于最高级前。",
  to: "to + 动词原形可表示目的，作介词时可接名词或动名词。",
  for: "for + 一段时间表示持续多久，也可以表示对象或目的。",
  in: "in + 地点表示在某处，in + 月份或年份表示时间。",
  on: "on + 具体日期，也可表示在某个表面上。",
  at: "at + 时间点或具体地点，如 at noon。",
  of: "常用“名词 + of + 名词”表示所属关系或部分与整体。",
  by: "by + 动名词表示方式，by + 时间表示截止时间。",
  if: "引出条件从句，描述真实的未来条件时从句通常用一般现在时。",
  went: "go 的过去式，go for a walk 表示去散步。",
  walk: "go for a walk 表示去散步，walk to + 地点表示步行去某地。",
  test: "test + 功能或产品，表示测试某项功能或产品。",
  defect: "常用 find a defect（发现缺陷）、fix a defect（修复缺陷）。",
  release: "release a product 表示发布产品，a product release 指一次产品发布。",
  review: "review a report 表示审阅报告，under review 表示正在审核中。",
};
function exampleAt(s, index) {
  let j = 0;
  return s
    .split(/([\p{L}\d]+(?:['’][\p{L}\d]+)*)/gu)
    .map((w, n) =>
      n % 2 && j++ === index ? "<mark>" + esc(w) + "</mark>" : esc(w),
    )
    .join("");
}
async function lookup(v, source, index) {
  const [i, j] = source ? [0,index] : v.split("-").map(Number),
    r = source || rows[i],
    w = rowWords(r[0])[j],
    k = w.toLowerCase().replaceAll("’", "'"),
    tag = r[5]?.[j];
  pauseAudio();
  wordAudio.pause();
  all("audio").forEach((a) => a.pause());
  wordBox.innerHTML =
    '<div class="between"><h2 lang="en">' +
    esc(w) +
    '</h2><button class="round" aria-label="关闭词卡" id="leaveWord">' +
    icon("x") +
    '</button></div><div id="wordInfo">正在查词…</div>';
  q("#leaveWord").onclick = () => wordBox.close();
  wordBox.showModal();
  const target = q("#wordInfo");
  let entry = Object.hasOwn(lessonWords,k) ? lessonWords[k] : Object.hasOwn(lexicon, k) ? lexicon[k] : null;
  if (!entry) {
    try {
      const extra = await (extraWordList ??= fetch("assets/more.json")
        .then((x) => x.json())
        .catch((e) => {
          extraWordList = null;
          throw e;
        }));
      const lemma = [
        k,
        k.replace(/ies$/, "y"),
        k.replace(/(?:s|d)$/, ""),
        k.replace(/(?:ed|ing|es)$/, ""),
        k.replace(/(?:ing|ed)$/, "e"),
      ].find((l) => Object.hasOwn(extra, l) || Object.hasOwn(lexicon, l));
      if (lemma)
        entry = Object.hasOwn(lexicon, lemma) ? lexicon[lemma] : extra[lemma];
      if (entry && lemma !== k)
        entry = [entry[0] ? "原形 " + lemma + " /" + entry[0] + "/" : "", "原形 " + lemma + " · " + entry[1]];
    } catch {}
  }
  if (!target.isConnected || !wordBox.open) return;
  const [ipa, meaning] = entry || ["", "暂未收录该词，请结合例句理解。"];
  const phrase = source ? r[3] : r[3]?.split(" · ").find((p) => clean(p).includes(k)) || "";
  const form =
    tag === "动" && k.endsWith("ed")
      ? "这里是动词的过去式或过去分词。"
      : tag === "动" && k.endsWith("ing")
        ? "动词的 -ing 形式，可用于进行时或作动名词。"
        : null;
  const note = Object.hasOwn(usage, k) ? usage[k] : form || grammarUse[tag];
  const words = rowWords(r[0]);
  const chunk = words.slice(Math.max(0, j - 2), j + 3).join(" ");
  target.innerHTML =
    '<div class="pronounce">' +
    (ipa ? "<span>" + (ipa.startsWith("原形 ")?esc(ipa):"/"+esc(ipa)+"/") + "</span>" : "") +
    '<button id="hearWord" class="soft">' +
    icon("volume-2", 18) +
    '听发音</button></div><div class="definition"><span class="pill">' +
    esc(pos[tag] || "词义") +
    "</span>" +
    esc(meaning) +
    '</div><h4>在这句话里</h4><div class="example">' +
    exampleAt(r[0], j) +
    (r[1] ? "<small>" + esc(r[1]) + "</small>" : "") +
    "</div><h4>用法</h4>" +
    "<strong>" +
    esc(
      phrase && phrase.includes(" ")
        ? phrase
        : chunk,
    ) +
    "</strong>" +
    "<p>" +
    esc((source && r[2]) || note || r[2] || "试着把这个词放回原句中，连起来读一遍。") +
    '</p><small role="status" id="voiceHint"></small>';
  q("#hearWord").onclick = () => {
    const term = allTerms.find((t) => t.en.toLowerCase() === k);
    if (term) return playTerm("words/" + term.key, q("#hearWord"));
    const hint = q("#voiceHint");
    const token=++wordTicket;
    const live=()=>wordBox.open && token===wordTicket && hint.isConnected;
    const spoken=/^(uat|kpi|ipo|mit|b2b|b2c)$/i.test(w)?w.toUpperCase().split('').join(' '):w;
    hint.textContent="";
    const fallback=async()=>{
      if(!live())return;
      hint.textContent="正在加载内置美音…";
      try{
        const {narration}=await import('./voice/speech.js');
        const {pcm}=await narration([spoken],()=>{});
        if(!live())return;
        if(wordURL)URL.revokeObjectURL(wordURL);
        wordURL=URL.createObjectURL(wavClip({sampleRate:16000,length:pcm.length,numberOfChannels:1,getChannelData:()=>pcm},0,pcm.length/16000));
        wordAudio.src=wordURL;
        hint.textContent="";
        await wordAudio.play();
      }catch{if(live())hint.textContent="无法播放，请检查英语语音包或网络。"}
    };
    wordAudio.pause();
    window.speechSynthesis?.cancel();
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance||!usVoices(false).length)return fallback();
    const utter=new SpeechSynthesisUtterance(spoken);
    utter.lang="en-US";utter.voice=usVoices(false)[0];utter.rate=.85;
    utter.onerror=fallback;
    speechSynthesis.speak(utter);
  };
}
let wordTicket=0,wordURL=null;
wordBox.addEventListener("close", () => {
  wordTicket++;
  if(wordURL)URL.revokeObjectURL(wordURL);
  wordURL=null;
  wordAudio.pause();
  window.speechSynthesis?.cancel();
});
function translationEditor(i) {
  const r = rows[i],
    owner = book;
  wordBox.innerHTML =
    '<div class="between"><h2>编辑译文</h2><button id="cancelZh" class="round" aria-label="关闭">' +
    icon("x") +
    "</button></div><p>" +
    esc(r[0]) +
    '</p><textarea aria-label="中文译文" id="editZh" maxlength="1600">' +
    esc(r[1]) +
    '</textarea><div class="row end">' +
    '<button class="soft" id="autoZh">本机翻译</button>' +
    '<button class="primary" id="saveZh">保存译文</button></div><small role="status" id="editMsg"></small>';
  wordBox.showModal();
  q("#cancelZh").onclick = () => wordBox.close();
  const msg = q("#editMsg"),
    field = q("#editZh");
  syncButtons();
  if (q("#autoZh"))
    q("#autoZh").onclick = async () => {
      try {
        msg.textContent = "正在准备本机翻译，首次使用可能需要下载语言包。";
        const old = field.value;
        const [value] = await translateLines(
          [r[0]],
          (t) => (msg.textContent = t),
        );
        if (field.value === old) field.value = value;
        syncButtons();
        msg.textContent = "请核对后保存。";
      } catch {
        msg.textContent = "本机翻译不可用，请粘贴译文。";
      }
    };
  q("#saveZh").onclick = () => {
    if (!db || !field.value.trim()) {
      msg.textContent = "请填写译文并允许本机存储。";
      return;
    }
    const next = structuredClone(owner);
    next[2][i][1] = field.value.trim();
    const tx = db.transaction("books", "readwrite");
    tx.objectStore("books").put(next, owner[3]);
    tx.oncomplete = () => {
      r[1] = next[2][i][1];
      all('[data-zh="' + i + '"]').forEach(
        (s) => (s.outerHTML = chineseLine(i)),
      );
      wordBox.close();
    };
    tx.onabort = () => (msg.textContent = "保存失败，请检查浏览器可用空间。");
  };
}

let soundCtx,
  feedbackTimer,
  progressFilter = "any";
function celebrate() {
  let toast = document.getElementById("successNote");
  const host = dialog.open ? dialog : root;
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "successNote";
    toast.setAttribute("role", "status");
  }
  host.append(toast);
  toast.innerHTML = icon("circle-check-big", 22) + "答对了！";
  toast.hidden = false;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => (toast.hidden = true), 1450);
  if (state.sound === false) return;
  try {
    const ctx = (soundCtx ??= new (
      window.AudioContext || window.webkitAudioContext
    )());
    if (!ctx.createOscillator) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    [659.25, 987.77].forEach((freq, i) => {
      const tone = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime + i * 0.095;
      tone.frequency.value = freq;
      tone.type = "sine";
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.092, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      tone.connect(g);
      g.connect(ctx.destination);
      tone.start(t);
      tone.stop(t + 0.18);
    });
  } catch {}
}
function practiced(s) {
  return !!(
    s &&
    (s.practiced ||
      s.done ||
      s.n > 0 ||
      s.listen > 0 ||
      s.max > 0 ||
      s.text?.trim())
  );
}
function finishedLabel(s) {
  return (
    "已通关" +
    (s.phoneBest != null
      ? " · " + s.phoneBest + " 分"
      : s.best != null
        ? " · 旧版 " + s.best + " 分"
        : "")
  );
}
function studyStatus(s) {
  const status = s?.done ? "complete" : practiced(s) ? "started" : "fresh";
  return (
    '<span class="statusBadge ' +
    status +
    '">' +
    (status === "complete"
      ? icon("trophy", 15) + "已通关"
      : status === "started"
        ? icon("check", 15) + "已练习"
        : "未练习") +
    "</span>"
  );
}
function progressTabs() {
  return (
    '<div class="progressTabs" role="group" aria-label="练习状态">' +
    [
      ["any", "全部进度"],
      ["fresh", "未练习"],
      ["started", "已练习"],
      ["complete", "已通关"],
    ]
      .map(
        ([k, name]) =>
          '<button data-do="progress:' +
          k +
          '" aria-pressed="' +
          (progressFilter === k) +
          '">' +
          name +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function matchesProgress(t) {
  const s = state.records[t[3]];
  return (
    progressFilter === "any" ||
    (progressFilter === "complete"
      ? s?.done
      : progressFilter === "started"
        ? practiced(s)
        : !practiced(s))
  );
}
function calendar(demo = 0, offset = 0) {
  return monthCalendar(demo, offset);
}
function learningOptions() {
  return (
    '<div id="streakArea">' +
    calendar() +
    '</div><label class="opt"><input type="checkbox" id="successSounds" ' +
    (state.sound === false ? "" : "checked") +
    "> 答对时播放提示音</label>"
  );
}

async function translateMissing(button) {
  const fields = all(".zhCut")
    .map((el, i) => ({ el, line: draft[2][i][0] }))
    .filter((x) => !x.el.value.trim());
  if (!fields.length) return;
  const status = q("#translationStatus");
  button.setAttribute("aria-busy", "true");
  syncButtons();
  try {
    const results = await translateLines(
      fields.map((x) => x.line),
      (t) => (status.textContent = t),
    );
    fields.forEach(({ el }, i) => {
      if (!el.value.trim()) el.value = results[i] || "";
    });
    status.textContent = "译文已更新，请核对后保存。";
  } catch (e) {
    status.textContent = "翻译失败，请检查网络并重试。" + e.message;
  } finally {
    button.removeAttribute("aria-busy");
    syncButtons();
  }
}
