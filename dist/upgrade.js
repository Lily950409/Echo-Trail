"use strict";
let officialState = null,
  generatedDraft = false,
  monthOffset = 0,
  simulatedDays = 0;
function testBar() {
  return officialState
    ? `<div class="testing between"><small>测试中 · 任选关卡，不保存练习记录</small><div class="row">${btn("sandbox", "退出测试", "text")}${level < 4 ? btn("step:" + (level + 1), "下一关 →", "primary") : ""}</div></div>`
    : `<div class="testLink">${btn("shareSite", "分享网站", "text")}${btn("sandbox", "测试通道 ↗", "text")}</div>`;
}
function switchSandbox() {
  if (officialState) {
    state = officialState;
    officialState = null;
    select(state.book);
  } else {
    const current = level;
    officialState = state;
    state = JSON.parse(JSON.stringify(state));
    select(id);
    level = current;
    study.n = 0;
    study.text = "";
    study.done = false;
    study.max = 0;
  }
}
function syncButtons() {
  for (const [field, action] of [
    ["dict", "check"],
    ["blank", "verify"],
    ["wordAnswer", "wordCheck"],
    ["body", "align"],
    ["editZh", "saveZh"],
  ]) {
    const input = q("#" + field),
      button = q(
        action === "saveZh" ? "#saveZh" : '[data-do="' + action + '"]',
      );
    if (!input || !button) continue;
    const value = input.value.trim();
    button.disabled =
      field === "editZh"
        ? !value
        : field === "body"
          ? working ||
            (!(value === "" && q("#audio").files[0]) &&
              (!/[a-z]/i.test(value) ||
                clean(value).length < 5 ||
                value.length > 14000))
          : !clean(value).length;
  }
  if (q("#mediaNote") && !working) {
    const file = q("#audio").files[0];
    const automatic = file && !q("#body").value.trim();
    const align = q('[data-do="align"]');
    const label = automatic ? "提取英文并试听" : "自动分句并试听";
    if (align.textContent !== label)
      align.innerHTML = icon("audio-lines") + label;
    q("#mediaNote").textContent = automatic
      ? isVideo(file)
        ? "自动提取音轨，优先读取英文字幕，缺少字幕时从声音转写。"
        : "将从音频自动转写英文。"
      : !file
        ? "未选择文件，将自动生成美式英语朗读。"
        : isVideo(file)
          ? "将提取音轨，视频不会保存。"
          : "将使用你提供的音频。";
    q('[data-do="clearFile"]').hidden = !file;
  }
  if (q(".cut")) {
    const translate = q('[data-do="translateAll"]'),
      translating = translate?.getAttribute("aria-busy") === "true";
    if (translate)
      translate.disabled =
        translating || all(".zhCut").every((t) => t.value.trim());
    let valid = true;
    try {
      cuts();
    } catch {
      valid = false;
    }
    all('[data-do^="preview:"],[data-do="keep"]').forEach(
      (b) =>
        (b.disabled =
          !valid || working || (translating && b.dataset.do === "keep")),
    );
    q("#timingError").textContent = valid
      ? ""
      : "请检查各句结束时间，后一项至少增加 0.08 秒。";
  }
}
const isVideo = (file) =>
  file.type.startsWith("video/") ||
  /\.(mp4|m4v|mov|webm|mkv|avi)$/i.test(file.name);
async function prepareMedia(file, texts) {
  const status = q("#mediaNote");
  let pcm, boundaries;
  if (!file) {
    status.textContent = "正在加载美式语音包，首次使用约 13 MB…";
    try {
      const { narration } = await import("./voice/speech.js");
      ({ pcm, cuts: boundaries } = await narration(
        texts.map((r) => r[0]),
        (i) =>
          (status.textContent = `正在生成美式配音 · ${i} / ${texts.length} 句`),
      ));
    } catch (e) {
      throw Error(
        "美式配音未完成。请检查网络后重试，或选择配套音频。" + e.message,
      );
    }
  } else if (isVideo(file)) {
    status.textContent = "正在本机提取音轨…";
    if (file.size > 100e6) throw Error("视频大小不能超过 100 MB。");
    let audio;
    try {
      audio = await decode(file, 100e6);
    } catch {
      throw Error(
        "未读到音轨。请换用带音轨的 MP4、WebM，或清除文件以生成美式配音。",
      );
    }
    if (audio.duration > 600) throw Error("请截取 10 分钟以内的视频。");
    pcm = await pcm16(audio);
    if (!pcm.some((v) => Math.abs(v) > 0.0003))
      throw Error("视频音轨为静音，请换一个文件。");
  } else return { file, buf: await uploadedAudio(file) };
  const buf = {
    sampleRate: 16000,
    duration: pcm.length / 16000,
    numberOfChannels: 1,
    length: pcm.length,
    getChannelData: () => pcm,
  };
  return {
    buf,
    boundaries,
    file: new File(
      [wavClip(buf, 0, buf.duration)],
      file ? file.name.replace(/\.[^.]+$/, "") + ".wav" : "EchoTrail-US.wav",
      { type: "audio/wav" },
    ),
  };
}
function extraAction(a, v) {
  if (officialState) {
    if (["shelf", "vocab", "import", "daily", "pick", "podcast"].includes(a))
      switchSandbox();
    if (["translate", "device", "offline"].includes(a))
      return (say("请先退出测试，再修改资料。"), true);
  }
  switch (a) {
    case "shareSite": {
      const url = new URL(".", location.href).href;
      const copy = () =>
        navigator.clipboard
          ?.writeText(url)
          .then(() => say("网站链接已复制，仅分享网址。"))
          .catch(() =>
            popup(
              "分享网站",
              '<p>复制这个链接即可分享。个人素材和学习记录只在本机保存。</p><input aria-label="分享链接" readonly value="' +
                esc(url) +
                '">',
            ),
          );
      if (navigator.share)
        navigator.share({ title: "EchoTrail · 英语闯关", url }).catch((e) => {
          if (e.name !== "AbortError") copy();
        });
      else if (navigator.clipboard) copy();
      else popup("分享网站", "<p>" + esc(url) + "</p>");
      break;
    }
    case "demoScore": {
      if (!officialState || level !== 4) break;
      busy(
        grade(
          book[4] ||
            fetch(voiceFile("audio/" + id + ".mp3")).then((r) => {
              if (!r.ok) throw Error("示范音频加载失败");
              return r.blob();
            }),
          true,
        ),
      );
      break;
    }
    case "sandbox":
      switchSandbox();
      render(false);
      break;
    case "clearFile":
      q("#audio").value = "";
      q("#mediaError").textContent = "";
      syncButtons();
      break;
    case "month":
      monthOffset = v === "now" ? 0 : Math.min(0, monthOffset + Number(v));
      q("#streakArea").innerHTML = calendar(simulatedDays, monthOffset);
      break;
    case "gReview":
      showMistakes();
      break;
    case "gStart":
      startDrill(v);
      break;
    case "gAnswer":
      answerDrill(+v);
      break;
    case "gNext":
      grammarDrill.index++;
      grammarDrill.selected = null;
      showDrill();
      break;
    default:
      return false;
  }
  return true;
}
function monthCalendar(demo = 0, offset = 0) {
  simulatedDays = demo;
  monthOffset = offset;
  const now = new Date(),
    first = new Date(now.getFullYear(), now.getMonth() + offset, 1, 12),
    last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const marked = new Set(
    demo ? Array.from({ length: demo }, (_, i) => today(-i)) : state.days,
  );
  let count = 0,
    html = "<i></i>".repeat((first.getDay() + 6) % 7);
  for (let i = 1; i <= last; i++) {
    const iso = today(i - 1, first),
      on = marked.has(iso);
    if (on) count++;
    html += `<span class="${on ? "on " : ""}${iso === today() ? "today" : iso > today() ? "ahead" : ""}" aria-label="${iso}${on ? " 已打卡" : " 未打卡"}" title="${iso}">${i}</span>`;
  }
  return `<div class="streakPanel${demo ? " previewMode" : ""}"><div class="between"><strong>${icon("flame", 22)}${demo ? "预览 · " : ""}连续打卡 ${demo || streak()} 天</strong><small>${demo ? "不写入记录" : marked.has(today()) ? "今天已打卡" : "今日待打卡"}</small></div>
 <div class="between months"><button aria-label="上个月" data-do="month:-1">‹</button><b>${first.getFullYear()} 年 ${first.getMonth() + 1} 月</b><button aria-label="下个月" data-do="month:1" ${offset === 0 ? "disabled" : ""}>›</button></div>
 <div class="streakGrid">${Array.from("一二三四五六日", (d) => "<b>" + d + "</b>").join("")}${html}</div>
 <div class="between"><small>● 已打卡 · 当月 ${count} 天</small>${offset ? btn("month:now", "回到本月", "text") : ""}</div>
 <div class="streakSwitch">${[0, 3, 7, 14, 30].map((n) => `<button aria-pressed="${n === demo}" data-do="previewDays:${n}">${n ? n + " 天" : "真实记录"}</button>`).join("")}</div><small>点天数预览连续打卡样式。听完一遍、提交练习或完成朗读即可打卡。</small></div>`;
}

function trackQuestion(question, chosenIndex) {
  const [, key, options, , , , code, i] = question,
    ok = key === options[chosenIndex];
  state.grammar ??= {};
  const g = (state.grammar[code] ??= {
    tries: 0,
    errors: 0,
    recent: [],
    missed: {},
  });
  g.tries++;
  g.recent = [...g.recent, ok].slice(-10);
  if (!ok) {
    g.errors++;
    const prev = g.missed[i];
    g.missed[i] = {
      n: (prev?.n || 0) + 1,
      wrong: options[chosenIndex],
      date: today(),
      fixed: false,
    };
  } else if (g.missed[i]) g.missed[i].fixed = true;
  return ok;
}
function restoredGrammar(raw) {
  const out = {};
  for (const [code, skill] of Object.entries(skills)) {
    const g = raw?.[code];
    if (
      !g ||
      !Number.isSafeInteger(g.tries) ||
      g.tries < 1 ||
      !Number.isSafeInteger(g.errors) ||
      g.errors < 0 ||
      g.errors > g.tries ||
      !Array.isArray(g.recent)
    )
      continue;
    const missed = {};
    skill.items.forEach((item, i) => {
      const m = g.missed?.[i];
      if (
        m &&
        Number.isSafeInteger(m.n) &&
        m.n > 0 &&
        item[2].includes(m.wrong) &&
        /^\d{4}-\d\d-\d\d$/.test(m.date)
      )
        missed[i] = { n: m.n, date: m.date, wrong: m.wrong, fixed: !!m.fixed };
    });
    out[code] = {
      tries: g.tries,
      errors: g.errors,
      recent: g.recent.slice(-10).map(Boolean),
      missed,
    };
  }
  return out;
}
function ranking() {
  return Object.entries(state.grammar || {})
    .filter(([c, g]) => skills[c] && g.errors)
    .map(([c, g]) => {
      const errors = g.recent.filter((x) => !x).length,
        open = Object.values(g.missed).filter((m) => !m.fixed).length;
      return {
        c,
        g,
        errors,
        open,
        weight: (errors + open) * 2 + errors / g.recent.length,
      };
    })
    .sort((a, b) => b.weight - a.weight);
}
function grammarLink() {
  const top = ranking()[0];
  return `<div class="weakLink between"><small>${top?.weight ? "建议复习 · " + esc(skills[top.c].title) : "按语法点查看错题和解析"}</small>${btn("gReview", "语法错题", "soft")}</div>`;
}
function showMistakes() {
  const ranked = ranking();
  popup(
    "语法错题",
    !ranked.length
      ? "<p>答错的语法题会自动收在这里。系统会根据最近 10 次作答和待订正的题数，推荐专项练习。</p>"
      : `<p>${officialState ? "测试中的作答不会写入正式记录。" : ""}每个语法点看最近 10 次作答。复习时，最薄弱的语法点至少练 3 题，搭配原错题和新例句。</p>
 ${btn("gStart", "复习 5 题", "primary")}${ranked
   .map(({ c, g, errors, open }) => {
     const skill = skills[c];
     return `<div class="entry weakItem"><div class="between"><b>${esc(skill.title)}</b>${btn("gStart:" + c, "专项练习", "soft")}</div>
   <small>${errors >= 2 ? "反复出错" : open ? "待订正" : errors ? "继续巩固" : "近期稳定"} · 最近 ${g.recent.length} 题错 ${errors} 题 · 累计 ${g.tries} 题错 ${g.errors} 题</small><p>${esc(skill.tip)}</p>
   <details><summary>查看错题 · ${open} 题待订正</summary>${Object.entries(
     g.missed,
   )
     .sort(
       (a, b) => a[1].fixed - b[1].fixed || b[1].date.localeCompare(a[1].date),
     )
     .map(([i, m]) => {
       const [s, k] = skill.items[i];
       return `<div class="entry"><b>${esc(s.replace("____", k))}</b><p>${esc(quizChinese[c][i])}</p><small>${esc(m.date)} · 错 ${m.n} 次 · ${m.fixed ? "已订正" : "待订正"}<br>上次错选 ${esc(m.wrong)}　正确答案 ${esc(k)}</small></div>`;
     })
     .join("")}</details></div>`;
   })
   .join("")}`,
  );
  dialog.scrollTop = 0;
}
let grammarDrill;
function startDrill(focus) {
  const ranked = ranking(),
    codes = focus ? [focus] : ranked.filter((x) => x.weight).map((x) => x.c);
  if (!codes.length) codes.push(...ranked.map((x) => x.c));
  const pools = codes.map((c) => {
    const { items, title, tip } = skills[c],
      missed = state.grammar[c].missed;
    const pool = shuf(
      items.map(([s, k, opts], i) => [
        s,
        k,
        shuf(opts),
        tip,
        null,
        title,
        c,
        i,
      ]),
    );
    const old = pool
      .filter((q) => missed[q[7]] && !missed[q[7]].fixed)
      .sort((a, b) => missed[b[7]].n - missed[a[7]].n);
    const fresh = pool.filter((q) => !old.includes(q));
    return [old.shift(), fresh.shift(), ...old, ...fresh].filter(Boolean);
  });
  const batch = [];
  for (const i of [0, 0, 0, 1, 2, 1, 0, 0, ...pools.keys()]) {
    if (pools[i]?.length) batch.push(pools[i].shift());
    if (batch.length === 5) break;
  }
  grammarDrill = {
    batch: shuf(batch),
    index: 0,
    correct: 0,
    selected: null,
    focus,
  };
  showDrill();
}
function answerDrill(i) {
  const d = grammarDrill;
  if (d.selected !== null) return;
  d.selected = i;
  const success = trackQuestion(d.batch[d.index], i);
  if (success) d.correct++;
  practiceDay();
  showDrill();
  if (success) celebrate();
}
function showDrill() {
  const { index, selected, batch, correct, focus } = grammarDrill;
  if (index === batch.length) {
    popup(
      "答对 " + correct + " / " + batch.length + " 题",
      `<p>复习记录已更新。${officialState ? "退出测试后将恢复原记录。" : ""}</p><div class="row">${btn("gReview", "查看错题")}${btn("gStart" + (focus ? ":" + focus : ""), "再练一轮", "primary")}</div>`,
    );
    return;
  }
  const [s, k, options, why, , name, c, i] = batch[index],
    done = selected !== null;
  popup(
    "语法复习 · " + (index + 1) + " / " + batch.length,
    `<h3>${esc(s)}</h3><div class="row choices">${options.map((o, n) => `<button data-do="gAnswer:${n}" class="${done ? (o === k ? "primary" : n === selected ? "bad" : "") : ""}" ${done ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>${done ? `<div class="explain"><b>${options[selected] === k ? "答对啦！" : "正确答案是 " + esc(k)} · ${esc(name)}</b><p>${esc(s.replace("____", k))}<br>${esc(quizChinese[c][i])}</p>${esc(why)}</div>${btn("gNext", index === batch.length - 1 ? "看结果" : "下一题", "primary")}` : ""}`,
  );
  dialog.scrollTop = 0;
}
