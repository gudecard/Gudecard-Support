#!/usr/bin/env node
/**
 * 渲染闸：生成后、上线前的结构与保真校验
 *
 * 继承既有 gd-support-sync.js 踩坑总结的保真检查项：
 * 1. <style> 必须在 .gd-support 内部（顶层会被 Halo sanitizer 剥离 → 前台样式全丢）
 * 2. 类名不撞主题占用（.gd-qr / .gd-qrbox / .gd-ct / .gd-svc）
 * 3. 标题与链接颜色显式声明并加 .gd-support 前缀提权
 * 4. 设计标记存在（只查结构 class 会漏掉"样式被剥离"这种隐性故障）
 * 5. 分区锚点齐全
 * 6. 无占位符残留
 */
import fs from 'node:fs';

const FILE = 'site/support-page.html';
const errors = [];
const warnings = [];

if (!fs.existsSync(FILE)) {
  console.error(`✗ 渲染校验失败：生成产物不存在 ${FILE}`);
  process.exit(1);
}
const h = fs.readFileSync(FILE, 'utf8');

// 1. style 位置
const supportIdx = h.indexOf('gd-support');
const styleIdx = h.indexOf('<style>');
if (styleIdx < 0) errors.push('缺少 <style> 块');
else if (styleIdx < supportIdx) errors.push('<style> 位于 .gd-support 之外 —— 会被 Halo sanitizer 剥离导致前台样式全丢');

// 2. 设计标记
for (const m of ['gd-cap', 'gd-bleed', 'gd-index', 'gd-tips-panel', 'gd-hero', 'gd-sec-head', 'gd-lang-btn']) {
  if (!h.includes(m)) errors.push(`缺少设计标记 ${m} —— 内容或样式可能已被剥离`);
}

// 3. 分区锚点
for (const id of ['general', 'gxm', 'epa', 'tips']) {
  if (!h.includes(`id="${id}"`)) errors.push(`缺少分区锚点 id="${id}"`);
}

// 4. 类名撞主题
for (const cls of ['gd-qr', 'gd-qrbox', 'gd-ct', 'gd-svc']) {
  const re = new RegExp(`class="[^"]*\\b${cls}\\b[^"]*"`);
  if (re.test(h)) errors.push(`类名 ${cls} 与主题占用类冲突（主题样式后加载会覆盖）`);
}

// 5. 标题/链接颜色提权
if (!/\.gd-support \.gd-hero h2\{|\.gd-support h2\{|gd-sec-title\{[^}]*color:/.test(h)) {
  warnings.push('未见标题颜色显式声明 —— 主题 prose 可能覆盖标题颜色');
}

// 6. 占位符残留
for (const p of ['TODO', '待补充', 'PLACEHOLDER', '占位稿', '待迁移']) {
  if (h.includes(p)) errors.push(`产物含占位符 "${p}" —— 绝不能把含占位符的 HTML 推上线`);
}

// 7. 中英文分流：中文→飞书知识库，英文→GitHub docs/en
const zhFeishuLinks = (h.match(/https:\/\/gudecard\.feishu\.cn\/wiki\//g) || []).length;
const enGithubLinks = (h.match(/https:\/\/github\.com\/gudecard\/Gudecard-Support\/blob\/main\/docs\/en\//g) || []).length;
if (zhFeishuLinks < 10) errors.push(`中文分流飞书文档链接不足（仅 ${zhFeishuLinks} 条）—— 国内用户应默认走飞书知识库`);
if (enGithubLinks < 10) errors.push(`英文分流 GitHub docs/en 链接不足（仅 ${enGithubLinks} 条）—— 国际用户应默认走 GitHub 英文文档`);
if (!h.includes('data-gd-lang="zh"') || !h.includes('data-gd-lang="en"')) errors.push('缺少语言切换按钮（中文 / EN）');
if (!h.includes('navigator.language') || !h.includes('localStorage')) errors.push('缺少浏览器语言自动识别或语言记忆逻辑');
if (!h.includes('[data-lang="zh"] .gd-en') || !h.includes('[data-lang="en"] .gd-zh')) errors.push('缺少中英文面板显示/隐藏样式');

// 8. 关键内容抽样
const mustHave = ['卡片质量', '打印规范', 'GXM', 'EPA', 'Important Usage Tips', 'Card Quality'];
for (const k of mustHave) {
  if (!h.includes(k)) errors.push(`缺少关键内容 "${k}"`);
}

if (warnings.length) {
  console.log('⚠ 渲染警告：');
  for (const w of warnings) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 渲染校验失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ 渲染校验通过（${h.length} 字节，4 个分区，中→飞书 ${zhFeishuLinks} 条 / 英→GitHub ${enGithubLinks} 条，设计标记齐全）`);
