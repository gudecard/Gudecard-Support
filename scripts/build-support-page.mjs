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

/** 生成一条教程链接行 */
function resourceRow({ href, title, type, helper, lang }) {
  const tm = typeMeta(type);
  const label = lang === 'en' ? tm.en : tm.zh;
  return `<a class="gd-cap gd-t-${tm.cls}" href="${esc(href)}" target="_blank" rel="noopener">
<span class="gd-cap-ico" aria-hidden="true">${tm.icon}</span>
<span class="gd-cap-main">
<h3>${esc(title)}</h3>
<span class="gd-cap-meta">${esc(label)} · ${esc(helper)}</span>
</span>
<span class="gd-cap-go" aria-hidden="true">→</span>
</a>`;
}

/** 一个型号资源面板 */
function modelPanel(model, count, itemsHtml, lang) {
  const code = MODEL_CODE[model] || model.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'GD';
  const countLabel = lang === 'en' ? `${count} ${count === 1 ? 'guide' : 'guides'}` : `${count} 篇教程`;
  return `<div class="gd-model">
<div class="gd-model-head">
<span class="gd-model-mark" aria-hidden="true">${esc(code)}</span>
<div class="gd-model-info">
<h4 class="gd-model-title">${esc(model)}</h4>
<span class="gd-model-count">${countLabel}</span>
</div>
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
<div>
<p class="gd-overline"><b>${s.num}</b>${s.en}</p>
<h2 class="gd-sec-title"><span class="gd-zh">${esc(s.zh.title)}</span><span class="gd-en">${esc(s.enUS.title)}</span></h2>
<p class="gd-sec-sub"><span class="gd-zh">${esc(s.zh.sub)}</span><span class="gd-en">${esc(s.enUS.sub)}</span></p>
</div>
<div class="gd-sec-actions">
<span class="gd-sec-count"><span class="gd-zh">${zhSecCount} 篇教程</span><span class="gd-en">${enSecCount} guides</span></span>
<a class="gd-more gd-zh" href="${esc(s.zh.more)}" target="_blank" rel="noopener">${esc(s.zh.moreText)} <span aria-hidden="true">→</span></a>
<a class="gd-more gd-en" href="${esc(s.enUS.more)}" target="_blank" rel="noopener">${esc(s.enUS.moreText)} <span aria-hidden="true">→</span></a>
</div>
</div>
<div class="gd-models gd-zh">
${zhBlocks}
</div>
<div class="gd-models gd-en">
${enBlocks}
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
<div class="gd-alert">
<div class="gd-alert-icon" aria-hidden="true">!</div>
<div class="gd-alert-copy">
<span class="gd-alert-tag">${labels.tag}</span>
<h3 class="gd-alert-title">${data.warning.title}</h3>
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

// ── Hero ──
const hero = `<section class="gd-hero gd-bleed gd-bleed--hero">
<div class="gd-hero-field" aria-hidden="true"></div>
<div class="gd-hero-glow" aria-hidden="true"></div>
<div class="gd-hero-flex">
<div class="gd-container">
<div class="gd-hero-grid">
<div class="gd-hero-copy">
<p class="gd-hero-over"><span class="gd-hero-dot" aria-hidden="true"></span>TECHNICAL SUPPORT</p>
<h1 class="gd-hero-h1"><span class="gd-zh">固得卡技术支持</span><span class="gd-en">Gudecard Technical Support</span></h1>
<p class="gd-hero-sub"><span class="gd-zh">按打印机型号快速找到安装、使用、故障排查与打印规范。</span><span class="gd-en">Find setup guides, troubleshooting and printing standards for your printer model.</span></p>
<div class="gd-hero-cta">
<a href="#gxm" class="gd-cta gd-cta-primary"><span class="gd-zh">按型号查教程</span><span class="gd-en">Browse by model</span> <span aria-hidden="true">→</span></a>
<a href="#tips" class="gd-cta gd-cta-ghost"><span class="gd-zh">使用规范</span><span class="gd-en">Printing standard</span></a>
</div>
<div class="gd-hero-stats">
<div class="gd-stat"><strong>04</strong><span><span class="gd-zh">大分区</span><span class="gd-en">Sections</span></span></div>
<div class="gd-stat"><strong><span class="gd-zh">${zhTotal}</span><span class="gd-en">${enTotal}</span></strong><span><span class="gd-zh">篇教程</span><span class="gd-en">Guides</span></span></div>
<div class="gd-stat"><strong>中 / EN</strong><span><span class="gd-zh">双语支持</span><span class="gd-en">Bilingual</span></span></div>
</div>
</div>
<div class="gd-hero-visual" aria-hidden="true">
<div class="gd-vis-card gd-vis-card--a"></div>
<div class="gd-vis-card gd-vis-card--b"></div>
<div class="gd-vis-card gd-vis-card--main">
<div class="gd-vis-stripe"></div>
<div class="gd-vis-head"><span class="gd-vis-logo">GUDECARD</span><span class="gd-vis-badge">SUPPORT</span></div>
<div class="gd-vis-title"><span class="gd-zh">技术资料库</span><span class="gd-en">Technical Library</span></div>
<div class="gd-vis-kicker">TECHNICAL LIBRARY</div>
<div class="gd-vis-rows"><span></span><span></span><span></span></div>
<div class="gd-vis-chips"><span>GXM</span><span>EPA</span><span>FAQ</span><span>GUIDE</span></div>
<div class="gd-vis-foot"><span class="gd-vis-pulse"></span><span class="gd-zh">飞书知识库 · GitHub Docs</span><span class="gd-en">Feishu Wiki · GitHub Docs</span></div>
</div>
</div>
</div>
</div>
</div>
</section>`;

// ── 吸顶分区导航 ──
const index = `<div class="gd-index">
<div class="gd-container">
<div class="gd-index-in">
<span class="gd-index-brand">
<span class="gd-brand-mark" aria-hidden="true">G</span>
<span class="gd-brand-text"><span class="gd-zh">技术支持<i>SUPPORT</i></span><span class="gd-en">SUPPORT<i>GUDECARD</i></span></span>
</span>
<nav class="gd-index-list" aria-label="页面分区导航">
<a class="gd-index-link" href="#general"><i>01</i><span class="gd-zh">通用支持</span><span class="gd-en">General</span></a>
<a class="gd-index-link" href="#gxm"><i>02</i><span class="gd-zh">GXM 系列</span><span class="gd-en">GXM Series</span></a>
<a class="gd-index-link" href="#epa"><i>03</i><span class="gd-zh">EPA 系列</span><span class="gd-en">EPA Series</span></a>
<a class="gd-index-link" href="#tips"><i>04</i><span class="gd-zh">使用规范</span><span class="gd-en">Standard</span></a>
</nav>
<div class="gd-index-side">
<span class="gd-channel"><span class="gd-zh">国内 · 飞书知识库</span><span class="gd-en">International · GitHub Docs</span></span>
<div class="gd-lang-switch" role="group" aria-label="Language">
<button type="button" class="gd-lang-btn is-on" data-gd-lang="zh" aria-pressed="true">中文</button>
<button type="button" class="gd-lang-btn" data-gd-lang="en" aria-pressed="false">EN</button>
</div>
</div>
</div>
</div>
</div>`;

const CSS = `
.gd-support{--gd-accent:#2563eb;--gd-cyan:#06b6d4;--gd-navy:#0b1d3d;--gd-ink:var(--color-base-content,#111827);--gd-muted:#64748b;--gd-line:rgba(15,23,42,.08);--gd-surface:var(--color-base-100,#fff);font-family:var(--font-body,var(--font-sans,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif));color:var(--gd-ink);line-height:1.6;margin-bottom:-2.5rem;}
.gd-support *{box-sizing:border-box;}
.gd-support p{margin:0;line-height:1.7;}
.gd-support h1,.gd-support h2,.gd-support h3,.gd-support h4{margin:0;font-weight:inherit;line-height:1.25;}
.gd-support ul,.gd-support ol{margin:0;padding:0;list-style:none;}
.gd-support li{margin:0;padding:0;}
.gd-support a{color:inherit;text-decoration:none;}
.gd-support strong{font-weight:700;}
.gd-support img{max-width:100%;height:auto;border-radius:8px;}
.gd-support[data-lang="zh"] .gd-en{display:none !important;}
.gd-support[data-lang="en"] .gd-zh{display:none !important;}
.gd-support .gd-container{width:100%;max-width:1200px;margin-inline:auto;padding-inline:1rem;}
@media(min-width:640px){.gd-support .gd-container{padding-inline:1.5rem;}}
@media(min-width:1024px){.gd-support .gd-container{padding-inline:2rem;}}
.gd-bleed{width:100vw;position:relative;left:50%;transform:translateX(-50%);}
.gd-bleed--hero{margin-top:-2.5rem;}
article:has(.gd-support){max-width:none!important;padding:0!important;}
article:has(.gd-support)>nav,article:has(.gd-support)>header{display:none!important;}

/* ── Hero ── */
.gd-hero{position:relative;overflow:hidden;background:radial-gradient(120% 120% at 85% 10%,#164e8e 0%,transparent 55%),linear-gradient(145deg,#081528 0%,#0c2141 48%,#10345f 100%);color:#fff;padding:clamp(3.2rem,6vw,5.25rem) 0 clamp(3.2rem,6vw,5rem);}
.gd-hero-field{position:absolute;inset:0;opacity:.8;background-image:repeating-radial-gradient(circle at 68% 42%,#ffffff08 0 1px,transparent 1px 64px),linear-gradient(#ffffff06 1px,transparent 1px),linear-gradient(90deg,#ffffff06 1px,transparent 1px);background-size:auto,44px 44px,44px 44px;}
.gd-hero-glow{position:absolute;inset:-15%;pointer-events:none;background:radial-gradient(40% 55% at 72% 38%,rgba(56,189,248,.22),transparent 70%),radial-gradient(30% 45% at 15% 85%,rgba(37,99,235,.25),transparent 72%);}
.gd-hero-flex{position:relative;z-index:2;}
.gd-hero-grid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(290px,.88fr);gap:2rem;align-items:center;}
.gd-hero-copy{max-width:39rem;}
.gd-hero-over{display:inline-flex;align-items:center;gap:.55rem;padding:.34rem .72rem;margin-bottom:1.05rem;border:1px solid rgba(255,255,255,.14);border-radius:999px;background:rgba(255,255,255,.05);font-family:var(--font-display,inherit);font-size:.7rem;font-weight:700;letter-spacing:.2em;color:#a9c8ff;}
.gd-hero-dot{width:6px;height:6px;border-radius:50%;background:#38bdf8;box-shadow:0 0 0 4px rgba(56,189,248,.18);}
.gd-hero-h1{font-family:var(--font-display,inherit);font-size:clamp(2.25rem,4.4vw,3.55rem);font-weight:800;letter-spacing:-.02em;line-height:1.12;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.24);}
.gd-hero-sub{margin-top:1rem;max-width:33rem;font-size:clamp(.98rem,1.3vw,1.08rem);line-height:1.75;color:rgba(219,234,254,.82);}
.gd-hero-cta{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem;margin-top:1.9rem;}
.gd-cta{display:inline-flex;align-items:center;gap:.5rem;padding:.8rem 1.55rem;border-radius:.65rem;font-size:.9rem;font-weight:650;transition:transform .2s ease,box-shadow .2s ease,background .2s ease,border-color .2s ease;}
.gd-support .gd-cta-primary{color:#0b2545;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.16);}
.gd-support .gd-cta-primary:hover{background:#eef6ff;transform:translateY(-1px);box-shadow:0 10px 26px rgba(0,0,0,.22);}
.gd-support .gd-cta-ghost{color:#fff;border:1.5px solid rgba(255,255,255,.32);background:rgba(255,255,255,.03);}
.gd-support .gd-cta-ghost:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.55);}
.gd-hero-stats{display:flex;flex-wrap:wrap;gap:1.75rem;margin-top:2.2rem;padding-top:1.4rem;border-top:1px solid rgba(255,255,255,.12);}
.gd-stat strong{display:block;font-family:var(--font-display,inherit);font-size:1.28rem;font-weight:800;line-height:1.1;color:#fff;letter-spacing:-.01em;}
.gd-stat>span{display:block;margin-top:.25rem;font-size:.76rem;color:rgba(191,215,255,.62);}
.gd-hero-visual{position:relative;height:310px;min-width:0;}
.gd-vis-card{position:absolute;border-radius:1.1rem;}
.gd-vis-card--a{right:2.8rem;top:2.5rem;width:250px;height:210px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);transform:rotate(7deg);}
.gd-vis-card--b{right:.4rem;top:1.1rem;width:280px;height:225px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);transform:rotate(-5deg);}
.gd-vis-card--main{right:1.5rem;top:50%;width:min(310px,92%);padding:1.35rem 1.35rem 1.1rem;background:linear-gradient(155deg,#ffffff 0%,#eef5ff 100%);color:#0b1d3d;transform:translateY(-50%) rotate(-2deg);box-shadow:0 26px 60px rgba(2,12,27,.42),0 2px 0 rgba(255,255,255,.7) inset;overflow:hidden;}
.gd-vis-stripe{position:absolute;left:0;top:0;right:0;height:5px;background:linear-gradient(90deg,#2563eb,#06b6d4);}
.gd-vis-head{display:flex;align-items:center;justify-content:space-between;margin-top:.15rem;}
.gd-vis-logo{font-family:var(--font-display,inherit);font-size:.72rem;font-weight:800;letter-spacing:.12em;color:#1d4ed8;}
.gd-vis-badge{padding:.18rem .45rem;border-radius:.35rem;background:#eff6ff;color:#2563eb;font-family:var(--font-display,inherit);font-size:.55rem;font-weight:800;letter-spacing:.12em;}
.gd-vis-title{margin-top:1.25rem;font-family:var(--font-display,inherit);font-size:1.3rem;font-weight:800;letter-spacing:-.01em;color:#0b1d3d;}
.gd-vis-kicker{margin-top:.2rem;font-family:var(--font-display,inherit);font-size:.58rem;font-weight:700;letter-spacing:.18em;color:#94a3b8;}
.gd-vis-rows{display:flex;flex-direction:column;gap:.42rem;margin-top:1rem;}
.gd-vis-rows span{display:block;height:.42rem;border-radius:999px;background:#e2e8f0;}
.gd-vis-rows span:nth-child(1){width:88%;background:#dbeafe;}
.gd-vis-rows span:nth-child(2){width:66%;}
.gd-vis-rows span:nth-child(3){width:76%;}
.gd-vis-chips{display:flex;gap:.35rem;flex-wrap:wrap;margin-top:1rem;}
.gd-vis-chips span{padding:.22rem .5rem;border-radius:.4rem;background:#f1f5f9;border:1px solid #e2e8f0;font-family:var(--font-display,inherit);font-size:.58rem;font-weight:700;letter-spacing:.06em;color:#475569;}
.gd-vis-foot{display:flex;align-items:center;gap:.4rem;margin-top:1rem;padding-top:.8rem;border-top:1px solid #e2e8f0;font-size:.66rem;font-weight:600;color:#64748b;}
.gd-vis-pulse{width:6px;height:6px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.14);}

/* ── 吸顶索引栏 ── */
.gd-index{position:sticky;top:65px;z-index:40;margin-inline:calc(50% - 50vw);background:rgba(255,255,255,.9);background:color-mix(in oklab,var(--gd-surface) 88%,transparent);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid var(--gd-line);}
.gd-index-in{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;min-height:3.75rem;padding-block:.55rem;}
.gd-support .gd-index-brand{flex:0 0 auto;display:flex;align-items:center;gap:.6rem;color:var(--gd-ink);line-height:1.1;}
.gd-brand-mark{display:inline-flex;align-items:center;justify-content:center;width:1.9rem;height:1.9rem;border-radius:.55rem;background:linear-gradient(135deg,#2563eb,#06b6d4);color:#fff;font-family:var(--font-display,inherit);font-size:.92rem;font-weight:800;box-shadow:0 4px 12px rgba(37,99,235,.25);}
.gd-support .gd-brand-text{display:flex;align-items:baseline;gap:.2rem;font-family:var(--font-display,inherit);font-size:.86rem;font-weight:800;letter-spacing:.02em;}
.gd-support .gd-brand-text i{font-style:normal;font-size:.58rem;font-weight:700;letter-spacing:.2em;color:var(--gd-accent);margin-left:.4rem;}
.gd-support .gd-index-list{display:flex;align-items:center;gap:.25rem;flex-wrap:wrap;flex:1 1 auto;min-width:0;}
.gd-support .gd-index-link{display:inline-flex;align-items:center;gap:.38rem;padding:.42rem .72rem;border-radius:999px;font-size:.84rem;font-weight:600;color:var(--gd-ink);opacity:.62;white-space:nowrap;transition:background .2s ease,color .2s ease,opacity .2s ease;}
.gd-support .gd-index-link i{font-style:normal;font-family:var(--font-display,inherit);font-size:.6rem;font-weight:800;letter-spacing:.04em;color:var(--gd-muted);}
.gd-support .gd-index-link:hover{opacity:1;background:rgba(37,99,235,.06);color:var(--gd-accent);}
.gd-support .gd-index-link:hover i{color:var(--gd-accent);}
.gd-support .gd-index-link.active{opacity:1;background:rgba(37,99,235,.1);color:var(--gd-accent);}
.gd-support .gd-index-link.active i{color:var(--gd-accent);}
.gd-index-side{margin-left:auto;display:flex;align-items:center;gap:.65rem;flex-wrap:wrap;}
.gd-support .gd-channel{display:inline-flex;align-items:center;gap:.4rem;padding:.34rem .65rem;border:1px solid var(--gd-line);border-radius:999px;background:rgba(15,23,42,.03);font-size:.72rem;font-weight:600;color:var(--gd-muted);white-space:nowrap;}
.gd-support .gd-channel::before{content:"";width:6px;height:6px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.14);}
.gd-lang-switch{display:inline-flex;align-items:center;padding:2px;border-radius:999px;border:1px solid var(--gd-line);background:rgba(15,23,42,.04);}
.gd-lang-btn{appearance:none;border:0;background:transparent;color:var(--gd-ink);font:inherit;font-size:.76rem;font-weight:600;padding:.28rem .68rem;border-radius:999px;cursor:pointer;line-height:1.35;opacity:.62;transition:all .2s ease;}
.gd-lang-btn:hover{opacity:.9;}
.gd-lang-btn.is-on{background:var(--gd-surface);color:var(--gd-accent);opacity:1;box-shadow:0 1px 4px rgba(15,23,42,.12);}

/* ── 分区与资源面板 ── */
.gd-support .gd-sec{padding:clamp(2.7rem,5vw,4rem) 0;}
.gd-support .gd-sec + .gd-sec{border-top:1px solid rgba(15,23,42,.06);}
.gd-sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1.2rem;flex-wrap:wrap;margin-bottom:1.75rem;}
.gd-support .gd-overline{display:inline-flex;align-items:center;gap:.55rem;margin-bottom:.55rem;font-family:var(--font-display,inherit);font-size:.68rem;font-weight:700;letter-spacing:.18em;color:var(--gd-muted);}
.gd-support .gd-overline b{display:inline-flex;align-items:center;justify-content:center;min-width:1.85rem;height:1.45rem;padding:0 .42rem;border-radius:999px;background:rgba(37,99,235,.1);color:var(--gd-accent);font-size:.68rem;font-weight:800;letter-spacing:.04em;}
.gd-support .gd-sec-title{font-family:var(--font-display,inherit);font-size:clamp(1.55rem,2.5vw,2.05rem);font-weight:800;letter-spacing:-.02em;color:var(--gd-ink);}
.gd-support .gd-sec-sub{margin-top:.42rem;font-size:.92rem;color:var(--gd-muted);}
.gd-sec-actions{display:flex;align-items:center;gap:.85rem;flex-wrap:wrap;}
.gd-sec-count{font-size:.76rem;font-weight:500;color:var(--gd-muted);}
.gd-support .gd-more{display:inline-flex;align-items:center;gap:.38rem;padding:.48rem .9rem;border:1px solid var(--gd-line);border-radius:999px;background:var(--gd-surface);font-size:.8rem;font-weight:600;color:var(--gd-accent);box-shadow:0 2px 8px rgba(15,23,42,.04);transition:transform .2s ease,border-color .2s ease,background .2s ease;}
.gd-support .gd-more:hover{background:#eff6ff;border-color:rgba(37,99,235,.28);transform:translateY(-1px);}
.gd-support .gd-models{column-count:2;column-gap:1.1rem;}
.gd-support .gd-model{break-inside:avoid;-webkit-column-break-inside:avoid;margin:0 0 1.1rem;padding:1.1rem 1.1rem 1.15rem;background:var(--gd-surface);border:1px solid var(--gd-line);border-radius:1.1rem;box-shadow:0 10px 28px rgba(15,23,42,.045);}
.gd-model-head{display:flex;align-items:center;gap:.72rem;margin-bottom:.75rem;padding-bottom:.75rem;border-bottom:1px solid rgba(15,23,42,.06);}
.gd-model-mark{display:inline-flex;align-items:center;justify-content:center;width:2.3rem;height:2.3rem;border-radius:.68rem;flex:0 0 auto;background:linear-gradient(135deg,#eff6ff,#e0f2fe);border:1px solid rgba(37,99,235,.14);color:#1d4ed8;font-family:var(--font-display,inherit);font-size:.66rem;font-weight:800;letter-spacing:.02em;}
.gd-model-info{min-width:0;}
.gd-support .gd-model-title{font-size:.98rem;font-weight:700;letter-spacing:-.01em;line-height:1.25;color:var(--gd-ink);}
.gd-model-count{display:block;margin-top:.14rem;font-size:.72rem;color:var(--gd-muted);}
.gd-res-list{display:flex;flex-direction:column;gap:.28rem;}
.gd-support .gd-cap{display:flex;align-items:center;gap:.7rem;padding:.62rem .58rem;border:1px solid transparent;border-radius:.78rem;background:transparent;transition:background .2s ease,border-color .2s ease,transform .2s ease;}
.gd-support .gd-cap:hover{background:#f4f8ff;border-color:rgba(37,99,235,.15);transform:translateX(2px);}
.gd-cap-ico{display:inline-flex;align-items:center;justify-content:center;width:2.05rem;height:2.05rem;border-radius:.6rem;flex:0 0 auto;font-family:var(--font-display,inherit);font-size:.82rem;font-weight:800;background:#eff6ff;color:#2563eb;}
.gd-t-advanced .gd-cap-ico{background:#f3e8ff;color:#7c3aed;}
.gd-t-troubleshooting .gd-cap-ico{background:#fff7ed;color:#d97706;}
.gd-t-faq .gd-cap-ico{background:#ecfdf5;color:#059669;}
.gd-t-reference .gd-cap-ico{background:#f1f5f9;color:#475569;}
.gd-t-standard .gd-cap-ico{background:#eef2ff;color:#4f46e5;}
.gd-cap-main{display:flex;flex-direction:column;min-width:0;flex:1 1 auto;}
.gd-support .gd-cap h3{font-size:.88rem;font-weight:600;line-height:1.42;letter-spacing:-.005em;color:var(--gd-ink);}
.gd-cap-meta{display:flex;align-items:center;gap:.35rem;margin-top:.18rem;font-size:.7rem;color:var(--gd-muted);}
.gd-cap-meta::before{content:"";width:5px;height:5px;border-radius:50%;background:#93c5fd;}
.gd-t-advanced .gd-cap-meta::before{background:#c4b5fd;}
.gd-t-troubleshooting .gd-cap-meta::before{background:#fdba74;}
.gd-t-faq .gd-cap-meta::before{background:#6ee7b7;}
.gd-t-reference .gd-cap-meta::before{background:#94a3b8;}
.gd-t-standard .gd-cap-meta::before{background:#a5b4fc;}
.gd-cap-go{display:inline-flex;align-items:center;justify-content:center;width:1.65rem;height:1.65rem;border-radius:50%;flex:0 0 auto;font-size:0;color:#94a3b8;transition:background .2s ease,color .2s ease,transform .2s ease;}.gd-cap-go::before{content:"";width:.4rem;height:.4rem;border-top:2px solid currentColor;border-right:2px solid currentColor;transform:rotate(45deg);margin-left:-.12rem;}
.gd-support .gd-cap:hover .gd-cap-go{background:var(--gd-accent);color:#fff;transform:translateX(1px);}

/* ── 重要使用提示 ── */
.gd-support .gd-tips-panel{display:flex;flex-direction:column;gap:1rem;}
.gd-support .gd-alert{position:relative;overflow:hidden;display:flex;align-items:flex-start;gap:1rem;padding:1.35rem 1.5rem;border-radius:1.1rem;background:radial-gradient(120% 140% at 90% 0%,rgba(37,99,235,.5),transparent 55%),linear-gradient(135deg,#0a1930 0%,#102f56 62%,#174582 100%);color:#fff;box-shadow:0 16px 38px rgba(11,29,61,.18);}
.gd-support .gd-alert::after{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:32px 32px;mask-image:linear-gradient(90deg,transparent,#000 70%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);}
.gd-alert-icon{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;width:2.35rem;height:2.35rem;border-radius:.72rem;flex:0 0 auto;background:rgba(245,158,11,.14);border:1px solid rgba(245,158,11,.42);color:#fbbf24;font-family:var(--font-display,inherit);font-size:1.2rem;font-weight:800;}
.gd-alert-copy{position:relative;z-index:1;min-width:0;}
.gd-alert-tag{display:inline-block;margin-bottom:.32rem;font-family:var(--font-display,inherit);font-size:.66rem;font-weight:700;letter-spacing:.16em;color:#fbbf24;}
.gd-support .gd-alert-title{font-family:var(--font-display,inherit);font-size:clamp(1rem,1.7vw,1.18rem);font-weight:700;line-height:1.45;color:#fff;}
.gd-alert-copy p{margin-top:.3rem;font-size:.86rem;line-height:1.7;color:rgba(219,234,254,.78);}
.gd-alert-copy strong{color:#fff;font-weight:700;}
.gd-rules{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.95rem;}
.gd-rule{padding:1.15rem 1.25rem;background:var(--gd-surface);border:1px solid var(--gd-line);border-radius:1rem;box-shadow:0 8px 24px rgba(15,23,42,.04);}
.gd-rule-head{display:flex;align-items:center;gap:.6rem;margin-bottom:.55rem;}
.gd-rule-num{display:inline-flex;align-items:center;justify-content:center;min-width:1.95rem;height:1.5rem;padding:0 .38rem;border-radius:999px;background:#eff6ff;color:#2563eb;font-family:var(--font-display,inherit);font-size:.68rem;font-weight:800;}
.gd-support .gd-rule h3{font-size:.95rem;font-weight:700;color:var(--gd-ink);}
.gd-support .gd-rule-body p{font-size:.85rem;line-height:1.75;color:#475569;}
.gd-support .gd-rule-body p + p{margin-top:.3rem;}
.gd-support .gd-rule-body strong{color:var(--gd-ink);font-weight:700;}

.gd-support section[id]{scroll-margin-top:8.75rem;}
@media(max-width:980px){.gd-hero-grid{grid-template-columns:1fr;}.gd-hero-visual{display:none;}}
@media(max-width:820px){.gd-support .gd-models{column-count:1;}.gd-rules{grid-template-columns:1fr;}}
@media(max-width:768px){.gd-index{top:0;}.gd-hero{padding:2.6rem 0 2.8rem;}.gd-hero-stats{gap:1.2rem;}.gd-index-side{margin-left:0;width:100%;justify-content:space-between;}.gd-sec-actions{width:100%;justify-content:space-between;}}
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
<div class="gd-container">
${parts.join('\n')}
${tipsBlock}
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
    html: `<div id="gd-support" class="gd-support" data-lang="zh" lang="zh-CN">\n${hero}\n${index}\n<div class="gd-container">\n${parts.join('\n')}\n${tipsBlock}\n</div>\n</div>`,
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
