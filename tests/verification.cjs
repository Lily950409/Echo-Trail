const assert = require("node:assert/strict"),
  vm = require("node:vm"),
  fs = require("node:fs");
vm.runInThisContext(fs.readFileSync("dist/language.js", "utf8"));
const words = "we sent the draft today we found two issues yesterday".split(
  " ",
);
const heard = (arr) =>
  arr.map((word, i) => ({ word, conf: 1, start: i, end: i + 0.95 }));
const test = (arr, phones = words.map(() => true)) =>
  assessEvidence(words, heard(arr), { marks: phones }, [5, 10]);
const wrong = [...words];
wrong[3] = "plan";
assert.deepEqual(
  test(wrong).marks,
  words.map((_, i) => i !== 3),
);
const skipped = [...words];
skipped.splice(6, 1);
assert.deepEqual(
  test(skipped).marks,
  words.map((_, i) => i !== 6),
);
assert(test(words.slice(5)).partial);
assert(
  test(words.slice(5))
    .marks.slice(0, 5)
    .every((x) => x === null),
);
assert(test(["another", "day", "at", "home"]).error);
assert.equal(
  test(
    words,
    words.map((_, i) => i !== 4),
  ).marks[4],
  false,
);
const timed = timedLines(
  heard(["last", "sunday", "we", "practiced", "english"]),
  false,
  5,
);
assert.deepEqual(timed.lines, ["Last Sunday we practiced English."]);
assert.deepEqual(timed.cuts, [0, 5]);
console.log(
  "Word substitutions, omitted words, repeated words, partial readings and timing checks passed",
);
