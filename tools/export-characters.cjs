// Edit the SVG masters under assets/characters, then run npm run build.
const fs = require('node:fs/promises')
const path = require('node:path')
const assert = require('node:assert/strict')
const sharp = require('sharp')

const root = path.resolve(__dirname, '..')
const versions = [
  ['a-sign', 'A', '极简剪影'],
  ['b-print', 'B', '民国版画'],
  ['c-geometry', 'C', '几何切面']
]
const people = [['shen-buyi', '沈不疑'], ['guying', '孤影']]
const wardrobeFolder = 'b-print-v2'
const wardrobe = [
  ['shen-buyi-qipao', '旗袍'],
  ['shen-buyi-trench', '风衣'],
  ['guying-suit', '西装'],
  ['guying-waistcoat', '马甲']
]
const paper = '#f4f1e8', ink = '#191815', red = '#9b201b'

async function render(source, w, h) {
  // Rasterize at the target resolution, including the 64 px size check.
  return sharp(source, { density: 72 * w / 256 }).resize(w, h).png({ compressionLevel: 9 }).toBuffer()
}

async function exportFigure(folder, name, type) {
  const id = name + '-' + type
  const master = await fs.readFile(path.join(root, 'assets', 'characters', folder, id + '.svg'))
  const height = type === 'bust' ? 256 : 768
  assert.ok(master.includes('viewBox="0 0 256 ' + height + '"'), id + ' has the wrong viewBox')
  const file = await render(master, 512, height * 2)
  const { data, info } = await sharp(file).extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  assert.ok(data.some(alpha => alpha === 255), id + ' is empty')
  for (let x = 0; x < w; x++) assert.equal(data[x] | data[w * (h - 1) + x], 0, id + ' touches top or bottom')
  for (let y = 0; y < h; y++) assert.equal(data[w * y] | data[w * (y + 1) - 1], 0, id + ' touches side')
  if (folder === wardrobeFolder) {
    // The face must remain opaque when composited over dark stage footage.
    const shen = name.startsWith('shen-buyi-')
    const [cx, cy] = type === 'full'
      ? (shen ? [140, 125] : [113, 103])
      : (shen ? [142, 86] : [109, 100])
    for (let y = cy * 2 - 10; y < cy * 2 + 10; y++) {
      for (let x = cx * 2 - 10; x < cx * 2 + 10; x++) {
        assert.equal(data[w * y + x], 255, id + ' has a gap in the face')
      }
    }
  }
  const dir = path.join(root, 'assets', 'png', folder)
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, id + '.png'), file)
  return master
}

async function preview(figures, legacy) {
  const width = 1380, height = legacy ? 1020 : 1152
  const layers = []
  const serif = 'Noto Serif CJK SC,Songti SC,SimSun,serif'
  const sans = 'Noto Sans CJK SC,Microsoft YaHei,sans-serif'
  const roman = 'Liberation Serif,Times New Roman,serif'
  function label(x, y, words, size, font = serif, color = ink, align = 'middle', weight = 600, space = 0) {
    return `<text x="${x}" y="${y}" fill="${color}" font-family="${font}" text-anchor="${align}"
      font-size="${size}" font-weight="${weight}" letter-spacing="${space}">${words}</text>`
  }
  function line(x1, y1, x2, y2, size = 1, opacity = 1) {
    return `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${ink}" opacity="${opacity}" stroke-width="${size}"/>`
  }
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${paper}"/>
    <rect x="62" y="46" width="55" height="80" fill="${red}"/>`
  svg += label(89, 80, '雌', 32, serif, paper) + label(89, 115, '雄', 32, serif, paper)
  svg += label(144, 110, '沈不疑与孤影', 64, serif, ink, 'start', 700, 4)
  svg += label(1318, 76, legacy ? '人物图形研究' : '民国版画 · 人物造型', 25, serif, ink, 'end', 600, 4)
  svg += label(1318, 111, 'WARRIOR OF MIGHT    /    FIG. ' + (legacy ? '01' : '02'), 17, roman, red, 'end', 700, 2)
  svg += line(62, 151, 1318, 151, 4) + line(62, 158, 1318, 158)
  if (legacy) {
    for (const x of [480, 900]) svg += line(x, 183, x, 954, 1, 0.4)
    for (const [i, [folder, letter, title]] of versions.entries()) {
      const cx = 270 + 420 * i
      svg += label(cx - 97, 222, letter, 43, roman, red)
      svg += label(cx - 54, 219, title, 32, serif, ink, 'start', 700, 3)
      svg += line(cx - 176, 791, cx + 176, 791, 1.2)
      for (const [j, [name, cn]] of people.entries()) {
        const x = cx + (j === 0 ? -84 : 84)
        const { full, bust } = figures.get(folder + '/' + name)
        layers.push({ input: await render(full, 192, 576), left: x - 96, top: 239 })
        svg += label(x, 833, cn, 22, serif, ink, 'middle', 600, 3)
        layers.push({ input: await render(bust, 64, 64), left: x - 32, top: 854 })
      }
      svg += label(cx, 945, '64 × 64 px', 16, sans, red, 'middle', 400, 1)
    }
  } else {
    svg += line(690, 188, 690, 1088, 1, 0.5)
    for (const [x, name] of [[376, '沈不疑'], [1004, '孤影']]) {
      svg += label(x, 222, name, 34, serif, ink, 'middle', 700, 5)
      svg += line(x - 243, 209, x - 100, 209, 1, 0.6)
      svg += line(x + 100, 209, x + 243, 209, 1, 0.6)
      svg += line(x - 270, 855, x + 270, 855, 1.5)
    }
    for (const [i, [key, outfit]] of wardrobe.entries()) {
      const cx = [230, 522, 858, 1150][i]
      const { full, bust } = figures.get(wardrobeFolder + '/' + key)
      layers.push({ input: await render(full, 224, 672), left: cx - 112, top: 211 })
      svg += label(cx, 905, outfit, 30, serif, red, 'middle', 700, 4)
      layers.push({ input: await render(bust, 136, 136), left: cx - 97, top: 933 })
      layers.push({ input: await render(bust, 64, 64), left: cx + 54, top: 999 })
    }
  }
  svg += line(62, height - 40, 1318, height - 40, 3) + line(62, height - 33, 1318, height - 33) + '</svg>'
  const dest = path.join(root, 'previews')
  await fs.mkdir(dest, { recursive: true })
  await sharp(Buffer.from(svg)).composite(layers).removeAlpha()
    .png({ palette: true, colours: 96, dither: 0, compressionLevel: 9 })
    .toFile(path.join(dest, legacy ? 'characters.png' : 'wardrobe.png'))
}

async function main() {
  const legacy = process.argv.includes('--legacy')
  const figures = new Map()
  const groups = legacy ? versions.map(([folder]) => [folder, people]) : [[wardrobeFolder, wardrobe]]
  for (const [folder, names] of groups) {
    for (const [name] of names) {
      const full = await exportFigure(folder, name, 'full')
      const bust = await exportFigure(folder, name, 'bust')
      figures.set(folder + '/' + name, { full, bust })
    }
  }
  console.log('Exported and checked ' + figures.size * 2 + ' transparent PNGs.')
  if (!process.argv.includes('--assets-only')) await preview(figures, legacy)
}

main().catch(err => { console.error(err); process.exitCode = 1 })
