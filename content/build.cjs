const fs = require("fs"),
  vm = require("vm"),
  assert = require("assert/strict"),
  ctx = vm.createContext({
    console,
    atob,
    TextEncoder,
    TextDecoder,
    window: { atob },
  });
const load = (f) => fs.readFileSync(f, "utf8"),
  run = (s) => vm.runInContext(s, ctx);
for (const f of ["books", "learn", "grammar", "assets/english"])
  run(load("dist/" + f + ".js"));
const { tagLine, skills, clean } = run("({tagLine,skills,clean})");
const books = [],
  focus = load("content/focus.txt")
    .trim()
    .split("\n")
    .map((x) => x.split("|"));
const rows = load("content/stories.txt").trim().split("@").slice(1);
for (const [j, story] of rows.entries()) {
  const [head, ...items] = story.trim().split("\n"),
    [level, topic, title, zh] = head.split("|"),
    id = j + 4;
  const entries = items.map((x, i) => {
    const [line, cn, code, phrase] = x.split("|"),
      g = skills[code],
      tags = tagLine(line);
    const f = focus[j][i];
    assert(g && f);
    for (let piece of f.split(" … "))
      assert(line.includes(piece), piece + " / " + line);
    const words = clean(line);
    if (process.argv.includes("--inspect"))
      console.log(id + "." + i, words.map((w, n) => w + tags[n]).join(" "));
    const overrides = JSON.parse(load("content/pos.json"))[id + "." + i];
    if (overrides)
      for (const [n, t] of Object.entries(overrides)) {
        assert(+n < tags.length);
        tags[n] = t;
      }
    return [
      line,
      cn,
      g.title + " · " + f + "。" + g.tip,
      phrase,
      "",
      tags.join(""),
      code,
    ];
  });
  assert.equal(entries.length, 6);
  if (!fs.existsSync("content/" + id + ".json")) continue;
  const { cuts, peaks } = JSON.parse(load("content/" + id + ".json"));
  books.push([
    title,
    level + " · " + topic,
    entries,
    id,
    null,
    cuts,
    [3],
    peaks,
    zh,
  ]);
}
if (books.length === 32)
  fs.writeFileSync(
    "dist/library.js",
    "data.push(..." + JSON.stringify(books) + ");\n",
  );
