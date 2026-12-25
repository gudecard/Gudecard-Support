#!/usr/bin/env node
/**
 * 资产清单校验：核对 release/manifest.json 登记的资产与实际文件一致
 *
 * 检查项：
 * 1. manifest 里每个资产的 sha256 与本地实际文件一致
 * 2. 教程正文中引用的 Release 资产在 manifest 里有登记
 * 3. 本地 assets/ 图片文件全部有对应的 front-matter 引用（无孤儿文件）
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const errors = [];
const warnings = [];

const manifest = fs.existsSync('release/manifest.json')
  ? JSON.parse(fs.readFileSync('release/manifest.json', 'utf8'))
  : null;

if (!manifest) {
  console.error('✗ 未找到 release/manifest.json');
  process.exit(1);
}

// 汇总所有已登记资产
const registered = new Map();   // Release 上的实际资产名 → 记录
for (const group of [manifest.assets, manifest.videos?.assets, manifest.software?.assets]) {
  for (const a of group || []) {
    // 驱动 Release 上传时 GitHub 把文件名空格转成点，实际资产名以 releaseAssetName 为准
    const releaseName = a.releaseAssetName || a.name;
    registered.set(releaseName, a);
    registered.set(a.name, a);
  }
}

// 1) 校验本地文件与 manifest 的 sha256 一致
const LOCAL_STAGES = [
  { dir: '.migration/software', group: manifest.software?.assets },
  { dir: '.migration/videos', group: manifest.videos?.assets },
];
// 驱动成品目录（本地源）
const DRIVER_DIR = 'D:\\AI\\编程\\固得卡打印机技术运营\\固得卡打印机驱动封装\\dist\\1.0.1';

for (const { dir, group } of LOCAL_STAGES) {
  if (!group || !fs.existsSync(dir)) continue;
  for (const a of group) {
    const p = path.join(dir, a.name);
    if (!fs.existsSync(p)) { warnings.push(`本地暂存缺失（已上传，忽略）：${a.name}`); continue; }
    const buf = fs.readFileSync(p);
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    if (sha !== a.sha256) errors.push(`${a.name}：SHA256 不一致（manifest ${String(a.sha256).slice(0, 12)} vs 实际 ${sha.slice(0, 12)}）`);
    if (buf.length !== a.size) errors.push(`${a.name}：大小不一致`);
  }
}

// 驱动成品校验
for (const a of manifest.assets || []) {
  const p = path.join(DRIVER_DIR, a.file);
  if (!fs.existsSync(p)) { warnings.push(`驱动成品不存在：${a.file}`); continue; }
  const buf = fs.readFileSync(p);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  if (sha !== a.sha256) errors.push(`${a.file}：SHA256 不一致`);
  if (buf.length !== a.size) errors.push(`${a.file}：大小不一致`);
}

// 2) 教程正文引用的 Release 资产必须已登记
const cited = new Set();
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.md')) {
      const t = fs.readFileSync(p, 'utf8');
      // 资产名只取到 URL 结束（遇到空格/中文说明/括号即止）
      for (const m of t.matchAll(/releases\/download\/[^/]+\/([^\s\)\（]+?)(?=\)|（|\s|$|\*\*)/g)) cited.add(m[1]);
    }
  }
}
walk('docs');
for (const name of cited) {
  if (!registered.has(name)) errors.push(`教程引用了未登记的资产：${name}`);
}

// 3) 孤儿图片检查：assets/ 下的文件应被教程引用
function collectDocs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) collectDocs(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

const usedNames = new Set();
for (const p of collectDocs('docs')) {
  const t = fs.readFileSync(p, 'utf8');
  for (const m of t.matchAll(/assets\/([A-Za-z0-9._-]+\.(?:png|jpg|jpeg|gif|webp))/g)) usedNames.add(m[1]);
}

const orphan = [];
for (const p of collectDocs('docs')) {
  const assetsDir = path.join(path.dirname(p), 'assets');
  if (!fs.existsSync(assetsDir)) continue;
  for (const f of fs.readdirSync(assetsDir)) {
    if (!/\.(png|jpg|jpeg|gif|webp)$/i.test(f)) continue;
    if (!usedNames.has(f)) orphan.push(path.join(path.dirname(p), 'assets', f).replace(/\\/g, '/'));
  }
}
for (const o of orphan) warnings.push(`孤儿图片（未被任何教程引用）：${o}`);

if (warnings.length) {
  console.log('⚠ 警告：');
  for (const w of [...new Set(warnings)].slice(0, 15)) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 资产清单校验失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ 资产清单校验通过（登记 ${registered.size} 个资产，教程引用 ${cited.size} 个，全部匹配）`);
