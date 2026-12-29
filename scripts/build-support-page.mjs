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

/** Markdown → 简化 HTML（使用规范正文用） */
function mdToHtml(md) {
  let h = md;
  // 代码块
  const blocks = [];
  h = h.replace(/```[\s\S]*?```/g, (m) => {
    blocks.push(m);
    return `@@CODE${blocks.length - 1}@@`;
  });
  h = esc(h);
  // 标题
  h = h.replace(/^###\s+(.+)$/gm, '<h4>$1</h4>');
  h = h.replace(/^##\s+(.+)$/gm, '<h3>$1</h3>');
  h = h.replace(/^#\s+(.+)$/gm, '<h3>$1</h3>');
  // 引用
  h = h.replace(/^&gt;\s*(.+)$/gm, '<blockquote>$1</blockquote>');
  // 图片
  h = h.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,
    (_, alt, src) => `<img src="${src}" alt="${alt}" loading="lazy">`);
  // 链接
  h = h.replace(/\[([^\]]+)\]\(([^)]+)\)/g,
    (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`);
  // 粗体
  h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // 列表
  h = h.replace(/^\s*[-*]\s+(.+)$/gm, '<li>$1</li>');
  h = h.replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g, '<ul>$1</ul>');
  // 段落
  h = h.split(/\n{2,}/).map((p) => {
    const t = p.trim();
    if (!t) return '';
    if (/^<(h[34]|ul|blockquote|img|pre)/.test(t)) return t;
    return `<p>${t.replace(/\n/g, '<br>')}</p>`;
  }).join('\n');
  // 还原代码块
  blocks.forEach((b, i) => {
    const code = esc(b.replace(/```\w*\n?/g, '').replace(/```$/, ''));
    h = h.replace(`@@CODE${i}@@`, `<pre><code>${code}</code></pre>`);
  });
  // 清理 HTML 注释
  h = h.replace(/<!--[\s\S]*?-->/g, '');
  return h;
}

/** 生成一张资源卡（href / title / helper 由调用方按语言传入） */
function card({ href, title, helper }) {
  return `<a class="gd-cap" href="${esc(href)}" target="_blank" rel="noopener">
<span class="gd-cap-ico" aria-hidden="true">≡</span>
<h3>${esc(title)}</h3>
<p>${esc(helper)}</p>
</a>`;
}

const SECTIONS = [
  {
    id: 'general', num: '01', en: 'GENERAL',
    zh: { title: '通用技术支持', sub: '打印软件教程、通用故障与下载入口', more: FEISHU_INDEX, moreText: '查看全部', helper: '飞书文档 · 在线阅读', name: '通用支持' },
    enUS: { title: 'General Support', sub: 'Software guides, common troubleshooting and download entry points', more: `${GITHUB_TREE}/docs/en/general`, moreText: 'View all', helper: 'GitHub Docs · Read online', name: 'General' },
    series: 'general',
  },
  {
    id: 'gxm', num: '02', en: 'GXM SERIES',
    zh: { title: 'GXM 系列技术支持', sub: 'XR260D_K 系列 · GS200_PRO 系列 · MC660 热转印系列', more: FEISHU_INDEX, moreText: '查看全部', helper: '飞书文档 · 在线阅读', name: 'GXM 系列' },
    enUS: { title: 'GXM Series Support', sub: 'XR260D_K · GS200_PRO · MC660 thermal transfer series', more: `${GITHUB_TREE}/docs/en/gxm`, moreText: 'View all', helper: 'GitHub Docs · Read online', name: 'GXM Series' },
    series: 'gxm',
  },
  {
    id: 'epa', num: '03', en: 'EPA SERIES',
    zh: { title: 'EPA 系列技术支持', sub: 'APTEO 经济单面 · EPX200 高速单面 · EPX300 高速双面 · AGILIA 超清热转印', more: FEISHU_INDEX, moreText: '查看全部', helper: '飞书文档 · 在线阅读', name: 'EPA 系列' },
    enUS: { title: 'EPA Series Support', sub: 'APTEO entry-level · EPX200 high-speed single-sided · EPX300 high-speed duplex · AGILIA ultra-HD thermal transfer', more: `${GITHUB_TREE}/docs/en/epa`, moreText: 'View all', helper: 'GitHub Docs · Read online', name: 'EPA Series' },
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

// ── 组装页面 ──
const parts = [];
const warnings = [];

for (const s of SECTIONS) {
  const docs = collect(path.join(DOCS, s.series), s.series);
  if (!docs.length) warnings.push(`分区 ${s.id} 没有文档`);
  const byModel = groupByModel(docs);
  const models = orderedModels(byModel, MODEL_ORDER[s.id] || []);

  const zhBlocks = models.map(([model, list]) => {
    const items = sortDocs(list).map((d) => card({
      href: feishuDocUrl(d),
      title: d.fm.title || '未命名',
      helper: s.zh.helper,
    })).join('\n');
    return `<div class="gd-model">
<h4 class="gd-model-title">${esc(model)}</h4>
<div class="gd-grid3">
${items}
</div>
</div>`;
  }).join('\n');

  const enBlocks = models.map(([model, list]) => {
    const items = sortDocs(list).map((d) => {
      const en = englishDoc(d);
      if (!en) return '';
      return card({
        href: `${GITHUB_BLOB}/docs/${en.rel}`,
        title: en.fm.title || (d.fm.title || 'Untitled'),
        helper: s.enUS.helper,
      });
    }).filter(Boolean).join('\n');
    if (!items) return '';
    return `<div class="gd-model">
<h4 class="gd-model-title">${esc(MODEL_LABELS_EN[model] || model)}</h4>
<div class="gd-grid3">
${items}
</div>
</div>`;
  }).filter(Boolean).join('\n');

  if (!enBlocks) warnings.push(`分区 ${s.id} 没有英文镜像文档`);

  parts.push(`<section id="${s.id}" class="gd-sec">
<div class="gd-sec-head">
<div>
<p class="gd-overline"><b>${s.num}</b>${s.en}</p>
<h2 class="gd-sec-title"><span class="gd-zh">${esc(s.zh.title)}</span><span class="gd-en">${esc(s.enUS.title)}</span></h2>
<p class="gd-sec-sub"><span class="gd-zh">${esc(s.zh.sub)}</span><span class="gd-en">${esc(s.enUS.sub)}</span></p>
</div>
<a class="gd-more gd-zh" href="${esc(s.zh.more)}" target="_blank" rel="noopener">${esc(s.zh.moreText)} <span aria-hidden="true">→</span></a>
<a class="gd-more gd-en" href="${esc(s.enUS.more)}" target="_blank" rel="noopener">${esc(s.enUS.moreText)} <span aria-hidden="true">→</span></a>
</div>
<div class="gd-zh">
${zhBlocks}
</div>
<div class="gd-en">
${enBlocks}
</div>
</section>`);
}

// 使用规范分区（中英文正文分别来自 docs/standard 与 docs/en/standard）
const stdZh = collect(path.join(DOCS, 'standard'), 'general')
  .filter((d) => d.fm.type === 'standard');
const stdEnPath = path.join(DOCS, 'en', 'standard', 'printing-standard.md');
let tipsBlock = '';
if (stdZh.length) {
  const d = stdZh[0];
  const en = fs.existsSync(stdEnPath) ? parseFm(stdEnPath) : null;
  tipsBlock = `<section id="tips" class="gd-sec">
<div class="gd-sec-head">
<div>
<p class="gd-overline"><b>04</b>STANDARD</p>
<h2 class="gd-sec-title"><span class="gd-zh">重要使用提示</span><span class="gd-en">Important Usage Tips</span></h2>
<p class="gd-sec-sub"><span class="gd-zh">以下规范与固得卡官方技术支持资料同步</span><span class="gd-en">These guidelines match the official Gudecard technical support documentation.</span></p>
</div>
</div>
<div class="gd-tips-panel gd-zh">
${mdToHtml(d.body)}
</div>
<div class="gd-tips-panel gd-en">
${en ? mdToHtml(en.body) : ''}
</div>
</section>`;
  if (!en) warnings.push('未找到英文使用规范 docs/en/standard/printing-standard.md');
} else {
  warnings.push('未找到使用规范文档（docs/standard/）');
}

const hero = `<section class="gd-hero gd-bleed gd-bleed--hero">
<div class="gd-hero-field" aria-hidden="true"></div>
<div class="gd-hero-glow" aria-hidden="true"></div>
<div class="gd-hero-flex">
<div class="gd-container">
<div class="gd-hero-copy">
<p class="gd-hero-over">TECHNICAL SUPPORT</p>
<h1 class="gd-hero-h1"><span class="gd-zh">固得卡技术支持</span><span class="gd-en">Gudecard Technical Support</span></h1>
<p class="gd-hero-sub"><span class="gd-zh">请根据您的打印机型号，查看相对应的使用教程</span><span class="gd-en">Find setup guides, troubleshooting and FAQs for your printer model.</span></p>
<div class="gd-hero-cta">
<a href="#gxm" class="gd-cta gd-cta-primary"><span class="gd-zh">按型号查教程</span><span class="gd-en">Browse by model</span> <span aria-hidden="true">→</span></a>
<a href="#tips" class="gd-cta gd-cta-ghost"><span class="gd-zh">使用规范</span><span class="gd-en">Printing standard</span></a>
</div>
</div>
</div>
</div>
</section>`;

const index = `<div class="gd-index">
<div class="gd-container">
<div class="gd-index-in">
<span class="gd-index-brand"><span class="gd-zh">技术支持<i>SUPPORT</i></span><span class="gd-en">SUPPORT<i>GUDECARD</i></span></span>
<nav class="gd-index-list" aria-label="页面分区导航">
<a class="gd-index-link" href="#general"><i>01</i><span class="gd-zh">通用支持</span><span class="gd-en">General</span></a>
<a class="gd-index-link" href="#gxm"><i>02</i><span class="gd-zh">GXM 系列</span><span class="gd-en">GXM Series</span></a>
<a class="gd-index-link" href="#epa"><i>03</i><span class="gd-zh">EPA 系列</span><span class="gd-en">EPA Series</span></a>
<a class="gd-index-link" href="#tips"><i>04</i><span class="gd-zh">使用规范</span><span class="gd-en">Standard</span></a>
</nav>
<div class="gd-index-side">
<span class="gd-channel"><span class="gd-zh">国内通道 · 飞书知识库</span><span class="gd-en">International · GitHub Docs</span></span>
<div class="gd-lang-switch" role="group" aria-label="Language">
<button type="button" class="gd-lang-btn is-on" data-gd-lang="zh" aria-pressed="true">中文</button>
<button type="button" class="gd-lang-btn" data-gd-lang="en" aria-pressed="false">EN</button>
</div>
</div>
</div>
</div>
</div>`;

const CSS = `
.gd-support{--gd-accent:#2563eb;font-family:var(--font-body,var(--font-sans,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif));color:var(--color-base-content,#111827);line-height:1.6;margin-bottom:-2.5rem;}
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
.gd-hero{position:relative;overflow:hidden;background:linear-gradient(160deg,oklch(16% .05 255) 0%,oklch(21% .07 250) 52%,oklch(26% .08 242) 100%);color:#fff;padding:clamp(3rem,7vw,5.25rem) 0;}
.gd-hero-field{position:absolute;inset:0;background-image:repeating-radial-gradient(circle at 62% 46%,#ffffff09 0 1px,transparent 1px 64px),linear-gradient(#ffffff07 1px,transparent 1px),linear-gradient(90deg,#ffffff07 1px,transparent 1px);background-size:auto,44px 44px,44px 44px;}
.gd-hero-glow{position:absolute;inset:-15%;pointer-events:none;background:radial-gradient(42% 60% at 70% 38%,oklch(64% .13 230/.3),transparent 70%),radial-gradient(34% 50% at 18% 82%,oklch(58% .11 205/.2),transparent 72%);}
.gd-hero-flex{position:relative;z-index:2;}
.gd-hero-copy{max-width:40rem;}
.gd-hero-over{font-family:var(--font-display,inherit);font-size:.75rem;font-weight:700;letter-spacing:.28em;color:#ffffffb8;margin-bottom:1rem;}
.gd-hero-h1{font-family:var(--font-display,inherit);font-size:clamp(2.25rem,4.6vw,3.75rem);color:#fff;font-weight:800;letter-spacing:-.01em;text-shadow:0 2px 20px oklch(0% 0 0/.3);}
.gd-hero-sub{margin-top:1rem;font-size:clamp(1rem,1.35vw,1.125rem);color:oklch(93% .015 240/.9);max-width:34rem;text-shadow:0 1px 12px oklch(0% 0 0/.45);}
.gd-hero-cta{display:flex;flex-wrap:wrap;align-items:center;gap:1rem;margin-top:2rem;}
.gd-cta{display:inline-flex;align-items:center;gap:.5rem;padding:.875rem 1.8rem;border-radius:.6rem;font-size:.9rem;font-weight:600;transition:all .2s ease;}
.gd-support .gd-cta-primary{color:#0b2545;background:#fff;}
.gd-support .gd-cta-primary:hover{background:oklch(94% .004 240);transform:translateY(-1px);box-shadow:0 6px 20px #ffffff26;}
.gd-support .gd-cta-ghost{color:#fff;border:2px solid #ffffff59;}
.gd-support .gd-cta-ghost:hover{background:#ffffff14;border-color:#fffc;}
.gd-index{position:sticky;top:65px;z-index:40;margin-inline:calc(50% - 50vw);background:rgba(255,255,255,.92);background:color-mix(in oklab,var(--color-base-100,#fff) 90%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid rgba(15,23,42,.07);border-bottom:1px solid color-mix(in oklab,var(--color-base-content,#111827) 8%,transparent);}
.gd-index-in{display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap;min-height:3.5rem;padding-block:.5rem;}
.gd-support .gd-index-brand{flex:0 0 auto;display:flex;align-items:baseline;gap:.55rem;font-family:var(--font-display,inherit);font-size:.85rem;font-weight:800;letter-spacing:.04em;color:var(--color-base-content,#111827);line-height:1.1;}
.gd-support .gd-index-brand i{font-style:normal;font-size:.62rem;font-weight:700;letter-spacing:.26em;color:var(--gd-accent);margin-left:.5rem;}
.gd-support .gd-index-list{position:relative;display:flex;align-items:stretch;gap:1.5rem;flex-wrap:wrap;flex:1 1 auto;min-width:0;}
.gd-support .gd-index-link{position:relative;display:inline-flex;align-items:center;gap:.4rem;white-space:nowrap;font-size:.86rem;font-weight:600;color:var(--color-base-content,#111827);opacity:.62;padding:.2rem 0;transition:color .2s ease,opacity .2s ease;}
.gd-support .gd-index-link i{font-style:normal;font-family:var(--font-display,inherit);font-size:.66rem;font-weight:800;letter-spacing:.08em;color:var(--gd-accent);opacity:.65;}
.gd-support .gd-index-link:hover,.gd-support .gd-index-link.active{color:var(--gd-accent);opacity:1;}
.gd-support .gd-index-link.active::after{content:"";position:absolute;left:0;right:0;bottom:-.1rem;height:2px;border-radius:2px;background:var(--gd-accent);}
.gd-index-side{margin-left:auto;display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;}
.gd-support .gd-channel{font-size:.75rem;color:var(--color-base-content,#111827);opacity:.55;white-space:nowrap;}
.gd-lang-switch{display:inline-flex;align-items:center;padding:2px;border-radius:999px;background:color-mix(in oklab,var(--color-base-content,#111827) 8%,transparent);}
.gd-lang-btn{appearance:none;border:0;background:transparent;color:var(--color-base-content,#111827);font:inherit;font-size:.78rem;font-weight:600;padding:.3rem .7rem;border-radius:999px;cursor:pointer;line-height:1.35;opacity:.65;}
.gd-lang-btn.is-on{background:var(--color-base-100,#fff);color:var(--gd-accent);opacity:1;box-shadow:0 1px 4px rgba(15,23,42,.14);}
.gd-sec{padding:clamp(2.6rem,5vw,4rem) 0;}
.gd-sec + .gd-sec{border-top:1px solid rgba(15,23,42,.05);}
.gd-sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;flex-wrap:wrap;margin-bottom:2rem;}
.gd-overline{font-family:var(--font-display,inherit);font-size:.76rem;font-weight:700;letter-spacing:.16em;color:var(--gd-accent);margin-bottom:.45rem;}
.gd-overline b{margin-right:.5rem;}
.gd-sec-title{font-family:var(--font-display,inherit);font-size:clamp(1.5rem,2.6vw,2.1rem);font-weight:800;letter-spacing:-.01em;color:var(--color-base-content,#111827);}
.gd-sec-sub{margin-top:.5rem;font-size:.92rem;color:var(--color-base-content,#111827);opacity:.6;}
.gd-support .gd-more{flex:0 0 auto;display:inline-flex;align-items:center;gap:.35rem;font-size:.85rem;font-weight:600;color:var(--gd-accent);}
.gd-support .gd-more:hover{text-decoration:underline;text-underline-offset:3px;}
.gd-model{margin-bottom:1.5rem;}
.gd-model:last-child{margin-bottom:0;}
.gd-model-title{display:flex;align-items:center;gap:.55rem;font-size:1.02rem;font-weight:700;color:var(--color-base-content,#111827);margin-bottom:.85rem;}
.gd-model-title::before{content:"";width:3px;height:1.05em;border-radius:2px;background:var(--gd-accent);}
.gd-grid3{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:1rem;}
.gd-support .gd-cap{display:block;padding:1.35rem 1.4rem;background:var(--color-base-100,#fff);border:1px solid rgba(15,23,42,.08);border:1px solid color-mix(in oklab,var(--color-base-content,#111827) 9%,transparent);border-radius:var(--rounded-box,.9rem);transition:transform .25s cubic-bezier(.25,.46,.45,.94),box-shadow .25s cubic-bezier(.25,.46,.45,.94),border-color .2s ease;}
.gd-support .gd-cap:hover{transform:translateY(-5px);border-color:color-mix(in oklab,var(--gd-accent) 30%,transparent);box-shadow:0 16px 36px rgba(15,23,42,.10);}
.gd-cap-ico{display:inline-flex;align-items:center;justify-content:center;width:2.4rem;height:2.4rem;border-radius:.6rem;background:color-mix(in oklab,var(--gd-accent) 10%,transparent);color:var(--gd-accent);font-size:1.05rem;font-weight:800;margin-bottom:.85rem;}
.gd-cap h3{font-size:.98rem;font-weight:700;color:var(--color-base-content,#111827);line-height:1.45;}
.gd-cap p{margin-top:.4rem;font-size:.82rem;line-height:1.65;color:var(--color-base-content,#111827);opacity:.58;}
.gd-tips-panel{padding:clamp(1.4rem,3vw,2.2rem);background:var(--color-base-100,#fff);border:1px solid rgba(15,23,42,.08);border-radius:1rem;box-shadow:0 12px 36px rgba(15,23,42,.06);}
.gd-tips-panel h3{font-family:var(--font-display,inherit);font-size:1.08rem;font-weight:700;color:var(--color-base-content,#111827);margin-bottom:.9rem;}
.gd-tips-panel h4{font-size:.96rem;font-weight:700;color:var(--color-base-content,#111827);margin:1.1rem 0 .45rem;}
.gd-tips-panel p{margin:.45rem 0;color:var(--color-base-content,#111827);opacity:.82;}
.gd-tips-panel ol{margin:.6rem 0 0;padding-left:1.2rem;list-style:decimal;}
.gd-tips-panel ol li{margin:.45rem 0;color:var(--color-base-content,#111827);opacity:.82;}
.gd-tips-panel blockquote{margin:.9rem 0;padding:.65rem 1rem;border-left:3px solid var(--gd-accent);background:color-mix(in oklab,var(--gd-accent) 6%,transparent);color:var(--color-base-content,#111827);opacity:.85;font-size:.9rem;}
.gd-tips-panel strong{font-weight:700;opacity:1;}
.gd-support section[id]{scroll-margin-top:8.75rem;}
@media(max-width:768px){.gd-index{top:0;}.gd-hero{padding:2.8rem 0;}.gd-index-side{margin-left:0;width:100%;justify-content:space-between;}.gd-grid3{grid-template-columns:1fr;}}`.trim();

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



