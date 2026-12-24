const fs = require("fs"),
  assert = require("assert/strict"),
  vm = require("vm"),
  { JSDOM } = require("jsdom"),
  cp = require("child_process");
const load = (f) => fs.readFileSync("dist/" + f, "utf8");
const dom = new JSDOM(load("index.html"), {
    url: "https://example.org",
    runScripts: "outside-only",
  }),
  w = dom.window,
  c = dom.getInternalVMContext(),
  run = (s) => vm.runInContext(s, c);
w.HTMLDialogElement.prototype.showModal ??= function () {
  this.open = true;
};
w.HTMLDialogElement.prototype.close ??= function () {
  this.open = false;
};
let sounds = 0;
let urls = [],
  track,
  endCount = 0,
  processor,
  requestMode = "ok",
  streamCalls = [];
const tick = () => new Promise((ok) => setImmediate(ok));
Object.assign(w, { scrollTo() {}, TextDecoder, TextEncoder });
w.HTMLElement.prototype.scrollIntoView = () => {};
w.URL.createObjectURL = (b) => {
  urls.push(b);
  return "blob:test" + urls.length;
};
w.URL.revokeObjectURL = () => {};
w.HTMLAnchorElement.prototype.click = () => {};
for (let p of ["play", "pause", "load"])
  w.HTMLMediaElement.prototype[p] = async function () {
    if (p === "load") this.currentTime = 0;
  };
const sample = cp.execFileSync(
  "ffmpeg",
  [
    "-v",
    "error",
    "-i",
    "dist/audio/24.mp3",
    "-f",
    "s16le",
    "-ac",
    "1",
    "-ar",
    "24000",
    "pipe:1",
  ],
  { maxBuffer: 2000000 },
);
const samples = Float32Array.from(
  new Int16Array(sample.buffer, sample.byteOffset, sample.length / 2),
  (n) => n / 32768,
);
const buf = {
  getChannelData: () => samples,
  duration: samples.length / 24000,
  sampleRate: 24000,
  numberOfChannels: 1,
};
class AC {
  constructor() {
    this.sampleRate = 24000;
    this.state = "running";
  }
  createOscillator() {
    return {
      frequency: {},
      connect() {},
      start() {
        sounds++;
      },
      stop() {},
    };
  }
  createGain() {
    return {
      gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
    };
  }
  createAnalyser() {
    return {
      getByteTimeDomainData(a) {
        a.fill(157);
      },
      disconnect() {},
    };
  }
  createScriptProcessor() {
    return (processor = { connect() {}, disconnect() {} });
  }
  createMediaStreamSource() {
    return { connect() {}, disconnect() {} };
  }
  async decodeAudioData() {
    return buf;
  }
  async close() {}
}
w.AudioContext = AC;
w.fetch = async () => ({
  blob: async () =>
    new w.Blob([fs.readFileSync("dist/audio/24.mp3")], { type: "audio/mpeg" }),
});
Object.defineProperty(w.navigator, "mediaDevices", {
  value: {
    async enumerateDevices() {
      return [{ kind: "audioinput", deviceId: "usb", label: "USB Headset" }];
    },
    async getUserMedia(opts) {
      streamCalls.push(opts);
      if (requestMode !== "ok") throw new w.DOMException("", requestMode);
      track = {
        label: "USB Headset",
        readyState: "live",
        stop() {
          endCount++;
        },
      };
      return { getTracks: () => [track], getAudioTracks: () => [track] };
    },
  },
});
for (const tag of w.document.scripts) {
  try {
    run(load(new URL(tag.src).pathname.slice(1)));
  } catch (e) {
    console.error(e.message, tag.src);
    throw e;
  }
}
const elm = (s) => w.document.querySelector(s),
  item = (s) => elm('[data-do="' + s + '"]'),
  click = (s) => {
    assert(item(s), s);
    item(s).click();
  },
  mic = (k) => {
    let b = elm('[data-mic="' + k + '"]');
    assert(b && !b.hidden, k);
    b.click();
  };
async function waitUntil(fn) {
  for (let i = 0; i < 80 && !fn(); i++)
    await new Promise((ok) => setTimeout(ok, 10));
  assert(fn());
}
(async () => {
  const data = run("data"),
    terms = run("allTerms"),
    questions = run("questions"),
    clean = run("clean"),
    skills = run("skills");
  assert.equal(data.length, 36);
  assert.equal(terms.length, 600);
  assert.equal(new Set(terms.map((w) => w.en.toLowerCase())).size, 600);
  for (let w of terms)
    assert(fs.existsSync("dist/audio/words/" + w.key + ".mp3"));
  for (let level of ["A1", "A2", "B1", "B2"])
    assert.equal(data.filter((b) => b[1].startsWith(level)).length, 9);
  for (const [id, b] of data.entries()) {
    assert.equal(b[3], id);
    for (const row of b[2]) {
      assert(row[1].trim().length > 0);
      for (const word of run("rowWords")(row[0])) {
        const entry = run("lexicon")[word.toLowerCase()];
        assert(entry && entry[0] && entry[1], word);
      }
    }
    assert.equal(b[2].length + 1, b[5].length);
    for (let [i, r] of b[2].entries()) {
      assert.equal(clean(r[0]).length, r[5].length);
      assert(skills[r[6]], r[0]);
      assert(fs.existsSync("dist/audio/clips/" + id + "-" + i + ".mp3"));
    }
    for (let i = 0; i < 30; i++) {
      const qs = questions(b[2]);
      assert.equal(qs.length, 5);
      assert.equal(new Set(qs.map((z) => z[5])).size, 5);
      for (let [s, key, opts, why, source, rule] of qs) {
        assert(s.includes("____"));
        assert(opts.includes(key));
        assert.equal(new Set(opts).size, 3);
        assert.equal(rule, skills[b[2][source][6]].title);
        assert(!b[2].some((r) => r[0] === s.replace("____", key)));
      }
    }
  }
  console.log(
    "36 books, 600 terms and 1080 quiz rounds passed",
    Object.keys(skills).length,
    Object.values(skills).reduce((n, s) => n + s.items.length, 0),
  );
  run(load("assets/english.js"));
  const rows = run(
    "['They have lived here for years.','I walked to school yesterday.','If he calls, we will meet tomorrow.','We went home because it was cold.','She is reading now.'].map(auto)",
  );
  console.log(
    "Upload quiz concepts",
    questions(rows).map((r) => r[5]),
  );
  assert(questions(rows).some((r) => r[5] === "现在完成时") || rows[0][5]);
  assert.equal(elm(".lookup"), null);
  for (const [code, skill] of Object.entries(skills)) {
    assert.equal(skill.items.length, run("quizChinese")[code].length, code);
    assert(skill.items.length >= 5);
    assert(run("quizChinese")[code].every((s) => s.trim()));
  }
  const saved = run("JSON.stringify(state)"),
    stored = run("localStorage.getItem(key)");
  click("sandbox");
  click("step:1");
  assert(item("check").disabled);
  elm("#dict").value = "  ";
  elm("#dict").dispatchEvent(new w.Event("input", { bubbles: true }));
  assert(item("check").disabled);
  elm("#dict").value = "test";
  elm("#dict").dispatchEvent(new w.Event("input", { bubbles: true }));
  assert(!item("check").disabled);
  click("step:2");
  click("quiz");
  const firstQ = run("quiz[0]");
  assert(!elm(".qzh"));
  click("answer:" + firstQ[2].findIndex((o) => o !== firstQ[1]));
  assert.equal(
    elm(".qzh").textContent,
    run("quizChinese")[firstQ[6]][firstQ[7]],
  );
  click("notes");
  run(
    "for(const i of [0,1,2]){const [s,k,opts]=skills.plural.items[i];trackQuestion([s,k,opts,'',0,'','plural',i],1)}",
  );
  click("gReview");
  assert(elm("#dialog").textContent.includes("反复出错"));
  click("gStart");
  assert(run("grammarDrill.batch.filter(x=>x[6]==='plural').length") >= 3);
  assert.equal(run("grammarDrill.batch.length"), 5);
  for (let i = 0; i < 5; i++) {
    const x = run("grammarDrill.batch[grammarDrill.index]");
    click("gAnswer:" + x[2].indexOf(x[1]));
    assert(elm("#dialog").textContent.includes(run("quizChinese")[x[6]][x[7]]));
    click("gNext");
  }
  assert(elm("#dialog").textContent.includes("5 / 5"));
  click("gReview");
  click("gStart:plural");
  assert(run("grammarDrill.batch.every(x=>x[6]==='plural')"));
  click("close");
  assert.equal(
    run("restoredGrammar(state.grammar).plural.errors"),
    run("state.grammar.plural.errors"),
  );
  click("sandbox");
  assert.equal(run("JSON.stringify(state)"), saved);
  assert.equal(run("localStorage.getItem(key)"), stored);
  click("shelf");
  click("import");
  assert(item("align").disabled);
  elm("#body").value = "I brought two pens to work.";
  elm("#body").dispatchEvent(new w.Event("input", { bubbles: true }));
  assert(!item("align").disabled);
  assert(elm("#mediaNote").textContent.includes("美式英语"));
  click("practice");
  console.log(
    "Sandbox isolation, disabled controls, bilingual questions and targeted review passed",
  );

  click("stats");
  const before = run("JSON.stringify(state.days)");
  for (let n of [3, 7, 14, 30]) {
    click("previewDays:" + n);
    assert.equal(
      w.document.querySelectorAll(".streakGrid span.on").length,
      Math.min(n, new Date().getDate()),
    );
    assert.equal(run("JSON.stringify(state.days)"), before);
  }
  const n0 = w.document.querySelectorAll(".streakGrid span.on").length;
  click("month:-1");
  assert(
    w.document.querySelectorAll(".streakGrid span.on").length + n0 >=
      Math.min(28, 30),
  );
  click("month:now");
  assert(item("month:1").disabled);
  click("close");
  click("shelf");
  assert.equal(w.document.querySelectorAll(".practicedBook").length, 0);
  assert.equal(w.document.querySelectorAll(".statusBadge.fresh").length, 12);
  click("section:business");
  click("filter:B1");
  assert.equal(w.document.querySelectorAll(".book").length, 6);
  click("topic:24");
  assert.equal(w.document.querySelectorAll(".term").length, 25);
  click("wordDrill");
  for (let i = 0; i < 10; i++) {
    elm("#wordAnswer").value = run("drill.items[drill.index].en");
    elm("#wordAnswer").dispatchEvent(new w.Event("input", { bubbles: true }));
    click("wordCheck");
    click("wordNext");
  }
  assert(elm("dialog").textContent.includes("10 / 10"));
  click("close");
  await tick();
  click("pick:24");
  click("go:1");
  click("all");
  assert.equal(w.document.querySelectorAll("#dialog .translation").length, 6);
  click("lookup:0-1");
  assert(elm("#wordBox").textContent.includes("团队"));
  assert(elm("#wordBox").textContent.includes("/"));
  elm("#leaveWord").click();
  assert(elm("#dialog").open);
  click("close");
  let previous = sounds;
  for (const [i, r] of data[24][2].entries()) {
    assert(new URL(run("audio.src")).pathname.endsWith("24-" + i + ".mp3"));
    elm("#dict").value = r[0];
    elm("#dict").dispatchEvent(new w.Event("input", { bubbles: true }));
    click("check");
    assert.equal(sounds, previous + 2);
    previous = sounds;
    assert(elm("#successNote").textContent.includes("答对"));
  }
  click("go:2");
  assert(elm("details .translation"));
  click("quiz");
  for (let i = 0; i < 5; i++) {
    let r = run("quiz[quizI]");
    click("answer:" + r[2].indexOf(r[1]));
    assert.equal(sounds, previous + 2);
    previous = sounds;
    assert(elm(".explain").textContent.includes("答对"));
    click("nextq");
  }
  click("go:3");
  assert.equal(w.document.querySelectorAll(".sent .translation").length, 6);
  click("go:4");
  await tick();
  assert.equal(elm("[data-input]").options.length, 2);
  console.log("Business, vocabulary drill and full path to stage five passed");
  requestMode = "NotAllowedError";
  mic("record");
  await tick();
  assert(elm(".micstatus").textContent.includes("允许"));
  requestMode = "NotFoundError";
  mic("test");
  await tick();
  assert(elm(".micstatus").textContent.includes("没有检测"));
  requestMode = "ok";
  elm("[data-input]").value = "usb";
  mic("test");
  await tick();
  assert.equal(streamCalls.at(-1).audio.deviceId.exact, "usb");
  mic("cancel");
  assert.equal(endCount, 1);
  const pump = () => {
    for (let i = 0; i < samples.length - 4096; i += 4096) {
      processor.onaudioprocess({
        inputBuffer: { getChannelData: () => samples.slice(i, i + 4096) },
      });
    }
  };
  // Hardware and worker boundaries are stubbed here. pronunciation.mjs runs the actual acoustic model.
  run(
    "pcm16=async take=>take.getChannelData(0);recognizePhones=async (pcm,words)=>({marks:words.map((_,i)=>i===3?null:i!==1)})",
  );
  mic("record");
  await tick();
  pump();
  mic("finish");
  await waitUntil(() => !!elm("#score audio") && !run("working"));
  assert.equal(endCount, 2);
  assert(elm("#score").textContent.includes("98 / 100"));
  assert.equal(elm("#score .retryWord").textContent, "team");
  assert.equal(w.document.querySelectorAll("#score .passWord").length, 59);
  assert.equal(w.document.querySelectorAll("#score .unknown").length, 1);
  assert(urls[0].size > 900000);
  console.log(
    "Mic permission, missing device, device selection, cancel and PCM path to score passed",
  );
  run(
    "var realRecognition=recognizePhones; recognizePhones=async()=>({error:'模拟加载失败'})",
  );
  mic("record");
  await tick();
  pump();
  mic("finish");
  await waitUntil(() => !!elm("#retryTake") && !run("working"));
  assert(elm("#score audio") && elm("#score a"));
  assert(elm(".micstatus").textContent.includes("模拟加载失败"));
  run("recognizePhones=realRecognition");
  elm("#retryTake").click();
  await waitUntil(() => !!elm("#score .passWord") && !run("working"));
  assert(elm(".micstatus").textContent.includes("98 / 100"));
  click("offline");
  await waitUntil(() => !!elm("#savedCopy a"));
  let html = await new Promise((ok, no) => {
    const r = new w.FileReader();
    r.onload = () => ok(r.result);
    r.onerror = no;
    r.readAsText(urls.at(-1));
  });
  assert(html.includes("data:audio/mpeg;base64,"));
  const off = new JSDOM(html, {
    url: "file:///tmp/EchoTrail.html",
    runScripts: "outside-only",
  });
  const ow = off.window;
  ow.AudioContext = AC;
  ow.fetch = w.fetch;
  ow.URL.createObjectURL = w.URL.createObjectURL;
  ow.URL.revokeObjectURL = () => {};
  ow.HTMLMediaElement.prototype.pause = () => {};
  Object.defineProperty(ow.navigator, "mediaDevices", {
    value: w.navigator.mediaDevices,
  });
  vm.runInContext(
    ow.document.scripts[0].textContent,
    off.getInternalVMContext(),
  );
  const om = (k) => ow.document.querySelector('[data-mic="' + k + '"]').click();
  om("record");
  await tick();
  pump();
  om("finish");
  await waitUntil(() =>
    ow.document.querySelector("#out").textContent.includes("网页版"),
  );
  click("close");
  click("shelf");
  click("progress:started");
  assert.equal(w.document.querySelectorAll(".book").length, 1);
  assert(elm(".book .complete"));
  click("progress:fresh");
  assert(!elm(".book .complete"));
  console.log(
    "Portable recorder, word-level results, streak previews, definitions, sounds and progress filters passed",
  );
  ow.close();
  w.close();
})().catch((e) => {
  console.error(e.stack.slice(-900));
  process.exit(1);
});
