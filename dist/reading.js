"use strict";
function recognizePhones(pcm, words, ends) {
  return new Promise((resolve, reject) => {
    let worker, timer;
    const fallback = async () => {
      worker?.terminate();
      try {
        resolve(
          await (
            await import("./phone/assess.js?v=9")
          ).judge(pcm, words, undefined, ends),
        );
      } catch {
        reject(Error("本机无法加载发音模型，请检查网络或更新浏览器。"));
      } finally {
        clearTimeout(timer);
      }
    };
    timer = setTimeout(() => {
      worker?.terminate();
      reject(Error("发音分析时间过长，请检查网络或换用更短的录音重试。"));
    }, 120000);
    try {
      worker = new Worker("phone/assess.js?v=9", { type: "module" });
      worker.onmessage = (e) => {
        clearTimeout(timer);
        worker.terminate();
        resolve(e.data);
      };
      worker.onerror = fallback;
      worker.onmessageerror = fallback;
      worker.postMessage({ pcm, words, ends });
    } catch {
      fallback();
    }
  });
}
async function pcm16(take) {
  const src = take.getChannelData(0);
  if (take.sampleRate === 16000 && take.numberOfChannels === 1)
    return src.slice();
  const n = Math.ceil(take.duration * 16000);
  try {
    const c = new OfflineAudioContext(1, n, 16000),
      a = c.createBufferSource();
    a.buffer = take;
    a.connect(c.destination);
    a.start(0);
    return (await c.startRendering()).getChannelData(0);
  } catch {
    const out = new Float32Array(n),
      ratio = take.sampleRate / 16000;
    for (let j = 0; j < n; j++) {
      const p = j * ratio,
        i = Math.floor(p);
      out[j] = (src[i] || 0) * (1 - p + i) + (src[i + 1] || 0) * (p - i);
    }
    return out;
  }
}
function showAssessment(marks, blob, partial = false, info = {}) {
  const n = marks.filter((x) => x !== null).length,
    ok = marks.filter((x) => x === true).length;
  if (
    !n ||
    marks.length !== rows.reduce((sum, r) => sum + rowWords(r[0]).length, 0)
  )
    throw Error("未能逐词分析这段录音，请再试一次。");
  const score = Math.round((100 * ok) / n);
  if (!partial) {
    study.phoneBest = Math.max(study.phoneBest || 0, score);
    if (ok > 0) study.done = true;
  }
  study.practiced = true;
  practiceDay();
  const out = q("#score");
  if (scoreURL) URL.revokeObjectURL(scoreURL);
  scoreURL = URL.createObjectURL(blob);
  out.innerHTML =
    "<small>" +
    esc(info.mode || "本机发音评测") +
    " · 已评测 " +
    n +
    " / " +
    marks.length +
    ' 词</small><div class="between"><h2>' +
    score +
    " / 100 分</h2><b>" +
    (partial ? "片段试评" : "逐词最高 " + study.phoneBest + " 分") +
    "</b></div>" +
    (partial
      ? "<p>本次只计入能定位到的片段，灰色部分未评测。本次不计入通关，请读完全文再试。</p>"
      : "") +
    '<div class="legend"><span>✓ 读准 ' +
    ok +
    "</span><span>需重练或漏读 " +
    (n - ok) +
    "</span>" +
    (marks.length > n ? "<span>未评测 " + (marks.length - n) + "</span>" : "") +
    "</div>" +
    '<small>点任意单词可查音标、听发音。红色虚线提示需要重练的词。</small><div class="markedText">' +
    full(marks) +
    "</div>" +
    (info.transcript
      ? '<details class="transcript"><summary>查看系统听到的英文</summary><p lang="en">' +
        esc(info.transcript) +
        "</p><small>识别可能有误，可对照录音核对。</small></details>"
      : "") +
    '<audio aria-label="回放我的朗读" controls src="' +
    scoreURL +
    '"></audio><div class="row end">' +
    btn("step:3", "回到跟读") +
    btn("shelf", "练下一篇", "primary") +
    "</div>";
  if (!partial && ok > 0)
    q(".step.active .disc").innerHTML =
      icon("mic", 25) + "<i>" + icon("check", 12) + "</i>";
  out.scrollIntoView({ block: "start", behavior: "smooth" });
  return score;
}
async function grade(blob, demo = false) {
  const out = q("#score");
  if (!out) return;
  const mic = q(".level4 .micstatus");
  const status = (text) => {
    if (mic) mic.textContent = text;
    out.textContent = text;
  };
  status("录音已收到，正在读取音频…");
  out.scrollIntoView({ block: "center" });
  const upload = q("#uploadTake");
  if (upload) upload.disabled = true;
  const buttons = all('.level4 .micpanel button,[data-do="demoScore"]');
  buttons.forEach((b) => (b.disabled = true));
  let timer;
  try {
    blob = await blob;
    const take = await decode(blob);
    if (take.duration > 610) throw Error("请选择 10 分钟以内的录音。");
    let pcm = await pcm16(take);
    // Trim leading/trailing idle microphone time without clipping short consonants.
    let peak = 0;
    for (const value of pcm) peak = Math.max(peak, Math.abs(value));
    if (peak < 0.001) throw Error("录音音量过低，请检查输入音量。");
    let l = 0,
      r = pcm.length,
      thresh = Math.max(0.0005, peak * 0.009);
    while (l < r && Math.abs(pcm[l]) < thresh) l++;
    while (r > l && Math.abs(pcm[r - 1]) < thresh) r--;
    pcm = pcm.slice(Math.max(0, l - 3200), r + 3200);
    if (peak < 0.12) {
      const gain = Math.min(18, 0.35 / peak);
      for (let i = 0; i < pcm.length; i++) pcm[i] *= gain;
    }
    const audio = signal({ getChannelData: () => pcm, sampleRate: 16000 });
    if (!audio.valid && (audio.voiced < 0.35 || audio.peaks < 2))
      throw Error("没有检测到清晰的人声，请靠近麦克风重录。");
    const words = [],
      ends = [];
    for (const row of rows) {
      words.push(
        ...rowWords(row[0]).map((w) => w.toLowerCase().replaceAll("’", "'")),
      );
      ends.push(words.length);
    }
    let heard = null;
    if (window.Worker) {
      try {
        heard = await transcribeEnglish(pcm, status);
      } catch (e) {
        status("逐词识别暂不可用，正在切换至本机音素评测…");
      }
    }
    if (heard && !heard.length)
      throw Error("未识别到可评测的英语，请回放确认后重新评分。");
    status("正在检查单词发音，首次加载约 10 MB…");
    timer = setTimeout(() => status("仍在逐词分析，请保持本页打开。"), 10000);
    let acoustic;
    try {
      acoustic = await recognizePhones(pcm, words, ends);
    } catch (e) {
      if (!heard) throw e;
      acoustic = { error: e.message };
    }
    let result = assessEvidence(words, heard, acoustic, ends);
    if (result.partial && heard?.length) {
      const sub = words.slice(result.first, result.stop);
      try {
        const segment = await recognizePhones(pcm, sub, [sub.length]);
        if (segment.marks) {
          const verified = assessEvidence(sub, heard, segment, [sub.length]);
          if (verified.marks) {
            result.marks.splice(result.first, sub.length, ...verified.marks);
            result.mode = verified.mode;
          }
        }
      } catch {}
    }
    if (!out.isConnected) return;
    if (result.error) throw Error(result.error);
    if (demo) result.mode = "示范音频自检 · 不计入成绩 · " + result.mode;
    const score = showAssessment(result.marks, blob, result.partial, result);
    if (demo)
      out.querySelector("audio").setAttribute("aria-label", "回放示范音频");
    const message =
      (demo ? "示范音频自检" : result.partial ? "片段试评" : "逐词评分完成") +
      " · " +
      score +
      " / 100 分";
    if (mic) {
      mic.textContent = message;
      mic.classList.remove("warn");
    }
    return { ok: true, message };
  } catch (e) {
    const message = e.message || "无法评测，请换一段清晰录音重试。";
    if (mic) {
      mic.textContent = "本次未能评分。" + message;
      mic.classList.add("warn");
    }
    if (!(blob instanceof Blob)) {
      out.textContent = message;
      return { ok: false, message };
    }
    if (scoreURL) URL.revokeObjectURL(scoreURL);
    scoreURL = URL.createObjectURL(blob);
    out.innerHTML =
      "<b>本次未能评分</b><p>" +
      esc(message) +
      '</p><audio controls aria-label="回放本次录音"></audio><div class="row"><button class="soft" id="retryTake">重新评分</button><a class="openSite">保存录音</a></div>';
    const link = out.querySelector("a");
    out.querySelector("audio").src = link.href = scoreURL;
    link.download =
      blob.name ||
      "EchoTrail." +
        (blob.type.includes("wav")
          ? "wav"
          : blob.type.includes("mp4")
            ? "m4a"
            : "webm");
    out.querySelector("button").onclick = () => {
      if (!working && !micController?.active) busy(grade(blob, demo));
    };
    out.scrollIntoView({ block: "center" });
    return { ok: false, message: "本次未能评分。" + message };
  } finally {
    clearTimeout(timer);
    buttons.forEach((b) => (b.disabled = false));
    if (upload) upload.disabled = false;
  }
}
function readingView() {
  return (
    '<div class="between"><h2>朗读评分</h2>' +
    button(
      "hide",
      hidden ? "显示原文" : "隐藏原文",
      hidden ? "eye" : "eye-off",
    ) +
    "</div>" +
    '<div id="read" class="passage">' +
    (hidden ? "试试脱稿背诵吧。" : full()) +
    "</div>" +
    "<small>请从第一句开始朗读。录音仅在本机处理，首次识别与评分需加载约 55 MB。绿色为读准，红色为需重练或漏读，灰色为未评测。</small>" +
    (officialState
      ? '<div class="row selfCheck">' +
        btn("demoScore", "用示范音频自检评分", "soft") +
        "</div>"
      : "") +
    micHTML() +
    '<div id="score" aria-live="polite">' +
    (study.phoneBest != null
      ? "本篇逐词最高分 " + study.phoneBest + " / 100"
      : "") +
    "</div>" +
    '<div class="row"><label class="file">' +
    icon("file-audio") +
    '选择录音<input type="file" accept="audio/*,.wav,.m4a,.mp3,.webm" id="uploadTake"></label></div>' +
    micHelp() +
    "<details><summary>分数怎么算？</summary><p>总分 = 读准的单词数 ÷ 可评测单词数 × 100，四舍五入。灰色的词不计分。每个词出现几次就评几次。语速、停顿、与示范音频的相似度都不计分。</p><p>系统先独立识别录音，再定位原文中的单词并检查音素。若模型不可用，结果会注明仅音素评测或逐词识别估分。口音、连读、漏读和环境噪声可能导致误判，分数仅供练习。</p></details>"
  );
}
