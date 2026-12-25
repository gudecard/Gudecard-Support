#!/usr/bin/env node
/**
 * 批量迁移飞书图片/视频到本仓库 assets/
 *
 * 权限路径（2026-12-25 实测）：
 * - user 身份 + `drive +preview --type source_file` 可正常下载
 *   （`drive +download` 直连返回 403，需走 preview 通道）
 * - bot 身份不可用（drive scope 仅对 user 生效）
 *
 * 用法：node scripts/migrate-assets.mjs [--limit N]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { detectType } from './detect-filetype.mjs';

const RAW_DIR = '.migration';
const MANIFEST = path.join(RAW_DIR, 'assets-manifest.json');
const LARK_RUN = process.env.LARK_RUN_JS
  || 'C:/Users/WANG-PC/.workbuddy/binaries/node/cli-connector-packages/node_modules/@larksuite/cli/scripts/run.js';

const limitArg = process.argv.indexOf('--limit');
const LIMIT = limitArg > 0 ? parseInt(process.argv[limitArg + 1], 10) : Infinity;

if (!fs.existsSync(MANIFEST)) {
  console.error(`✗ 未找到 ${MANIFEST}，请先运行 convert-from-feishu.mjs`);
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));

/** 汇总所有资产，按 id 去重 */
const byId = new Map();
for (const doc of manifest) {
  for (const a of doc.assets) {
    if (!byId.has(a.id)) {
      byId.set(a.id, { ...a, usedIn: [doc.doc] });
    } else {
      byId.get(a.id).usedIn.push(doc.doc);
    }
  }
}
const all = [...byId.values()];
console.log(`待迁移资产：${all.length} 个（图片 ${all.filter(a => a.kind === 'image').length}，视频 ${all.filter(a => a.kind === 'video').length}）`);
console.log(`lark-cli 入口: ${LARK_RUN}\n`);

/** 探测文件扩展名 */
function extOf(token, title) {
  if (title) {
    const m = title.match(/\.([a-zA-Z0-9]{2,5})$/);
    if (m) return m[1].toLowerCase();
  }
  return null;
}

/** 走 preview 通道下载（返回临时路径，类型由魔数判定） */
function download(token, tmpPath) {
  const dir = path.dirname(tmpPath);
  fs.mkdirSync(dir, { recursive: true });
  const env = {
    ...process.env,
    LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
    LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
  };
  const out = execFileSync('node', [
    LARK_RUN, 'drive', '+preview',
    '--file-token', token,
    '--type', 'source_file',
    '--output', tmpPath,
    '--as', 'user',
  ], { encoding: 'utf8', env, timeout: 180000, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  try { return JSON.parse(out); } catch { return { ok: fs.existsSync(tmpPath) }; }
}

const results = { ok: 0, fail: 0, skipped: 0 };
const failures = [];
const extStats = {};

let processed = 0;
for (const asset of all) {
  if (processed >= LIMIT) break;
  processed++;
  const isVideo = asset.kind === 'video';
  const ext = extOf(asset.id, asset.title) || (isVideo ? 'mp4' : 'bin');
  extStats[ext] = (extStats[ext] || 0) + 1;

  // 图片放在所属机型的 assets/ 目录；视频统一进 release 资产区
  if (isVideo) {
    results.skipped++;
    continue;   // 视频单独走 Release，见下方说明
  }

  const owner = asset.usedIn[0].replace(/^docs\//, '').replace(/\/[^/]+$/, '');
  const outDir = path.join('docs', owner, 'assets');
  const baseName = asset.id;

  // 已存在（任意扩展名）则跳过
  const existing = fs.existsSync(outDir)
    ? fs.readdirSync(outDir).filter((f) => f.startsWith(baseName))
    : [];
  if (existing.length) {
    results.ok++;
    console.log(`  = ${baseName.slice(0, 14)}… 已存在（${existing[0].split('.').pop()}）`);
    continue;
  }

  const tmpPath = path.join(outDir, `.tmp_${baseName}`);
  try {
    const r = download(asset.id, tmpPath);
    if (!fs.existsSync(tmpPath) || fs.statSync(tmpPath).size === 0) {
      results.fail++;
      failures.push({ id: asset.id, msg: `未产出文件 (${r.error || r.message || '未知'})` });
      console.log(`  ✗ ${baseName.slice(0, 14)}… 失败`);
      continue;
    }
    // 魔数判真实类型 → 正确扩展名
    const { ext } = detectType(tmpPath);
    const finalPath = path.join(outDir, `${baseName}.${ext}`);
    fs.renameSync(tmpPath, finalPath);
    const size = fs.statSync(finalPath).size;
    extStats[ext] = (extStats[ext] || 0) + 1;
    results.ok++;
    console.log(`  ✓ ${baseName.slice(0, 14)}… ${(size / 1024).toFixed(1)}KB → ${path.relative('.', finalPath)}`);
  } catch (e) {
    results.fail++;
    const msg = (e.stderr || e.stdout || e.message || '').toString().slice(0, 120);
    failures.push({ id: asset.id, msg });
    console.log(`  ✗ ${baseName.slice(0, 14)}… ${msg.split('\n')[0]}`);
    try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch { /* ignore */ }
  }
}

console.log(`\n────── 结果 ──────`);
console.log(`  成功 ${results.ok} ｜ 失败 ${results.fail} ｜ 跳过（视频，另行处理）${results.skipped}`);
console.log(`  扩展名分布: ${JSON.stringify(extStats)}`);
if (failures.length) {
  console.log('\n  失败明细（前 15）:');
  for (const f of failures.slice(0, 15)) console.log(`    ${f.id.slice(0, 14)}… ${f.msg}`);
}

// 输出视频清单，供后续 Release 托管
const videos = all.filter((a) => a.kind === 'video');
fs.writeFileSync(path.join(RAW_DIR, 'videos-manifest.json'), JSON.stringify(videos, null, 2), 'utf8');
console.log(`\n  视频清单已写入 ${RAW_DIR}/videos-manifest.json（${videos.length} 个）`);
