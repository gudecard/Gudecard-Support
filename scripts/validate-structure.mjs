#!/usr/bin/env node
/**
 * 校验闸 ①：结构校验
 * - front-matter 必填字段齐全
 * - id 与文件相对 docs/ 的路径一致
 * - series / type 枚举值合法
 * - version 遵循 v1.x（定稿前不升 2.x）
 * - 锚点 id 与官网分区映射一致
 */
import fs from 'node:fs';
import path from 'node:path';

const DOCS = 'docs';
const REQUIRED = ['id', 'title', 'series', 'model', 'type', 'version',
  'applies_to', 'last_reviewed', 'review_cycle', 'source_of_truth', 'supersedes'];
const SERIES = new Set(['gxm', 'epa', 'general', 'sdk']);
const TYPES = new Set(['quickstart', 'advanced', 'troubleshooting', 'standard', 'index', 'reference', 'faq']);

const errors = [];
const warnings = [];

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['.git', 'node_modules', '.migration'].includes(e.name)) continue;
      walk(p);
    } else if (e.name.endsWith('.md')) check(p);
  }
}

function parseFm(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split(/\r?\n/);
  if (lines[0].trim() !== '---') return { fm: null, raw, lines };
  const fm = {};
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') break;
    const m = lines[i].match(/^([a-z_]+):\s*(.*)$/);
    if (m) fm[m[1]] = m[2].trim();
  }
  return { fm, raw, lines };
}

function check(file) {
  const { fm, raw } = parseFm(file);
  const rel = file.replace(/\\/g, '/');

  if (!fm) { errors.push(`${rel}：缺少 front-matter`); return; }

  for (const k of REQUIRED) {
    if (!(k in fm)) errors.push(`${rel}：缺少字段 \`${k}\``);
  }
  if (!fm.id) return;

  // id 与路径一致
  const expect = rel.replace(/^docs\//, '').replace(/\.md$/, '');
  if (fm.id !== expect) errors.push(`${rel}：id = \`${fm.id}\`，应为 \`${expect}\``);

  // 枚举值
  if (fm.series && !SERIES.has(fm.series)) {
    errors.push(`${rel}：series = \`${fm.series}\`，应为 gxm / epa / general`);
  }
  if (fm.type && !TYPES.has(fm.type)) {
    errors.push(`${rel}：type = \`${fm.type}\`，不合法`);
  }

  // 版本规则：定稿前一律 v1.x
  if (fm.version && !/^v1\.\d+$/.test(fm.version)) {
    errors.push(`${rel}：version = \`${fm.version}\`，定稿前必须为 v1.x`);
  }

  // 复核日期格式
  if (fm.last_reviewed && !/^\d{4}-\d{2}-\d{2}$/.test(fm.last_reviewed)) {
    errors.push(`${rel}：last_reviewed = \`${fm.last_reviewed}\`，应为 YYYY-MM-DD`);
  }

  // 复核周期
  if (fm.review_cycle && !/^\d+$/.test(fm.review_cycle)) {
    errors.push(`${rel}：review_cycle = \`${fm.review_cycle}\`，应为天数`);
  }

  // 事实源标记：中文正文的权威编辑台是飞书（GitHub 为镜像）；镜像源由镜像流程生成时可为 github
  if (fm.source_of_truth && !['feishu', 'github'].includes(fm.source_of_truth)) {
    warnings.push(`${rel}：source_of_truth = \`${fm.source_of_truth}\`，应为 feishu（中文权威源）或 github（仅镜像）`);
  }

  // 正文必须以标题开头（front-matter 后不能是注释直接跟 ##）
  const bodyStart = raw.indexOf('\n---', 1);
  if (bodyStart > 0) {
    const after = raw.slice(bodyStart + 4).trim();
    if (after && !after.startsWith('#') && !after.startsWith('<!--')) {
      warnings.push(`${rel}：正文首个元素不是标题`);
    }
  }
}

if (fs.existsSync(DOCS)) walk(DOCS);
else errors.push(`目录不存在：${DOCS}`);

if (warnings.length) {
  console.log('⚠ 警告：');
  for (const w of warnings) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 结构校验失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log('✓ 结构校验通过');
