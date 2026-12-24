"use strict";
// Only static model files are requested. Text and PCM stay in the current tab.
async function transcribeEnglish(pcm, progress = () => {}) {
  progress("正在准备英语识别，首次加载约 45 MB…");
  const worker = new Worker("language/en/recognition.js?v=8");
  const recognizerId = "reading";
  try {
    return await new Promise((resolve, reject) => {
      let timer,
        offset = 0;
      const heard = [];
      function timeout() {
        clearTimeout(timer);
        timer = setTimeout(
          () => fail("英语识别超时，请检查网络并重试。"),
          120000,
        );
      }
      function fail(reason) {
        clearTimeout(timer);
        reject(Error(reason));
      }
      const send = (action) =>
        worker.postMessage({ action, recognizerId, sampleRate: 16000 });
      const advance = () => {
        timeout();
        if (offset >= pcm.length) {
          send("retrieveFinalResult");
          return;
        }
        const data = pcm.slice(offset, offset + 16000);
        for (let j = 0; j < data.length; j++) data[j] *= 32768;
        offset += data.length;
        worker.postMessage(
          { action: "audioChunk", recognizerId, sampleRate: 16000, data },
          [data.buffer],
        );
        progress(
          "正在本机识别英语 · " + Math.round((100 * offset) / pcm.length) + "%",
        );
      };
      worker.onerror = (e) => fail(e.message || "浏览器未能启动英语识别。");
      worker.onmessage = ({ data: m }) => {
        if (!m) return;
        if (m.event === "error") return fail(m.error || "英语识别失败。");
        if (m.event === "load") {
          send("create");
          worker.postMessage({
            action: "set",
            recognizerId,
            key: "words",
            value: true,
          });
          advance();
        } else if (m.event === "partialresult" || m.event === "result") {
          if (m.result?.result)
            heard.push(
              ...m.result.result.filter((x) => x.word && x.word !== "[unk]"),
            );
          if (m.final) {
            clearTimeout(timer);
            resolve(heard);
          } else advance();
        }
      };
      timeout();
      worker.postMessage({ action: "load", modelUrl: "en" });
    });
  } finally {
    worker.terminate();
  }
}
async function localChinese(lines, progress = () => {}) {
  const base = "language/zh/";
  progress("正在准备本机英译中，首次加载约 57 MB…");
  const worker = new Worker(base + "translator-worker.js?v=8");
  let seq = 0;
  const call = (name, ...args) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      const timeout = setTimeout(() => fail("中文翻译超时，请重试。"), 90000);
      function fail(message) {
        clearTimeout(timeout);
        reject(Error(message));
      }
      worker.onerror = (e) => fail(e.message || "本机翻译无法启动。");
      worker.onmessage = ({ data }) => {
        if (data.id !== id) return;
        clearTimeout(timeout);
        if (data.error) return fail(data.error.message);
        resolve(data.result);
      };
      worker.postMessage(
        { name, id, args },
        name === "loadTranslationModel"
          ? [args[1].model, args[1].shortlist, ...args[1].vocabs]
          : [],
      );
    });
  const pair = { from: "en", to: "zh" };
  async function fetchFile(name) {
    const r = await fetch(base + name + ".bin", {
      signal: AbortSignal.timeout(120000),
    });
    if (!r.ok) throw Error("翻译包未加载成功。");
    return r.arrayBuffer();
  }
  try {
    await call("initialize", { useNativeIntGemm: false, cacheSize: 0 });
    const [a, b, c, shortlist, src, dst] = await Promise.all(
      ["model00", "model01", "model02", "lex", "srcvocab", "trgvocab"].map(
        fetchFile,
      ),
    );
    const model = await new Blob([a, b, c]).arrayBuffer();
    await call("loadTranslationModel", pair, {
      model,
      shortlist,
      vocabs: [src, dst],
    });
    let result = [];
    for (let i = 0; i < lines.length; i += 4) {
      progress(
        "正在补齐中文 · " +
          Math.min(lines.length, i + 4) +
          " / " +
          lines.length +
          " 句",
      );
      const values = await call("translate", {
        models: [pair],
        texts: lines
          .slice(i, i + 4)
          .map((text) => ({ text, html: false, qualityScores: false })),
      });
      result.push(
        ...values.map((x) =>
          x.target.text
            .trim()
            .replace(/([\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g, "$1"),
        ),
      );
    }
    return result;
  } finally {
    worker.terminate();
  }
}
async function translateLines(lines, progress) {
  const out = await translateBatch(lines, progress);
  return out.map((v, i) =>
    /\benglish club\b/i.test(lines[i])
      ? v.replace(/英(国|语语言)俱乐部/g, "英语俱乐部")
      : v,
  );
}
async function translateBatch(lines, progress) {
  if (!lines.length) return [];
  if (window.Translator) {
    let api;
    try {
      const opts = { sourceLanguage: "en", targetLanguage: "zh" };
      if ((await Translator.availability(opts)) === "available") {
        api = await Translator.create(opts);
        const out = [];
        for (const text of lines) {
          progress(
            "正在补齐中文 · " + (out.length + 1) + " / " + lines.length + " 句",
          );
          out.push((await api.translate(text)).trim());
        }
        if (out.every(Boolean)) return out;
      }
    } catch {
    } finally {
      api?.destroy();
    }
  }
  return localChinese(lines, progress);
}
async function embeddedEnglish(file) {
  if (!/\.(mp4|mov|m4v)$/i.test(file.name) && !file.type.includes("mp4"))
    return [];
  const { createFile } = await import("./language/mp4box.js");
  const mp = createFile(),
    cues = [];
  mp.onReady = (info) => {
    const track = info.tracks
      .filter(
        (t) =>
          /^(tx3g|wvtt)/i.test(t.codec) &&
          /^(eng?|und|)$/i.test(t.language || ""),
      )
      .sort(
        (a, b) => Number(b.language === "eng") - Number(a.language === "eng"),
      )[0];
    if (!track) return;
    mp.onSamples = (_, __, samples) => {
      for (const s of samples) {
        const d = s.data;
        if (!d || d.length <= 2) continue;
        const str = new TextDecoder().decode(
          track.codec.startsWith("tx3g")
            ? d.subarray(2, 2 + 256 * d[0] + d[1])
            : d,
        );
        const raw = track.codec.startsWith("tx3g")
          ? str
          : str.split("payl").slice(1).join(" ");
        const line = raw
          .replace(/<[^>]*>|\{\\[^}]*\}|[\x00-\x1f]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (
          /[a-z]/i.test(line) &&
          !(/[\u4e00-\u9fff]/.test(line) && track.language !== "eng")
        )
          cues.push({
            text: line,
            start: s.cts / s.timescale,
            end: (s.cts + s.duration) / s.timescale,
          });
      }
    };
    mp.setExtractionOptions(track.id, null, { nbSamples: 50 });
    mp.start();
  };
  const buffer = await file.arrayBuffer();
  buffer.fileStart = 0;
  mp.appendBuffer(buffer);
  mp.flush();
  return cues.filter((c) => c.end > c.start).sort((a, b) => a.start - b.start);
}
function timedLines(words, subtitle, duration) {
  const lines = [];
  let group = [];
  function flush() {
    if (!group.length) return;
    let text = group
      .map((x) => x.text || x.word)
      .join(" ")
      .trim()
      .replace(/\bi\b/g, "I");
    if (!subtitle)
      text = text.replace(
        /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december|english|chinese)\b/g,
        (t) => t[0].toUpperCase() + t.slice(1),
      );
    text = text[0].toUpperCase() + text.slice(1);
    if (!/[.!?]["']?$/.test(text)) text += ".";
    lines.push({ text, start: group[0].start, end: group.at(-1).end });
    group = [];
  }
  for (const [i, w] of words.entries()) {
    const next = words[i + 1];
    group.push(w);
    if (
      !next ||
      (!subtitle &&
        (group.length >= 17 ||
          next.start - w.end >= 0.48 ||
          (group.length >= 7 && next.start - w.end >= 0.27))) ||
      (subtitle &&
        (/[.!?]["']?$/.test(w.text) ||
          next.start - w.end >= 0.45 ||
          group.length >= 3))
    )
      flush();
  }
  const cuts = [
    0,
    ...lines.slice(1).map((l, i) => (l.start + lines[i].end) / 2),
    duration,
  ];
  return {
    lines: lines.map((x) => x.text),
    cuts: cuts.every((v, i) => !i || v >= cuts[i - 1] + 0.09) ? cuts : null,
  };
}

// Monotonic word anchors locate repeated words without counting an insertion
// as a pronunciation error on every subsequent word. The alignment itself
// never contributes a numerical score.
function wordAnchors(words, heard) {
  const key = (w) => w.toLowerCase().replace(/['’.-]/g, "");
  const a = words.map(key),
    b = heard.map((x) => key(x.word));
  const stride = b.length + 1;
  if (stride * (a.length + 1) > 12000000) throw Error("文章太长，请分段评测。");
  const grid = new Uint32Array(stride * (a.length + 1));
  // Repeated opening words should stay with their neighboring phrase.
  const weight = (i, j) =>
    20000 +
    Number(i > 0 && j > 0 && a[i - 1] === b[j - 1]) +
    Number(i + 1 < a.length && j + 1 < b.length && a[i + 1] === b[j + 1]);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const at = i * stride + j;
      grid[at] = Math.max(
        grid[at + stride],
        grid[at + 1],
        a[i] === b[j] ? weight(i, j) + grid[at + stride + 1] : 0,
      );
    }
  }
  const links = new Int32Array(words.length).fill(-1);
  for (let i = 0, j = 0; i < words.length && j < heard.length;) {
    const at = i * stride + j;
    if (a[i] === b[j] && grid[at] === weight(i, j) + grid[at + stride + 1])
      links[i++] = j++;
    else if (grid[at + stride] > grid[at + 1]) i++;
    else j++;
  }
  return links;
}
function assessEvidence(words, heard, acoustic, ends) {
  if (!heard?.length) return { ...acoustic, mode: "仅音素评测" };
  const links = wordAnchors(words, heard);
  const anchors = Array.from(links.keys()).filter((i) => links[i] >= 0);
  const begin = anchors[0],
    last = anchors.at(-1);
  const transcript = heard.map((x) => x.word).join(" ");
  if (
    !anchors.length ||
    anchors.length < Math.min(2, words.length) ||
    anchors.length < Math.min(words.length, heard.length) * 0.17
  ) {
    return {
      error:
        "识别出的英文与所选短文无法对应，请确认文章。识别开头为 “" +
        transcript.slice(0, 110) +
        "”。",
    };
  }
  // Only trim complete unattempted sentences, never skip gaps between anchors.
  const start = ends.filter((n) => n <= begin).at(-1) || 0;
  const end = ends.find((n) => n > last) || words.length;
  const first = start && links[begin] <= 1 && begin - start <= 3 ? start : 0;
  const stop =
    end < words.length && heard.length - links[last] <= 2 && end - last <= 4
      ? end
      : words.length;
  const partial = first > 0 || stop < words.length;
  const reliable =
    acoustic?.marks &&
    !acoustic.partial &&
    first === 0 &&
    stop === words.length;
  const marks = words.map((word, i) => {
    if (i < first || i >= stop || !/^[a-z']+$/i.test(word)) return null;
    const link = links[i],
      phone = acoustic?.marks?.[i];
    if (link < 0) {
      const left = anchors.findLast((k) => k < i),
        right = anchors.find((k) => k > i);
      const lo = left == null ? 0 : links[left] + 1,
        hi = right == null ? heard.length : links[right];
      const substitutes = heard.slice(lo, hi);
      if (substitutes.length && substitutes.every((w) => w.conf < 0.52))
        return null;
      return false;
    }
    const confidence = heard[link].conf;
    if (confidence < 0.35) return null;
    if (reliable) return phone;
    if (
      !reliable &&
      first === 0 &&
      acoustic?.partial &&
      typeof phone === "boolean"
    )
      return phone;
    return confidence >= 0.8 ? true : null;
  });
  if (!marks.some((m) => m !== null))
    return { error: "可判断的英语发音过少，请重新朗读。" };
  const mode = reliable ? "逐词识别与音素评测" : "逐词识别估分";
  return { marks, partial, mode, transcript, first, stop };
}
