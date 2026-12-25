#!/usr/bin/env node
/**
 * 软件包下载链接改写：飞书云盘 → GitHub Release / 微软官方源
 *
 * - 主程序（GoodCard Studio）：→ tutorials/software Release 直链
 * - 运行环境插件（.NET Framework / Access Database Engine）：
 *   属微软官方组件，**不转存**，改为提供官方下载源
 */
import fs from 'node:fs';
import path from 'node:path';

const SW = 'https://github.com/gudecard/Gudecard-Support/releases/download/software-v2.0.6.4';
const MS_NET = 'https://dotnet.microsoft.com/download/dotnet-framework/netframework';
const MS_ACC = 'https://www.microsoft.com/zh-cn/download/details.aspx?id=21960';

const FOLDER_STUDIO = 'I2fSfdfEyl2qIAdGGlDcO8f6nse';   // GoodCard Studio 主目录
const FOLDER_PLUGIN = 'A8AGflcXnlWMyYde6kNcYcPdnBd';   // 运行环境插件目录

const REPLACEMENTS = [
  // 主程序目录 → Release 直链（并附运行环境组件的官方下载说明）
  {
    from: `https://gudecard.feishu.cn/drive/folder/${FOLDER_STUDIO}（软件包暂由飞书云盘分发；GitHub Release 仅含驱动）`,
    to: `${SW}/GoodCardStudio-v2.0.6.4-zh-CN.zip（GoodCard Studio 主程序；运行环境组件见 [官方下载说明](https://github.com/gudecard/Gudecard-Support/releases/tag/software-v2.0.6.4)）`,
  },
  {
    from: `https://gudecard.feishu.cn/drive/folder/${FOLDER_STUDIO}`,
    to: `${SW}/GoodCardStudio-v2.0.6.4-zh-CN.zip（GoodCard Studio 主程序；运行环境组件见 [官方下载说明](https://github.com/gudecard/Gudecard-Support/releases/tag/software-v2.0.6.4)）`,
  },
  // 插件目录 → 微软官方源
  {
    from: `https://gudecard.feishu.cn/drive/folder/${FOLDER_PLUGIN}`,
    to: `${MS_NET}（.NET Framework 4 运行环境；数据库组件见 ${MS_ACC}）`,
  },
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

let changed = 0, hits = 0;
for (const file of walk('docs')) {
  const text = fs.readFileSync(file, 'utf8');
  let out = text;
  for (const r of REPLACEMENTS) {
    const n = out.split(r.from).length - 1;
    if (n > 0) { hits += n; out = out.split(r.from).join(r.to); }
  }
  if (out !== text) {
    fs.writeFileSync(file, out, 'utf8');
    changed++;
    console.log(`  ✓ ${file.replace(/\\/g, '/')}`);
  }
}
console.log(`\n改写 ${hits} 处，涉及 ${changed} 个文件`);
