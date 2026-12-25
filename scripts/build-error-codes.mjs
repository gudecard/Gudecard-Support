#!/usr/bin/env node
/**
 * 故障代码文档构建
 *
 * 飞书原文每个句子独立成行（硬换行），Markdown 渲染时会保留换行导致阅读割裂。
 * 这里做段落合并：连续非空行合并为一段，但保留标题/列表/代码注释的结构。
 */
import fs from 'node:fs';

const SRC = '.migration/xr260d_errorcodes.md';
const OUT = 'docs/gxm/xr260d-k/error-codes.md';

const raw = fs.readFileSync(SRC, 'utf8');
const lines = raw.split(/\r?\n/);

const out = [];
let buf = [];

const isStructural = (l) =>
  /^#{1,6}\s/.test(l) ||          // 标题
  /^[-*+]\s/.test(l) ||           // 列表
  /^\d+\.\s/.test(l) ||           // 有序列表
  /^>/.test(l) ||                 // 引用
  /^\|/.test(l) ||                // 表格
  /^```/.test(l) ||               // 代码块
  /^\/\//.test(l);                // 飞书的 // 注释行（单独成段）

function flush() {
  if (!buf.length) return;
  out.push(buf.join(' ').replace(/\s+/g, ' ').trim());
  buf = [];
}

for (const line of lines) {
  const t = line.trim();
  if (!t) { flush(); continue; }
  if (isStructural(t)) { flush(); out.push(line); continue; }
  buf.push(t);
}
flush();

let body = out.join('\n\n');
body = body.replace(/\n{3,}/g, '\n\n').trim();

// 飞书原文里同一段落被拆成多行且行间有空行（如英文 Reason 句），
// 这里把「不以结构符号开头、且下一段也是普通文本」的相邻段合并回去。
const paras = body.split('\n\n');
const merged = [];
for (let i = 0; i < paras.length; i++) {
  const p = paras[i].trim();
  if (!p) continue;
  const cur = paras[i];
  const next = paras[i + 1];
  const curIsPlain = !isStructural(cur) && !cur.startsWith('> ');
  const nextIsPlain = next !== undefined && !isStructural(next) && !next.trim().startsWith('> ');
  if (curIsPlain && nextIsPlain) {
    merged.push(cur.replace(/\s+/g, ' ') + ' ' + next.replace(/\s+/g, ' '));
    i++;
  } else {
    merged.push(cur);
  }
}
body = merged.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();

// 修正飞书的 `//` 注释：转为 Markdown 引用块
body = body.replace(/^\/\/(.+)$/gm, '> $1');

// 去掉重复的「本故障代码适用于下列机型」段（已写在文档头部）
body = body.replace(
  /\*\*本故障代码适用于下列机型：\*\*[\s\S]{0,120}?XR260D[^\n]*\*\*/,
  ''
);
body = body.replace(/\n{3,}/g, '\n\n').trim();

// 去掉重复的「本故障代码适用于下列机型」段（已写在文档头部）
body = body.replace(
  /\*\*本故障代码适用于下列机型：\*\*[\s\S]{0,120}?XR260D[^\n]*\*\*/,
  ''
);
body = body.replace(/\n{3,}/g, '\n\n').trim();

const fm = `---
id: gxm/xr260d-k/error-codes
title: XR260D_K 系列故障代码对照表
series: gxm
model: XR260D_K
type: reference
version: v1.0
applies_to: [XR260D_K]
last_reviewed: 2026-12-25
review_cycle: 180
source_of_truth: github
supersedes: null
---

<!-- 迁移自飞书文档 \`L6EuwtXDIi98jHka4UUc8mmenHe\`（XR260D_K系列故障代码）。
     原始内容保留自飞书权威版本。迁移日期：2026-12-25 -->

# XR260D_K 系列故障代码对照表

> **本故障代码适用于下列机型：** XR260D & 360K 系列；XR160 & XR160 PRO；MC300 / MC600 系列；MK2 平台

本表列出打印机的完整错误码、英文原因说明与中文处理建议。
遇到报错时，先在下表检索错误码，再对照「原因」与处理建议排查。

---

${body}

---

## 相关文档

- [XR260D_K 快速使用教程](./quickstart.md)
- [XR260D_K 进阶使用教程](./advanced.md)
- [XR260D_K 常见故障解决方法](./troubleshooting.md)
- [卡片质量与打印规范](../standard/printing-standard.md)

## 问题反馈

若本表未覆盖你遇到的错误码，请提 [Issue](https://github.com/gudecard/Gudecard-Support/issues) 并附上打印机面板显示的完整错误码。
官方售后电话：**020-38207273**
`;

fs.mkdirSync('docs/gxm/xr260d-k', { recursive: true });
fs.writeFileSync(OUT, fm, 'utf8');
console.log(`✓ 已生成 ${OUT}（${fm.length} 字符）`);
console.log(`  段落数: ${out.length}`);
const codes = (fm.match(/Error code\s+[\d:]+/g) || []).length;
console.log(`  错误码条目: ${codes}`);
