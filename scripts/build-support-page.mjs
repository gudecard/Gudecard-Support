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

const hero = `<section class="gd-hero gd-bleed">
<div class="gd-hero-field" aria-hidden="true"></div>
<div class="gd-hero-glow" aria-hidden="true"></div>
<div class="gd-hero-copy">
<p class="gd-hero-over">TECHNICAL SUPPORT</p>
<h1 class="gd-hero-h1"><span class="gd-zh">固得卡技术支持</span><span class="gd-en">Gudecard Technical Support</span></h1>
<p class="gd-hero-sub"><span class="gd-zh">请根据您的打印机型号，查看相对应的使用教程</span><span class="gd-en">Find setup guides, troubleshooting and FAQs for your printer model.</span></p>
<div class="gd-hero-cta">
<a href="#gxm" class="gd-cta gd-cta-primary"><span class="gd-zh">按型号查教程</span><span class="gd-en">Browse by model</span> <span aria-hidden="true">→</span></a>
<a href="#tips" class="gd-cta gd-cta-ghost"><span class="gd-zh">使用规范</span><span class="gd-en">Printing standard</span></a>
</div>
</div>
</section>`;

const index = `<div class="gd-index">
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
<button type="button" class="gd-lang-btn" data-gd-lang="zh" aria-pressed="true">中文</button>
<button type="button" class="gd-lang-btn" data-gd-lang="en" aria-pressed="false">EN</button>
</div>
</div>
</div>
</div>`;

const CSS = `
.gd-support{--gd-accent:#1e56a0;--gd-deep:#102354;--gd-ink:#132244;--gd-mut:#5b6b8c;--gd-line:rgba(16,35,84,.08);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei","Noto Sans Arial",sans-serif;color:var(--gd-ink);line-height:1.6;max-width:1180px;margin:0 auto;padding:0 1rem 2rem;box-sizing:border-box;}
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
.gd-hero{position:relative;overflow:hidden;border-radius:24px;margin-top:1rem;background:linear-gradient(135deg,#0b1d3d,#102354 55%,#123a6b);color:#fff;padding:clamp(2.4rem,5vw,4.25rem) clamp(1.5rem,4vw,3.5rem);}
.gd-hero-field{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:44px 44px;}
.gd-hero-glow{position:absolute;width:min(620px,80%);aspect-ratio:1;right:-12%;top:-42%;background:radial-gradient(circle,rgba(30,86,160,.55),transparent 62%);filter:blur(18px);}
.gd-hero-copy{position:relative;z-index:2;}
.gd-hero-over{font-size:.78rem;letter-spacing:.22em;color:rgba(255,255,255,.7);margin-bottom:.9rem;}
.gd-hero-h1{font-size:clamp(2rem,4vw,3.35rem);color:#fff;font-weight:800;letter-spacing:-.02em;}
.gd-hero-sub{margin-top:1rem;font-size:clamp(.98rem,1.4vw,1.1rem);color:rgba(255,255,255,.82);max-width:52ch;}
.gd-hero-cta{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:1.8rem;}
.gd-cta{display:inline-flex;align-items:center;gap:.5rem;padding:.78rem 1.35rem;border-radius:999px;font-weight:600;font-size:.92rem;}
.gd-cta-primary{background:var(--gd-accent);color:#fff;}
.gd-cta-ghost{border:1px solid rgba(255,255,255,.34);color:#fff;}
.gd-index{position:sticky;top:64px;z-index:40;margin:1.15rem 0 0;background:rgba(255,255,255,.92);backdrop-filter:blur(12px);border:1px solid var(--gd-line);border-radius:16px;box-shadow:0 8px 24px rgba(16,35,84,.05);}
.gd-index-in{display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap;padding:.8rem 1.1rem;}
.gd-index-brand{font-weight:700;color:var(--gd-deep);font-size:.95rem;line-height:1.1;}
.gd-index-brand i{display:block;font-style:normal;font-size:.62rem;letter-spacing:.2em;color:#5a6b8c;font-weight:500;margin-top:.16rem;}
.gd-index-list{display:flex;gap:1.05rem;flex-wrap:wrap;}
.gd-index-link{position:relative;font-size:.9rem;color:#39496b;padding-bottom:.2rem;}
.gd-index-link i{font-style:normal;color:#8b9ab5;margin-right:.3rem;font-size:.76rem;}
.gd-index-link:hover,.gd-index-link.active{color:var(--gd-accent);}
.gd-index-link.active{font-weight:600;}
.gd-index-side{margin-left:auto;display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;}
.gd-channel{font-size:.76rem;color:#5b6b8c;white-space:nowrap;}
.gd-lang-switch{display:inline-flex;align-items:center;padding:2px;border-radius:999px;background:rgba(16,35,84,.06);}
.gd-lang-btn{appearance:none;border:0;background:transparent;color:#5b6b8c;font:inherit;font-size:.78rem;font-weight:600;padding:.3rem .68rem;border-radius:999px;cursor:pointer;line-height:1.35;}
.gd-lang-btn.is-on{background:#fff;color:var(--gd-accent);box-shadow:0 1px 4px rgba(16,35,84,.14);}
.gd-sec{padding:clamp(2.2rem,4.5vw,3.5rem) 0;}
.gd-sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1.5rem;flex-wrap:wrap;margin-bottom:1.7rem;}
.gd-overline{font-size:.76rem;letter-spacing:.16em;color:#7a88a6;margin-bottom:.45rem;}
.gd-overline b{color:var(--gd-accent);margin-right:.5rem;}
.gd-sec-title{font-size:clamp(1.45rem,2.4vw,2rem);font-weight:800;color:var(--gd-deep);}
.gd-sec-sub{margin-top:.5rem;color:var(--gd-mut);font-size:.95rem;}
.gd-more{display:inline-flex;align-items:center;gap:.35rem;font-size:.88rem;color:var(--gd-accent);font-weight:600;}
.gd-model{margin-bottom:1.5rem;}
.gd-model-title{font-size:1.02rem;font-weight:700;color:var(--gd-deep);margin-bottom:.8rem;padding-left:.68rem;border-left:3px solid var(--gd-accent);}
.gd-grid3{display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap: .95rem;}
.gd-cap{display:block;padding:1.05rem 1.15rem;border:1px solid var(--gd-line);border-radius:14px;background:#fff;transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;}
.gd-cap:hover{transform:translateY(-5px);border-color:rgba(30,86,160,.28);box-shadow:0 14px 34px rgba(16,35,84,.12);}
.gd-cap-ico{display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:9px;background:rgba(30,86,160,.09);color:var(--gd-accent);margin-bottom:.65rem;}
.gd-cap h3{font-size:.96rem;font-weight:700;color:var(--gd-ink);line-height:1.45;}
.gd-cap p{margin-top:.38rem;font-size:.8rem;color:#6a7899;}
.gd-tips-panel{padding:clamp(1.3rem,2.8vw,2rem);border-radius:16px;background:#fff;border:1px solid rgba(16,35,84,.09);box-shadow:0 10px 30px rgba(16,35,84,.06);}
.gd-tips-panel h3{font-size:1.06rem;font-weight:700;color:var(--gd-deep);margin-bottom:.85rem;}
.gd-tips-panel h4{font-size:.96rem;font-weight:700;color:var(--gd-deep);margin:1.05rem 0 .45rem;}
.gd-tips-panel p{margin:.45rem 0;color:#33415f;}
.gd-tips-panel ol{margin:.6rem 0 0;padding-left:1.2rem;list-style:decimal;}
.gd-tips-panel ol li{margin:.42rem 0;color:#33415f;}
.gd-tips-panel blockquote{margin:.85rem 0;padding:.68rem 1rem;border-left:3px solid var(--gd-accent);background:rgba(30,86,160,.05);color:#41506f;font-size:.9rem;}
.gd-tips-panel strong{color:var(--gd-deep);}
section[id]{scroll-margin-top:8.75rem;}
@media(max-width:768px){.gd-index{top:0;}.gd-index-side{margin-left:0;width:100%;justify-content:space-between;}.gd-hero{border-radius:18px;}.gd-grid3{grid-template-columns:1fr;}}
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