#!/usr/bin/env node
/**
 * 图片链接补扩展名
 *
 * 背景：飞书原文的图片链接不带扩展名（`assets/<fileToken>`），
 * 但浏览器要靠扩展名判断 MIME 类型才能渲染 —— 必须补成 `assets/<fileToken>.png`。
 *
 * 扩展名由魔数判定（见 detect-filetype.mjs），保证与实际文件一致。
 */
import fs from 'node:fs';
import path from 'node:path';
import { detectType } from './detect-filetype.mjs';

const DOCS = 'docs';
const linkRe = /\]\(assets\/([A-Za-z0-9]+)\)/g;

let changedFiles = 0, fixedLinks = 0, missing = 0;
const missingList = [];

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

for (const file of walk(DOCS)) {
  const text = fs.readFileSync(file, 'utf8');
  const assetDir = path.join(path.dirname(file), 'assets');

  let hits = 0;
  const out = text.replace(linkRe, (m, id) => {
    hits++;
    // 找该 id 对应的实际文件（含扩展名）
    let found = null;
    if (fs.existsSync(assetDir)) {
      for (const f of fs.readdirSync(assetDir)) {
        if (f.startsWith(id) && /\.[a-z0-9]+$/i.test(f)) { found = f; break; }
      }
    }
    if (!found) {
      missing++;
      missingList.push(`${file.replace(/\\/g, '/')} → assets/${id}`);
      return m;   // 保持原样，稍后由链接闸报缺
    }
    const rel = `assets/${found}`;
    if (rel !== `assets/${id}`) fixedLinks++;
    return `](${rel})`;
  });

  if (out !== text) {
    fs.writeFileSync(file, out, 'utf8');
    changedFiles++;
    console.log(`  ✓ ${file.replace(/\\/g, '/')}  修正 ${hits} 处`);
  }
}

console.log(`\n修正完成：${changedFiles} 个文件，${fixedLinks} 处链接补全扩展名`);
if (missing) {
  console.log(`⚠ 仍有 ${missing} 处找不到对应文件：`);
  for (const m of missingList.slice(0, 12)) console.log(`    ${m}`);
}
