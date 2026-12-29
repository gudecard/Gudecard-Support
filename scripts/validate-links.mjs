#!/usr/bin/env node
/**
 * 校验闸 ④：链接校验
 * - 仓库内相对链接必须可达（防死链）
 * - assets/ 引用的图片文件必须存在（未迁移直接报错）
 * - 外链域名须在白名单内
 * - docs/ 正文禁止出现飞书链接（feishu.cn）—— 飞书是国内权威编辑台，国外读者点不开
 * - 外链 HEAD 检查：docs / README 中引用的 GitHub Release 下载直链必须真实可下载（HTTP 200）
 *   本地无网或离线时可用 --no-external 跳过 HEAD 检查
 */
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_DOMAINS = new Set([
  'github.com', 'raw.githubusercontent.com',
  'gudecard.com', 'www.gudecard.com',
  'player.bilibili.com', 'bilibili.com', 'space.bilibili.com', 'www.bilibili.com',
  'www.youtube.com', 'youtube.com', 'youtu.be',
  'creativecommons.org',
  'gudecard.github.io',
  'dotnet.microsoft.com', 'www.microsoft.com',
  'keepachangelog.com',
  'work.weixin.qq.com',
]);

const CHECK_EXTERNAL = !process.argv.includes('--no-external');
const errors = [];
const warnings = [];
const missingAssets = [];
const files = [];
const externalUrls = new Map(); // url -> [files]

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['.git', 'node_modules', '.migration'].includes(e.name)) continue;
      walk(p);
    } else if (e.name.endsWith('.md')) files.push(p.replace(/\\/g, '/'));
  }
}
walk('.');
walk('docs');

const seen = new Set();
for (const rel of files) {
  if (seen.has(rel)) continue;
  seen.add(rel);
  const dir = path.dirname(rel);
  const content = fs.readFileSync(rel, 'utf8');
  const inDocs = rel.startsWith('docs/');

  // docs/ 正文禁止飞书链接
  if (inDocs && /feishu\.cn/i.test(content)) {
    errors.push(`${rel}  出现飞书链接（feishu.cn）—— docs 正文必须零登录可达，请改为仓库内链接或 Release 直链`);
  }

  // 收集所有 Release 下载直链做 HEAD 检查（含裸链、Markdown 链接、加粗包裹）
  for (const m of content.matchAll(/https:\/\/github\.com\/gudecard\/Gudecard-Support\/releases\/download\/[^\s\)\*（(）)]+/g)) {
    const u = m[0].replace(/[，。、,.;]+$/, '');
    if (!externalUrls.has(u)) externalUrls.set(u, []);
    externalUrls.get(u).push(rel);
  }

  for (const m of content.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const link = m[1];

    // 图片引用
    if (/^!?\[[^\]]*\]\(assets\//.test(m[0])) {
      const target = path.join(dir, link);
      if (!fs.existsSync(target)) missingAssets.push(`${rel}  图片资产缺失：${link}`);
      continue;
    }

    // 站内相对链接
    if (/^\.{0,2}\//.test(link) || /^[\w\-./]+\.md/.test(link)) {
      const target = path.normalize(path.join(dir, link.split('#')[0]));
      if (!fs.existsSync(target)) errors.push(`${rel}  死链：${link}`);
      continue;
    }

    // 外链域名白名单
    if (/^https?:\/\//.test(link)) {
      try {
        const host = new URL(link).host;
        if (!ALLOWED_DOMAINS.has(host)) warnings.push(`${rel}  外链域名不在白名单：${host}  → ${link.slice(0, 80)}`);
      } catch {
        warnings.push(`${rel}  无法解析的外链：${link.slice(0, 80)}`);
      }
    }
  }
}

if (missingAssets.length) {
  errors.push(...missingAssets.map((a) => `图片资产缺失：${a}`));
}

// 外链 HEAD 检查（GitHub Release 下载直链）
let checkedExternal = 0;
if (CHECK_EXTERNAL && externalUrls.size) {
  const urls = [...externalUrls.keys()];
  const CONC = 6;
  const results = new Array(urls.length).fill(null);
  let idx = 0;
  async function worker() {
    for (;;) {
      const i = idx++;
      if (i >= urls.length) return;
      const u = urls[i];
      let status = 0, err = '';
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const r = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(25000) });
          status = r.status;
          if (status === 200) break;
        } catch (e) { err = String(e.cause?.code || e.name || e.message).slice(0, 60); }
      }
      results[i] = { u, status, err };
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  for (const r of results) {
    checkedExternal++;
    if (r.status !== 200) {
      errors.push(`外链不可下载（HTTP ${r.status}${r.err ? ' ' + r.err : ''}）：${r.u}  引用自 ${[...new Set(externalUrls.get(r.u))].slice(0, 3).join(', ')}`);
    }
  }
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
console.log(`✓ 链接校验通过（扫描 ${seen.size} 个文件，死链 0，外链 ${externalUrls.size} 条${CHECK_EXTERNAL ? ` HEAD 200 × ${checkedExternal}` : ' 未做 HEAD 检查'}，${warnings.length} 条外链警告）`);