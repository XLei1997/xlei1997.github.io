# Xiangyong Lei · 雷享勇

[中文主页](https://xlei1997.github.io/) · [English](https://xlei1997.github.io/en/) · [文献雷达](https://xlei1997.github.io/#radar)

福建师范大学地理科学学院。研究方向包括融雪径流与流域异质性、陆面过程与模型不确定性、极端降水与洪水风险。

## 文献雷达

每周五更新。每期一个双语 JSON 文件，按检索窗口的结束日期命名。网页从 radar/index.json 读取期次列表。收藏和自行导入的内容只保存在当前浏览器。

## 维护主页

中英文页面共用一套源文件。个人简介与任职经历在 `src/academic-page.tsx`，研究方向和配图在 `src/research.tsx`，论文题录在 `src/papers.json`，会议报告在 `src/profile.ts`，引文统计及核对日期在 `src/components.tsx`。更新题录后，页面会分别统计已发表和录用待刊的论文。

在 Node.js 20 或更高版本下运行 `npm install`，再运行 `npm run build`。脚本校验周报和图片路径，并生成 `index.html`、`en/index.html` 和 `assets/site.js`。将更新的源文件和生成文件一起提交到 `main` 分支，GitHub Pages 从根目录发布。

仅新增周报时，将当期文件放入 `radar/`，再将日期按从新到旧的顺序写入 `radar/index.json`。浏览器会在加载页面时读取最新期次，无需重新构建主页。

各研究方向下的论文图附有研究出处和原文链接。版权和许可按原始来源执行。第三方程序许可见 THIRD-PARTY.txt。
