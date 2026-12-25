#!/usr/bin/env node
/**
 * 完整重建流水线：飞书原文 → 教程正文 → 资源链接 → 官网页
 *
 * 步骤（可重复执行）：
 *   1. convert-from-feishu.mjs   飞书原文 → docs/*.md（含区块展开）
 *   2. fix-asset-links.mjs       图片链接补真实扩展名
 *   3. relink-internal-references.mjs  跨文档引用 → 仓库内相对链接
 *   4. relink-software-downloads.mjs    软件包链接 → Release / 微软官方源
 *   5. relink-driver-downloads.mjs      驱动链接 → driver-v1.0.1 Release
 *   6. rename-video-assets.mjs    视频链接 → tutorials-v1.0 Release
 *
 * 注意：步骤 6 会重命名 .migration/videos/ 下的本地文件（幂等，已存在则跳过）
 */
import { execFileSync } from 'node:child_process';

const STEPS = [
  ['飞书原文 → 教程正文', 'convert-from-feishu.mjs', ['.migration', 'docs', '.migration/blocks']],
  ['图片链接补扩展名', 'fix-asset-links.mjs', []],
  ['跨文档引用 → 相对链接', 'relink-internal-references.mjs', []],
  ['软件包链接 → Release', 'relink-software-downloads.mjs', []],
  ['驱动链接 → Release', 'relink-driver-downloads.mjs', []],
  ['视频链接 → Release', 'rename-video-assets.mjs', []],
];

console.log('════ 教程内容重建流水线 ════\n');

let failed = 0;
for (const [name, script, args] of STEPS) {
  console.log(`→ ${name}  (${script})`);
  try {
    const out = execFileSync('node', [`scripts/${script}`, ...args], {
      encoding: 'utf8', timeout: 600000, maxBuffer: 32 * 1024 * 1024,
    });
    const lines = out.trim().split('\n');
    // 只显示结果行
    for (const l of lines.slice(-4)) if (l.trim()) console.log(`   ${l.trim().slice(0, 100)}`);
  } catch (e) {
    failed++;
    console.error(`   ✗ 失败：${(e.stderr || e.stdout || e.message || '').toString().split('\n').slice(-3).join('\n').slice(0, 400)}`);
  }
  console.log('');
}

if (failed) {
  console.error(`✗ ${failed} 个步骤失败`);
  process.exit(1);
}
console.log('✓ 全部步骤完成');
