// Acoustic evidence is measured against a US English phone model only.
// No reference recording, similarity measure, speaking rate or pause target.
export function classify(seg) {
  const loss = (unit) =>
    -Math.log(Math.max(unit.p, 0.00001)) / Math.max(0.01, unit.d);
  if (!seg.w?.length || !Number.isFinite(loss(seg))) return null;
  const phones = seg.w.filter((s) => s.t !== "SIL");
  if (!phones.length) return null;
  const worst = Math.max(...phones.map(loss));
  // SoundSwallower probabilities accumulate over frames. Use per-frame
  // acoustic costs and reject a poorly supported individual phoneme too.
  return loss(seg) <= 0.39 && worst <= 0.85;
}
export async function judge(samples, words, provided, ends = []) {
  let module = provided;
  if (!module) {
    const config = {
      modelBase: new URL("model/", import.meta.url).href,
      printErr: () => {},
    };
    try {
      module = await (await import("./engine.js?v=9")).default({ ...config });
      return await judge(samples, words, module, ends);
    } catch {
      module = await (await import("./portable.js?v=9")).default({ ...config });
    }
  }
  const decoder = new module.Decoder({
    samprate: 16000,
    loglevel: "ERROR",
    beam: 1e-100,
    wbeam: 1e-90,
  });
  try {
    await decoder.initialize();
    const lookup = words.map((w) =>
      /^[a-z']+$/.test(w) && decoder.lookup_word(w) ? w : null,
    );
    const known = lookup.filter(Boolean);
    if (!known.length) return { error: "词典中没有可评测的英文单词。" };
    decoder.set_align_text(known.join(" "));
    decoder.start();
    decoder.process_audio(samples, false, true);
    decoder.stop();
    let alignment;
    try {
      alignment = decoder.get_alignment({ align_level: 1 });
    } catch {}
    const parts = alignment?.w?.filter((seg) => !/^[<[]/.test(seg.t)) || [];
    if (
      parts.length !== known.length ||
      parts.some((s, i) => s.t.replace(/\(\d+\)$/, "") !== known[i])
    ) {
      // A short take may only cover the first sentence(s). Require acoustic
      // support for a complete prefix, and never award full completion.
      const guess = (samples.length / 16000) * 2.4;
      const candidates = ends
        .filter((n) => n < words.length && n >= 3)
        .sort((a, b) => Math.abs(a - guess) - Math.abs(b - guess))
        .slice(0, 3);
      let best = null,
        confidence = 0;
      for (const count of candidates) {
        const part = await judge(samples, words.slice(0, count), module);
        if (!part.marks) continue;
        const hits = part.marks.filter(Boolean).length;
        if (hits >= 2 && hits / count >= 0.4 && hits / count > confidence) {
          confidence = hits / count;
          best = {
            marks: part.marks.concat(Array(words.length - count).fill(null)),
            partial: true,
          };
        }
      }
      return (
        best || {
          error:
            "录音与原文无法逐词对齐。请从第一句开始朗读，确认选对文章后重试。",
        }
      );
    }
    let j = 0;
    const marks = lookup.map((word) =>
      word === null ? null : classify(parts[j++]),
    );
    if (!marks.some((x) => typeof x === "boolean"))
      return { error: "没有足够清楚的发音可以判断，请再试一次。" };
    return { marks };
  } finally {
    decoder.delete();
  }
}
if (
  typeof WorkerGlobalScope !== "undefined" &&
  self instanceof WorkerGlobalScope
) {
  self.onmessage = async ({ data }) => {
    try {
      self.postMessage(await judge(data.pcm, data.words, undefined, data.ends));
    } catch {
      self.postMessage({
        error:
          "未能完成语音分析。请检查网络能否加载模型，或换一段更短的清晰录音重试。",
      });
    }
  };
}
