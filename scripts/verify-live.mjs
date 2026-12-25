#!/usr/bin/env node
/**
 * 上线闸：发布后立即前台抽查
 *
 * 检查项：
 * - 前台可达（HTTP 200）
 * - 关键内容存在（分区与规范）
 * - 设计标记存在（确认样式未被 sanitizer 剥离）
 * - 教程链接免登录可达（本次改造的验收核心）
 */
import fs from 'node:fs';

const SITE = process.env.SITE_URL || 'https://gudecard.com/support';
const errors = [];
const warnings = [];

let res, html;
try {
  res = await fetch(SITE, {
    headers: { 'User-Agent': 'GudecardSupportPublish/1.0 (+verify-live)' },
    signal: AbortSignal.timeout(20000),
  });
  html = await res.text();
} catch (e) {
  console.error(`✗ 上线校验失败：前台不可达 ${SITE} —— ${e.message}`);
  console.error('  立即回滚：用上一个 site-* tag 重新发布');
  process.exit(1);
}

if (res.status !== 200) errors.push(`前台 HTTP ${res.status}（应为 200）`);

// 关键内容
for (const k of ['固得卡技术支持', '通用支持', 'GXM', 'EPA', '卡片质量']) {
  if (!html.includes(k)) errors.push(`前台缺少关键内容「${k}」`);
}

// 设计标记（样式保真）
for (const m of ['gd-cap', 'gd-bleed']) {
  if (!html.includes(m)) errors.push(`前台缺少设计标记 ${m} —— 疑似样式被 sanitizer 剥离`);
}

// 分区锚点
for (const id of ['general', 'gxm', 'epa', 'tips']) {
  if (!html.includes(`id="${id}"`)) errors.push(`前台缺少分区锚点 id="${id}"`);
}

// 链接有效性：抽 3 条 GitHub 教程链接，确认免登录可达
const links = [...html.matchAll(/href="(https:\/\/github\.com\/gudecard\/Gudecard-Support\/[^"]+)"/g)]
  .map((m) => m[1]);
if (!links.length) {
  warnings.push('前台未找到 GitHub 教程链接');
} else {
  const sample = links.slice(0, 3);
  for (const u of sample) {
    try {
      const r = await fetch(u, {
        headers: { 'User-Agent': 'GudecardSupportPublish/1.0' },
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
      });
      if (r.status !== 200) warnings.push(`链接返回 ${r.status}：${u.slice(0, 90)}`);
    } catch (e) {
      warnings.push(`链接不可达：${u.slice(0, 90)} —— ${e.message}`);
    }
  }
  console.log(`  抽样 ${sample.length} 条 GitHub 链接可达性已核查（共 ${links.length} 条）`);
}

// 飞书外链残留（迁移完成后应为 0）
const feishu = (html.match(/gudecard\.feishu\.cn/g) || []).length;
if (feishu > 0) warnings.push(`前台仍有 ${feishu} 处飞书外链（迁移未完成，登录墙仍在）`);

if (warnings.length) {
  console.log('⚠ 上线警告：');
  for (const w of warnings) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 上线校验失败 —— 请立即回滚：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ 上线校验通过（${SITE}，${html.length} 字节）`);
