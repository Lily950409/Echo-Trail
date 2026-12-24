"use strict";
const deviceBuild = window.EchoPackage || "";
function devicePanel() {
  popup(
    deviceBuild ? "离线应用与备份" : "下载应用与备份",
    '<section class="devicePanel">' +
      (deviceBuild
        ? '<div class="deviceBanner"><strong>EchoTrail · ' +
          deviceBuild +
          " 离线版</strong><p>短文、逐句音频和商务词库已随应用下载。录音时请允许使用麦克风。</p></div>"
        : '<div class="deviceBanner"><strong>离线学英语</strong><p>36 篇短文和 600 个商务词条，附带全部音频。下载后可离线练习。逐词评分、查词等新功能目前仅限网页版。</p><div class="deviceActions"><a href="downloads/EchoTrail-Android.apk" download>安卓 · APK</a><a href="downloads/EchoTrail-Windows-x64.zip" download>Windows · ZIP</a></div><small>安卓 8 及以上版本。Windows 10 或 11 需使用 64 位电脑，解压后运行。每个安装包约 17 MB。</small></div>') +
      "<h3>换设备，接着学</h3><p>在旧设备导出文件，传到新设备后导入。两端不会自动同步。</p>" +
      '<div class="deviceActions"><button id="transferOut">导出记录</button><button id="transferIn">导入记录</button></div>' +
      '<input type="file" id="transferFile" hidden accept="application/json,.json">' +
      "<small>包含内置短文的闯关进度、听写草稿、朗读分数、错词本、语法错题和学习日历。不含录音和自上传素材。请妥善保管备份。</small>" +
      '<p id="transferMsg" role="status"></p></section>',
  );
  const status = q("#transferMsg"),
    input = q("#transferFile");
  q("#transferOut").onclick = () => {
    try {
      const json = JSON.stringify({
        format: "EchoTrail-1",
        book: Number.isInteger(state.book) ? state.book : 0,
        days: state.days,
        grammar: state.grammar || {},
        records: Object.fromEntries(
          Object.entries(state.records).filter(([k]) => /^\d+$/.test(k)),
        ),
        words: state.words.filter((w) => Number.isInteger(w.id)),
      });
      if (window.EchoBackup) {
        window.EchoBackup.save(json);
        status.textContent = "请在系统窗口选择备份位置。";
      } else {
        const a = document.createElement("a");
        a.download = "EchoTrail-" + today() + ".json";
        a.href = URL.createObjectURL(
          new Blob([json], { type: "application/json" }),
        );
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        status.textContent = "已请求下载，请在下载列表中查看。";
      }
    } catch {
      status.textContent = "导出失败，请检查设备存储权限。";
    }
  };
  q("#transferIn").onclick = () => input.click();
  input.onchange = async () => {
    const f = input.files[0];
    input.value = "";
    if (!f) return;
    try {
      if (f.size > 12 * 1024 * 1024) throw Error();
      const backup = decodeTransfer(JSON.parse(await f.text()));
      if (!dialog.open || !status.isConnected) return;
      status.textContent =
        "备份中有 " +
        Object.keys(backup.records).length +
        " 篇学习记录和 " +
        backup.words.length +
        " 个错词。导入将覆盖本机内置课程的进度、错词及备份中的语法记录，保留自上传素材及其记录。建议先导出当前记录。";
      const confirm = document.createElement("button");
      confirm.className = "primary";
      confirm.textContent = "确认导入";
      status.appendChild(confirm);
      confirm.onclick = () => {
        const next = {
          ...state,
          book: backup.book,
          grammar: backup.grammar || state.grammar,
          records: {
            ...Object.fromEntries(
              Object.entries(state.records).filter(([k]) => /^u\d+$/.test(k)),
            ),
            ...backup.records,
          },
          words: [
            ...backup.words,
            ...state.words.filter((w) => typeof w.id === "string"),
          ],
          days: Array.from(new Set([...state.days, ...backup.days])).sort(),
        };
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          status.textContent = "无法保存，原进度已保留。请检查存储空间。";
          return;
        }
        state = next;
        dialog.close();
        screenName = "practice";
        select(state.book);
        render();
        say("已导入学习记录。");
      };
    } catch {
      status.textContent = "无法读取，请选择由 EchoTrail 导出的记录文件。";
    }
  };
}
function decodeTransfer(x) {
  const check = (v) => {
    if (!v) throw Error("Invalid backup");
  };
  const number = (n, limit = 1e9) =>
    Number.isInteger(n) && n >= 0 && n <= limit;
  const date = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
  check(
    x.format === "EchoTrail-1" &&
      number(x.book, data.length - 1) &&
      Array.isArray(x.days) &&
      x.days.every(date) &&
      Array.isArray(x.words) &&
      x.records &&
      typeof x.records === "object" &&
      !Array.isArray(x.records),
  );
  const records = {};
  for (const [k, r] of Object.entries(x.records)) {
    check(
      String(+k) === k &&
        number(+k, data.length - 1) &&
        number(r.s, 4) &&
        number(r.max, 4) &&
        r.s <= r.max &&
        number(r.n, data[k][2].length) &&
        typeof r.text === "string" &&
        number(r.listen) &&
        number(r.best ?? 0, 100),
    );
    records[k] = {
      s: r.s,
      max: r.max,
      n: r.n,
      text: r.text,
      listen: r.listen,
      best: r.best ?? 0,
      practiced: r.practiced === true,
      phoneBest: number(r.phoneBest, 100) ? r.phoneBest : undefined,
      done: r.done === true,
    };
  }
  const words = x.words.map(({ id, i, w, rank, next, done, n }) => {
    check(
      number(id, data.length - 1) &&
        number(i, data[id][2].length - 1) &&
        typeof w === "string" &&
        w.length <= 1200 &&
        number(rank, 3) &&
        (date(next) || next === null) &&
        number(n),
    );
    return { id, i, w, rank, next, done: done === true, n };
  });
  return {
    records,
    words,
    days: x.days,
    book: x.book,
    grammar: x.grammar ? restoredGrammar(x.grammar) : undefined,
  };
}
