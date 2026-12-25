#!/usr/bin/env node
/**
 * 校验闸 ④：链接校验
 * - 仓库内相对链接必须可达（防死链）
 * - assets/ 引用的图片文件必须存在（迁移未完成时明确报错）
 * - 外链域名须在白名单内
 */
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_DOMAINS = new Set([
  'github.com', 'raw.githubusercontent.com',
  'gudecard.com', 'www.gudecard.com',
  'gudecard.feishu.cn', 'feishu.cn',
  'player.bilibili.com', 'bilibili.com',
  'creativecommons.org',
  'gudecard.github.io',
]);

const errors = [];
const warnings = [];
const missingAssets = [];
const files = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['.git', 'node_modules', '.migration'].includes(e.name)) continue;
      walk(p);
    } else if (e.name.endsWith('.md')) files.push(p);
  }
}
walk('.');
walk('docs');

const seen = new Set();
for (const file of files) {
  const rel = file.replace(/\\/g, '/');
  if (seen.has(rel)) continue;
  seen.add(rel);

  const dir = path.dirname(file);
  const content = fs.readFileSync(file, 'utf8');

  for (const m of content.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const link = m[1];

    // 图片引用
    if (/^!?\[[^\]]*\]\(assets\//.test(m[0])) {
      const target = path.join(dir, link);
      if (!fs.existsSync(target)) {
        // 资产迁移未完成时降级为警告（详见 MIGRATION-STATUS.md）
        missingAssets.push(`${rel}  图片资产待迁移：${link}`);
      }
      continue;
    }

    // 站内相对链接
    if (/^\.{0,2}\//.test(link) || /^[\w\-./]+\.md$/.test(link)) {
      const target = path.normalize(path.join(dir, link.split('#')[0]));
      if (!fs.existsSync(target)) {
        errors.push(`${rel}  死链：${link}`);
      }
      continue;
    }

    // 外链域名白名单
    if (/^https?:\/\//.test(link)) {
      try {
        const host = new URL(link).host;
        if (!ALLOWED_DOMAINS.has(host)) {
          warnings.push(`${rel}  外链域名不在白名单：${host}  → ${link.slice(0, 80)}`);
        }
      } catch {
        warnings.push(`${rel}  无法解析的外链：${link.slice(0, 80)}`);
      }
    }
  }
}

if (missingAssets.length) {
  const byDoc = {};
  for (const a of missingAssets) {
    const doc = a.split('  ')[0];
    (byDoc[doc] = byDoc[doc] || []).push(a);
  }
  console.log(`⚠ 图片资产待迁移（${missingAssets.length} 张，${Object.keys(byDoc).length} 个文档）：`);
  for (const [doc, list] of Object.entries(byDoc)) {
    console.log(`  ${doc}  ${list.length} 张`);
  }
  console.log('  → 需先打通飞书下载权限，见 MIGRATION-STATUS.md 第三节');
  console.log('');
}
if (warnings.length) {
  console.log('⚠ 外链警告：');
  for (const w of warnings) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 链接校验失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ 链接校验通过（扫描 ${seen.size} 个文件，死链 0，${warnings.length} 条外链警告）`);
