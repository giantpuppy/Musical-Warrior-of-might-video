# 雌雄 · 讲解视频素材库

本仓库保存音乐剧《雌雄》讲解视频中可跨镜头复用的图形和导出脚本。第一批为沈不疑与孤影的三组候选形象，含全身和头像，尚未定稿。

![沈不疑与孤影的三组全身剪影，下方为 64 像素头像测试](previews/characters.png)

## 选取素材

| 方向 | 视觉特征 | 剪映用透明 PNG | 可编辑 SVG |
| --- | --- | --- | --- |
| A 极简剪影 | 发髻、斜襟和西装驳领，适合缩小放入圆环 | [A 组 PNG](assets/png/a-sign/) | [A 组 SVG](assets/characters/a-sign/) |
| B 民国版画 | 旗袍竖纹、头发和卷宗刻线，适合全身对望 | [B 组 PNG](assets/png/b-print/) | [B 组 SVG](assets/characters/b-print/) |
| C 几何切面 | 棱角与大块留白，适合分块遮罩 | [C 组 PNG](assets/png/c-geometry/) | [C 组 SVG](assets/characters/c-geometry/) |

[下载整个素材库](https://github.com/giantpuppy/Musical-Warrior-of-might-video/archive/refs/heads/main.zip) 后，解压并从 `assets/png` 选取单人图形。文件名中 `shen-buyi` 为沈不疑，`guying` 为孤影，`full` 为全身，`bust` 为头像。预览中的标题、标线与底色都在素材之外。

沈不疑面向右，孤影面向左。孤影暂借用剧照中西装、领带和卷宗的造型。将两个全身图按相同比例分别放在左右两侧，保持图片中心等高，就能让两人相对而立。擦除镜像时可只给孤影这一层加遮罩。

## 构图与颜色

| 素材 | SVG 画布 | PNG 像素 | 对齐参考 |
| --- | --- | --- | --- |
| 全身 | 256 × 768 | 512 × 1536 | 脚底约在距画布顶部 95.8% 处 |
| 头像 | 256 × 256 | 512 × 512 | 胸像底边约在距画布顶部 92.2% 处 |

预览沿用《雌雄》歌曲二选一的纸白 `#f4f1e8`、墨黑 `#191815` 和印红 `#9b201b`。人物采用单色矢量路径，所有留白都透明。深色舞台背景上可以将 SVG 根节点的 `fill` 改为纸白后再导出。

## 重新导出

直接使用透明 PNG 无需安装依赖。需要改色或修形时，编辑 `assets/characters` 下对应的 SVG。使用 Node.js 22.12 或更新版本，在仓库根目录运行以下命令。

```sh
npm install
npm run characters
```

脚本检查画布尺寸、图形是否为空和四边透明留白，并覆盖对应的 PNG。运行 `npm run build` 可同时更新 `previews/characters.png`。预览排版使用思源宋体风格的 Noto Serif CJK SC、Noto Sans CJK SC 和 Liberation Serif，缺少这些字体时排版可能略有变化。

人物图形由 AI 辅助起稿，经矢量化与尺寸校准制成。公开仓库仅收录复用素材与工具。剧照、舞台录音、未发布脚本和剪辑工程请放在本地的 `local/` 目录。
