"use strict";
let micController;
const micHTML = () =>
  '<section class="micpanel"><div class="mictools"><label>麦克风<select aria-label="选择麦克风" data-input><option value="">系统默认麦克风</option></select></label><button type="button" data-mic="refresh" class="text">刷新设备</button></div><div class="meter"><i></i></div><div class="micstatus" role="status">点「试录 5 秒」允许麦克风访问，读一句话后回放检查。</div><div class="micbuttons"><button type="button" class="soft" data-mic="test">试录 5 秒</button><button type="button" class="primary" data-mic="record">开始录音</button><button type="button" class="primary" data-mic="finish" hidden>结束并评分</button><button type="button" class="soft" data-mic="cancel" hidden>取消</button></div><div data-listen></div></section>';
function createRecorder(panel, onResult, offline = false) {
  const find = (s) => panel.querySelector(s),
    buttons = Array.from(panel.querySelectorAll("[data-mic]")),
    select = find("[data-input]"),
    status = find(".micstatus"),
    meter = find(".meter i"),
    listen = find("[data-listen]");
  const devices = navigator.mediaDevices;
  let preferred = "";
  try {
    if (!offline)
      preferred = sessionStorage.getItem("echo.preferredInput") || "";
  } catch {}
  select.onchange = () => {
    preferred = select.value;
    try {
      if (!offline) sessionStorage.setItem("echo.preferredInput", preferred);
    } catch {}
  };
  let ctx,
    stream,
    processor,
    source,
    analyser,
    rec,
    timer,
    preview,
    cycle = 0,
    busy = false,
    peak = 0,
    test = false,
    finish,
    disposed = false;
  const inform = (s, warn = false) => {
    status.textContent = s;
    status.classList.toggle("warn", warn);
  };
  const blocker = () => {
    if (window.isSecureContext === false)
      return "当前页面不支持安全录音。请用 HTTPS 独立打开网站，或在电脑上打开下载的朗读练习。";
    const policy = document.permissionsPolicy || document.featurePolicy;
    if (policy?.allowsFeature && !policy.allowsFeature("microphone"))
      return window.top !== window.self
        ? "当前内嵌页面没有麦克风权限。请在新标签页里独立打开，再点击试录。"
        : "当前网页的权限策略禁止录音。请使用下方的电脑朗读版，或选择本地录音。";
    if (!devices?.getUserMedia)
      return "浏览器没有提供录音接口。建议用电脑上的 Chrome 或 Edge 独立打开。";
    return "";
  };
  const explain = (e) =>
    blocker() ||
    {
      NotAllowedError:
        "麦克风没有获准访问。请点击地址栏左侧的网站设置，允许麦克风后刷新。Windows 用户也请检查「设置 › 隐私和安全性 › 麦克风 › 允许桌面应用访问麦克风」。",
      SecurityError:
        "浏览器或设备策略限制了录音。请检查网站权限和系统隐私设置。",
      NotFoundError:
        "没有检测到麦克风。请在电脑的声音设置中确认输入设备，连接后点击「刷新设备」。",
      DevicesNotFoundError: "未发现音频输入设备。连接麦克风后请刷新设备。",
      NotReadableError:
        "无法读取麦克风。请关闭可能独占麦克风的应用，或选择其他输入设备。",
      TrackStartError: "麦克风启动失败，请关闭正在使用它的应用后重试。",
      OverconstrainedError: "所选麦克风不可用，请重新选择输入设备。",
      AbortError: "麦克风连接被中断，请检查设备后重试。",
    }[e.name] ||
    e.message ||
    "录音失败，请重新选择麦克风。";
  function ui(active, waiting = false) {
    busy = active;
    select.disabled = active;
    for (let b of buttons) {
      const k = b.dataset.mic;
      b.hidden =
        k === "finish"
          ? !active || waiting || test
          : k === "cancel"
            ? !active
            : active || (k === "record" && !onResult);
    }
  }
  async function refresh(announce = false) {
    const warning = blocker();
    if (warning) {
      const help = panel.parentElement.querySelector(".micHelp");
      if (help) help.open = true;
      return inform(warning, true);
    }
    if (!devices.enumerateDevices) return;
    try {
      const list = (await devices.enumerateDevices()).filter(
        (d) => d.kind === "audioinput" && d.deviceId,
      );
      if (disposed) return;
      let choice = select.value || preferred;
      select.replaceChildren(new Option("系统默认麦克风", ""));
      for (const device of list)
        if (device.deviceId !== "default")
          select.add(
            new Option(
              device.label || "麦克风 " + select.length,
              device.deviceId,
            ),
          );
      if ([...select.options].some((o) => o.value === choice))
        select.value = choice;
      if (announce && !busy)
        inform(
          select.length > 1
            ? "已更新设备列表。可以选择麦克风试录。"
            : "请先试录并允许访问，浏览器才能列出设备名称。",
        );
    } catch {
      if (announce) inform("暂时无法列出设备，请直接试录默认麦克风。");
    }
  }
  function clear() {
    clearInterval(timer);
    if (processor) {
      processor.onaudioprocess = null;
      processor.disconnect();
    }
    source?.disconnect();
    analyser?.disconnect();
    if (rec) {
      rec.onstop = rec.onerror = null;
      try {
        if (rec.state !== "inactive") rec.stop();
      } catch {}
    }
    if (stream)
      for (const t of stream.getTracks()) {
        t.onended = null;
        t.stop();
      }
    ctx?.close().catch(() => {});
    stream = ctx = source = processor = analyser = rec = null;
    meter.style.width = "0%";
  }
  function cancel(quiet = false) {
    ++cycle;
    clear();
    ui(false);
    if (!quiet) inform("已取消，麦克风已关闭。");
  }
  function noPreview() {
    listen.querySelector("audio")?.pause();
    listen.replaceChildren();
    if (preview) URL.revokeObjectURL(preview);
    preview = null;
  }
  async function start(isTest) {
    if (busy || disposed) return;
    if (blocker()) return inform(blocker(), true);
    const my = ++cycle;
    test = isTest;
    peak = 0;
    finish = null;
    document.querySelectorAll("audio").forEach((a) => a.pause());
    noPreview();
    ui(true, true);
    inform("正在打开麦克风，请在浏览器提示中允许访问。");
    try {
      const id = select.value;
      let got;
      try {
        got = await devices.getUserMedia({
          audio: id ? { deviceId: { exact: id } } : true,
          video: false,
        });
      } catch (e) {
        if (
          my !== cycle ||
          !id ||
          !["OverconstrainedError", "NotFoundError"].includes(e.name)
        )
          throw e;
        select.value = "";
        select.onchange();
        got = await devices.getUserMedia({ audio: true, video: false });
      }
      if (my !== cycle) {
        got.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = got;
      const track = got.getAudioTracks()[0];
      if (!track || track.readyState === "ended")
        throw new DOMException("", "NotFoundError");
      track.onended = () => {
        if (my === cycle) {
          cancel(true);
          inform("录音设备已断开，请重新连接后试录。", true);
          refresh();
        }
      };
      refresh();
      const frames = [],
        chunks = [];
      let rate,
        samples = 0;
      const Context = window.AudioContext || window.webkitAudioContext;
      if (Context)
        try {
          ctx = new Context();
          if (ctx.state === "suspended") await ctx.resume();
          if (my !== cycle) return;
          if (ctx.state === "running") {
            source = ctx.createMediaStreamSource(stream);
            analyser = ctx.createAnalyser();
            analyser.fftSize = 1024;
            source.connect(analyser);
            if (ctx.createScriptProcessor) {
              processor = ctx.createScriptProcessor(4096, 1, 1);
              rate = ctx.sampleRate;
              processor.onaudioprocess = (e) => {
                const frame = e.inputBuffer.getChannelData(0);
                const step = Math.max(1, Math.floor(rate / 22050));
                const copy = new Float32Array(Math.ceil(frame.length / step));
                for (let i = 0; i < copy.length; i++) {
                  let x = 0;
                  for (let j = 0; j < step; j++) x += frame[i * step + j] || 0;
                  copy[i] = x / step;
                  peak = Math.max(peak, Math.abs(copy[i]));
                }
                samples += copy.length;
                frames.push(copy);
              };
              source.connect(processor);
              processor.connect(ctx.destination);
            }
          }
        } catch {
          if (processor) processor.disconnect();
          processor = null;
        }
      if (my !== cycle) return;
      if (!processor) {
        if (!window.MediaRecorder)
          throw Error("这个浏览器无法采集音频，请使用 Chrome 或 Edge。");
        const fmt = [
          "audio/webm;codecs=opus",
          "audio/mp4",
          "audio/ogg;codecs=opus",
        ].find((f) => MediaRecorder.isTypeSupported?.(f));
        rec = new MediaRecorder(stream, fmt ? { mimeType: fmt } : undefined);
        rec.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data);
        };
        rec.onerror = () => {
          if (my === cycle) {
            cancel(true);
            inform("浏览器音频编码失败，请切换设备或浏览器。", true);
          }
        };
        rec.start();
      }
      const startTime = Date.now(),
        buf = new Uint8Array(1024);
      const tick = () => {
        const sec = Math.floor((Date.now() - startTime) / 1000);
        if (analyser) {
          analyser.getByteTimeDomainData(buf);
          let top = 0;
          for (let x of buf) top = Math.max(top, Math.abs((x - 128) / 128));
          peak = Math.max(top, peak);
          meter.style.width = Math.min(100, top * 320) + "%";
        }
        inform(
          (isTest ? "试录中 " + sec + " / 5 秒" : "录音中 " + sec + " 秒") +
            " · " +
            (track.label || "默认麦克风") +
            (analyser && sec >= 2 && peak < 0.003 ? " · 请检查静音开关" : ""),
        );
        if (sec >= (isTest ? 5 : 600)) finish();
      };
      finish = async () => {
        if (my !== cycle || !busy || !finish) return;
        finish = null;
        clearInterval(timer);
        ui(true, true);
        inform("正在处理录音…");
        let blob;
        try {
          if (processor) {
            if (!samples) throw Error("没有录到声音，请再试一次。");
            const a = new Float32Array(samples);
            let cursor = 0;
            for (const frame of frames) {
              a.set(frame, cursor);
              cursor += frame.length;
            }
            const sr = Math.round(rate / Math.max(1, Math.floor(rate / 22050)));
            blob = wavClip(
              { sampleRate: sr, numberOfChannels: 1, getChannelData: () => a },
              0,
              a.length / sr,
            );
          } else {
            const current = rec;
            await new Promise((resolve, reject) => {
              const timeout = setTimeout(
                () => reject(Error("录音编码超时，请重新录制。")),
                10000,
              );
              current.onstop = () => {
                clearTimeout(timeout);
                resolve();
              };
              current.onerror = () => {
                clearTimeout(timeout);
                reject(Error("录音编码失败。"));
              };
              current.stop();
            });
            blob = new Blob(chunks, { type: current.mimeType });
          }
          if (my !== cycle) return;
          const quiet = (test || offline) && !!analyser && peak < 0.002;
          clear();
          if (!blob.size) throw Error("没有收到录音，请重试。");
          if (test || offline || quiet) {
            const a = document.createElement("audio");
            a.controls = true;
            a.src = preview = URL.createObjectURL(blob);
            listen.append(a);
            if (offline && !test) {
              const link = document.createElement("a");
              link.textContent = "保存本次录音";
              link.href = preview;
              link.download =
                "EchoTrail." +
                (blob.type.includes("wav")
                  ? "wav"
                  : blob.type.includes("mp4")
                    ? "m4a"
                    : "webm");
              listen.append(link);
            }
          }
          if (quiet)
            return inform(
              "录音音量很小。检查静音键、电脑的输入音量或切换麦克风后重试。",
              true,
            );
          if (test) inform("试录已结束，请回放确认能听清。麦克风已关闭。");
          else {
            inform(
              offline ? "已录好，麦克风已关闭。" : "录音已完成，正在逐词评分…",
            );
            for (const b of buttons) b.hidden = true;
            if (my === cycle) {
              const result = await onResult(blob);
              if (result && my === cycle) inform(result.message, !result.ok);
            }
          }
        } catch (e) {
          if (my === cycle) inform(explain(e), true);
        } finally {
          if (my === cycle) {
            clear();
            ui(false);
          }
        }
      };
      ui(true);
      tick();
      timer = setInterval(tick, 120);
    } catch (e) {
      if (my === cycle) {
        cancel(true);
        inform(explain(e), true);
      }
    }
  }
  function click(e) {
    const b = e.target.closest("[data-mic]");
    if (!b) return;
    const k = b.dataset.mic;
    if (k === "cancel") cancel();
    else if (k === "finish") finish?.();
    else if (k === "refresh") refresh(true);
    else start(k === "test");
  }
  panel.addEventListener("click", click);
  ui(false);
  refresh();
  const listChange = () => refresh();
  devices?.addEventListener?.("devicechange", listChange);
  return {
    get active() {
      return busy;
    },
    dispose() {
      disposed = true;
      cancel(true);
      noPreview();
      panel.removeEventListener("click", click);
      devices?.removeEventListener?.("devicechange", listChange);
    },
  };
}
function closeMic() {
  micController?.dispose();
  micController = null;
}
function bindMic(test = false) {
  closeMic();
  const target = test ? dialog : screen,
    panel = target.querySelector(".micpanel");
  if (!panel) return;
  micController = createRecorder(
    panel,
    test
      ? null
      : async (blob) => {
          return await busy(grade(blob));
        },
  );
}
function micHelp() {
  return (
    '<details class="micHelp"><summary>无法录音？查看电脑设置与备用方案</summary><p>在浏览器中单独打开网站，点击地址栏左侧的网站设置，允许访问麦克风。Windows 请在隐私设置中允许桌面应用访问麦克风，Mac 请在「隐私与安全性 › 麦克风」中勾选浏览器。改完后刷新页面。</p><p>若当前页面限制录音，可下载本篇电脑朗读版，用 Chrome 或 Edge 打开并允许使用麦克风。可以在本机录音和回放。要逐词评分，请保存录音后在第五关点「选择录音」。</p><div class="row"><a class="openSite" href="./" target="_blank" rel="noopener">独立打开网页</a>' +
    button("offline", "下载本篇电脑朗读版", "download", "soft") +
    '</div><small id="savedCopy" role="status"></small></details>'
  );
}
function micTest() {
  wordAudio.pause();
  document.querySelectorAll("audio").forEach((el) => el.pause());
  popup(
    "麦克风检测",
    "<p>试录只在本机回放，不计入成绩。</p>" + micHTML() + micHelp(),
  );
  bindMic(true);
}

const microphoneStyles =
  ".micpanel{padding:18px;margin:20px 0 12px;background:#f3f8f6;border:1px solid #d9e9e2;border-radius:18px}.mictools,.micbuttons{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}.mictools label{flex:1;min-width:115px;font-size:15px;font-weight:700}.micpanel select{display:block;width:100%;border-radius:10px;background:white;border:1px solid #cadcd6;color:#24443c;padding:10px 5px;font:inherit;margin-top:6px}.micpanel [hidden]{display:none!important}.micstatus{color:#47625e;font-size:15px;margin:12px 0;line-height:1.55;overflow-wrap:anywhere}.micstatus.warn{color:#954020}.micpanel audio{display:block;width:100%;margin-top:18px}.meter{height:9px;background:#dfebe5;border-radius:8px;overflow:hidden;margin:18px 0 10px}.meter i{background:#07aa7b;display:block;width:0%;height:100%;transition:width .12s}.micpanel a,.openSite{color:#046953;font-weight:bold;display:block;margin:12px 0}";
function offlineInit() {
  const el = document.querySelector(".micpanel"),
    score = document.querySelector("#out");
  const ctrl = createRecorder(
    el,
    async () => {
      score.textContent = "已录好。请保存录音并回到网页版第五关逐词评分。";
    },
    true,
  );
  document.getElementById("mask").onclick = (e) => {
    const t = document.querySelector("article");
    t.hidden = !t.hidden;
    e.target.textContent = t.hidden ? "显示原文" : "隐藏原文";
  };
  window.addEventListener("pagehide", () => ctrl.dispose());
}
async function downloadPractice() {
  const msg = (dialog.open ? dialog : screen).querySelector("#savedCopy");
  msg.textContent = "正在准备本篇音频…";
  try {
    const ref = book[4] || (await (await fetch(voiceFile("audio/" + id + ".mp3"))).blob());
    const refURL = await new Promise((ok, no) => {
      const rd = new FileReader();
      rd.onload = () => ok(rd.result);
      rd.onerror = no;
      rd.readAsDataURL(ref);
    });
    const html =
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>EchoTrail · ' +
      esc(title) +
      "</title><style>body{background:#f8fbfa;color:#1b3638;font:17px/1.6 system-ui;margin:4% auto;padding:20px;max-width:730px}button{cursor:pointer;border:0;border-radius:12px;background:#e3f4ef;padding:12px 18px;font-size:16px;color:#06765a}.primary{color:white;background:#008861}article{font-size:21px;line-height:1.9;margin:20px 0}audio{width:100%}strong{color:#047552}" +
      microphoneStyles +
      "</style><body><strong>EchoTrail　电脑朗读版</strong><h1>" +
      esc(title) +
      '</h1><audio id="reference" controls src="' +
      esc(refURL) +
      '"></audio><article>' +
      rows
        .map(
          (r) => "<p>" + esc(r[0]) + "<br><small>" + esc(r[1]) + "</small></p>",
        )
        .join("") +
      '</article><button id="mask">隐藏原文</button>' +
      micHTML() +
      '<strong id="out" role="status"></strong><p>音频仅在本机处理。逐词评分在网页版进行。点「保存本次录音」后可以回到第五关选择录音，保存该篇成绩。</p><script>' +
      [wavClip, createRecorder, offlineInit]
        .map((fn) => fn.toString())
        .join("\n") +
      "\nofflineInit();<\/script></body></html>";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([html], { type: "text/html;charset=utf-8" }),
    );
    a.download = "EchoTrail-" + String(id) + ".html";
    msg.replaceChildren(a);
    a.textContent = "点击保存本篇朗读版";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 300000);
  } catch {
    msg.textContent = "未能读取音频，请检查网络后重试。";
  }
}
