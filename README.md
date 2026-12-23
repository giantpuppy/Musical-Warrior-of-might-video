# 雌雄 · 讲解视频素材库

第三版延续民国版画风格。沈不疑和孤影均双手自然下垂，面部留白。四套服装各有正面、侧面、背面全身像，另配单独简化的人物图标。

[下载整个素材库](https://github.com/giantpuppy/Musical-Warrior-of-might-video/archive/refs/heads/main.zip) 后，剪映用的第三版透明 PNG 在 [assets/png/b-print-v3](assets/png/b-print-v3/) 下。所有预览中的标题、标线与背景均在素材之外。

## 人物三视图

![沈不疑的旗袍与风衣、孤影的长款西装与马甲，按正面、侧面和背面排列](previews/turnarounds.png)

| 角色与造型 | 正面 PNG | 侧面 PNG | 背面 PNG | 人物图标 PNG |
| --- | --- | --- | --- | --- |
| 沈不疑 · 旗袍 | [正面](assets/png/b-print-v3/figures/shen-buyi-qipao-front.png) | [向右](assets/png/b-print-v3/figures/shen-buyi-qipao-side.png) | [背面](assets/png/b-print-v3/figures/shen-buyi-qipao-back.png) | [旗袍图标](assets/png/b-print-v3/portraits/shen-buyi-qipao-icon.png) |
| 沈不疑 · 风衣 | [正面](assets/png/b-print-v3/figures/shen-buyi-trench-front.png) | [向右](assets/png/b-print-v3/figures/shen-buyi-trench-side.png) | [背面](assets/png/b-print-v3/figures/shen-buyi-trench-back.png) | [风衣图标](assets/png/b-print-v3/portraits/shen-buyi-trench-icon.png) |
| 孤影 · 长款西装 | [正面](assets/png/b-print-v3/figures/guying-suit-front.png) | [向左](assets/png/b-print-v3/figures/guying-suit-side.png) | [背面](assets/png/b-print-v3/figures/guying-suit-back.png) | [西装图标](assets/png/b-print-v3/portraits/guying-suit-icon.png) |
| 孤影 · 马甲 | [正面](assets/png/b-print-v3/figures/guying-waistcoat-front.png) | [向左](assets/png/b-print-v3/figures/guying-waistcoat-side.png) | [背面](assets/png/b-print-v3/figures/guying-waistcoat-back.png) | [马甲图标](assets/png/b-print-v3/portraits/guying-waistcoat-icon.png) |

全身像的画布均为 512 × 1536 像素，脚底距上沿约 1472 像素。沈不疑略矮于孤影。换装时保持图层位置与缩放比例一致，即可对齐头顶和脚底。镜像场景可以把沈不疑放在左侧，孤影放在右侧，给孤影单独加擦除遮罩。三视图是独立静态素材。

## 大衣造型对照

![沈不疑和孤影的浅色与深色长大衣按同一脚底基线对照](previews/coats.png)

两件长大衣都放宽了肩背和下摆，衣摆接近脚踝。沈不疑的风衣采用宽翻领，袋口在肘部高度，手腕处保留袖袢。孤影的大衣保留肩袢，前襟露出马甲和领带。背面均有双扣腰袢和长褶。衣料细节按舞台画面简化。

沿用原来的文件名 `shen-buyi-trench` 和 `guying-suit`，方便替换现有工程中的素材。[调整前的四套造型](https://github.com/giantpuppy/Musical-Warrior-of-might-video/blob/132b52808b0ad078395cac9de3f493b5c050b5e9/previews/turnarounds.png) 仍可查看。

## 人物与概念图标

![四套服装的头像，附 64 像素与 32 像素预览，以及四枚概念图标的正色和反白效果](previews/icons.png)

图标 PNG 均为 512 × 512 像素。人物图标保留了发型和领口，简化了细条纹。四枚概念图标各有两种颜色，适合浅色纸面和深色圆环。

| 概念 | 图形 | 墨黑 | 纸白 |
| --- | --- | --- | --- |
| 法律 | 天平 | [黑](assets/png/b-print-v3/symbols/law.png) | [白](assets/png/b-print-v3/symbols/law-paper.png) |
| 社会规则 | 人群与对勾 | [黑](assets/png/b-print-v3/symbols/social-rules.png) | [白](assets/png/b-print-v3/symbols/social-rules-paper.png) |
| 语言秩序 | 对话框 | [黑](assets/png/b-print-v3/symbols/language.png) | [白](assets/png/b-print-v3/symbols/language-paper.png) |
| 镜像与幻想 | 立镜 | [黑](assets/png/b-print-v3/symbols/mirror.png) | [白](assets/png/b-print-v3/symbols/mirror-paper.png) |

## 修改与导出

直接使用 PNG 无需安装依赖。[全身 SVG](assets/characters/b-print-v3/) 和 [图标 SVG](assets/icons/b-print-v3/) 为可编辑的矢量源文件。墨黑为 `#191815`，纸白为 `#f4f1e8`，印红为 `#9b201b`。人物的脸和浅色衣料有纸白底色。

需要修改源文件时，使用 Node.js 22.12 或更新版本，在仓库根目录运行以下命令。

```sh
npm install
npm run build
```

- `npm run build` 导出 24 张透明 PNG，检查尺寸、边界、头顶与脚底对齐、衣摆高度及面部不透明度，并生成三张预览。预览字体为 Noto Serif CJK SC 和 Liberation Serif。
- `npm run characters` 只导出第三版 PNG，跳过预览。
- `npm run v2` 和 `npm run legacy` 分别重建[第二版四套造型](previews/wardrobe.png)与[第一版三种风格](previews/characters.png)，历史素材路径保持不变。

人物与图标由 AI 辅助起稿，经矢量化和尺寸校准制成。公开仓库只收录可复用图形与工具。剧照、录音、未发布脚本与剪辑工程可保存在本地的 `local/` 目录。

## 人物定稿与历史备选

在完整克隆的仓库根目录用 Python 3 运行 `python3 tools/pack-cast.py`，可在 `cast-pack/` 生成两个独立压缩包。脚本读取已有素材，包含旧大衣的版本需要本地保留 Git 历史。

- 定稿包收录 V3.1 的 12 张全身像、4 枚人物头像、对应 SVG 和中文文件索引。人物换装与独立道具分开处理。
- 备选包收录 V1 三种风格、V2 四套半侧身和 V3.0 的六张旧大衣视图。交手、持卷宗等姿势只作备选。

## 后续动画图标

新增概念图标优先从[新版枯白图标库](https://icons.kubai.design/zh/icons/?style=line&category=transport)选择 Kubai Line。可以切换分类，人物仍使用本项目的版画素材。大他者圆环的三处位置依次对应天平、人群与规则、对话。镜像段单独用镜子。统一用墨黑和纸白，印红留给当前强调点。

按[官方导出说明](https://icons.kubai.design/zh/docs/guides/figma/)保留源文件版权声明。导出的 SVG 用作静态图形，在视频时间线上单独控制入场、停留与消失。仓库已有四枚概念图标仍作本地备选。
