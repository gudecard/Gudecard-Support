#!/usr/bin/env node
/**
 * 飞书视频批量下载（先下到本地暂存区，用于评估体积与决定托管方式）
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { detectType } from './detect-filetype.mjs';

const VIDEOS = '.migration/videos-manifest.json';
const STAGE = '.migration/videos';
const LARK_RUN = process.env.LARK_RUN_JS
  || 'C:/Users/WANG-PC/.workbuddy/binaries/node/cli-connector-packages/node_modules/@larksuite/cli/scripts/run.js';

const list = JSON.parse(fs.readFileSync(VIDEOS, 'utf8'));
fs.mkdirSync(STAGE, { recursive: true });

const results = { ok: 0, fail: 0 };
const rows = [];
const failed = [];
const MAX_RETRY = 4;

for (const v of list) {
  const title = v.title || `${v.id}.mp4`;
  const ext = (title.match(/\.([a-zA-Z0-9]{2,5})$/) || [, 'mp4'])[1].toLowerCase();
  const safe = title.replace(/[^\w.\-一-龥]/g, '_');
  const outPath = path.join(STAGE, safe);

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 0) {
    results.ok++;
    const sz = fs.statSync(outPath).size;
    rows.push({ id: v.id, name: safe, size: sz, ext });
    console.log(`  = ${safe.slice(0, 46)}  ${(sz / 1024 / 1024).toFixed(1)}MB`);
    continue;
  }

  // 大文件下载会偶发 HTTP/2 流中断（INTERNAL_ERROR），重试即可成功；
  // 若原文件过大则改用 1080P 转码预览版（体积更小，适合全球分发）
  let done = false;
  let lastMsg = '';
  const types = ['source_file', 'mp4_1080p', 'mp4_720p'];
  let typeIdx = 0;

  for (let attempt = 1; attempt <= MAX_RETRY && !done; attempt++) {
    const type = types[Math.min(typeIdx, types.length - 1)];
    try {
      const env = {
        ...process.env,
        LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
        LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
      };
      execFileSync('node', [
        LARK_RUN, 'drive', '+preview',
        '--file-token', v.id,
        '--type', type,
        '--output', outPath,
        '--as', 'user',
      ], { encoding: 'utf8', env, timeout: 900000, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

      if (fs.existsSync(outPath) && fs.statSync(outPath).size > 0) {
        const sz = fs.statSync(outPath).size;
        const t = detectType(outPath);
        rows.push({ id: v.id, name: safe, size: sz, ext: t.ext, source: type });
        results.ok++;
        done = true;
        console.log(`  ✓ ${safe.slice(0, 46)}  ${(sz / 1024 / 1024).toFixed(1)}MB  (${type})`);
      } else {
        lastMsg = '未产出文件';
      }
    } catch (e) {
      const msg = (e.stderr || e.stdout || e.message || '').toString();
      lastMsg = msg.split('\n').find((l) => /message|error/i.test(l))?.trim().slice(0, 110) || msg.slice(0, 110);
      // 文件已不存在 → 无需重试
      if (/file no exist|90003030/i.test(msg)) {
        lastMsg = '文件在飞书已不存在';
        break;
      }
      try { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); } catch { /* ignore */ }
      // 连续失败两次后改用转码预览版
      if (attempt === 2 && typeIdx < types.length - 1) {
        typeIdx++;
        console.log(`  · ${safe.slice(0, 40)} 原文件下载不稳定，切换到 ${types[typeIdx]}`);
      } else if (attempt < MAX_RETRY) {
        console.log(`  · ${safe.slice(0, 40)} 第 ${attempt} 次失败，重试中`);
      }
    }
  }
  if (!done) {
    results.fail++;
    failed.push({ id: v.id, name: safe, reason: lastMsg });
    console.log(`  ✗ ${safe.slice(0, 46)}  ${lastMsg}`);
  }
}

const total = rows.reduce((n, r) => n + r.size, 0);
fs.writeFileSync('.migration/videos-downloaded.json', JSON.stringify(rows, null, 2), 'utf8');

console.log(`\n────── 结果 ──────`);
console.log(`  成功 ${results.ok} ｜ 失败 ${results.fail}`);
console.log(`  总体积: ${(total / 1024 / 1024).toFixed(1)} MB`);
console.log(`  平均: ${(total / 1024 / 1024 / Math.max(rows.length, 1)).toFixed(1)} MB/个`);
console.log(`  最大: ${(Math.max(...rows.map(r => r.size)) / 1024 / 1024).toFixed(1)} MB`);
console.log(`  清单: .migration/videos-downloaded.json`);
if (failed.length) {
  console.log('\n  失败明细:');
  for (const f of failed) console.log(`    ${f.name.slice(0, 46)}  ${f.reason}`);
  fs.writeFileSync('.migration/videos-failed.json', JSON.stringify(failed, null, 2), 'utf8');
}
