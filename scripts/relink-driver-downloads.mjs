#!/usr/bin/env node
/**
 * 驱动下载链接替换：飞书云盘文件夹 → GitHub Release 资产
 *
 * 背景：飞书云盘链接需登录，全球客户点不开。迁移后驱动统一走 GitHub Release，
 *      实现零登录下载。
 *
 * 规则：
 * - 按文档所属系列（gxm / epa）映射到对应系列的 Release 资产
 * - GoodCard Studio 软件包（folder id I2fSfdfEyl2qIAdGGlDcO8f6nse）不是驱动，保留飞书链接并加注
 * - 已在 GitHub Release 的链接不重复处理
 */
import fs from 'node:fs';
import path from 'node:path';
import { globSync } from 'node:fs';

const MANIFEST = 'release/manifest.json';
const DOCS = 'docs';
const STUDIO_FOLDER = 'I2fSfdfEyl2qIAdGGlDcO8f6nse';

if (!fs.existsSync(MANIFEST)) {
  console.error(`✗ 未找到 ${MANIFEST}`);
  process.exit(1);
}
const man = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const bySeries = {};
for (const a of man.assets) {
  if (a.series && a.series !== 'Cleanup' && a.downloadUrl) bySeries[a.series] = a;
}
if (!bySeries.GXM || !bySeries.EPA) {
  console.error('✗ manifest 中缺少 GXM / EPA 系列的 downloadUrl');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

let changed = 0, kept = 0;
const details = [];

for (const file of walk(DOCS)) {
  const parts = file.replace(/\\/g, '/').split('/');
  const series = parts.includes('gxm') ? 'GXM' : parts.includes('epa') ? 'EPA' : null;
  const text = fs.readFileSync(file, 'utf8');
  let out = text;

  if (series) {
    const re = /https:\/\/gudecard\.feishu\.cn\/drive\/folder\/([A-Za-z0-9]+)/g;
    for (const m of [...text.matchAll(re)]) {
      const fid = m[1];
      if (fid === STUDIO_FOLDER) continue;   // 软件包，不是驱动
      const target = bySeries[series].downloadUrl;
      out = out.replace(`https://gudecard.feishu.cn/drive/folder/${fid}`, target);
      details.push(`${file.replace(/\\/g, '/')}  ${fid.slice(0, 12)}… → ${series}`);
    }
  }

  // GoodCard Studio 软件包：保留飞书链接但加注说明
  if (out.includes(`drive/folder/${STUDIO_FOLDER}`)) {
    out = out.replace(
      new RegExp(`https://gudecard\\.feishu\\.cn/drive/folder/${STUDIO_FOLDER}`, 'g'),
      `https://gudecard.feishu.cn/drive/folder/${STUDIO_FOLDER}（软件包暂由飞书云盘分发；GitHub Release 仅含驱动）`
    );
    kept++;
  }

  if (out !== text) {
    fs.writeFileSync(file, out, 'utf8');
    changed++;
  }
}

console.log(`✓ 链接替换完成：${changed} 个文件更新，${kept} 处软件包链接加注`);
for (const d of details) console.log(`  ${d}`);
