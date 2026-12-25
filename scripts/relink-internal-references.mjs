#!/usr/bin/env node
/**
 * 飞书 wiki 引用 → 仓库内部相对链接
 *
 * 飞书教程正文里有大量"参见其他教程"的链接，原指向飞书 wiki（需登录）。
 * 这些目标文档其实都已迁入本仓库，改为仓库内相对链接即可实现零登录跳转。
 *
 * 飞书 doc-id → 仓库相对路径 映射（由 convert-from-feishu.mjs 的 MAP 反推）
 */
import fs from 'node:fs';
import path from 'node:path';

// doc-id → docs/ 相对路径
const ID2PATH = {
  'VFxHwh5Boi9z4Gk9LOqcfFCAnnf': 'general/goodcard-studio/quickstart.md',
  'H2N0wTMlsidLmUkYEqwcGKuYnwh': 'general/goodcard-studio/troubleshooting.md',
  'AhMOwYKYnipHifknGNZcFUd3nte': 'gxm/xr260d-k/quickstart.md',
  'Ii5twrMDbiztvckDP4Ncu2SBnyc': 'gxm/xr260d-k/advanced.md',
  'Yfz6wtFldiSiTIkBuJkc80aHnyg': 'gxm/xr260d-k/troubleshooting.md',
  'NpJ8wvCDQiYiaHkqWxDcJ6f9nFg': 'gxm/gs200-pro/quickstart.md',
  'Y4VZwQxijiA9SxkUqWucg6gVnve': 'gxm/gs200-pro/advanced.md',
  'VpRjwuCSTi6grZkwXnVcRE53nab': 'gxm/gs200-pro/troubleshooting.md',
  'TwiXwp8uZinVxjkiZvCcPLdXnLb': 'gxm/mc660/quickstart.md',
  'MjJAwLQ0FiTmLukjBescvt73nvf': 'gxm/mc660/advanced.md',
  'UTsKwnXMAiia23kooP7cYFnyncW': 'gxm/mc660/troubleshooting.md',
  'IbEywdcViiQG1Ck1ZL3cemxCn2g': 'epa/apteo/quickstart.md',
  'IycWwDfCgilgGWkkZZrcevoJnAd': 'epa/apteo/advanced.md',
  'OZKiwSK9SieHZWkg5CIcmshHnye': 'epa/epx200-zn2/quickstart.md',
  'E4rXwLwcdilCR6kc547cOaMZnIf': 'epa/epx200-zn2/advanced.md',
  'VDVGwmz2FiATTFkzPulc6Uq4nQD': 'epa/epx300-ep2/quickstart.md',
  'Zb3jwJeseiWt4vkLdP5c96lRnG9': 'epa/epx300-ep2/advanced.md',
  'ViJcwN3VniSHnJkRTqKchg4wnzg': 'epa/agilia/quickstart.md',
  'AsmPwKfu3ibH2Skrc7RcLZZqnrc': 'epa/agilia/advanced.md',
  'M6u1wdffCiy4k7kcCWlcJMt3nr3': 'epa/agilia/troubleshooting.md',
  // 故障代码表：对应 xr260d-k 的故障文档
  'L6EuwtXDIi98jHka4UUc8mmenHe': 'gxm/xr260d-k/error-codes.md',
};

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

let changedFiles = 0, rewritten = 0, unresolved = [];

for (const file of walk('docs')) {
  const text = fs.readFileSync(file, 'utf8');
  const dir = path.dirname(file);
  let out = text;

  for (const [id, target] of Object.entries(ID2PATH)) {
    const re = new RegExp(`\\]\\(https://gudecard\\.feishu\\.cn/wiki/${id}\\)`, 'g');
    if (!re.test(out)) continue;
    // 目标文件必须真实存在
    const targetAbs = path.join('docs', target);
    if (!fs.existsSync(targetAbs)) { unresolved.push(`${file} → ${target}`); continue; }
    // 计算相对路径
    let rel = path.relative(dir, targetAbs).replace(/\\/g, '/');
    if (!rel.startsWith('.')) rel = `./${rel}`;
    out = out.replace(re, `](${rel})`);
    rewritten++;
  }

  // 记录仍未解析的 wiki 链接
  for (const m of out.matchAll(/\]\(https:\/\/gudecard\.feishu\.cn\/wiki\/([A-Za-z0-9]+)\)/g)) {
    unresolved.push(`${file} → 未映射 ${m[1].slice(0, 14)}…`);
  }

  if (out !== text) {
    fs.writeFileSync(file, out, 'utf8');
    changedFiles++;
  }
}

console.log(`改写 ${rewritten} 处 wiki 链接，涉及 ${changedFiles} 个文件`);
if (unresolved.length) {
  console.log(`\n未解析 ${unresolved.length} 处：`);
  for (const u of [...new Set(unresolved)].slice(0, 15)) console.log(`  ${u}`);
}
