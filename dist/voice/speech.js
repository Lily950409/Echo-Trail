import { instantiate } from "./flite.js";
// SLT American English voice, a memory-only host for one sentence per instance.
export function synthesize(image, text) {
  const enc = new TextEncoder(),
    args = ["flite", "-voice", "slt", "-t", text, "-o", "speech.wav"].map((x) =>
      enc.encode(x + "\0"),
    );
  let mem,
    position = 0,
    length = 0,
    out = new Uint8Array(65536);
  const view = () => new DataView(mem.buffer),
    bytes = () => new Uint8Array(mem.buffer);
  const u32 = (p, n) => view().setUint32(p, n, true),
    u64 = (p, n) => view().setBigUint64(p, BigInt(n), true);
  const api = {
    args_sizes_get(n, len) {
      u32(n, args.length);
      u32(
        len,
        args.reduce((a, b) => a + b.length, 0),
      );
      return 0;
    },
    args_get(p, buf) {
      for (const a of args) {
        u32(p, buf);
        bytes().set(a, buf);
        p += 4;
        buf += a.length;
      }
      return 0;
    },
    clock_time_get(_c, _lo, _hi, ptr) {
      u64(ptr, BigInt(Date.now()) * 1000000n);
      return 0;
    },
    fd_close() {
      return 0;
    },
    fd_prestat_get(fd, p) {
      if (fd !== 3) return 8;
      u32(p, 0);
      u32(p + 4, 1);
      return 0;
    },
    fd_prestat_dir_name(fd, p) {
      if (fd !== 3) return 8;
      bytes()[p] = 46;
      return 0;
    },
    path_open(fd, flags, p, n, _o, _r, _r2, _i, _i2, _f, opened) {
      if (
        fd !== 3 ||
        new TextDecoder().decode(bytes().subarray(p, p + n)) !== "speech.wav"
      )
        return 44;
      u32(opened, 4);
      position = 0;
      return 0;
    },
    fd_fdstat_get(fd, p) {
      if (fd > 4) return 8;
      u32(p, fd === 3 ? 3 : fd === 4 ? 4 : 2);
      u64(p + 8, 0x1fffffffn);
      u64(p + 16, 0x1fffffffn);
      return 0;
    },
    fd_fdstat_set_flags() {
      return 0;
    },
    fd_seek(fd, off, hi, base, pos) {
      if (fd !== 4) return 70;
      position =
        (base === 0 ? 0 : base === 1 ? position : length) +
        (off >>> 0) +
        hi * 4294967296;
      if (position < 0 || position > 32000000) return 28;
      u64(pos, position);
      return 0;
    },
    fd_read(fd, _p, _n, count) {
      u32(count, 0);
      return 0;
    },
    fd_write(fd, iov, n, count) {
      let written = 0;
      for (let i = 0; i < n; i++) {
        const p = view().getUint32(iov + 8 * i, true),
          size = view().getUint32(iov + 8 * i + 4, true);
        if (fd === 4) {
          if (position + size > 32000000)
            throw Error("单句太长，请用句号分隔。");
          if (position + size > out.length) {
            let next = new Uint8Array(
              Math.max(out.length * 2, position + size),
            );
            next.set(out);
            out = next;
          }
          out.set(bytes().subarray(p, p + size), position);
          position += size;
          length = Math.max(length, position);
        }
        written += size;
      }
      u32(count, written);
      return 0;
    },
    proc_exit(code) {
      throw { code };
    },
  };
  const instance = instantiate({ wasi_snapshot_preview1: api }, image);
  mem = instance.memory;
  try {
    instance._start();
  } catch (e) {
    if (e.code !== 0) throw Error("合成失败，请检查英文分句。");
  }
  if (length < 200 || new TextDecoder().decode(out.slice(0, 4)) !== "RIFF")
    throw Error("未生成有效语音。");
  return out.slice(0, length);
}
let voice;
export async function narration(lines, progress) {
  if (!voice) {
    const r = await fetch(new URL("american.bin", import.meta.url));
    if (!r.ok || !r.body) throw Error("美式语音包加载失败，请检查网络。");
    const arr = await new Response(
      r.body.pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer();
    if (arr.byteLength !== 17170432) throw Error("语音包不完整，请刷新重试。");
    voice = new Uint8Array(arr);
  }
  const chunks = [],
    cuts = [0];
  let size = 0;
  for (const [i, line] of lines.entries()) {
    progress(i + 1);
    await new Promise((ok) => setTimeout(ok, 0));
    const data = synthesize(
      voice,
      line
        .normalize("NFKC")
        .replace(/[‘’]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/[–—]/g, ", ")
        .replace(/[^\x20-\x7e]/g, " ")
        .trim(),
    );
    const h = new DataView(data.buffer);
    if (h.getUint32(24, true) !== 16000 || h.getUint16(22, true) !== 1)
      throw Error("美式语音格式异常。");
    const samples = new Int16Array(data.buffer, 44);
    if (!samples.some((x) => Math.abs(x) > 40))
      throw Error("第 " + (i + 1) + " 句没有可读的文本。");
    chunks.push(samples);
    size += samples.length + 3200;
    cuts.push(size / 16000);
    if (size > 9600000) throw Error("合成音频超过 10 分钟，请缩短文章。");
  }
  const pcm = new Float32Array(size);
  let offset = 0;
  for (const samples of chunks) {
    for (const x of samples) pcm[offset++] = x / 32768;
    offset += 3200;
  }
  return { pcm, cuts };
}
