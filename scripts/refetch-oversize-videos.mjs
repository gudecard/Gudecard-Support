#!/usr/bin/env node
/**
 * 超限视频改用 1080P 转码版
 *
 * GitHub 单文件上限 100MB。原版 6 个视频超限（109~134MB），
 * 飞书提供 mp4_1080p 转码预览版，体积显著更小且足够全球客户观看。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { detectType } from './detect-filetype.mjs';

const STAGE = '.migration/videos';
const LIST = '.migration/videos-manifest.json';
const LARK_RUN = process.env.LARK_RUN_JS
  || 'C:/Users/WANG-PC/.workbuddy/binaries/node/cli-connector-packages/node_modules/@larksuite/cli/scripts/run.js';
const LIMIT = 100 * 1024 * 1024;

const manifest = JSON.parse(fs.readFileSync(LIST, 'utf8'));
const byId = new Map(manifest.map((v) => [v.id, v]));

const rows = JSON.parse(fs.readFileSync('.migration/videos-downloaded.json', 'utf8'));
const over = rows.filter((r) => r.size > LIMIT);

console.log(`超限视频 ${over.length} 个（>100MB），改用 1080P 转码版\n`);

const env = {
  ...process.env,
  LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
  LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
};

for (const r of over) {
  const meta = byId.get(r.id);
  const title = meta?.title || r.name;
  const safe = title.replace(/[^\w.\-一-龥]/g, '_');
  const outPath = path.join(STAGE, safe);
  const tmpPath = path.join(STAGE, `.tmp_${safe}`);

  let done = false;
  for (let attempt = 1; attempt <= 4 && !done; attempt++) {
    for (const type of ['mp4_1080p', 'mp4_720p']) {
      try {
        execFileSync('node', [
          LARK_RUN, 'drive', '+preview',
          '--file-token', r.id,
          '--type', type,
          '--output', tmpPath,
          '--as', 'user',
        ], { encoding: 'utf8', env, timeout: 900000, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

        if (fs.existsSync(tmpPath) && fs.statSync(tmpPath).size > 0) {
          const sz = fs.statSync(tmpPath).size;
          const t = detectType(tmpPath);
          fs.renameSync(tmpPath, outPath);
          r.size = sz;
          r.ext = t.ext;
          r.source = type;
          done = true;
          console.log(`  ✓ ${safe.slice(0, 46)}  ${(sz / 1024 / 1024).toFixed(1)}MB  (${type})  原 ${(r._origSize / 1024 / 1024).toFixed(0)}MB → 省 ${(100 - sz / LIMIT * 100).toFixed(0)}%`);
          break;
        }
      } catch (e) {
        const msg = (e.stderr || e.stdout || e.message || '').toString();
        if (/file no exist|90003030/i.test(msg)) {
          console.log(`  ✗ ${safe.slice(0, 46)}  源文件已不存在`);
          done = true;
          r.failed = true;
          break;
        }
        try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch { /* ignore */ }
      }
    }
    if (!done && attempt < 4) console.log(`  · ${safe.slice(0, 40)} 重试 ${attempt}`);
  }
  if (!done) console.log(`  ✗ ${safe.slice(0, 46)} 仍失败`);
}

// 写出更新后的清单
const finalRows = rows.filter((r) => !r.failed);
fs.writeFileSync('.migration/videos-downloaded.json', JSON.stringify(finalRows, null, 2), 'utf8');
const total = finalRows.reduce((n, r) => n + r.size, 0);
const stillOver = finalRows.filter((r) => r.size > LIMIT);
console.log(`\n最终：${finalRows.length} 个视频，总 ${(total / 1024 / 1024).toFixed(0)} MB`);
console.log(`超 100MB 仍存在: ${stillOver.length} 个`);
for (const r of stillOver) console.log(`  ${r.name}  ${(r.size / 1024 / 1024).toFixed(1)}MB`);
