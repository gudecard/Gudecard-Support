#!/usr/bin/env node
/**
 * 视频资产重命名：中文名 → 规范 ASCII 名
 *
 * 原因：GitHub Release 资产名不支持中文，会被截断成 `Agilia.CN.mp4` 这类残缺名，
 *       多个视频因此撞名（422 already_exists）。且中文名对全球客户不友好。
 *
 * 命名规范：<机型>-<用途>[-<语言>].mp4
 *   机型：GoodCardStudio / XR260DK / GS200PRO / MC660 / APTEO / EPX200 / EPX300 / Agilia
 *   用途：QuickStart（快速使用）/ Cleaning（清洁维护）/ Unboxing（开箱安装）
 *   语言：CN / EN
 */
import fs from 'node:fs';
import path from 'node:path';

const RENAME = {
  'goodcard软件使用教程CN.mp4':  'GoodCardStudio-QuickStart-CN.mp4',
  'goodcard软件使用教程EN.mp4':  'GoodCardStudio-QuickStart-EN.mp4',
  'XR260D_K系列快速使用指导CN.mp4':  'XR260DK-QuickStart-CN.mp4',
  'XR260D_K系列快速使用指导EN.mp4':  'XR260DK-QuickStart-EN.mp4',
  'XR260D_K系列清洁维护教程CN.mp4':  'XR260DK-Cleaning-CN.mp4',
  'XR260D_K系列清洁维护教程EN.mp4':  'XR260DK-Cleaning-EN.mp4',
  'GS200PRO快速使用指导CN.mp4':  'GS200PRO-QuickStart-CN.mp4',
  'GS200PRO快速使用指导EN.mp4':  'GS200PRO-QuickStart-EN.mp4',
  'GS200PRO清洁维护教程CN.mp4':  'GS200PRO-Cleaning-CN.mp4',
  'GS200PRO清洁维护教程EN.mp4':  'GS200PRO-Cleaning-EN.mp4',
  'MC660快速使用指导_CN.mp4':  'MC660-QuickStart-CN.mp4',
  'MC660快速使用指导_EN.mp4':  'MC660-QuickStart-EN.mp4',
  'MC660清洁维护-CN.mp4':  'MC660-Cleaning-CN.mp4',
  'MC660清洁维护-EN.mp4':  'MC660-Cleaning-EN.mp4',
  'Apteo开箱安装.mp4':  'APTEO-Unboxing.mp4',
  'Apteo完整清洁教程.mp4':  'APTEO-Cleaning.mp4',
  'EPX200快速使用指导CN.mp4':  'EPX200-QuickStart-CN.mp4',
  'EPX200_Zenius2清洁教程.mp4':  'EPX200-Zenius2-Cleaning.mp4',
  'EPX300快速使用指导CN.mp4':  'EPX300-QuickStart-CN.mp4',
  'EPX300快速使用指导EN.mp4':  'EPX300-QuickStart-EN.mp4',
  'EPX300清洁维护教程CN.mp4':  'EPX300-Cleaning-CN.mp4',
  'EPX300清洁维护教程EN.mp4':  'EPX300-Cleaning-EN.mp4',
  'Agilia快速使用指导CN.mp4':  'Agilia-QuickStart-CN.mp4',
  'Agilia快速使用指导EN.mp4':  'Agilia-QuickStart-EN.mp4',
  'Agilia清洁维护CN.mp4':  'Agilia-Cleaning-CN.mp4',
  'Agilia清洁维护EN.mp4':  'Agilia-Cleaning-EN.mp4',
};

const STAGE = '.migration/videos';

// 1) 重命名本地文件
let renamed = 0;
for (const [from, to] of Object.entries(RENAME)) {
  const src = path.join(STAGE, from);
  const dst = path.join(STAGE, to);
  if (fs.existsSync(src) && !fs.existsSync(dst)) {
    fs.renameSync(src, dst);
    renamed++;
    console.log(`  ✓ ${from} → ${to}`);
  }
}
console.log(`\n本地重命名 ${renamed} 个`);

// 2) 更新已下载清单
const listFile = '.migration/videos-downloaded.json';
if (fs.existsSync(listFile)) {
  const rows = JSON.parse(fs.readFileSync(listFile, 'utf8'));
  for (const r of rows) {
    if (RENAME[r.name]) {
      r.origName = r.name;
      r.name = RENAME[r.name];
    }
  }
  fs.writeFileSync(listFile, JSON.stringify(rows, null, 2), 'utf8');
  console.log('✓ 已下载清单已更新');
}

// 3) 更新教程正文里的视频链接（飞书链接 → Release 占位，待发布后回填真实 URL）
const REL_BASE = 'https://github.com/gudecard/Gudecard-Support/releases/download/tutorials-v1.0';
let docChanged = 0, linkFixed = 0;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

// file-token → ASCII 名
const token2name = {};
for (const [from, to] of Object.entries(RENAME)) {
  const v = JSON.parse(fs.readFileSync('.migration/videos-manifest.json', 'utf8'))
    .find((x) => x.title === from);
  if (v) token2name[v.id] = to;
}

for (const file of walk('docs')) {
  const text = fs.readFileSync(file, 'utf8');
  let out = text;
  for (const [token, name] of Object.entries(token2name)) {
    const re = new RegExp(`\\]\\(https://gudecard\\.feishu\\.cn/file/${token}\\)`, 'g');
    if (re.test(out)) {
      out = out.replace(re, `](${REL_BASE}/${name})`);
      linkFixed++;
    }
  }
  if (out !== text) {
    fs.writeFileSync(file, out, 'utf8');
    docChanged++;
  }
}
console.log(`✓ 教程视频链接更新 ${linkFixed} 处（${docChanged} 个文件）`);

fs.writeFileSync('.migration/video-name-map.json', JSON.stringify(RENAME, null, 2), 'utf8');
console.log('✓ 名称映射已存 .migration/video-name-map.json');
