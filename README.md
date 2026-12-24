# EchoTrail · v20 部分备份

**本分支无法单独运行完整网站。** 1,432 个原始文件中，836 个直接存放，7 个大文件按字节分片存放，另有 584 个 MP3 和 5 个模型文件需要从私人备份 EchoTrail-v20.zip 读取。详见 missing-files.txt。未提交个人数据。原始 ZIP 包含全部文件，可直接解压运行。

## 从分支恢复

使用 Python 3.8 以上版本。下载本分支并解压，或用 git -c core.autocrlf=false clone -b backup/echotrail-v20 https://github.com/Lily950409/Echo-Trail.git 克隆，避免自动换行转换。把完整 EchoTrail-v20.zip 放在 restore.py 同一目录，Windows 执行 `py -3 restore.py`，Linux 或 macOS 执行 `python3 restore.py`。脚本只补缺失文件，校验全部 1,432 个原始文件的大小和 Git 对象 ID。出现不匹配请在全新目录还原。请勿将个人数据或私有备份提交到公开仓库。

原始 ZIP 的 SHA-256 为 `a592ebc2a8f7029cd1b705050e8855e2dcd0106297d3b6c20d6ef20734237a5f`。下文适用于完整还原后的项目。

<!-- original -->
# EchoTrail · 英语闯关

2026-12-24 的网站源码快照。Sites 版本 20，源提交 `e9fe88b13dc2621749ba41c3918b424d18ca861c`。备份由该提交的全部 1,432 个跟踪文件和本文档组成。仓库原有的 English-Learning-Projects 简介保留在 Git 历史中。此快照没有连接生产部署。

## 本地运行

解压后在包含 dist 的目录打开终端。Windows 安装 Python 3 后执行

```powershell
py -3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

macOS 或 Linux 可用 `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`。访问 http://127.0.0.1:8000/ ，允许麦克风权限。退出用 Ctrl+C。请保持相同的浏览器、主机和端口，以便继续使用本地进度。直接双击 HTML 会影响 fetch 和 Worker。

## 架构与文件

静态 HTML、CSS、原生 JavaScript。入口 dist/index.html，保留原脚本加载顺序。没有独立后端、服务端数据库或运行时 API Key，也无需 npm 构建。Python 和 Node 脚本用于离线制作内容和测试。

| 路径 | 用途 |
| --- | --- |
| dist/app.js、learn.js、grammar.js、study.js | 盲听、听写、语法、跟读、朗读及学习状态 |
| dist/books.js、terms.js、assets/、audio/ | 短文、商务词表、词典、图片、字体、整篇和逐句音频 |
| dist/language/、phone/、voice/ | 浏览器端识别、翻译、发音分析与语音资源，含模型分片和 WASM |
| dist/office/ | 6 集职场播客、台词、整段与逐句音频 |
| dist/journal.js、daily.json、news/ | 每日新闻和 2026-12-19 至 12-24 的 6 期归档 |
| dist/videos.js | B 站与 YouTube 链接和嵌入播放器，视频依赖原平台 |
| content/ | 课程源数据、脚本、新闻草稿与语音生成工具 |
| packaging/、dist/downloads/ | Windows 和 Android 工程、原 ZIP 和 APK |
| tests/ | 评分、听力、字幕、播客与音频校验 |
| .openai/hosting.json | 原 Sites 项目映射和静态目录，迁移时请勿向原项目发布 |

## 部署与环境

在新的静态托管项目中将发布目录设为 dist，构建命令留空。也可把 dist 内的全部文件按原目录上传到独立 HTTPS 站点根目录。不要把仓库根目录作为公开站点目录。保留大小写，正确返回 JS、JSON、MP3、WASM（application/wasm）和二进制资源。启用音频 Range 请求。确保单文件上限支持约 18 MB 的安装包。HTML、daily.json 和 news/ 建议重新验证缓存。若设置 CSP，请允许所需的 Worker、媒体、WASM 和外部播放器。

上线前用新域名验证课程、单句循环、麦克风、跟读评分、词卡、新闻、播客拖动及安装包下载。检查浏览器网络面板有无 404 和 MIME 错误。回滚时恢复整套上一版静态目录，避免混用模型和脚本。

网页无需环境变量。仅在重新制作新闻语音时可设 ECHOTRAIL_TTS 指向可写缓存，默认 ~/.cache/echotrail-us-v1。准备 Node.js、npm、Python 3、pip 和带 libmp3lame 的 FFmpeg。content/voice_us.py 首次执行会通过 pip 和 npm 获取指定依赖及模型，需联网。运行网站无需执行这些步骤。

## 内容维护

在工作副本操作并检查差异。保留旧版供回滚。

1. 新闻按 content/daily.json 现有字段更新日期、来源、双语句子和题目。从根目录运行 `node content/daily.mjs`。脚本先归档旧版，再生成配音、时间点和新版归档。仅整理现有成品时运行 `node content/archive.mjs`。检查 dist/daily.json、news/index.json、日期文件及 audio 下对应 MP3，试听首尾句。选题和撰稿需另行安排。原站北京时间每天 07:00 的平台任务不会随 Git 自动迁移。
2. 短文和词汇参照 content/stories.txt、编号 JSON、terms.txt 与 build.cjs。同步检查 dist/books.js、terms.js 和 audio 目录。保持课程 ID 稳定，否则旧进度可能指向错误课程。更换录音后同步更新切点、逐句文件和题目。
3. 播客参考 content/office/、office.py、pack_office.py 和 dist/office/ 下的编号文件。同步更新台词、时间轴、音频与选集索引。视频在 dist/videos.js 维护两平台 ID，检查外链可用性。
4. 安装包为原有成品，网页修改不会更新它们。packaging/offline.py 使用 /tmp/sdk 等本地路径。重打包需另备相应工具链和签名材料。旧离线包功能与网页有差异，逐词评分和查词以网页为准。请保留随附的第三方许可文件。

## 记录迁移和限制

学习状态保存在 localStorage 的 echo.trail.5，自上传素材使用 IndexedDB 的 echo.trail.articles。新域名无法直接访问原域名的数据。在原设备原浏览器的「下载应用与备份」里选择「导出记录」，在目标站先备份已有记录，再「导入记录」。导入将覆盖相关内置课程记录。导出不含录音和自上传素材，需另存原件。请勿将个人备份提交至公开仓库。

模型较大，首次加载和低内存设备上的处理可能较慢。录音依赖浏览器权限与安全上下文。外部播放器会受网络、地区和原视频状态影响。快照不含原 Git 历史、托管凭据、任务执行环境、构建缓存或设备私有数据。

## 验证

在仓库根目录执行

```sh
node tests/verification.cjs
node tests/sentence-notes.cjs
```

本次使用 Node.js 24 通过以上两项和本地首页 HTTP 读取检查。扩展测试按各脚本导入安装依赖，如 tests/learning.cjs 需要 jsdom，tests/audio.py 需要 NumPy 与 FFmpeg。未做真机录音、安装包重建或全部浏览器回归。
