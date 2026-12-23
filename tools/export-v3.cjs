/* The SVGs are the editable masters. No original artwork or network access is required. */
const fs = require('node:fs/promises')
const path = require('node:path')
const assert = require('node:assert/strict')
const sharp = require('sharp')
const version = 'b-print-v3'
const root = path.resolve(__dirname, '..')
const output = path.join(root, 'assets', 'png', version)
const preview = path.join(root, 'previews')
const ink = '#191815', paper = '#f4f1e8', red = '#9b201b'
const costumes = [
  ['shen-buyi-qipao', '沈不疑', '旗袍'],
  ['shen-buyi-trench', '沈不疑', '风衣'],
  ['guying-suit', '孤影', '长款西装'],
  ['guying-waistcoat', '孤影', '马甲']
]
const views = [['front', '正面'], ['side', '侧面'], ['back', '背面']]
const symbols = [['law', '法律'], ['social-rules', '社会规则'], ['language', '语言秩序'], ['mirror', '镜子']]
const files = new Map()
const hems = []

async function png(id, width) {
  return sharp(files.get(id), { density: 72 * width / 256 })
    .resize({ width }).png({ compressionLevel: 9 }).toBuffer()
}

async function exportAsset(id, svg, folder) {
  const full = folder === 'figures'
  const height = full ? 768 : 256
  assert.ok(svg.includes('viewBox="0 0 256 ' + height + '"'), id + ' viewBox')
  assert.ok(!/<(?:image|script|foreignObject)\b/.test(svg), id + ' is not self-contained')
  files.set(id, Buffer.from(svg))
  const data = await png(id, 512)
  const { data: a, info } = await sharp(data).extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  assert.equal(w, 512)
  assert.equal(h, height * 2)
  let top = h, bottom = -1
  for (let y = 0; y < h; y++) {
    assert.equal(a[w * y] | a[w * (y + 1) - 1], 0, id + ' reaches left or right edge')
    if (a.subarray(y * w, (y + 1) * w).some(v => v > 128)) {
      top = Math.min(y, top)
      bottom = y
    }
  }
  assert.ok(top > 0 && bottom < h - 1 && bottom > top, id + ' invalid bounds')
  if (full) {
    assert.ok(Math.abs(top - (id.startsWith('shen-') ? 142 : 76)) <= 4, id + ' head height')
    assert.ok(Math.abs(bottom - 1471) <= 4, id + ' baseline')
    if (id.startsWith('shen-buyi-trench-') || id.startsWith('guying-suit-')) {
      // At ankle level the coat still spans over half the frame. The shoes do not.
      let y = bottom
      for (; y > top; --y) {
        const row = a.subarray(y * w, (y + 1) * w)
        if (row.lastIndexOf(255) - row.indexOf(255) >= w / 2) break
      }
      const gap = bottom - y
      assert.ok(gap >= 66 && gap <= 112, id + ' hem out of range')
      hems.push(gap)
    }
  }
  if (folder !== 'symbols' && !id.endsWith('-back')) {
    const y = full ? top + 100 : 198
    for (let x = 246; x < 266; x++) assert.equal(a[y * w + x], 255, id + ' transparent face')
  }
  await fs.mkdir(path.join(output, folder), { recursive: true })
  await fs.writeFile(path.join(output, folder, id + '.png'), data)
}

async function load(group, id) {
  return fs.readFile(path.join(root, 'assets', group, version, id + '.svg'), 'utf8')
}

async function main() {
  for (const [key] of costumes) {
    for (const [angle] of views) {
      const id = key + '-' + angle
      await exportAsset(id, await load('characters', id), 'figures')
    }
    const id = key + '-icon'
    await exportAsset(id, await load('icons', id), 'portraits')
  }
  for (const [id] of symbols) {
    const svg = await load('icons', id)
    await exportAsset(id, svg, 'symbols')
    await exportAsset(id + '-paper', svg.replaceAll(ink, paper), 'symbols')
  }
  assert.equal(hems.length, 6)
  assert.ok(Math.max(...hems) - Math.min(...hems) <= 12, 'Check coat lengths across views')
  console.log('Coat hems above baseline (px): ' + hems.join(', '))
  console.log('Exported and validated ' + files.size + ' transparent PNGs.')
  if (!process.argv.includes('--assets-only')) {
    await fs.mkdir(preview, { recursive: true })
    await board()
    await iconBoard()
    await coatBoard()
  }
}

const serif = 'Noto Serif CJK SC,Songti SC,SimSun,serif'
const roman = 'Liberation Serif,Times New Roman,serif'
function text(x, y, word, size, color = ink, align = 'middle', font = serif, tracking = 2) {
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${font}" text-anchor="${align}" font-size="${size}" font-weight="700" letter-spacing="${tracking}">${word}</text>`
}
function rule(x1, y1, x2, y2, stroke = 1, opacity = 1) {
  return `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="${ink}" stroke-width="${stroke}" opacity="${opacity}"/>`
}
function header(width, height, title, number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${paper}"/>
    <rect x="60" y="42" width="54" height="80" fill="${red}"/>` +
    text(88, 76, '雌', 32, paper) + text(88, 111, '雄', 32, paper) +
    text(141, 105, title, 60, ink, 'start', serif, 5) +
    text(width - 60, 70, '民国版画', 25, ink, 'end', serif, 4) +
    text(width - 60, 109, 'WARRIOR OF MIGHT    /    FIG. ' + number, 18, red, 'end', roman) +
    rule(60, 148, width - 60, 148, 4) + rule(60, 155, width - 60, 155) +
    rule(60, height - 42, width - 60, height - 42, 3) + rule(60, height - 35, width - 60, height - 35)
}
async function writeBoard(svg, layers, name) {
  await sharp(Buffer.from(svg + '</svg>')).composite(layers)
    .png({ palette: true, colours: 96, dither: 0, compressionLevel: 9 })
    .toFile(path.join(preview, name + '.png'))
}
async function board() {
  let svg = header(1560, 1730, '人物三视图', '03')
  const layers = []
  svg += rule(780, 186, 780, 886, 1, 0.45) + rule(780, 937, 780, 1653, 1, 0.45)
  svg += rule(60, 911, 1500, 911, 2)
  for (const [i, [key, name, look]] of costumes.entries()) {
    const cx = i % 2 ? 1140 : 420
    const y = i < 2 ? 0 : 750
    svg += text(cx - 314, y + 220, '0' + (i + 1), 32, red, 'start', roman)
    svg += text(cx - 250, y + 219, name + ' · ' + look, 29, ink, 'start')
    svg += rule(cx + 58, y + 208, cx + 305, y + 208, 1, 0.6)
    svg += rule(cx - 315, y + 832, cx + 315, y + 832, 1.2)
    for (const [j, [angle, label]] of views.entries()) {
      const x = cx + (j - 1) * 223
      layers.push({ input: await png(key + '-' + angle, 208), top: y + 234, left: x - 104 })
      svg += text(x, y + 872, label, 21)
    }
  }
  await writeBoard(svg, layers, 'turnarounds')
}
async function coatBoard() {
  let svg = header(1680, 1014, '大衣造型对照', '05')
  const layers = []
  for (const [j, [angle, label]] of views.entries()) {
    const cx = 320 + j * 520
    if (j) svg += rule(cx - 260, 193, cx - 260, 938, 1, 0.42)
    for (const [k, key] of ['shen-buyi-trench', 'guying-suit'].entries()) {
      const image = await png(key + '-' + angle, 240)
      layers.push({ input: image, top: 182, left: cx + (k ? 0 : -240) })
    }
    svg += rule(cx - 234, 872, cx + 234, 872, 1.2)
    svg += text(cx, 928, label, 28, red, 'middle', serif, 5)
  }
  await writeBoard(svg, layers, 'coats')
}
async function iconBoard() {
  let svg = header(1400, 930, '人物与概念图标', '04')
  const layers = []
  svg += rule(60, 537, 1340, 537, 1.5)
  for (let i = 0; i < 4; i++) {
    const [key, name, look] = costumes[i]
    const [symbol, label] = symbols[i]
    const x = 220 + 320 * i
    layers.push({ input: await png(key + '-icon', 208), top: 186, left: x - 104 })
    svg += text(x, 430, name + ' · ' + look, 24)
    layers.push({ input: await png(key + '-icon', 64), top: 447, left: x - 60 })
    layers.push({ input: await png(key + '-icon', 32), top: 476, left: x + 22 })
    layers.push({ input: await png(symbol, 164), top: 568, left: x - 82 })
    svg += text(x, 770, label, 24, red)
    svg += `<circle cx="${x}" cy="829" r="33" fill="${ink}"/>`
    layers.push({ input: await png(symbol + '-paper', 50), top: 804, left: x - 25 })
  }
  await writeBoard(svg, layers, 'icons')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
