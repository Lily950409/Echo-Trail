// Keep both sides of the daily rollover, including the previous edition's quiz.
import {execFileSync} from "node:child_process";
const archive=()=>execFileSync(process.execPath,['content/archive.mjs'],{stdio:"inherit"});
archive();
execFileSync("python3",["content/voice_us.py"],{stdio:"inherit"});
archive();
