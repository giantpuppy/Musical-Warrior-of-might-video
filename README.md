# 雌雄 · 讲解视频素材库

沈不疑和孤影采用 B 版民国版画风格。四套造型均有独立的全身像与头像，人物面部留白，孤影自然垂手、双手空着。

![沈不疑的旗袍和风衣、孤影的西装和马甲。下方展示同一头像在 136 和 64 像素下的效果。](previews/wardrobe.png)

## 人物素材

| 人物 | 造型 | 全身 PNG | 头像 PNG |
| --- | --- | --- | --- |
| 沈不疑 | 细竖纹旗袍、斜襟、低发髻 | [旗袍全身](assets/png/b-print-v2/shen-buyi-qipao-full.png) | [旗袍头像](assets/png/b-print-v2/shen-buyi-qipao-bust.png) |
| 沈不疑 | 敞襟长风衣、立起的领子、内搭旗袍 | [风衣全身](assets/png/b-print-v2/shen-buyi-trench-full.png) | [风衣头像](assets/png/b-print-v2/shen-buyi-trench-bust.png) |
| 孤影 | 自然偏分、额前落发、三件套西装 | [西装全身](assets/png/b-print-v2/guying-suit-full.png) | [西装头像](assets/png/b-print-v2/guying-suit-bust.png) |
| 孤影 | 衬衫、领带、马甲、双臂黑色袖箍 | [马甲全身](assets/png/b-print-v2/guying-waistcoat-full.png) | [马甲头像](assets/png/b-print-v2/guying-waistcoat-bust.png) |

[下载整个素材库](https://github.com/giantpuppy/Musical-Warrior-of-might-video/archive/refs/heads/main.zip) 后，从 [assets/png/b-print-v2](assets/png/b-print-v2/) 取用透明底 PNG。预览中的文字和标线均在素材之外。可编辑的 [SVG 源文件](assets/characters/b-print-v2/) 与 PNG 同名。

## 在剪映中使用

沈不疑面向右，孤影面向左。将两张全身图按相同缩放比例分别放在画面左右，保持图片中心等高即可对齐脚底。换装时沿用原来的位置与缩放。制作镜中人消失的效果时，将两人分轨，只对孤影一层做擦除。

| 素材 | SVG 画布 | PNG 像素 | 对齐参考 |
| --- | --- | --- | --- |
| 全身 | 256 × 768 | 512 × 1536 | 脚底约在距画布顶部 95.8% 处 |
| 头像 | 256 × 256 | 512 × 512 | 胸像底边约在距画布顶部 92.2% 处 |

人物采用墨黑 `#191815` 和纸白 `#f4f1e8`，预览用印红 `#9b201b` 标记服装。人物外部透明，面部与浅色衣料带有纸白填充，叠放在深色画面上仍能保留留白。修改 SVG 根节点的 `fill` 可以换墨色，修改 `id="paper"` 路径的 `fill` 可以换纸色。

## 重新导出

直接使用 PNG 无需安装依赖。要重新导出，可用 Node.js 22.12 或更新版本，在仓库根目录运行以下命令。

```sh
npm install
npm run build
```

- `npm run build` 从新版 SVG 生成 8 张 PNG 和 [新版对照图](previews/wardrobe.png)。排版使用 Noto Serif CJK SC 与 Liberation Serif。
- `npm run characters` 只导出新版人物 PNG。脚本检查画布、边缘透明度和面部区域的不透明度。
- `npm run legacy` 重新导出早期三组造型和[旧版对照图](previews/characters.png)。这批文件保留了早期的卷宗和实心面部设计，供历史工程使用。

人物图形由 AI 辅助起稿，经矢量化与尺寸校准制成。公开仓库只收录复用素材与工具。剧照、舞台录音、未发布脚本和剪辑工程可保存在本地的 `local/` 目录。
