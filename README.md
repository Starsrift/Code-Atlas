# Code Atlas · 代码星图

> **An Observatory of Computing Thought**
> 代码之外，是人类数十年的思维沉淀。

**Code Atlas** 是一座 **100% 纯前端模拟、零开发环境依赖、面向全便携设备（桌面 / iPad / 折叠屏 / 手机）** 的编程语言思想观星台。写代码留给 IDE；在这里，只需轻点、切换模拟编译器版本、看 30 秒交互微演示、听一段语音导览，就能轻松看透不同语言的思想演化。

## 核心特点

- **无限扩展的宇宙艺术主页**：60fps 实时生成式星云、极光光纱、流体星尘、精密轨道星环与触屏引力交互，不死板绑定固定语言数量。
- **纯前端模拟版本时光机**：零延迟一键切换语言演进版本（如 `Java 8 → 14 → 17 → 21`、`C++11 → 17 → 20 → 23`、`Python 3.8 → 3.10 → 3.12`、`C89 → C99 → C11 → C23`），直观看清写法演进与编译器幕后脱糖真相。
- **多媒体微胶囊（HTML / MP3 / MP4）**：每个语法糖或思想知识点支持交互式 HTML 微演示、语音导览（内置朗读或自定义 `.mp3`）以及短视频 `.mp4` 插槽。
- **极致减法与全触控适配**：全站仅 2 层结构，无笨重 IDE、无大黑框终端，专为桌面、iPad、折叠屏与手机打磨触控阅读体验。

## 本地运行

```bash
npm install
npm run dev
```

默认运行在 `http://localhost:5173`，同一局域网下的 iPad / 折叠屏 / 手机可直接通过终端打印的局域网 IP 访问预览。

## 如何持续扩展新语言与新微胶囊

1. **新增编程语言**：在 [src/registry/languages.ts](src/registry/languages.ts) 的 `LANGUAGES` 数组中配置新语言（名称、光谱配色、版本列表）并设 `active: true`，再在 [src/content/index.ts](src/content/index.ts) 注册其胶囊数组，主页星域条与顶栏自动生效。
2. **持续上新语法糖 / 知识点**：在对应语言文件（如 [src/content/java.ts](src/content/java.ts)）追加一条 `ThoughtCapsule` 记录即可。
3. **挂载本地 HTML / MP3 / MP4 素材**：将素材放入 `public/media/` 目录，并在胶囊的 `media` 字段中填入 `htmlSrc` / `audioSrc` / `videoSrc`（例如 `"/media/java-record.mp4"`）。
