"use strict";
const root = document.getElementById("echotrail"),
  q = (s) => root.querySelector(s),
  all = (s) => Array.from(root.querySelectorAll(s)),
  screen = q("#et-screen"),
  notify = q("#et-notice");
const btn = (a, s, c = "") =>
  `<button type="button" data-do="${a}" class="${c}">${s}</button>`;
const steps = ["盲听", "听写", "语法", "跟读", "朗读"],
  key = "echo.trail.5";
const initial = { book: 0, records: {}, words: [] };
let state = initial,
  local = false;
try {
  state = JSON.parse(localStorage.getItem(key)) || initial;
  local = true;
} catch {}
let book,
  rows,
  title,
  study,
  id,
  level,
  idx = 0,
  speed = 1,
  clock,
  playing = false,
  loop = false,
  quiz,
  quizI,
  chosen,
  right,
  screenName = "practice",
  hidden = false,
  review,
  scoreURL,
  draft,
  working = false,
  notifyID,
  customs = [],
  db;
const say = (msg) => {
  notify.textContent = msg;
  clearTimeout(notifyID);
  notifyID = setTimeout(() => (notify.textContent = ""), 4600);
};
const bookFor = (n) =>
  typeof n === "number" ? data[n] : customs.find((c) => c[3] === n);
function select(n) {
  id = bookFor(n) ? n : 0;
  state.book = id;
  book = bookFor(id);
  [title, , rows] = book;
  study = state.records[id] ??= { s: 0, max: 0, n: 0, text: "", listen: 0 };
  level = study.s;
  speed = 1;
  quiz = null;
  loop = false;
  hidden = false;
  idx = 0;
  mode = "full";
}

const stepIcons = [
  "headphones",
  "pencil-line",
  "book-open",
  "audio-lines",
  "mic",
];
const icon = (k, n = 20) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k] || ""}</svg>`;
const button = (act, name, ic, style = "soft") =>
  btn(act, icon(ic) + name, style);
const tool = (act, ic, name, c = "round") =>
  `<button data-do="${act}" class="${c}" aria-label="${name}" title="${name}">${icon(ic)}</button>`;
const statTime = (t) =>
  [Math.floor(t / 60), Math.floor(t % 60)]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
const dialog = q("#dialog"),
  audio = new Audio();
let obj = null,
  part = null,
  repeatTimer,
  mode = "full",
  waitGap = true,
  challenge = [],
  daily = false,
  disclosed = false,
  attempted = false,
  view = "all",
  filter = "全部";
state.days ??= [];
const validWords = () => state.words.filter((w) => bookFor(w.id));
const dueWords = () => validWords().filter((w) => due(w));
function persist() {
  if (officialState) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    say("浏览器未允许保存，本次进度只能临时保留。");
  }
}
function practiceDay() {
  if (officialState) return;
  if (!state.days.includes(today())) {
    state.days.push(today());
    header();
  }
  persist();
}
function streak() {
  let i = state.days.includes(today()) ? 0 : 1,
    n = 0;
  while (state.days.includes(today(-i++))) n++;
  return n;
}
function header() {
  let n = dueWords().length;
  q("#top").innerHTML =
    `<button class="brand" data-do="practice"><img src="assets/mark.svg" alt="" width="40" height="40">EchoTrail</button>
  <nav>${[
    ["practice", "学习台", "headphones"],
    ["podcast","职场播客","mic-vocal"],
    ["news","每日新闻","audio-lines"],
    ["videos","视频","play"],
    ["shelf", "素材库", "library-big"],
    ["vocab", "错词本", "notebook-text"],
  ]
    .map(([k, name, ic]) =>
      button(
        k,
        name + (k === "vocab" && n ? `<em>${n}</em>` : ""),
        ic,
        (screenName === "import"
          ? "shelf"
          : screenName === "review"
            ? "vocab"
            : screenName) === k
          ? "picked"
          : "idle",
      ),
    )
    .join("")}</nav>
  <div class="identity">${button("import","导入素材","plus","addStory")}<button class="deviceBtn micicon" data-do="device" title="应用与备份" aria-label="应用与备份">${icon("download")}<span>${window.EchoPackage ? "备份" : "下载"}</span></button>${tool("micTest", "mic", "麦克风检测", "micicon")}<button data-do="stats" aria-label="连续学习 ${streak()} 天，查看学习记录"><svg viewBox="0 0 24 28" width="22" height="25"><path fill="#ff8734" d="M11 1q1 6-5 10L4 7Q-4 20 7 26c9 4 19-4 15-14l-3 3C20 8 16 4 11 1Z"/><path fill="#ffd353" d="M12 13c1 5 6 5 4 11-2 4-9 3-9-2 0-3 4-5 5-9Z"/></svg>${streak()} 天</button></div>`;
}
function popup(title, html) {
  pauseAudio();
  dialog.innerHTML = `<div class="between"><h2>${title}</h2>${tool("close", "x", "关闭")}</div>${html}`;
  dialog.showModal();
  syncButtons();
}
function metrics(items) {
  return (
    '<div class="metrics">' +
    items.map(([x, v]) => `<div><strong>${x}</strong>${v}</div>`).join("") +
    "</div>"
  );
}
function stats() {
  let list = Object.values(state.records);
  popup(
    "学习记录",
    metrics([
      [streak(), "连续天数"],
      [list.reduce((a, b) => a + b.n, 0), "听写句数"],
      [list.filter((l) => l.done).length, "通关篇数"],
    ]) +
      learningOptions() +
      [...data, ...customs]
        .filter((t) => practiced(state.records[t[3]]))
        .map((t) => {
          let s = state.records[t[3]];
          return `<div class="entry between"><b>${esc(t[0])}</b><small>${s.done ? finishedLabel(s) : "第 " + (s.max + 1) + " 关 · " + steps[s.max]}</small></div>`;
        })
        .join("") +
      "<p>进度、错词和导入的素材只保存在当前浏览器。清除网站数据会删除这些记录。</p>",
  );
}
function tag(t) {
  let [a, b = "自定义"] = t[1].split(" · ");
  return `<div class="tags"><span>${icon("chart-no-axes-column", 16)}${esc(a)}</span><span>${esc(b)}</span></div>`;
}
function meta(t) {
  return `<div class="meta">${icon("book-open", 17)}${clean(t[2].map((r) => r[0]).join(" ")).length} 词<i></i>${icon("text", 17)}${t[2].length} 句<i></i>${icon("clock-3", 17)}${statTime(Math.round(t[5].at(-1)))}</div>`;
}
function banner() {
  const n = dueWords().length;
  return `${n ? `<div class="remind between"><b>${icon("calendar-check")} 今天有 ${n} 个错词待复习</b>${btn("daily", "开始复习", "text")}</div>` : ""}<div class="edition ${level>1?'wide':''}"><div class="plate" aria-hidden="true"></div><div class="column">
  <div class="kicker">${esc(book[1])}${button("shelf","切换素材","shuffle","swap")}</div>
  <h1>${studyText(title,book[8]||defaultZh[id]||"")}</h1><div class="subtitle">${esc(book[8]||defaultZh[id]||"")} ${meta(book)}${copyTools("book")}</div>
  ${officialState?testBar():""}<div class="track" role="group" aria-label="闯关进度">${steps
    .map((l, i) => {
      let done = study.max > i || study.done;
      const locked =
        !officialState &&
        i > study.max &&
        !((level === 0 && i === 1) || (level === 3 && i === 4));
      return `<button ${locked ? "disabled" : ""} class="step ${i === level ? "active" : ""} ${done ? "finished" : ""}" ${i === level ? 'aria-current="step"' : ""} data-do="step:${i}" aria-label="第 ${i + 1} 关 ${l}${!officialState && study.max < i ? "，未解锁" : ""}"><span class="disc">${icon(stepIcons[i], 25)}${done ? "<i>" + icon("check", 12) + "</i>" : ""}</span>${l}</button>`;
    })
    .join("")}</div>`;
}
function playbackPosition(){
  return part?.useDevice ? part.offset : audio.currentTime;
}
function pauseAudio() {
  focusedAudio?.pause();
  office.pause();
  part?.reader?.stop();
  activeNews?.pause();
  clearInterval(clock);
  clearTimeout(repeatTimer);
  audio.pause();
  playing = false;
  mark();
}
function stop() {
  pauseAudio();
  part = null;
  audio.onended = audio.onerror = null;
  if (obj) {
    URL.revokeObjectURL(obj);
    obj = null;
  }
  audio.removeAttribute("src");
  audio.load();
}
function mark() {
  let el = q("[data-do=play]");
  if (el) {
    el.innerHTML = icon(playing ? "pause" : "play", 32);
    el.title = playing ? "暂停" : "播放";
    el.setAttribute("aria-label", el.title);
  }
  all(".sent").forEach((b, i) => b.classList.toggle("now", i === idx));
}
function draw(r) {
  if (!part || !q("#wave")) return;
  let d = part.duration,
    p = r ?? Math.max(0, Math.min(1, playbackPosition() / d));
  q("#wave").style.setProperty("--played", p * 100 + "%");
  q("#seek").value = Math.round(p * 1000);
  q("#elapsed").textContent = statTime(
    p === 1 ? Math.round(d) : Math.floor(p * d),
  );
  if (level === 3 && part.i < 0) {
    let i = book[5].findIndex((t) => playbackPosition() < t);
    if (i > 0 && idx !== i - 1) {
      idx = i - 1;
      mark();
    }
  }
}
function onEnd() {
  if (!part || !playing) return;
  pauseAudio();
  part.ended = true;
  draw(1);
  if (screenName !== "practice") return;
  if (level === 0) {
    study.listen++;
    q("#times").textContent = study.listen;
    practiceDay();
  }
  if (loop) {
    startAudio();
    return;
  }
  if (level === 3 && mode === "one" && waitGap && idx < rows.length - 1) {
    let p = part;
    let info = q("#gap-info");
    if (info) info.textContent = "轮到你读了，稍后播放下一句。";
    repeatTimer = setTimeout(
      () => {
        if (p === part && waitGap && !dialog.open) {
          single(idx + 1);
        }
      },
      Math.min((part.duration * 1000) / speed, 12000),
    );
  }
}
// Keep at most one decoded upload. A new selection invalidates pending work.
let decodedFile, decodedAudio;
function uploadedAudio(file) {
  if (decodedFile !== file) {
    decodedFile = file;
    decodedAudio = decode(file).catch((error) => {
      if (decodedFile === file) decodedFile = null;
      throw error;
    });
  }
  return decodedAudio;
}
// Give the media element only the requested samples, even on browsers
// that ignore a seek while opening a new resource.
function wavClip(buffer, from, to) {
  const rate = buffer.sampleRate;
  const tracks = Array.from(
    { length: Math.min(2, buffer.numberOfChannels || 1) },
    (_, n) => buffer.getChannelData(n),
  );
  const begin = Math.max(0, Math.round(from * rate));
  const end = Math.min(tracks[0].length, Math.round(to * rate));
  if (end <= begin) throw Error("请检查这句的音频起止时间。");
  const stride = tracks.length * 2,
    bytes = (end - begin) * stride;
  const data = new DataView(new ArrayBuffer(44 + bytes));
  const label = (offset, str) => {
    for (let i = 0; i < str.length; i++)
      data.setUint8(offset + i, str.charCodeAt(i));
  };
  label(0, "RIFF");
  data.setUint32(4, 36 + bytes, true);
  label(8, "WAVEfmt ");
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, tracks.length, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * stride, true);
  data.setUint16(32, stride, true);
  data.setUint16(34, 16, true);
  label(36, "data");
  data.setUint32(40, bytes, true);
  for (let i = begin, offset = 44; i < end; i++) {
    for (const track of tracks) {
      const sample = Math.round(track[i] * 32768);
      data.setInt16(offset, Math.max(-32768, Math.min(32767, sample)), true);
      offset += 2;
    }
  }
  return new Blob([data.buffer], { type: "audio/wav" });
}
function configure(t, i = -1) {
  stop();
  const cuts = t[5],
    current = (part = {
      duration: i < 0 ? cuts.at(-1) : cuts[i + 1] - cuts[i],
      i,
      ended: false,
      loading: false,
      offset: 0,
    });
  current.reader = practiceReader(t,i,current.duration);
  current.useDevice = !!current.reader && (q("#voiceSource")?.value === "device" ||
    (!q("#voiceSource") && (isAutoRead(t) ? (state.localVoice ?? usVoices(true).length>0) : state.publicVoice)));
  audio.preservesPitch = true;
  audio.onplaying = () => {
    if (
      current === part &&
      screenName === "practice" &&
      t === book &&
      !study.practiced
    ) {
      study.practiced = true;
      persist();
    }
  };
  audio.preload = "auto";
  audio.onended = () => {
    if (current === part && !current.useDevice) onEnd();
  };
  audio.onerror = () => {
    if (current === part && !current.useDevice) {
      pauseAudio();
      say("音频无法播放，请检查文件或重新加载页面。");
    }
  };
  draw(0);
  if (i >= 0 && t[4]) {
    current.loading = true;
    uploadedAudio(t[4])
      .then((buffer) => {
        if (current !== part) return;
        const clip = wavClip(buffer, cuts[i], cuts[i + 1]);
        audio.src = obj = URL.createObjectURL(clip);
        current.loading = false;
        if (current.offset) audio.currentTime = current.offset;
        if (playing) startAudio();
      })
      .catch((error) => {
        if (current !== part) return;
        pauseAudio();
        current.loading = false;
        current.retry = () => configure(t, i);
        say(error.message);
      });
    return;
  }
  if (i >= 0) audio.src = voiceFile(`audio/clips/${t[3]}-${i}.mp3`);
  else
    audio.src = t[4] ? (obj = URL.createObjectURL(t[4])) : voiceFile(`audio/${t[3]}.mp3`);
  audio.playbackRate = speed;
}
function seekTo(seconds) {
  part.ended = false;
  const time = Math.max(0, Math.min(part.duration, seconds));
  if (part.useDevice) {
    part.offset=time;
    if(playing && !part.loading)readPractice(part);
  } else if (part.loading) part.offset = time;
  else audio.currentTime = time;
  draw(time / part.duration);
}
function startAudio() {
  if (!part) return;
  if (part.retry) part.retry();
  clearTimeout(repeatTimer);
  clearInterval(clock);
  playing = true;
  mark();
  if (q("#gap-info")) q("#gap-info").textContent = "";
  if (part.loading) return;
  if (part.useDevice) {
    if(part.ended || part.offset >= part.duration-.02) part.offset=0;
    part.ended=false;
    readPractice(part);
    return;
  }
  if (part.ended || audio.currentTime >= part.duration - 0.02) seekTo(0);
  audio.playbackRate = speed;
  const p = part;
  audio.play().catch((e) => {
    if (e.name !== "AbortError" && part === p) {
      pauseAudio();
      say("无法播放音频，请点播放重试。");
    }
  });
  // Native ended is authoritative. The timer only paints the progress bar.
  clock = setInterval(() => draw(), 40);
}
function speak(t, i) {
  configure(t, i);
  startAudio();
}
function single(i) {
  idx = i;
  mode = "one";
  render(false);
  startAudio();
}
const rates = [0.8, 1, 1.25, 1.5],
  showSpeed = (n) => (n === 1 ? "1.0" : n) + "×";
function setSpeed(n) {
  speed = n;
  if (part?.useDevice && playing) readPractice(part);
  audio.playbackRate = speed;
  all('[data-do^="speed:"]').forEach((el) =>
    el.classList.toggle("chosen", +el.dataset.do.split(":")[1] === speed),
  );
}
function player() {
  const i = level === 1 ? study.n : level === 3 && mode === "one" ? idx : -1;
  let cuts = book[5],
    start = i < 0 ? 0 : cuts[i],
    end = i < 0 ? cuts.at(-1) : cuts[i + 1],
    total = cuts.at(-1);
  let peaks = book[7] || [],
    l = peaks.length;
  peaks = peaks.slice(
    Math.floor((l * start) / total),
    Math.ceil((l * end) / total),
  );
  let max = Math.max(...peaks, 1e-6),
    n = innerWidth < 600 ? 72 : 164;
  let bars = Array.from({ length: n }, (_, j) => {
    let from = Math.floor((j * peaks.length) / n),
      to = Math.max(from + 1, Math.floor(((j + 1) * peaks.length) / n));
    let v = peaks.slice(from, to),
      a = v.reduce((x, y) => x + y, 0) / (v.length || 1);
    return `<i style="height:${Math.round(7 + 93 * (a / max) ** 0.84)}%"></i>`;
  }).join("");
  const voice = book[4] && !isAutoRead(book) ? "" : voiceOptions(isAutoRead(book));
  const wave = `<div class="wavewrap"><span id="elapsed">00:00</span><div id="wave"><div class="bars">${bars}</div><div class="bars colored">${bars}</div><input type="range" id="seek" aria-label="播放进度" min="0" max="1000" value="0"></div><span>${statTime(Math.round(end - start))}</span></div>`;
  const rate = `<label class="speed"><select id="et-speed" aria-label="播放速度">${rates.map((n) => `<option value="${n}" ${speed === n ? "selected" : ""}>${showSpeed(n)}</option>`).join("")}</select>${icon("chevron-down", 16)}</label>`;
  const play = tool("play", "play", "播放", "bigplay"),
    loopClass = "loop " + (loop ? "on" : ""),
    skip = (s, label) =>
      `<button data-do="skip:${s}" aria-label="${label} 5 秒" class="skip">${icon(s < 0 ? "rotate-ccw" : "rotate-cw", 29)}<span>5</span></button>`;
  if (level === 0)
    return `${voice}${wave}<div class="transport">${rate}<div class="trio">${skip(-5, "后退")}${play}${skip(5, "前进")}</div><button class="${loopClass}" data-do="loop" aria-label="循环播放" aria-pressed="${loop}">${icon("repeat")}循环播放</button></div>`;
  return `${voice}<div class="mini">${play}${tool("again", "rotate-ccw", i >= 0 ? "重听本句" : "从头播放")}${wave}${level === 1 ? rate : ""}${tool("loop", i >= 0 ? "repeat-1" : "repeat", "循环播放", "round " + loopClass)}</div>`;
}
function practiceUI() {
  let n = study.n;
  if (level === 1)
    return n >= rows.length
      ? `<div class="center"><h2>全部 ${rows.length} 句听写正确！</h2><div class="row end">${btn("repeat", "重练听写")}${btn("go:2", "学习语法", "primary")}</div></div>`
      : `${heading("逐句听写", "听完这一句，再写下你听到的内容。", `<span class="pill">第 ${n + 1} / ${rows.length} 句</span>`)}${player()}<textarea rows="3" placeholder="写下你听到的英文句子…" aria-label="听写" spellcheck="false" autocorrect="off" autocapitalize="off" id="dict" maxlength="1500">${esc(study.text)}</textarea><div class="between">${button("one", "提示原句", "lightbulb", "text")}${button("all", "查看原文", "file-text", "text")}</div><div id="hint" hidden></div><div id="feedback" role="status"></div><div class="between end"><small>忽略大小写和标点</small>${button("check", "检查答案", "check", "primary")}</div>`;
  if (level === 2) {
    if (quiz) {
      if (quizI === 5)
        return `<h2>答对了 ${right} / 5 题</h2><p>${right === 5 ? "已解锁跟读。" : "答对全部五道题就能过关。"}</p>${grammarLink()}<div class="row end">${btn("notes", "回顾语法")}${right === 5 ? btn("go:3", "开始跟读", "primary") : btn("quiz", "再来一轮", "primary")}</div>`;
      return challengeView();
    }
    return (
      `<div class="between"><h2>语法拆解</h2>${btn("quiz", "记住了，去闯关", "primary")}</div><p>${book[4] ? "按规则自动分析，复杂句、词性和短语可能有误。" : "点句子展开解析，点单词查词。闯关时会用新例句考同一语法点。"}</p>${grammarLink()}` +
      rows
        .map(
          ([s, zh, why, phrase, , tags], i) =>
            `${i === 0 || (i === Math.ceil(rows.length / 2) && !book[6]) || book[6]?.includes(i) ? `<h4>第 ${book[6] ? book[6].filter((x) => x <= i).length + 1 : i ? 2 : 1} 段</h4>` : ""}<details ${i ? "" : "open"}><summary>${i + 1}. ${englishLine(i)}</summary>${chineseLine(i)}<div>${esc(why)}</div><h4>${esc(phrase)}</h4><div class="terms">${(
              s.match(/[\p{L}\d’']+/gu) || []
            )
              .filter((w) => clean(w).length)
              .map((w, j) =>
                lexButton(w, i, j, undefined, pos[tags[j]] || "待判断"),
              )
              .join("")}</div></details>`,
        )
        .join("") +
      `<div class="row end">${btn("quiz", "记住了，挑战 5 题", "primary")}</div>`
    );
  }
  if (level === 3) return shadow();
  return readingView();
}
function dictation() {
  let input = q("#dict"),
    i = study.n;
  if (!clean(input.value).length) return say("请先写下听到的词。");
  let r = compare(rows[i][0], input.value);
  if (!r.correct) {
    for (let w of new Set(r.lost)) {
      let existing = state.words.find(
        (t) => t.w === w && t.id === id && t.i === i,
      );

      if (!existing) {
        existing = { id, i, w };
        state.words.unshift(existing);
      }
      missed(existing);
    }
    header();
    q("#feedback").innerHTML =
      `<p>听对 ${r.n} / ${clean(rows[i][0]).length} 个词。补上空缺，去掉多余词。</p><div class="errorwords">${r.html}</div>`;
    practiceDay();
    input.focus();
    return;
  }
  celebrate();
  study.n++;
  study.text = "";
  if (study.n === rows.length) study.max = Math.max(2, study.max);
  practiceDay();
  render();
  if (study.n < rows.length) {
    if (state.sound === false) startAudio();
    else repeatTimer = setTimeout(startAudio, 275);
    q("#dict").focus({ preventScroll: true });
  }
}

function heading(t, s, right = "") {
  return `<div class="heading"><div><h2>${t}</h2><p>${s}</p></div>${right}</div>`;
}
function shadow() {
  return (
    heading(
      "变速跟读",
      "点喇叭播放单句，也可以播放全文同步跟读。",
      button("go:4", "进入朗读", "mic", "primary"),
    ) +
    `<div class="between modes"><div class="tabs">${rates.map((n) => btn("speed:" + n, showSpeed(n), speed === n ? "chosen" : "")).join("")}</div><div class="tabs">${btn("mode:full", "全文", mode === "full" ? "chosen" : "")}${btn("mode:one", "逐句", mode === "one" ? "chosen" : "")}</div></div>${player()}
  ${mode === "one" ? `<label class="opt"><input type="checkbox" id="wait" ${waitGap ? "checked" : ""}> 留出跟读时间后自动播放下一句</label><small id="gap-info"></small>` : ""}
  ${textTools()}<div class="sentences">${rows.map(([s], i) => '<div class="sent">' + tool("line:" + i, "volume-2", "播放第 " + (i + 1) + " 句") + bilingual(i) + "</div>").join("")}</div><div class="row end">${button("go:4", "进入朗读", "mic", "primary")}</div>`
  );
}
function vocab() {
  const todo = dueWords(),
    list = validWords().filter(
      (w) =>
        view === "all" ||
        (view === "due"
          ? due(w)
          : view === "done"
            ? w.done
            : !w.done && !due(w)),
    );
  return `<div class="between page-title"><h1>错词本</h1>${list.length?copyTools("vocab",false):""}${todo.length ? button("daily", "开始今日复习", "calendar-check", "primary") : ""}</div>
  ${grammarLink()}<p>听写错词会在次日进入挑战。连续答对后，再隔 2 天、4 天复习，第三次答对就算掌握。</p>
  <div class="tabs filters">${[
    ["all", "全部"],
    ["due", "今日复习 " + todo.length],
    ["future", "待巩固"],
    ["done", "已掌握"],
  ]
    .map(([v, s]) => btn("view:" + v, s, view === v ? "chosen" : ""))
    .join("")}</div>
  <section class="workspace vocabulary">${list.length ? list.map((w) => `<div class="word between"><div><h3>${studyText(w.w)}</h3><small>${esc(bookFor(w.id)[0])} · 第 ${w.i + 1} 句 · 错 ${w.n} 次</small><small class="nextdate">${w.done ? "已掌握" : due(w) ? "今天复习" : "下次复习 " + esc(w.next)}　${w.rank} / 3</small></div>${button("review:" + state.words.indexOf(w), due(w) ? "复习" : "练一遍", "volume-2")}</div>`).join("") : `<div class="center">${icon("notebook-text", 44)}<h3>${view === "all" ? "听写时漏掉或拼错的词会出现在这里" : view === "due" ? "今天没有待复习的词" : "这里暂时没有单词"}</h3>${button("practice", "回到闯关", "gamepad-2", "primary")}</div>`}</section>`;
}
function beginReview(w, fromDaily = false) {
  stop();
  screenName = "review";
  header();
  daily = fromDaily;
  review = w;
  attempted = disclosed = false;
  const t = bookFor(w.id),
    s = t[2][w.i][0].replace(/[\p{L}\d’']+/gu, (x) =>
      clean(x)[0] === w.w ? "____" : x,
    );
  screen.innerHTML = `<section class="workspace review">${heading(daily ? "今日复习" : "错词练习", "听原句，补上缺少的单词。", daily ? `<span class="pill">还剩 ${challenge.length} 个</span>` : btn("vocab", "返回错词本", "text"))}
  <h3>${esc(s)}</h3>${button("rplay", "重听原句", "volume-2", "text")}
  <input aria-label="缺少的单词" placeholder="输入听到的单词" id="blank" autocomplete="off" spellcheck="false" autocapitalize="off">
  <div id="fb" role="status"></div><div class="between end" id="reviewActions">${button("reveal", "查看单词", "eye", "text")}${button("verify", "检查答案", "check", "primary")}</div></section>`;
  syncButtons();
  speak(t, w.i);
}
function verify() {
  let r = review,
    word = clean(q("#blank").value).join(" ");
  if (!word) return say("请先填写一个单词。");
  if (word !== r.w) {
    if (!attempted) missed(r);
    attempted = true;
    persist();
    header();
    q("#fb").textContent = "再听一遍，注意拼写。";
    q("#blank").focus();
    return;
  }
  celebrate();
  if (disclosed || attempted) {
    r.rank = 0;
    r.done = false;
    r.next = today(1);
  } else remember(r);
  let msg = r.done ? "已掌握！" : "下次复习在 " + r.next + "。";
  if (daily) challenge.shift();
  q("#blank").disabled = true;
  q("#fb").textContent = "拼写正确！" + msg;
  q("#reviewActions").innerHTML =
    btn("vocab", "回到错词本", "text") +
    (daily && challenge.length
      ? btn("dailyNext", "下一个", "primary")
      : btn("practice", daily ? "完成今日复习" : "回到闯关", "primary"));
  practiceDay();
  header();
}
function render(up = true) {
  focusedAudio?.leave();
  office.leave();
  activeNews?.pause();
  activeNews=null;
  q("#broadcast")?.pause();
  wordAudio.pause();
  closeMic();
  stop();
  notify.textContent = "";
  header();
  if (scoreURL) {
    URL.revokeObjectURL(scoreURL);
    scoreURL = null;
  }
  if (screenName === "practice") {
    let panel =
      level === 0
        ? `<section class="workspace listen">${heading("全文盲听", "先不看原文，试着听懂文章大意。", `<span class="pill">${icon("headphones", 17)}已听 <b id="times">${study.listen}</b> 遍</span>`)}${player()}</section><div class="row next">${button("go:1", "进入听写", "pencil-line", "primary")}</div>`
        : `<section class="workspace level${level}">${practiceUI()}</section>`;
    screen.innerHTML = banner() + panel + '</div></div>' + (officialState?'':testBar()) + journalShelf();
    if (level < 2) screen.querySelector(".column").insertAdjacentHTML("beforeend",btn("news",newsTeaser(),"brief"));
    getEdition();
    if (level === 4) bindMic();
    if (level === 1) idx = study.n;
    if (level === 0 || (level === 1 && idx < rows.length) || level === 3)
      configure(
        book,
        level === 1 || (level === 3 && mode === "one") ? idx : -1,
      );
    mark();
  } else if(screenName==="podcast") office.show();
  else if(screenName==="videos") showVideos();
  else if(screenName==="news"){ showNews(); getEdition(); } else if (screenName === "shelf") screen.innerHTML = showShelf();
  else if (screenName === "vocab") screen.innerHTML = vocab();
  else if (screenName === "import") {
    getEnglish().catch(() => {});
    screen.innerHTML = `<section class="workspace form">${heading("导入素材", "可直接选视频或音频，也可以只粘贴英文。缺少的中文会自动补齐。", btn("shelf", "返回素材库", "text"))}
    <label>标题<input id="title" maxlength="76" placeholder="我的短文"></label>
    <label>英文原文或 TXT 文件（有音视频时可留空）<input type="file" id="txt" accept=".txt,text/plain"></label>
    <textarea rows="5" id="body" aria-label="英文原文" maxlength="14000" placeholder="粘贴至少 5 个英文单词，段落间空一行。留空则从音视频提取。"></textarea>
    <label>中文译文（选填，每句一行）</label>
    <textarea rows="3" id="zhBody" aria-label="中文译文" placeholder="每句一行，空行将自动翻译，保留已填译文。"></textarea>
    <label>音频或视频（选填）<input type="file" id="audio" accept="audio/*,video/*,.m4a,.mp3,.wav,.mp4,.mov,.webm"></label>
    <small>支持浏览器能解码的音频（45 MB 以内）和视频（100 MB 以内），时长不超过 10 分钟。素材和录音仅在当前浏览器处理。首次转写约需下载 45 MB，首次翻译最多约 57 MB。</small><div class="between mediaRow"><span role="status" id="mediaNote"></span>${btn("clearFile", "清除文件", "text")}</div><small id="mediaError" role="alert"></small><div class="row end">${button("align", "自动分句并试听", "audio-lines", "primary")}</div></section>`;
  }
  syncButtons();
  if (up) window.scrollTo(0, 0);
}
async function saveImported() {
  cuts();
  all(".zhCut").forEach((input, i) => (draft[2][i][1] = input.value.trim()));
  stop();
  if (!db) throw Error("当前浏览器无法保存音频。请允许网站数据存储，再重试。");
  await new Promise((ok, no) => {
    let tx = db.transaction("books", "readwrite");
    tx.objectStore("books").put(draft, draft[3]);
    tx.oncomplete = ok;
    tx.onabort = tx.onerror = () => no(Error("保存失败，请检查剩余存储空间。"));
  });
  customs.push(draft);
  select(draft[3]);
  screenName = "practice";
  render();
  persist();
  say("新素材已保存。");
}
async function removeImported(n) {
  if (!db || !customs.some((t) => t[3] === n)) return;
  await new Promise((ok, no) => {
    let tx = db.transaction("books", "readwrite");
    tx.objectStore("books").delete(n);
    tx.oncomplete = ok;
    tx.onabort = tx.onerror = () => no(Error("删除失败。"));
  });
  customs = customs.filter((t) => t[3] !== n);
  state.words = state.words.filter((w) => w.id !== n);
  delete state.records[n];
  if (id === n) select(0);
  persist();
  render();
}
async function decode(file, limit = 45e6) {
  if (!file || file.size > limit) throw Error("请选择小于 45 MB 的音频。");
  let ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const raw = file.arrayBuffer ? await file.arrayBuffer() : await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
    return await ctx.decodeAudioData(raw);
  } catch {
    throw Error("音频无法解码，请换用支持音频的浏览器或 MP3、WAV 文件。");
  } finally {
    if (ctx) ctx.close().catch(() => {});
  }
}
async function importData() {
  const audio = q("#audio").files[0],
    name = q("#title").value.trim() || audio?.name?.split(".")[0] || "我的短文";
  let body = q("#body").value.trim(),
    detected,
    prepared,
    origin = "";
  const show = (msg) => (q("#mediaNote").textContent = msg);
  if (!body && audio) {
    prepared = await prepareMedia(audio, []);
    if (prepared.buf.duration > 600) throw Error("音视频不能超过 10 分钟。");
    let cues = [];
    if (isVideo(audio)) {
      show("正在查找英文字幕…");
      cues = await embeddedEnglish(audio).catch(() => []);
    }
    const captions = cues.length > 0;
    if (!captions) {
      try {
        cues = await transcribeEnglish(await pcm16(prepared.buf), show);
      } catch (e) {
        throw Error(
          "英文识别未完成。请检查网络后重试，或在原文框粘贴英文。" + e.message,
        );
      }
    }
    if (!cues.length) throw Error("没有识别出英文，请检查音轨或填写英文原文。");
    detected = timedLines(cues, captions, prepared.buf.duration);
    body = detected.lines.join("\n\n");
    q("#body").value = body;
    origin = captions
      ? "已读取英文字幕。"
      : "英文由音轨自动转写，请试听并核对。";
  }
  if (
    !/[A-Za-z]/.test(body) ||
    (!detected && clean(body).length < 5) ||
    body.length > 14000
  )
    throw Error("请检查英文原文，手动输入至少五个单词，最多 14000 个字符。");
  await getEnglish();
  const texts = [],
    breaks = [];
  for (let para of body.split(/\r?\n\s*\r?\n/)) {
    if (texts.length && (!detected || texts.length % 4 === 0))
      breaks.push(texts.length);
    let items = detected
      ? [para]
      : typeof Intl.Segmenter === "function"
        ? [
            ...new Intl.Segmenter("en", { granularity: "sentence" }).segment(
              para,
            ),
          ].map((x) => x.segment)
        : para.match(/[^.!?\n]+[.!?]*/g) || [];
    for (let t of items) if (clean(t).length) texts.push(auto(t.trim()));
  }
  if (
    texts.length > 180 ||
    texts.some((t) => t[0].length > 1200) ||
    questions(texts).length !== 5
  )
    throw Error(
      "请使用 180 句以内的短文，包含至少五个不同英文单词，并用句号断句。",
    );
  const zh = q("#zhBody")
    .value.trimEnd()
    .split(/\r?\n/)
    .map((x) => x.trim());
  if (zh.length > texts.length)
    throw Error("译文行数超过英文句数，请按一句一行调整。");
  texts.forEach((r, i) => (r[1] = zh[i] || ""));
  const { buf, file, boundaries } =
    prepared || (await prepareMedia(audio, texts));
  const timecodes =
    detected?.cuts?.length === texts.length + 1 ? detected.cuts : boundaries;
  generatedDraft = !audio;
  if (buf.duration > 600 || buf.duration < texts.length * 0.2)
    throw Error("音频超过 10 分钟或每句太短。");
  draft = [
    name,
    "我的素材",
    texts,
    "u" + Date.now(),
    file,
    timecodes || split(buf, texts),
    breaks,
    waveform(buf),
    null, generatedDraft ? "generated" : "original",
  ];
  const missing = texts.filter((r) => !r[1]);
  let notice = "";
  if (missing.length) {
    try {
      const values = await translateLines(
        missing.map((r) => r[0]),
        show,
      );
      missing.forEach((r, i) => (r[1] = values[i] || ""));
      const n = missing.filter((r) => r[1]).length;
      notice =
        "已自动补齐 " +
        n +
        " 句中文，请核对译文。" +
        (n < missing.length ? "部分译文缺失，可重试。" : "");
    } catch (e) {
      notice = "中文翻译未完成，请检查网络后点「补齐中文」重试。" + e.message;
    }
  }
  window.scrollTo(0, 0);
  screen.innerHTML =
    `<section class="workspace"><h2>校对分句</h2>${copyTools("draft")}<p>${origin}${generatedDraft ? "已按句生成美式英语配音。" : timecodes ? "已按时间戳切分音频。" : "已根据停顿估算切分位置。"}调整结束时间会同时改变下一句的起点。</p><div class="translationBar"><small role="status" id="translationStatus">${esc(notice)}</small>${button("translateAll", "补齐中文", "book-open", "soft")}</div>` +
    texts
      .map(
        (r, i) =>
          `<div class="entry"><p>${i + 1}. ${studyText(r[0],r[1])}</p><input class="zhCut" aria-label="第 ${i + 1} 句中文译文" maxlength="1600" placeholder="补充中文译文（选填）" value="${esc(r[1])}"><div class="between">${btn("preview:" + i, "试听")}<label>结束（秒）<input class="cut" type="number" step=".01" value="${draft[5][i + 1].toFixed(2)}" ${i === texts.length - 1 ? "disabled" : ""}></label></div></div>`,
      )
      .join("") +
    `<small role="status" id="timingError"></small><div class="row">${btn("adjust", "返回修改")}${btn("keep", "保存并开始", "primary")}</div></section>`;
}
function cuts() {
  let times = [0, ...all(".cut").map((i) => i.valueAsNumber)];
  times[times.length - 1] = draft[5].at(-1);
  if (
    times.some(
      (v, i) => !Number.isFinite(v) || (i > 0 && v - times[i - 1] < 0.08),
    )
  )
    throw Error("各句结束时间需要依次增加。");
  draft[5] = times;
}
function waveform(buf) {
  const a = buf.getChannelData(0),
    n = 1000;
  return Array.from({ length: n }, (_, i) => {
    let start = Math.floor((i * a.length) / n),
      end = Math.floor(((i + 1) * a.length) / n),
      p = 0;
    for (let j = start; j < end; j += 3) p += a[j] ** 2;
    return Math.sqrt((3 * p) / (end - start));
  });
}

function action(el) {
  let [a, v] = el.dataset.do.split(":"),
    n = Number(v);
  if (el.disabled) return;
  if (working) return say("正在处理，请稍候。");
  if (micController?.active && !["close", "hide"].includes(a))
    return say("请先结束录音。");
  if(a==="reloadNews"){getEdition(true);return;}
  if (extraAction(a, v)) return;
  if (["shelf", "practice", "vocab", "import","news","podcast","videos"].includes(a)) {
    screenName = a;
    if (a==="videos" || location.hash==="#videos" || a==="news" || a==="podcast" || location.hash==="#news" || newsDate() || office.route()!==null)
      history.replaceState(null,"",location.pathname+location.search+(a==="videos"?"#videos":a==="news"?"#news":a==="podcast"?"#podcast":""));
    if (a === "shelf") {
      section = "all";
      progressFilter = "any";
      scene = query = "";
      limit = 12;
    }
    loop = false;
    view = "all";
    filter = "全部";
    render();
    return;
  }
  if (shelfAction(a, v, el)) return;
  switch (a) {
    case "previewDays":
      q("#streakArea").innerHTML = calendar(n);
      break;
    case "toggleZh":
      toggleChinese();
      break;
    case "lookup":
      lookup(v);
      break;
    case "translateAll":
      translateMissing(el);
      break;
    case "translate":
      translationEditor(n);
      break;
    case "device":
      return devicePanel();
    case "pick":
      select(v.startsWith("u") ? v : n);
      screenName = "practice";
      if (study.done) level = study.s = 0;
      persist();
      render();
      break;
    case "stats":
      stats();
      break;
    case "close":
      dialog.close();
      break;
    case "view":
      view = v;
      render(false);
      break;
    case "go":
    case "step":
      if (
        !officialState &&
        n > study.max &&
        !((level === 0 && n === 1) || (level === 3 && n === 4))
      )
        return say(
          "请先完成第 " + (study.max + 1) + " 关「" + steps[study.max] + "」。",
        );
      if (n === level) return;
      if (!officialState) study.max = Math.max(study.max, n);
      level = study.s = n;
      idx = 0;
      loop = false;
      hidden = false;
      mode = "full";
      quiz = null;
      persist();
      render();
      if (level === 1 && study.n < rows.length) startAudio();
      break;
    case "play":
      if (playing) pauseAudio();
      else startAudio();
      break;
    case "again":
      pauseAudio();
      seekTo(0);
      startAudio();
      break;
    case "skip":
      seekTo(playbackPosition() + n);
      break;
    case "loop":
      loop = !loop;
      el.classList.toggle("on", loop);
      el.setAttribute("aria-pressed", String(loop));
      if (loop && q("#wait")) {
        waitGap = q("#wait").checked = false;
        clearTimeout(repeatTimer);
      }
      say(loop ? "已开启循环播放" : "已关闭循环播放");
      break;
    case "one": {
      let hint = q("#hint");
      hint.hidden = !hint.hidden;
      hint.innerHTML = hint.hidden ? "" : textTools() + bilingual(study.n);
      el.innerHTML =
        icon("lightbulb") + (hint.hidden ? "提示原句" : "收起原句");
      break;
    }
    case "all":
      popup("文章原文", copyTools("book") + '<div class="passage">' + full() + "</div>");
      break;
    case "check":
      dictation();
      break;
    case "repeat":
      study.n = 0;
      study.text = "";
      persist();
      render();
      break;
    case "quiz":
      quiz = questions(rows);
      quizI = right = 0;
      chosen = null;
      render();
      break;
    case "notes":
      quiz = null;
      render();
      break;
    case "answer":
      if (chosen !== null) return;
      chosen = n;
      trackQuestion(quiz[quizI], n);
      if (quiz[quizI][2][chosen] === quiz[quizI][1]) {
        right++;
        celebrate();
      }
      practiceDay();
      render(false);
      break;
    case "nextq":
      quizI++;
      chosen = null;
      if (right === 5) {
        study.max = Math.max(3, study.max);
        persist();
      }
      render();
      break;
    case "mode":
      mode = v;
      if (mode === "full") idx = 0;
      render(false);
      break;
    case "line":
      single(n);
      break;
    case "speed":
      setSpeed(n);
      break;
    case "hide":
      hidden = !hidden;
      el.innerHTML =
        icon(hidden ? "eye" : "eye-off") + (hidden ? "显示原文" : "隐藏原文");
      q("#read").innerHTML = hidden ? "试试脱稿背诵吧。" : full();
      break;
    case "daily":
      challenge = shuf(dueWords());
      if (challenge.length) beginReview(challenge[0], true);
      else render();
      break;
    case "dailyNext":
      beginReview(challenge[0], true);
      break;
    case "review":
      beginReview(state.words[n]);
      break;
    case "rplay":
      speak(bookFor(review.id), review.i);
      break;
    case "reveal":
      disclosed = true;
      q("#fb").textContent = review.w;
      break;
    case "verify":
      verify();
      break;
    case "align":
      stop();
      el.disabled = true;
      el.textContent = "正在分句…";
      q("#mediaError").textContent = "";
      all(".form input,.form textarea").forEach((x) => (x.disabled = true));
      busy(
        importData().catch((e) => {
          if (q("#mediaError")) q("#mediaError").textContent = e.message;
          throw e;
        }),
      ).finally(() => {
        all(".form input,.form textarea").forEach((x) => (x.disabled = false));
        syncButtons();
      });
      break;
    case "preview":
      cuts();
      speak(draft, n);
      break;
    case "adjust": {
      const translated = all(".zhCut")
        .map((input) => input.value.trim())
        .join("\n");
      render();
      q("#body").value = draft[2]
        .map((r, i) => (draft[6].includes(i) ? "\n\n" : "") + r[0])
        .join(" ");

      q("#title").value = draft[0];
      q("#zhBody").value = translated;
      try {
        let dt = new DataTransfer();
        if (!generatedDraft) dt.items.add(draft[4]);
        q("#audio").files = dt.files;
      } catch {}
      syncButtons();
      break;
    }
    case "keep":
      if (q('[data-do="translateAll"]')?.getAttribute("aria-busy") === "true")
        return say("请等译文处理完成后保存。");
      busy(saveImported());
      break;
    case "remove":
      popup(
        "删除素材",
        `<p>删除《${esc(bookFor(v)[0])}》和它的录音、错词及练习进度吗？</p><div class="row end">${btn("close", "取消")}${btn("delete:" + v, "确认删除", "bad")}</div>`,
      );
      break;
    case "delete":
      dialog.close();
      busy(removeImported(v));
      break;
    case "micTest":
      micTest();
      break;
    case "offline":
      busy(downloadPractice());
      break;
  }
}
async function busy(promise) {
  working = true;
  try {
    return await promise;
  } catch (e) {
    say(
      e.name === "NotAllowedError"
        ? "麦克风权限不可用，请选择已有录音。"
        : e.message,
    );
  } finally {
    working = false;
    syncButtons();
  }
}
root.addEventListener("click", (e) => {
  let el = e.target.closest("button[data-do]");
  if (el?.classList.contains("lookup")) e.preventDefault();
  if (!el && e.target.closest(".sent"))
    el = e.target.closest(".sent").querySelector("button[data-do]");
  if (el)
    try {
      action(el);
    } catch (err) {
      say(err.message);
    }
});
root.addEventListener("keydown", (e) => {
  if (e.isComposing || dialog.open || wordBox.open) return;
  if (e.key === "Enter" && e.target.id === "dict" && !e.shiftKey) {
    e.preventDefault();
    q("[data-do=check]")?.click();
  }
  if (e.key === "Enter" && e.target.id === "blank") {
    e.preventDefault();
    q("[data-do=verify]")?.click();
  }
  if (e.code === "Space" && e.target === root && q(".bigplay")) {
    e.preventDefault();
    q(".bigplay").click();
  }
});
root.addEventListener("input", (e) => {
  if (e.target.matches("input:not([type=range]),textarea")) syncButtons();
  if (e.target.id === "body") q("#mediaError").textContent = "";
  if (e.target.id === "dict") {
    study.text = e.target.value;
    persist();
  }
  if (e.target.id === "seek" && part) {
    seekTo((Number(e.target.value) / 1000) * part.duration);
  }
});
root.addEventListener("change", async (e) => {
  let el = e.target;
  if (el.id === "audio") {
    q("#mediaError").textContent = "";
    syncButtons();
  }
  if (el.id === "successSounds") {
    state.sound = el.checked;
    persist();
  }
  if (el.id === "voiceSource" && part?.reader) {
    const resume=playing, at=playbackPosition();
    pauseAudio();
    rememberVoice(el);
    part.useDevice = el.value==="device";
    seekTo(at);
    if(resume)startAudio();
  }
  if (el.id === "et-speed") setSpeed(+el.value);
  if (el.id === "wait") {
    waitGap = el.checked;
    if (waitGap && loop) q(".loop").click();
    if (!waitGap) clearTimeout(repeatTimer);
  }
  if (el.id === "txt" && el.files[0]) {
    if (el.files[0].size > 60000) return say("请选择更小的 TXT 文件。");
    q("#body").value = await el.files[0].text();
    syncButtons();
  }
  if (el.id === "uploadTake" && el.files[0] && !working) {
    if (micController?.active) {
      el.value = "";
      return say("请先结束录音。");
    }
    busy(grade(el.files[0]));
    el.value = "";
  }
});
window.addEventListener("pagehide", () => {
  pauseAudio();
  closeMic();
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) render();
});
dialog.addEventListener("close", () => {
  if (dialog.querySelector(".micpanel")) {
    closeMic();
    dialog.innerHTML = "";
    if (screenName === "practice" && level === 4) bindMic();
  }
});
let knownDay = today();
document.addEventListener("visibilitychange", () => {
  if (document.hidden || today() === knownDay) return;
  knownDay = today();
  header();
  if (
    screenName === "vocab" ||
    (screenName === "practice" && level === 0 && !playing)
  )
    render(false);
});
const preferred = state.book;
select(preferred);
function linkedSection() {
  if(location.hash==="#videos") return "videos";
  if (location.hash === "#news" || newsDate()) return "news";
  if (office.route() !== null) return "podcast";
  return null;
}
screenName = linkedSection() || screenName;
render();
window.addEventListener("hashchange", () => {
  const target = linkedSection();
  if (!target || working || micController?.active || dialog.open) return;
  screenName = target;
  loop = false;
  render();
});
try {
  let req = indexedDB.open("echo.trail.articles", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("books");
  req.onsuccess = () => {
    db = req.result;
    let list = db.transaction("books").objectStore("books").getAll();
    list.onsuccess = () => {
      customs = list.result;
      if (
        typeof preferred === "string" &&
        bookFor(preferred) &&
        ["practice","news","podcast"].includes(screenName) &&
        id === 0 &&
        !playing
      ) {
        select(preferred);
        if(screenName==="practice") render();
      } else if (
        customs.length &&
        ["shelf", "vocab", "practice"].includes(screenName) &&
        !playing
      )
        render(false);
    };
  };
} catch {}
