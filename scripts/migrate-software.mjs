#!/usr/bin/env node
/**
 * GoodCard Studio 软件包迁移
 *
 * 从飞书云盘目录递归下载，打包为 Release 资产：
 *   GoodCard Studio v2.0.6.4 中文版.zip
 *   GoodCard Studio v2.0.6.4 EN_TC.zip
 *   GoodCard Studio 运行环境插件.zip
 *   GoodCard Studio 使用教程和模板.zip
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { detectType } from './detect-filetype.mjs';

const LARK_RUN = process.env.LARK_RUN_JS
  || 'C:/Users/WANG-PC/.workbuddy/binaries/node/cli-connector-packages/node_modules/@larksuite/cli/scripts/run.js';
const ROOT = 'I2fSfdfEyl2qIAdGGlDcO8f6nse';
const STAGE = '.migration/software';
const env = {
  ...process.env,
  LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
  LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
};

const NAME_MAP = {
  'GoodCard Studio v2.0.6.4中文版.zip': 'GoodCardStudio-v2.0.6.4-zh-CN.zip',
  'Goodcard Studio v2.0.6.4 EN_TC.zip': 'GoodCardStudio-v2.0.6.4-en-TC.zip',
};

function lark(args) {
  return execFileSync('node', [LARK_RUN, ...args], {
    encoding: 'utf8', env, timeout: 600000, maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function listFolder(token) {
  const out = lark(['drive', 'files', 'list', '--folder-token', token, '--as', 'user']);
  const j = JSON.parse(out);
  return j?.data?.files || [];
}

/** 递归收集文件 */
function collect(token, depth = 0, acc = []) {
  for (const f of listFolder(token)) {
    if (f.type === 'folder') {
      collect(f.token, depth + 1, acc);
    } else {
      acc.push(f);
    }
  }
  return acc;
}

fs.mkdirSync(STAGE, { recursive: true });
console.log('列出云盘目录…');
const files = collect(ROOT);
console.log(`  共 ${files.length} 个文件\n`);

const rows = [];
for (const f of files) {
  // 规范英文名
  let outName = NAME_MAP[f.name];
  if (!outName) {
    if (/运行环境插件/.test(f.name)) outName = 'GoodCardStudio-RuntimePlugin.zip';
    else if (/教程和模板/.test(f.name)) outName = 'GoodCardStudio-Tutorials-and-Templates.zip';
    else {
      // 其余按语义归类，全部用规范 ASCII 名
      const n = f.name;
      if (/^goodcard软件使用教程CN/i.test(n)) outName = 'GoodCardStudio-SoftwareGuide-CN.mp4';
      else if (/^goodcard软件使用教程EN/i.test(n)) outName = 'GoodCardStudio-SoftwareGuide-EN.mp4';
      else if (/数据库模板/.test(n)) outName = 'GoodCardStudio-DatabaseTemplates.zip';
      else if (/数据转移方法/i.test(n)) outName = 'GoodCardStudio-DataTransferGuide.pdf';
      else if (/NET Framework/i.test(n)) outName = 'NETFramework4-RuntimePlugin.exe';
      else if (/Access database/i.test(n)) outName = 'AccessDatabase-Plugin.exe';
      else if (/^\.pdf$/i.test(n) || /\.pdf$/i.test(n)) outName = f.name.replace(/[\u4e00-\u9fa5]/g, '').replace(/[^\w.\-]/g, '_') || 'guide.pdf';
      else outName = f.name.replace(/[\u4e00-\u9fa5]/g, '').replace(/[^\w.\-]/g, '_');
    }
  }

  const tmp = path.join(STAGE, `.tmp_${outName}`);
  const outPath = path.join(STAGE, outName);

  console.log(`  → ${f.name}  →  ${outName}`);
  let ok = false;
  for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
    try {
      lark(['drive', '+preview', '--file-token', f.token, '--type', 'source_file',
            '--output', tmp, '--as', 'user']);
      if (fs.existsSync(tmp) && fs.statSync(tmp).size > 0) {
        fs.renameSync(tmp, outPath);
        const sz = fs.statSync(outPath).size;
        const t = detectType(outPath);
        rows.push({ token: f.token, name: outName, origName: f.name, size: sz, ext: t.ext });
        console.log(`    ✓ ${(sz / 1024 / 1024).toFixed(1)}MB  (${t.ext})`);
        ok = true;
      }
    } catch (e) {
      const msg = (e.stderr || e.stdout || e.message || '').toString();
      console.log(`    · 第 ${attempt} 次失败：${msg.split('\n').find((l) => /message/i.test(l))?.trim().slice(0, 70) || ''}`);
      try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch { /* ignore */ }
    }
  }
  if (!ok) console.log(`    ✗ 放弃：${f.name}`);
}

fs.writeFileSync('.migration/software-downloaded.json', JSON.stringify(rows, null, 2), 'utf8');
const total = rows.reduce((n, r) => n + r.size, 0);
console.log(`\n成功 ${rows.length}/${files.length}，总 ${(total / 1024 / 1024).toFixed(1)} MB`);
console.log('清单: .migration/software-downloaded.json');
