import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { judge } from "../dist/phone/assess.js";
import vm from "node:vm";
globalThis.fetch = async (path) =>
  // Simulate the live static host, which returns the HTML app shell for unknown paths.
  new Response(fs.readFileSync(fs.existsSync(new URL(path)) ? new URL(path) : "dist/index.html"), {
    headers: {
      "content-type": String(path).endsWith(".wasm")
        ? "application/wasm"
        : "application/octet-stream",
    },
  });
const data = vm.runInNewContext(
  ["books", "library"]
    .map((f) => fs.readFileSync("dist/" + f + ".js", "utf8"))
    .join("\n") + "\ndata",
);
const sound = (n) =>
  new Float32Array(
    execFileSync(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-i",
        "dist/audio/" + n + ".mp3",
        "-ar",
        "16000",
        "-ac",
        "1",
        "-f",
        "f32le",
        "pipe:1",
      ],
      { maxBuffer: 16e6 },
    ).buffer,
  );
const tokens = (line) => line.toLowerCase().match(/[a-z']+/g);
const passage = (i) => tokens(data[i][2].map((r) => r[0]).join(" "));
const pcm = sound("clips/0-0");
const target = tokens(data[0][2][0][0]);
const tests = [
  [pcm, target],
  [pcm, tokens("big coffee I need to go home for the month")],
  [sound(24), passage(24)],
  [sound(0), passage(0)],
];
for (let i = 0; i < tests.length; i++) {
  const [raw, words] = tests[i],
    answer = await judge(raw, words);
  const hits = answer.marks?.filter(Boolean).length || 0;
  console.log(
    i,
    answer.error || hits + "/" + words.length,
    words.filter((_, k) => !answer.marks?.[k]).slice(0, 20),
  );
  if (i === 1) assert(hits < words.length * 0.6);
  else {
    assert.equal(answer.marks?.length, words.length);
    assert(hits > words.length * 0.76);
  }
}

const partial = await judge(pcm, passage(0), undefined, [
  target.length,
  passage(0).length,
]);
assert(partial.partial);
assert(partial.marks.slice(target.length).every((x) => x === null));
assert(partial.marks.slice(0, target.length).filter(Boolean).length > 7);
const { narration } = await import("../dist/voice/speech.js");
const tts = await narration(
  ["I have two apples.", "This is a longer sentence about our project."],
  () => {},
);
assert.equal(tts.cuts.length, 3);
assert(tts.cuts[1] > 0 && tts.cuts[2] > tts.cuts[1]);
assert.equal(tts.cuts[2], tts.pcm.length / 16000);
console.log("Partial assessment and US narration passed");
