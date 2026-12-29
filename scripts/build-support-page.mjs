#!/usr/bin/env node
/**
 * 官网生成：由 docs/ 确定性生成 site/support-page.html
 *
 * 分流设计：
 * - 中文用户（浏览器语言为 zh-*，或 URL ?lang=zh）→ 中文界面，教程卡片指向飞书知识库
 * - 国际用户（其他浏览器语言，或 URL ?lang=en）→ 英文界面，教程卡片指向 GitHub docs/en
 * - 页面右上角提供 中文 / EN 手动切换，选择写入 localStorage；?lang= 可强制预览语言
 *
 * 设计要点（继承既有 gd-support-sync.js 已验证的保真规则）：
 * 1. <style> 必须位于 .gd-support 包裹 div 内部 —— 顶层 style 会被 Halo sanitizer 剥离
 * 2. 类名避开主题占用（.gd-qr / .gd-qrbox / .gd-ct / .gd-svc）
 * 3. 标题与链接颜色显式声明并加 .gd-support 前缀提权
 * 4. 分区锚点 id 固定为 general / gxm / epa / tips
 *
 * 可选：--bundle <path> 额外输出 { html, css, js } JSON，供 Halo AI 页面预览/发布使用。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DOCS = 'docs';
const OUT = 'site/support-page.html';
const FEISHU_INDEX = 'https://gudecard.feishu.cn/wiki/OkujwHySWi9Oi6kwCyjcC7kfn0p';
const GITHUB_REPO = 'https://github.com/gudecard/Gudecard-Support';
const GITHUB_BLOB = `${GITHUB_REPO}/blob/main`;
const GITHUB_TREE = `${GITHUB_REPO}/tree/main`;

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** 读取 front-matter */
function parseFm(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split(/\r?\n/);
  if (lines[0].trim() !== '---') return { fm: {}, body: raw, raw };
  const fm = {};
  let i = 1;
  for (; i < lines.length; i++) {
    if (lines[i].trim() === '---') break;
    const m = lines[i].match(/^([a-z_]+):\s*(.*)$/);
    if (m) fm[m[1]] = m[2].trim();
  }
  return { fm, body: lines.slice(i + 1).join('\n'), raw };
}

/** 递归收集某个系列下的文档 */
function collect(dir, series) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    // docs/en 为英文镜像文档，不参与中文文档列表收集
    if (e.isDirectory()) { if (e.name === 'en') continue; out.push(...collect(p, series)); }
    else if (e.name.endsWith('.md') && e.name !== 'index.md') {
      const { fm, body, raw } = parseFm(p);
      if (fm.series === series) out.push({ path: p, fm, body, raw, rel: p.replace(/\\/g, '/').replace(/^docs\//, '') });
    }
  }
  return out;
}

/** 找到某篇中文文档对应的英文镜像 */
function englishDoc(doc) {
  const p = path.join(DOCS, 'en', doc.rel);
  if (!fs.existsSync(p)) return null;
  const { fm, body } = parseFm(p);
  return { path: p, fm, body, rel: `en/${doc.rel}` };
}

/** 中文卡片指向飞书知识库；优先用文档注释中记录的飞书 token */
function feishuDocUrl(doc) {
  const m = doc.raw.match(/迁移自飞书文档\s*`([A-Za-z0-9]+)`/);
  if (m) return `https://gudecard.feishu.cn/wiki/${m[1]}`;
  return `${GITHUB_BLOB}/docs/${doc.rel}`;
}

/** 单行 Markdown 内联格式 → 安全 HTML（用于重要提示） */
function inlineMd(s) {
  let t = esc(s);
  t = t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  return t;
}

/** 解析打印规范：抽出 01-04 规则与 05 警示；丢弃“相关文档 / 问题反馈”尾部 */
function parseStandard(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const secs = [];
  let cur = null;
  for (const line of lines) {
    const m = line.match(/^##\s+(?:\d+\.\s*)?(.+?)\s*$/);
    if (m) { cur = { title: m[1].trim(), lines: [] }; secs.push(cur); continue; }
    if (cur) cur.lines.push(line);
  }
  const rules = [];
  let warning = null;
  for (const sec of secs) {
    if (/^(相关文档|问题反馈|Related|Feedback)$/i.test(sec.title)) continue;
    if (/^(重要提示|Important Notice)$/i.test(sec.title)) {
      const quoteLines = sec.lines
        .map((l) => l.replace(/^\s*>\s?/, '').trim())
        .filter((l) => l && !/^---+$/.test(l))
        .map((l) => l.replace(/^⚠️?\s*/, ''));
      warning = {
        title: inlineMd(quoteLines[0] || ''),
        lines: quoteLines.slice(1).map((l) => inlineMd(l)),
      };
      continue;
    }
    const body = sec.lines
      .filter((l) => !/^\s*---+\s*$/.test(l))
      .filter((l) => !/^\s*(详见|See\s+)/i.test(l))
      .join('\n').trim();
    const paras = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => {
      const parts = p.split(/\n+/).map((s) => s.trim()).filter(Boolean);
      let joined = '';
      for (const part of parts) {
        if (!joined) { joined = part; continue; }
        const needSpace = /[A-Za-z0-9.,;:!?)]$/.test(joined) && /^[A-Za-z0-9(]/.test(part);
        joined += (needSpace ? ' ' : '') + part;
      }
      return inlineMd(joined);
    });
    rules.push({ title: sec.title, paras });
  }
  return { rules, warning };
}

// ── 卡片类型元信息 ──
const TYPE_META = {
  quickstart: { zh: '快速上手', en: 'Quick Start', icon: '▶', cls: 'quickstart' },
  advanced: { zh: '进阶教程', en: 'Advanced', icon: '✦', cls: 'advanced' },
  troubleshooting: { zh: '故障排查', en: 'Troubleshooting', icon: '!', cls: 'troubleshooting' },
  faq: { zh: '常见问题', en: 'FAQ', icon: '?', cls: 'faq' },
  reference: { zh: '参考手册', en: 'Reference', icon: '#', cls: 'reference' },
  standard: { zh: '使用规范', en: 'Standard', icon: '§', cls: 'standard' },
};
const typeMeta = (t) => TYPE_META[t] || { zh: '教程', en: 'Guide', icon: '•', cls: 'guide' };

const MODEL_CODE = {
  'GoodCard Studio': 'GC',
  '通用': 'GEN',
  'General': 'GEN',
  'XR260D_K': 'XR',
  'GS200_PRO': 'GS',
  'MC660': 'MC',
  'APTEO': 'AP',
  'EPX200_ZN2': 'E2',
  'EPX300_EP2': 'E3',
  'AGILIA': 'AG',
  'EPA系列': 'EPA',
  'EPA Series': 'EPA',
};

const SECTIONS = [
  {
    id: 'general', num: '01', en: 'GENERAL',
    zh: { title: '通用技术支持', sub: '打印软件教程、通用故障与下载入口', more: FEISHU_INDEX, moreText: '查看全部', helper: '飞书文档', name: '通用支持' },
    enUS: { title: 'General Support', sub: 'Software guides, common troubleshooting and download entry points', more: `${GITHUB_TREE}/docs/en/general`, moreText: 'View all', helper: 'GitHub Docs', name: 'General' },
    series: 'general',
  },
  {
    id: 'gxm', num: '02', en: 'GXM SERIES',
    zh: { title: 'GXM 系列技术支持', sub: 'XR260D_K 系列 · GS200_PRO 系列 · MC660 热转印系列', more: FEISHU_INDEX, moreText: '查看全部', helper: '飞书文档', name: 'GXM 系列' },
    enUS: { title: 'GXM Series Support', sub: 'XR260D_K · GS200_PRO · MC660 thermal transfer series', more: `${GITHUB_TREE}/docs/en/gxm`, moreText: 'View all', helper: 'GitHub Docs', name: 'GXM Series' },
    series: 'gxm',
  },
  {
    id: 'epa', num: '03', en: 'EPA SERIES',
    zh: { title: 'EPA 系列技术支持', sub: 'APTEO 经济单面 · EPX200 高速单面 · EPX300 高速双面 · AGILIA 超清热转印', more: FEISHU_INDEX, moreText: '查看全部', helper: '飞书文档', name: 'EPA 系列' },
    enUS: { title: 'EPA Series Support', sub: 'APTEO entry-level · EPX200 high-speed single-sided · EPX300 high-speed duplex · AGILIA ultra-HD thermal transfer', more: `${GITHUB_TREE}/docs/en/epa`, moreText: 'View all', helper: 'GitHub Docs', name: 'EPA Series' },
    series: 'epa',
  },
];

// 型号展示顺序与飞书《技术资料索引》保持一致
const MODEL_ORDER = {
  general: ['GoodCard Studio', '通用'],
  gxm: ['XR260D_K', 'GS200_PRO', 'MC660'],
  epa: ['APTEO', 'EPX200_ZN2', 'EPX300_EP2', 'AGILIA', 'EPA系列'],
};

// 英文界面中需要翻译的分组名
const MODEL_LABELS_EN = {
  '通用': 'General',
  'EPA系列': 'EPA Series',
};

const TYPE_ORDER = { quickstart: 0, advanced: 1, troubleshooting: 2, faq: 3, standard: 4 };

function sortDocs(list) {
  return [...list].sort((a, b) => (TYPE_ORDER[a.fm.type] ?? 9) - (TYPE_ORDER[b.fm.type] ?? 9));
}

function groupByModel(docs) {
  const byModel = {};
  for (const d of docs) {
    const m = d.fm.model || 'general';
    (byModel[m] = byModel[m] || []).push(d);
  }
  return byModel;
}

function orderedModels(byModel, order) {
  return Object.entries(byModel).sort((a, b) => {
    const ia = order.indexOf(a[0]), ib = order.indexOf(b[0]);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
  });
}

/** 生成一条教程链接行：标题 + 类型标签 + 箭头，不加彩色图标块 */
function resourceRow({ href, title, type, helper, lang }) {
  const tm = typeMeta(type);
  const label = lang === 'en' ? tm.en : tm.zh;
  return `<a class="gd-cap" href="${esc(href)}" target="_blank" rel="noopener" title="${esc(title)} · ${esc(helper)}">
<span class="gd-cap-main"><h3>${esc(title)}</h3></span>
<span class="gd-cap-type">${esc(label)}</span>
<span class="gd-cap-go" aria-hidden="true">→</span>
</a>`;
}

/** 一个型号分组的目录块（放在统一的白色资料面板里） */
function modelPanel(model, count, itemsHtml, lang) {
  const countLabel = lang === 'en' ? `${count} ${count === 1 ? 'guide' : 'guides'}` : `${count} 篇教程`;
  return `<div class="gd-model">
<div class="gd-model-head">
<h4 class="gd-model-title">${esc(model)}</h4>
<span class="gd-model-count">${countLabel}</span>
</div>
<div class="gd-res-list">
${itemsHtml}
</div>
</div>`;
}

// ── 组装页面 ──
const parts = [];
const warnings = [];
let zhTotal = 0;
let enTotal = 0;

for (const s of SECTIONS) {
  const docs = collect(path.join(DOCS, s.series), s.series);
  if (!docs.length) warnings.push(`分区 ${s.id} 没有文档`);
  const byModel = groupByModel(docs);
  const models = orderedModels(byModel, MODEL_ORDER[s.id] || []);

  let zhSecCount = 0;
  const zhBlocks = models.map(([model, list]) => {
    const rows = sortDocs(list).map((d) => {
      zhSecCount += 1;
      return resourceRow({
        href: feishuDocUrl(d),
        title: d.fm.title || '未命名',
        type: d.fm.type,
        helper: s.zh.helper,
        lang: 'zh',
      });
    });
    return modelPanel(model, rows.length, rows.join('\n'), 'zh');
  }).join('\n');
  zhTotal += zhSecCount;

  let enSecCount = 0;
  const enBlocks = models.map(([model, list]) => {
    const rows = [];
    for (const d of sortDocs(list)) {
      const en = englishDoc(d);
      if (!en) continue;
      rows.push(resourceRow({
        href: `${GITHUB_BLOB}/docs/${en.rel}`,
        title: en.fm.title || (d.fm.title || 'Untitled'),
        type: d.fm.type || en.fm.type,
        helper: s.enUS.helper,
        lang: 'en',
      }));
    }
    enSecCount += rows.length;
    if (!rows.length) return '';
    return modelPanel(MODEL_LABELS_EN[model] || model, rows.length, rows.join('\n'), 'en');
  }).filter(Boolean).join('\n');
  enTotal += enSecCount;

  if (!enBlocks) warnings.push(`分区 ${s.id} 没有英文镜像文档`);

  parts.push(`<section id="${s.id}" class="gd-sec">
<div class="gd-sec-head">
<div class="gd-sec-lead">
<p class="gd-overline"><span>${s.num}</span>${s.en}</p>
<h2 class="gd-sec-title"><span class="gd-zh">${esc(s.zh.title)}</span><span class="gd-en">${esc(s.enUS.title)}</span></h2>
<p class="gd-sec-sub"><span class="gd-zh">${esc(s.zh.sub)}</span><span class="gd-en">${esc(s.enUS.sub)}</span></p>
</div>
<div class="gd-sec-actions">
<span class="gd-sec-count"><span class="gd-zh">${zhSecCount} 篇教程</span><span class="gd-en">${enSecCount} guides</span></span>
<a class="gd-more gd-zh" href="${esc(s.zh.more)}" target="_blank" rel="noopener">${esc(s.zh.moreText)} <span aria-hidden="true">→</span></a>
<a class="gd-more gd-en" href="${esc(s.enUS.more)}" target="_blank" rel="noopener">${esc(s.enUS.moreText)} <span aria-hidden="true">→</span></a>
</div>
</div>
<div class="gd-board">
<div class="gd-models gd-zh">
${zhBlocks}
</div>
<div class="gd-models gd-en">
${enBlocks}
</div>
</div>
</section>`);
}

// ── 重要使用提示（结构化卡片，不再直接吐出整篇 Markdown） ──
const stdZh = collect(path.join(DOCS, 'standard'), 'general')
  .filter((d) => d.fm.type === 'standard');
const stdEnPath = path.join(DOCS, 'en', 'standard', 'printing-standard.md');
let tipsBlock = '';
if (stdZh.length) {
  const stdZhData = parseStandard(stdZh[0].body);
  const stdEnData = fs.existsSync(stdEnPath) ? parseStandard(parseFm(stdEnPath).body) : null;
  if (!stdEnData) warnings.push('未找到英文使用规范 docs/en/standard/printing-standard.md');
  if (stdZhData.rules.length !== 4 || !stdZhData.warning) warnings.push('中文打印规范解析不完整');
  if (stdEnData && (stdEnData.rules.length !== 4 || !stdEnData.warning)) warnings.push('英文打印规范解析不完整');

  const renderTips = (data, lang) => {
    if (!data || !data.warning) return '';
    const labels = lang === 'en'
      ? { tag: 'Important Notice', cls: 'gd-en' }
      : { tag: '重要提示', cls: 'gd-zh' };
    const rulesHtml = data.rules.map((r, i) => `<article class="gd-rule">
<div class="gd-rule-head">
<span class="gd-rule-num">${String(i + 1).padStart(2, '0')}</span>
<h3>${esc(r.title)}</h3>
</div>
<div class="gd-rule-body">
${r.paras.map((p) => `<p>${p}</p>`).join('\n')}
</div>
</article>`).join('\n');
    return `<div class="gd-tips-panel ${labels.cls}">
<div class="gd-notice">
<span class="gd-notice-icon" aria-hidden="true">!</span>
<div class="gd-notice-copy">
<span class="gd-notice-tag">${labels.tag}</span>
<h3 class="gd-notice-title">${data.warning.title}</h3>
${data.warning.lines.map((l) => `<p>${l}</p>`).join('\n')}
</div>
</div>
<div class="gd-rules">
${rulesHtml}
</div>
</div>`;
  };

  tipsBlock = `<section id="tips" class="gd-sec">
<div class="gd-sec-head">
<div>
<p class="gd-overline"><b>04</b>PRINTING STANDARD</p>
<h2 class="gd-sec-title"><span class="gd-zh">重要使用提示</span><span class="gd-en">Important Usage Tips</span></h2>
<p class="gd-sec-sub"><span class="gd-zh">卡片质量与打印规范 · 打印前请务必阅读</span><span class="gd-en">Card Quality &amp; Printing Standard · Please read before printing</span></p>
</div>
</div>
${renderTips(stdZhData, 'zh')}
${renderTips(stdEnData, 'en')}
</section>`;
} else {
  warnings.push('未找到使用规范文档（docs/standard/）');
}

// ── Hero：沿用官网 /support 与关于页同一套官方视觉（真实产品横幅图 + 深蓝工程场） ──
const hero = `<section class="gd-hero gd-bleed gd-bleed--hero">
<div class="gd-hero-field" aria-hidden="true"></div>
<div class="gd-hero-glow" aria-hidden="true"></div>
<div class="gd-hero-photo" aria-hidden="true"><img src="/upload/banner3-ByMD.webp" alt="" width="1920" height="800" fetchpriority="high"></div>
<div class="gd-hero-flex">
<div class="gd-container">
<div class="gd-hero-copy">
<p class="gd-hero-over">TECHNICAL SUPPORT</p>
<h1 class="gd-hero-h1"><span class="gd-zh">固得卡技术支持</span><span class="gd-en">Gudecard Technical Support</span></h1>
<p class="gd-hero-sub"><span class="gd-zh">按打印机型号查找安装、使用与故障排查教程。</span><span class="gd-en">Find setup, usage and troubleshooting guides for your printer model.</span></p>
<div class="gd-hero-cta">
<a href="#gxm" class="gd-cta gd-cta-primary"><span class="gd-zh">按型号查教程</span><span class="gd-en">Browse by model</span> <span aria-hidden="true">→</span></a>
<a href="#tips" class="gd-cta gd-cta-ghost"><span class="gd-zh">使用规范</span><span class="gd-en">Printing standard</span></a>
</div>
<p class="gd-hero-note"><span class="gd-zh">中文教程托管于飞书知识库 · 英文文档位于 GitHub</span><span class="gd-en">Chinese guides on Feishu Wiki · English docs on GitHub</span></p>
</div>
</div>
</div>
</section>`;

// ── 顶栏：官方产品页式面包屑 + 语言/通道切换（粘性） ──
const index = `<div class="gd-index">
<div class="gd-container">
<div class="gd-index-in">
<span class="gd-crumb"><span class="gd-crumb-brand">GUDECARD <i>/</i> </span>TECHNICAL SUPPORT</span>
<div class="gd-index-side">
<span class="gd-channel"><span class="gd-zh">中文频道 · 飞书知识库</span><span class="gd-en">EN channel · GitHub Docs</span></span>
<div class="gd-lang-switch" role="group" aria-label="Language">
<button type="button" class="gd-lang-btn is-on" data-gd-lang="zh" aria-pressed="true">中文</button>
<button type="button" class="gd-lang-btn" data-gd-lang="en" aria-pressed="false">EN</button>
</div>
</div>
</div>
</div>
</div>`;

// ── 桌面端左侧目录（文档站式目录，跟随滚动） ──
const RAIL_ITEMS = [
  { id: 'general', num: '01', zh: '通用支持', en: 'General Support', dzh: '软件教程 · 常见故障', den: 'Software & common issues' },
  { id: 'gxm', num: '02', zh: 'GXM 系列', en: 'GXM Series', dzh: 'XR260D_K · GS200_PRO · MC660', den: 'XR260D_K · GS200_PRO · MC660' },
  { id: 'epa', num: '03', zh: 'EPA 系列', en: 'EPA Series', dzh: 'APTEO · EPX200 · EPX300 · AGILIA', den: 'APTEO · EPX200 · EPX300 · AGILIA' },
  { id: 'tips', num: '04', zh: '重要使用提示', zhShort: '使用提示', en: 'Printing Standard', enShort: 'Standard', dzh: '卡片质量与打印规范', den: 'Card quality & printing standard' },
];
const rail = `<aside class="gd-rail" aria-label="页面目录">
<p class="gd-rail-title">CONTENTS <span class="gd-zh">目录</span><span class="gd-en">Index</span></p>
<nav class="gd-rail-nav">
${RAIL_ITEMS.map((it, i) => `<a class="gd-index-link gd-rail-link${i === 0 ? ' active' : ''}" href="#${it.id}">
<span class="gd-rail-num">${it.num}</span>
<span class="gd-rail-label">
<strong class="gd-zh"><span class="gd-rail-full">${it.zh}</span><span class="gd-rail-short">${it.zhShort || it.zh}</span></strong><strong class="gd-en"><span class="gd-rail-full">${it.en}</span><span class="gd-rail-short">${it.enShort || it.en}</span></strong>
<span class="gd-rail-desc gd-zh">${it.dzh}</span><span class="gd-rail-desc gd-en">${it.den}</span>
</span>
</a>`).join('\n')}
</nav>
<div class="gd-rail-note">
<span class="gd-rail-note-t">LANGUAGE CHANNEL</span>
<p class="gd-zh">中文教程：飞书知识库<br>英文文档：GitHub docs/en</p>
<p class="gd-en">Chinese guides: Feishu Wiki<br>English docs: GitHub docs/en</p>
</div>
</aside>`;

const CSS = `
.gd-support{--gd-accent:#1d4ed8;--gd-navy:#0b1f3f;--gd-ink:var(--color-base-content,#0f172a);--gd-muted:#64748b;--gd-line:#e2e9f3;--gd-surface:var(--color-base-100,#fff);--gd-canvas:#f5f7fb;font-family:var(--font-body,var(--font-sans,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif));color:var(--gd-ink);line-height:1.6;margin-bottom:-2.5rem;background:var(--gd-canvas);}
.gd-support *{box-sizing:border-box;}
.gd-support p{margin:0;line-height:1.7;}
.gd-support h1,.gd-support h2,.gd-support h3,.gd-support h4{margin:0;font-weight:inherit;line-height:1.25;}
.gd-support ul,.gd-support ol{margin:0;padding:0;list-style:none;}
.gd-support li{margin:0;padding:0;}
.gd-support a{color:inherit;text-decoration:none;}
.gd-support strong{font-weight:700;}
.gd-support img{max-width:100%;height:auto;border-radius:0;}
.gd-support[data-lang="zh"] .gd-en{display:none !important;}
.gd-support[data-lang="en"] .gd-zh{display:none !important;}
.gd-support .gd-container{width:100%;max-width:1200px;margin-inline:auto;padding-inline:1rem;}
@media(min-width:640px){.gd-support .gd-container{padding-inline:1.5rem;}}
@media(min-width:1024px){.gd-support .gd-container{padding-inline:2rem;}}
.gd-bleed{width:100vw;position:relative;left:50%;transform:translateX(-50%);}
.gd-bleed--hero{margin-top:-2.5rem;}
article:has(.gd-support){max-width:none!important;padding:0!important;}
article:has(.gd-support)>nav,article:has(.gd-support)>header{display:none!important;}

/* ── Hero：与官网 /support 同款官方产品横幅 + 工程场 ── */
.gd-hero{position:relative;overflow:hidden;display:flex;min-height:clamp(24rem,34vw,35rem);margin-top:-2.5rem;background:linear-gradient(160deg,#0a1a31 0%,#0f2948 52%,#153f69 100%);color:#fff;}
.gd-hero-field{position:absolute;inset:0;background-image:repeating-radial-gradient(circle at 62% 46%,#ffffff09 0 1px,transparent 1px 64px),linear-gradient(#ffffff07 1px,transparent 1px),linear-gradient(90deg,#ffffff07 1px,transparent 1px);background-size:auto,44px 44px,44px 44px;}
.gd-hero-glow{position:absolute;inset:-15%;pointer-events:none;background:radial-gradient(42% 60% at 70% 38%,rgba(56,150,220,.28),transparent 70%),radial-gradient(34% 50% at 18% 82%,rgba(40,140,205,.2),transparent 72%);}
.gd-hero-photo{position:absolute;top:0;bottom:0;right:0;width:47%;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 42%);mask-image:linear-gradient(90deg,transparent 0,#000 42%);}
.gd-hero-photo img{width:100%;height:100%;object-fit:cover;object-position:60% center;filter:saturate(.74) brightness(.78) contrast(1.05);}
.gd-hero-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,26,49,.98) 0%,rgba(11,29,54,.68) 36%,rgba(11,29,54,.3) 72%,rgba(9,24,46,.48) 100%);}
.gd-hero-flex{position:relative;z-index:2;display:flex;align-items:center;width:100%;padding:clamp(3.4rem,5.5vw,5rem) 0;}
.gd-hero-copy{max-width:35rem;}
.gd-support .gd-hero-over{display:flex;align-items:center;gap:.9rem;margin-bottom:1rem;font-family:var(--font-display,inherit);font-size:.74rem;font-weight:700;letter-spacing:.28em;color:rgba(255,255,255,.72);}
.gd-hero-over::before{content:"";width:2.2rem;height:1px;background:rgba(255,255,255,.5);}
.gd-support .gd-hero-h1{font-family:var(--font-display,inherit);font-size:clamp(2.3rem,4.6vw,3.75rem);font-weight:800;letter-spacing:-.01em;line-height:1.12;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.3);}
.gd-support .gd-hero-sub{margin-top:1rem;max-width:29rem;font-size:clamp(1rem,1.35vw,1.125rem);line-height:1.7;color:rgba(232,241,252,.88);text-shadow:0 1px 12px rgba(0,0,0,.45);}
.gd-hero-cta{display:flex;flex-wrap:wrap;align-items:center;gap:.9rem;margin-top:1.85rem;}
.gd-cta{display:inline-flex;align-items:center;gap:.5rem;padding:.78rem 1.45rem;border-radius:.55rem;font-size:.9rem;font-weight:650;white-space:nowrap;transition:background .2s ease,border-color .2s ease,transform .2s ease;}
.gd-support .gd-cta-primary{color:#0b2545;background:#fff;box-shadow:0 8px 22px rgba(0,0,0,.16);}
.gd-support .gd-cta-primary:hover{background:#eef6ff;transform:translateY(-1px);}
.gd-support .gd-cta-ghost{color:#fff;border:1.5px solid rgba(255,255,255,.34);background:rgba(255,255,255,.04);}
.gd-support .gd-cta-ghost:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.58);}
.gd-support .gd-hero-note{margin-top:1.4rem;font-size:.77rem;line-height:1.6;letter-spacing:.01em;color:rgba(198,216,242,.62);}

/* ── 顶栏：面包屑 + 通道 + 中文/EN ── */
.gd-index{position:sticky;top:65px;z-index:40;background:rgba(255,255,255,.93);background:color-mix(in oklab,#ffffff 92%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--gd-line);}
.gd-index-in{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;min-height:3.4rem;padding-block:.45rem;}
.gd-support .gd-crumb{display:inline-flex;align-items:center;gap:.55rem;font-family:var(--font-display,inherit);font-size:.72rem;font-weight:700;letter-spacing:.14em;color:var(--gd-accent);white-space:nowrap;}
.gd-support .gd-crumb i{font-style:normal;font-weight:500;color:#9db3d1;}
.gd-index-side{display:flex;align-items:center;gap:.9rem;flex-wrap:wrap;}
.gd-support .gd-channel{font-size:.74rem;font-weight:500;color:var(--gd-muted);white-space:nowrap;}
.gd-lang-switch{display:inline-flex;align-items:center;border:1px solid #cfdaea;border-radius:.42rem;overflow:hidden;background:#fff;}
.gd-lang-btn{appearance:none;border:0;background:transparent;color:#5b6b82;font:inherit;font-size:.74rem;font-weight:600;line-height:1.35;padding:.28rem .7rem;cursor:pointer;transition:background .18s ease,color .18s ease;}
.gd-lang-btn + .gd-lang-btn{border-left:1px solid #cfdaea;}
.gd-lang-btn:hover{color:var(--gd-accent);}
.gd-lang-btn.is-on{background:var(--gd-accent);color:#fff;}

/* ── 文档站式布局：左侧目录 + 右侧正文 ── */
.gd-layout{display:grid;grid-template-columns:13.5rem minmax(0,1fr);gap:clamp(2rem,4vw,3.5rem);align-items:start;padding-top:clamp(2.2rem,4vw,3.2rem);padding-bottom:clamp(3rem,6vw,5rem);}
.gd-rail{position:sticky;top:8.9rem;}
.gd-support .gd-rail-title{display:flex;align-items:center;gap:.55rem;margin-bottom:.85rem;font-family:var(--font-display,inherit);font-size:.66rem;font-weight:700;letter-spacing:.2em;color:#8595ab;}
.gd-rail-title span{font-size:.7rem;font-weight:600;letter-spacing:.08em;color:#a0aec0;}
.gd-rail-nav{display:flex;flex-direction:column;border-left:1px solid #dbe4f0;}
.gd-support .gd-rail-link{position:relative;display:flex;gap:.65rem;padding:.72rem .2rem .72rem 1rem;margin-left:-1px;border-left:2px solid transparent;line-height:1.35;transition:border-color .18s ease,background .18s ease;}
.gd-rail-num{flex:0 0 auto;padding-top:.08rem;font-family:var(--font-display,inherit);font-size:.62rem;font-weight:700;letter-spacing:.06em;color:#9aabc1;transition:color .18s ease;}
.gd-rail-label{display:flex;flex-direction:column;min-width:0;}
.gd-support .gd-rail-label strong{font-size:.88rem;font-weight:650;color:#334155;transition:color .18s ease;}
.gd-rail-desc{margin-top:.16rem;font-size:.7rem;line-height:1.4;color:#8fa0b5;}
.gd-rail-short{display:none;}
.gd-support .gd-rail-link:hover{background:linear-gradient(90deg,rgba(29,78,216,.045),transparent);}
.gd-support .gd-rail-link:hover strong{color:var(--gd-accent);}
.gd-support .gd-rail-link.active{border-left-color:var(--gd-accent);background:linear-gradient(90deg,rgba(29,78,216,.075),transparent);}
.gd-support .gd-rail-link.active .gd-rail-num,.gd-support .gd-rail-link.active strong{color:var(--gd-accent);}
.gd-rail-note{margin-top:1.75rem;padding-top:1.1rem;border-top:1px solid #dbe4f0;}
.gd-rail-note-t{display:block;margin-bottom:.45rem;font-family:var(--font-display,inherit);font-size:.6rem;font-weight:700;letter-spacing:.16em;color:#9aabc1;}
.gd-support .gd-rail-note p{font-size:.72rem;line-height:1.65;color:#7e8fa5;}

/* ── 分区标题 ── */
.gd-main{min-width:0;}
.gd-support .gd-sec{padding-bottom:clamp(2.6rem,4.5vw,3.75rem);}
.gd-support .gd-sec + .gd-sec{padding-top:clamp(2.6rem,4.5vw,3.75rem);border-top:1px solid var(--gd-line);}
.gd-sec-head{display:flex;align-items:flex-end;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;margin-bottom:1.5rem;}
.gd-sec-lead{min-width:0;}
.gd-support .gd-overline{display:flex;align-items:center;gap:.6rem;margin-bottom:.55rem;font-family:var(--font-display,inherit);font-size:.68rem;font-weight:700;letter-spacing:.17em;line-height:1.4;color:var(--gd-accent);}
.gd-support .gd-overline span{display:inline-block;padding-right:.6rem;border-right:1px solid rgba(29,78,216,.25);letter-spacing:.06em;}
.gd-support .gd-sec-title{font-family:var(--font-display,inherit);font-size:clamp(1.6rem,2.5vw,2.05rem);font-weight:800;letter-spacing:-.02em;line-height:1.22;color:#0b1f3f;}
.gd-support .gd-sec-sub{margin-top:.5rem;font-size:.9rem;line-height:1.65;color:var(--gd-muted);}
.gd-sec-actions{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;padding-bottom:.15rem;}
.gd-sec-count{font-size:.76rem;color:#8a99ad;white-space:nowrap;}
.gd-support .gd-more{display:inline-flex;align-items:center;gap:.35rem;font-size:.82rem;font-weight:600;color:var(--gd-accent);white-space:nowrap;}
.gd-support .gd-more span{display:inline-block;transition:transform .18s ease;}
.gd-support .gd-more:hover{color:#123a9e;}
.gd-support .gd-more:hover span{transform:translateX(3px);}

/* ── 教程目录：统一的白色资料面板 + 双栏型号分组 ── */
.gd-board{padding:clamp(1.15rem,2.2vw,1.85rem) clamp(1.05rem,2.4vw,2rem);background:var(--gd-surface);border:1px solid var(--gd-line);border-radius:1rem;box-shadow:0 1px 2px rgba(15,23,42,.025),0 18px 40px -32px rgba(15,23,42,.22);}
.gd-support .gd-models{column-count:2;column-gap:clamp(1.5rem,3vw,2.6rem);column-rule:1px solid #e8eef6;}
.gd-support .gd-model{break-inside:avoid;-webkit-column-break-inside:avoid;margin-bottom:1.45rem;}
.gd-support .gd-model:last-child{margin-bottom:0;}
.gd-model-head{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin-bottom:.35rem;padding-bottom:.55rem;border-bottom:1px solid #e3ebf5;}
.gd-support .gd-model-title{display:flex;align-items:center;gap:.5rem;font-family:var(--font-display,inherit);font-size:.9rem;font-weight:700;letter-spacing:.01em;line-height:1.3;color:#0f2747;}
.gd-model-title::before{content:"";flex:0 0 auto;width:3px;height:.82em;border-radius:2px;background:var(--gd-accent);}
.gd-model-count{font-size:.7rem;color:#8a99ad;white-space:nowrap;letter-spacing:.01em;}
.gd-res-list{display:flex;flex-direction:column;}
.gd-support .gd-cap{display:flex;align-items:center;gap:.65rem;margin:0 -.45rem;padding:.56rem .45rem;border-radius:.5rem;transition:background .16s ease;}
.gd-support .gd-cap:hover{background:#f3f7fd;}
.gd-cap-main{flex:1 1 auto;min-width:0;}
.gd-support .gd-cap h3{margin:0;font-family:var(--font-body,inherit);font-size:.865rem;font-weight:600;line-height:1.45;letter-spacing:0;color:#25364c;transition:color .16s ease;}
.gd-support .gd-cap:hover h3{color:var(--gd-accent);text-decoration:none;}
.gd-cap-type{flex:0 0 auto;padding:.1rem .42rem;border:1px solid #e2eaf4;border-radius:.28rem;background:#f7f9fc;font-size:.63rem;font-weight:600;line-height:1.5;color:#72849b;white-space:nowrap;}
.gd-cap-go{flex:0 0 auto;width:.9rem;text-align:center;font-size:.82rem;color:#b3c0d1;transition:transform .16s ease,color .16s ease;}
.gd-support .gd-cap:hover .gd-cap-go{color:var(--gd-accent);transform:translateX(2px);}

/* ── 重要使用提示：深蓝提示条 + 白底 2×2 规范表 ── */
.gd-support .gd-tips-panel{display:flex;flex-direction:column;gap:.95rem;}
.gd-support .gd-notice{position:relative;overflow:hidden;display:flex;align-items:flex-start;gap:1rem;padding:1.35rem 1.6rem;border-radius:1rem;background:linear-gradient(125deg,#0a1b33 0%,#0f2b4f 58%,#153d69 100%);color:#fff;}
.gd-notice::after{content:"";position:absolute;right:-4.5rem;top:-4.5rem;width:15rem;height:15rem;border-radius:50%;border:1px solid rgba(255,255,255,.09);pointer-events:none;}
.gd-notice-icon{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:2.15rem;height:2.15rem;border-radius:50%;border:1.5px solid rgba(251,191,36,.62);font-family:var(--font-display,inherit);font-size:1.05rem;font-weight:800;line-height:1;color:#fbbf24;}
.gd-notice-copy{min-width:0;}
.gd-notice-tag{display:block;margin-bottom:.25rem;font-family:var(--font-display,inherit);font-size:.63rem;font-weight:700;letter-spacing:.17em;text-transform:uppercase;color:#fbbf24;}
.gd-support .gd-notice-title{font-family:var(--font-display,inherit);font-size:clamp(1.02rem,1.6vw,1.16rem);font-weight:700;line-height:1.45;color:#fff;}
.gd-notice-copy p{margin-top:.28rem;font-size:.855rem;line-height:1.72;color:rgba(213,228,247,.82);}
.gd-notice-copy strong{color:#fff;font-weight:700;}
.gd-rules{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));background:var(--gd-surface);border:1px solid var(--gd-line);border-radius:1rem;overflow:hidden;box-shadow:0 18px 40px -32px rgba(15,23,42,.22);}
.gd-rule{padding:1.35rem 1.55rem 1.45rem;}
.gd-rule:nth-child(odd){border-right:1px solid #e6edf6;}
.gd-rule:nth-child(-n+2){border-bottom:1px solid #e6edf6;}
.gd-rule-head{display:flex;align-items:baseline;gap:.65rem;margin-bottom:.5rem;}
.gd-rule-num{font-family:var(--font-display,inherit);font-size:.7rem;font-weight:700;letter-spacing:.06em;color:var(--gd-accent);}
.gd-support .gd-rule h3{font-family:var(--font-display,inherit);font-size:.96rem;font-weight:700;color:#0f2747;}
.gd-support .gd-rule-body p{font-size:.845rem;line-height:1.75;color:#556579;}
.gd-support .gd-rule-body p + p{margin-top:.28rem;}
.gd-support .gd-rule-body strong{font-weight:700;color:#1e293b;}

.gd-support section[id]{scroll-margin-top:8.9rem;}

/* ── 响应式 ── */
@media(max-width:960px){
  .gd-layout{display:block;padding-top:0;}
  .gd-rail{position:static;margin:0 -1rem 1.5rem;padding:0 1rem;background:rgba(255,255,255,.94);border-bottom:1px solid var(--gd-line);}
  .gd-support .gd-rail-title,.gd-rail-note{display:none;}
  .gd-rail-nav{flex-direction:row;gap:.1rem;border-left:0;overflow-x:auto;scrollbar-width:none;}
  .gd-rail-nav::-webkit-scrollbar{display:none;}
  .gd-support .gd-rail-link{flex:0 0 auto;align-items:center;gap:.36rem;margin:0;padding:.8rem .55rem;border-left:0;border-bottom:2px solid transparent;}
  .gd-rail-num{padding-top:0;}
  .gd-rail-desc{display:none;}
  .gd-support .gd-rail-link.active{border-left-color:transparent;border-bottom-color:var(--gd-accent);background:transparent;}
  .gd-support .gd-rail-label strong{font-size:.84rem;}
}
@media(max-width:820px){
  .gd-support .gd-models{column-count:1;}
  .gd-rules{grid-template-columns:1fr;}
  .gd-rule:nth-child(odd){border-right:0;}
  .gd-rule:nth-child(-n+3){border-bottom:1px solid #e6edf6;}
  .gd-rule:nth-child(4){border-bottom:0;}
}
@media(max-width:768px){
  .gd-index{top:0;}
  .gd-index-in{padding-right:3.6rem;}
  .gd-hero{flex-direction:column;min-height:0;}
  .gd-hero-flex{order:1;padding:2.9rem 0 2.7rem;}
  .gd-hero-photo{display:none;}
  .gd-support .gd-crumb{font-size:.64rem;letter-spacing:.1em;}
  .gd-index-in{min-height:3.1rem;}
  .gd-support section[id]{scroll-margin-top:7rem;}
}
@media(max-width:520px){
  .gd-support .gd-crumb-brand{display:none;}
  .gd-support .gd-channel{display:none;}
  .gd-support .gd-rail-link{gap:.26rem;padding:.74rem .3rem;}
  .gd-rail-num{font-size:.58rem;}
  .gd-support .gd-rail-label strong{font-size:.8rem;}
  .gd-rail-full{display:none;}
  .gd-rail-short{display:inline;}
  .gd-sec-actions{width:100%;justify-content:space-between;}
}
`.trim();

const JS = `
(function(){
  var root=document.getElementById('gd-support');
  if(!root)return;
  var KEY='gd-lang';
  var buttons=[].slice.call(root.querySelectorAll('[data-gd-lang]'));
  function norm(v){return v==='en'?'en':(v==='zh'?'zh':null);}
  var params=null;
  try{params=new URLSearchParams(window.location.search);}catch(e){}
  var paramLang=norm(params?params.get('lang'):null);
  var saved=null;
  try{saved=norm(window.localStorage.getItem(KEY));}catch(e){}
  var nav=((navigator.languages&&navigator.languages[0])||navigator.language||'');
  var auto=/^zh/i.test(nav)?'zh':'en';
  var current=paramLang||saved||auto;
  function setLang(l){
    current=norm(l)||'zh';
    root.setAttribute('data-lang',current);
    root.setAttribute('lang',current==='zh'?'zh-CN':'en');
    buttons.forEach(function(b){
      var on=b.getAttribute('data-gd-lang')===current;
      b.classList.toggle('is-on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
  }
  buttons.forEach(function(b){
    b.addEventListener('click',function(){
      var l=norm(b.getAttribute('data-gd-lang'))||'zh';
      try{window.localStorage.setItem(KEY,l);}catch(e){}
      setLang(l);
      try{
        if(params){
          params.set('lang',l);
          var q=params.toString();
          window.history.replaceState(null,'',window.location.pathname+(q?'?'+q:'')+window.location.hash);
        }
      }catch(e){}
    });
  });
  setLang(current);

  // 分区导航高亮 + 平滑滚动
  var links=[].slice.call(root.querySelectorAll('.gd-index-link[href^="#"]'));
  var secs=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1));});
  function upd(){
    var y=(window.scrollY||window.pageYOffset||0)+150,cur=0;
    secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top+window.scrollY<=y)cur=i;});
    // 最后一个分区在页面底部时永远够不到顶部阈值，触底直接高亮最后一项
    if((window.scrollY||window.pageYOffset||0)+window.innerHeight>=document.documentElement.scrollHeight-4)cur=links.length-1;
    links.forEach(function(l,i){l.classList.toggle('active',i===cur);});
  }
  window.addEventListener('scroll',upd,{passive:true});upd();
  links.forEach(function(a){
    a.addEventListener('click',function(ev){
      var id=a.getAttribute('href').slice(1);var el=document.getElementById(id);
      if(el){ev.preventDefault();el.scrollIntoView({behavior:'smooth',block:'start'});}
    });
  });
})();
`.trim();

function STYLE_WRAP(css) { return `<style>\n${css}\n</style>`; }

const PAGE_HTML = `<div id="gd-support" class="gd-support" data-lang="zh" lang="zh-CN">
${STYLE_WRAP(CSS)}
${hero}
${index}
<div class="gd-container gd-layout">
${rail}
<main class="gd-main">
${parts.join('\n')}
${tipsBlock}
</main>
</div>
<script>
${JS}
</script>
</div>`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, PAGE_HTML, 'utf8');

const hash = crypto.createHash('sha256').update(PAGE_HTML).digest('hex');
fs.writeFileSync('site/support-page.sha256', hash, 'utf8');

const bundleIdx = process.argv.indexOf('--bundle');
if (bundleIdx > 0 && process.argv[bundleIdx + 1]) {
  const bundlePath = process.argv[bundleIdx + 1];
  const bundle = {
    generatedAt: new Date().toISOString(),
    html: `<div id="gd-support" class="gd-support" data-lang="zh" lang="zh-CN">\n${hero}\n${index}\n<div class="gd-container gd-layout">\n${rail}\n<main class="gd-main">\n${parts.join('\n')}\n${tipsBlock}\n</main>\n</div>\n</div>`,
    css: CSS,
    js: JS,
  };
  fs.mkdirSync(path.dirname(bundlePath), { recursive: true });
  fs.writeFileSync(bundlePath, JSON.stringify(bundle, null, 2), 'utf8');
}

console.log(JSON.stringify({
  ok: true,
  output: OUT,
  bytes: Buffer.byteLength(PAGE_HTML),
  hash,
  warnings,
  generatedAt: new Date().toISOString(),
}, null, 2));

if (warnings.length) process.exitCode = 0;
