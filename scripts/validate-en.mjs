#!/usr/bin/env node
/**
 * validate-en.mjs — 英文文档（docs/en）校验闸（CI 第 8 道闸）
 *
 * 校验内容：
 *  1. 覆盖度：每篇中文内容文档（排除 index.md / README.md）都有对应 docs/en 英文版，且英文版不超出中文集合
 *  2. 元数据：lang: en、source_of_truth: github、translated_from 指向对应中文文档、title/last_reviewed 非空
 *  3. 纯净度：英文正文不得含中文字符（CJK）、不得残留飞书链接（feishu.cn）
 *  4. 本地链接与图片：英文文档内相对链接 / 图片必须指向真实存在的文件；禁止链接到 beta-* 标签
 *  5. 数值与资产一致性（与对应中文文档对比）：
 *     - 版本号（x.y.z...）
 *     - Release 标签（driver-* / software-* / tutorials-*）
 *     - 资产文件名（.exe/.zip/.pdf/.mp4/.pkg/.gz）
 *     - 故障码表：错误码集合、章节数必须与中文版完全一致
 *
 * 用法：
 *   node scripts/validate-en.mjs [--warn-only]
 * 退出码：有 error 时 1，否则 0
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const EN = path.join(DOCS, 'en');
const WARN_ONLY = process.argv.includes('--warn-only');

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

function walk(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'en' || ent.name === 'assets' || ent.name === 'node_modules') continue;
      walk(abs, base, out);
    } else if (ent.isFile() && ent.name.endsWith('.md')) {
      let rel = path.relative(base, abs).split(path.sep).join('/');
      if (ent.name === 'index.md' || ent.name === 'README.md') continue;
      out.push(rel);
    }
  }
  return out;
}

function walkAll(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkAll(abs, base, out);
    else if (ent.isFile() && ent.name.endsWith('.md')) {
      out.push(path.relative(base, abs).split(path.sep).join('/'));
    }
  }
  return out;
}

function parseFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { fm: {}, body: text };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = line.match(/^([A-Za-z0-9_\-]+):\s*(.*)$/);
    if (mm) {
      let v = mm[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      fm[mm[1]] = v;
    }
  }
  return { fm, body: text.slice(m[0].length) };
}

// 数值/资产比对时剔除：图片 alt 文本（中文版 alt 为描述性的长中文，英文版为简洁英文，属正常翻译差异）
// 以及 HTML 注释（迁移留痕/飞书 video token 备注，不属于面向用户的正文）
function normalizeForTokenCompare(text) {
  return text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[[^\]]*\]\(/g, '![](');
}

// 所有字符串编码中出现的版本号（至少两段）
function versions(text) {
  const s = new Set();
  for (const m of text.matchAll(/\b\d+(?:\.\d+){1,3}\b/g)) s.add(m[0]);
  return s;
}
function releaseTags(text) {
  const s = new Set();
  for (const m of text.matchAll(/\b(?:driver|software|tutorials|sdk)-[A-Za-z0-9]+(?:[.\-][A-Za-z0-9]+)*/g)) s.add(m[0]);
  return s;
}
function assetFiles(text) {
  const s = new Set();
  for (const m of text.matchAll(/[A-Za-z0-9][A-Za-z0-9_.\-]*\.(?:exe|zip|pdf|mp4|pkg|gz|msi)/gi)) s.add(m[0]);
  return s;
}
function errorCodes(text) {
  return new Set(
    [...text.matchAll(/Error code\s+(\d+)\s*[:：]\s*(\d+)/g)].map((m) => `${m[1]}:${m[2]}`)
  );
}

const zhList = walk(DOCS);
const enAll = walkAll(EN).filter((f) => !f.endsWith('index.md') && !f.endsWith('README.md'));

// 1. 覆盖度
for (const rel of zhList) {
  if (!enAll.includes(rel)) err(`缺少英文版：docs/en/${rel}（对应 docs/${rel}）`);
}
for (const rel of enAll) {
  if (!zhList.includes(rel)) warn(`英文版无对应中文文档：docs/en/${rel}`);
}

let checked = 0;
for (const rel of zhList) {
  const enPath = path.join(EN, rel);
  const zhPath = path.join(DOCS, rel);
  if (!fs.existsSync(enPath)) continue;
  checked++;
  const zhRaw = fs.readFileSync(zhPath, 'utf8');
  const enRaw = fs.readFileSync(enPath, 'utf8');
  const { fm, body } = parseFrontMatter(enRaw);

  // 2. 元数据
  if (fm.lang !== 'en') err(`docs/en/${rel}: front-matter lang 应为 en（实际：${fm.lang ?? '缺失'}）`);
  if (fm.source_of_truth !== 'github') err(`docs/en/${rel}: source_of_truth 应为 github（实际：${fm.source_of_truth ?? '缺失'}）`);
  if (fm.translated_from !== rel) err(`docs/en/${rel}: translated_from 应为 ${rel}（实际：${fm.translated_from ?? '缺失'}）`);
  if (!fm.title) err(`docs/en/${rel}: 缺少 title`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fm.last_reviewed || '')) err(`docs/en/${rel}: last_reviewed 缺失或格式错误`);
  if (!/^en\//.test(fm.id || '')) err(`docs/en/${rel}: id 应以 en/ 开头（实际：${fm.id ?? '缺失'}）`);

  // 3. 纯净度：正文（去掉 front-matter、URL 路径）不得含 CJK
  const cjkRe = /[\u3400-\u4dbf\u4e00-\u9fff\uff00-\uffef\u3000-\u303f]/;
  const bodyLines = body.split(/\r?\n/);
  bodyLines.forEach((line, i) => {
    // 去掉 markdown 链接 URL 与图片路径后再判断，避免文件名误报
    const withoutUrls = line.replace(/\]\([^)]*\)/g, ']()').replace(/https?:\/\/\S+/g, '');
    if (cjkRe.test(withoutUrls)) {
      // 允许引号里的中文译名注释（如 “...中文” 展示文本），但正文仍应英文
      err(`docs/en/${rel}:${i + 1}: 英文正文含中文/全角字符 → ${line.trim().slice(0, 90)}`);
    }
  });
  if (/feishu\.cn/i.test(body)) err(`docs/en/${rel}: 残留飞书链接（feishu.cn）`);
  if (/beta-(?:driver|software|tutorials|sdk)/i.test(body)) err(`docs/en/${rel}: 禁止链接测试版 beta-* 标签`);

  // 4. 本地链接与图片
  const linkRe = /(!?)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const m of body.matchAll(linkRe)) {
    const target = m[2].trim();
    if (/^(https?:|mailto:|#)/i.test(target)) continue;
    const clean = target.split('#')[0];
    if (!clean) continue;
    const abs = path.resolve(path.dirname(enPath), decodeURI(clean));
    if (!fs.existsSync(abs)) err(`docs/en/${rel}: 链接/图片不存在 → ${target}`);
  }

  // 5. 数值与资产一致性
  const zhNorm = normalizeForTokenCompare(zhRaw);
  const enNorm = normalizeForTokenCompare(enRaw);
  const zhVer = versions(zhNorm);
  const enVer = versions(enNorm);
  const verMiss = [...zhVer].filter((v) => !enVer.has(v));
  // 版本号缺失只对「看起来像发布/文件版本」的（3 段及以上或出现在文件名中的）判 error，两段号（如 18.5 英寸）记 warning
  for (const v of verMiss) {
    // 中文原文里偶有把故障码/编号写成 "30.00" 的，英文版规范为 "30:00"，视为一致
    const colonForm = v.replace(/\./, ':');
    if (enNorm.includes(colonForm)) continue;
    if (v.split('.').length >= 3) err(`docs/en/${rel}: 缺少中文版中的版本号 ${v}`);
    else warn(`docs/en/${rel}: 未出现两段数字 ${v}（可能为翻译省略）`);
  }
  const enTags = releaseTags(enNorm);
  for (const t of releaseTags(zhNorm)) {
    if (!enTags.has(t)) err(`docs/en/${rel}: 缺少 Release 标签 ${t}`);
  }
  const enFiles = assetFiles(enNorm);
  for (const f of assetFiles(zhNorm)) {
    if (!enFiles.has(f)) err(`docs/en/${rel}: 缺少资产/文件名 ${f}`);
  }

  if (rel === 'gxm/xr260d-k/error-codes.md') {
    const zhCodes = errorCodes(zhRaw);
    const enCodes = errorCodes(enRaw);
    const miss = [...zhCodes].filter((c) => !enCodes.has(c));
    const extra = [...enCodes].filter((c) => !zhCodes.has(c));
    if (miss.length) err(`docs/en/${rel}: 缺少故障码 ${miss.length} 个（如 ${miss.slice(0, 8).join(', ')}）`);
    if (extra.length) err(`docs/en/${rel}: 多出故障码 ${extra.length} 个（如 ${extra.slice(0, 8).join(', ')}）`);
    const zhSec = (zhRaw.match(/^##\s+\d+\s*[:：]/gm) || []).length;
    const enSec = (enRaw.match(/^##\s+\d+\s*:/gm) || []).length;
    if (zhSec !== enSec) err(`docs/en/${rel}: 章节数不一致（zh ${zhSec} / en ${enSec}）`);
  }
}

console.log(`validate-en: 检查英文文档 ${checked}/${zhList.length} 篇，errors=${errors.length} warnings=${warnings.length}`);
for (const w of warnings) console.log('  [warn] ' + w);
for (const e of errors) console.log('  [ERROR] ' + e);
if (errors.length && !WARN_ONLY) {
  console.error('\nvalidate-en: FAILED');
  process.exit(1);
}
console.log('validate-en: OK' + (errors.length ? ' (warn-only)' : ''));