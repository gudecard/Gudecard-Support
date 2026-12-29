#!/usr/bin/env node
/**
 * 官网生成：由 docs/ 确定性生成 site/support-page.html
 *
 * 设计要点（继承既有 gd-support-sync.js 已验证的保真规则）：
 * 1. <style> 必须位于 .gd-support 包裹 div 内部 —— 顶层 style 会被 Halo sanitizer 剥离
 * 2. 类名避开主题占用（.gd-qr / .gd-qrbox / .gd-ct / .gd-svc）
 * 3. 标题与链接颜色显式声明并加 .gd-support 前缀提权
 * 4. 分区锚点 id 固定为 general / gxm / epa / tips
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DOCS = 'docs';
const OUT = 'site/support-page.html';
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** 读取 front-matter */
function parseFm(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split(/\r?\n/);
  if (lines[0].trim() !== '---') return { fm: {}, body: raw };
  const fm = {};
  let i = 1;
  for (; i < lines.length; i++) {
    if (lines[i].trim() === '---') break;
    const m = lines[i].match(/^([a-z_]+):\s*(.*)$/);
    if (m) fm[m[1]] = m[2].trim();
  }
  return { fm, body: lines.slice(i + 1).join('\n') };
}

/** 递归收集某个系列下的文档 */
function collect(dir, series) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    // docs/en 为英文镜像文档，不参与中文官网支持页生成
    if (e.isDirectory()) { if (e.name === 'en') continue; out.push(...collect(p, series)); }
    else if (e.name.endsWith('.md') && e.name !== 'index.md') {
      const { fm, body } = parseFm(p);
      if (fm.series === series) out.push({ path: p, fm, body, rel: p.replace(/\\/g, '/') });
    }
  }
  return out;
}

/** Markdown → 简化 HTML（教程正文用） */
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

/** 生成一张资源卡 */
function card(doc, helper) {
  const rel = doc.rel.replace(/^docs\//, '');
  const gh = `https://github.com/gudecard/Gudecard-Support/blob/main/docs/${rel}`;
  return `<a class="gd-cap reveal" href="${gh}" target="_blank" rel="noopener">
<span class="gd-cap-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span>
<h3>${esc(doc.fm.title || '未命名')}</h3>
<p>${esc(helper)}</p>
</a>`;
}

const SECTIONS = [
  { id: 'general', num: '01', en: 'GENERAL', title: '通用技术支持',
    sub: '打印软件教程、通用故障与下载入口', series: 'general',
    more: 'https://github.com/gudecard/Gudecard-Support/tree/main/docs/general' },
  { id: 'gxm', num: '02', en: 'GXM SERIES', title: 'GXM 系列技术支持',
    sub: 'XR260D_K 系列 · GS200_PRO 系列 · MC660 热转印系列', series: 'gxm',
    more: 'https://github.com/gudecard/Gudecard-Support/tree/main/docs/gxm' },
  { id: 'epa', num: '03', en: 'EPA SERIES', title: 'EPA 系列技术支持',
    sub: 'APTEO 经济单面 · EPX200 高速单面 · EPX300 高速双面 · AGILIA 超清热转印', series: 'epa',
    more: 'https://github.com/gudecard/Gudecard-Support/tree/main/docs/epa' },
];

// 型号展示顺序与飞书《技术资料索引》保持一致
const MODEL_ORDER = {
  general: ['GoodCard Studio', '通用'],
  gxm: ['XR260D_K', 'GS200_PRO', 'MC660'],
  epa: ['APTEO', 'EPX200_ZN2', 'EPX300_EP2', 'AGILIA', 'EPA系列'],
};

// ── 组装页面 ──
const parts = [];
const warnings = [];

for (const s of SECTIONS) {
  const docs = collect(path.join(DOCS, s.series), s.series);
  const byModel = {};
  for (const d of docs) {
    const m = d.fm.model || 'general';
    (byModel[m] = byModel[m] || []).push(d);
  }
  if (!docs.length) warnings.push(`分区 ${s.id} 没有文档`);

  const order = MODEL_ORDER[s.id] || [];
  const blocks = Object.entries(byModel)
    .sort((a, b) => {
      const ia = order.indexOf(a[0]), ib = order.indexOf(b[0]);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    })
    .map(([model, list]) => {
    const typeOrder = { quickstart: 0, advanced: 1, troubleshooting: 2, faq: 3, standard: 4 };
    list.sort((a, b) => (typeOrder[a.fm.type] ?? 9) - (typeOrder[b.fm.type] ?? 9));
    const items = list.map((d) => {
      const helper = d.fm.type === 'troubleshooting' ? '故障排查 · GitHub 在线阅读'
        : d.fm.type === 'advanced' ? '进阶教程 · GitHub 在线阅读'
        : d.fm.type === 'faq' ? '常见问题 FAQ · GitHub 在线阅读'
        : d.fm.type === 'standard' ? '使用规范 · GitHub 在线阅读'
        : '快速上手 · GitHub 在线阅读';
      return card(d, helper);
    }).join('\n');
    return `<div class="gd-model">
<h4 class="gd-model-title">${esc(model)}</h4>
<div class="gd-grid3">
${items}
</div>
</div>`;
  }).join('\n');

  parts.push(`<section id="${s.id}" class="gd-sec">
<div class="gd-sec-head reveal">
<div>
<p class="gd-overline"><b>${s.num}</b>${s.en}</p>
<h2 class="gd-sec-title">${esc(s.title)}</h2>
<p class="gd-sec-sub">${esc(s.sub)}</p>
</div>
<a class="gd-more" href="${s.more}" target="_blank" rel="noopener">查看全部 <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a>
</div>
${blocks}
</section>`);
}

// 使用规范分区
const std = collect(path.join(DOCS, 'standard'), 'general')
  .filter((d) => d.fm.type === 'standard');
let tipsBlock = '';
if (std.length) {
  const d = std[0];
  const html = mdToHtml(d.body);
  tipsBlock = `<section id="tips" class="gd-sec">
<div class="gd-sec-head reveal">
<div>
<p class="gd-overline"><b>04</b>STANDARD</p>
<h2 class="gd-sec-title">重要使用提示</h2>
<p class="gd-sec-sub">以下规范与固得卡官方技术支持资料同步</p>
</div>
</div>
<div class="gd-tips-panel reveal">
${html}
</div>
</section>`;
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
<h1 class="gd-hero-h1">固得卡技术支持</h1>
<p class="gd-hero-sub">请根据您的打印机型号，查看相对应的使用教程</p>
<div class="gd-hero-cta">
<a href="#gxm" class="cta-btn-primary">按型号查教程 <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a>
<a href="#tips" class="cta-btn-ghost">使用规范</a>
</div>
</div>
</div>
</div>
</section>`;

const index = `<div class="gd-index">
<div class="gd-container gd-index-in">
<span class="gd-index-brand">技术支持<i>SUPPORT</i></span>
<nav class="gd-index-list" aria-label="页面分区导航">
<a class="gd-index-link" href="#general"><i>01</i>通用支持</a>
<a class="gd-index-link" href="#gxm"><i>02</i>GXM 系列</a>
<a class="gd-index-link" href="#epa"><i>03</i>EPA 系列</a>
<a class="gd-index-link" href="#tips"><i>04</i>使用规范</a>
<span class="gd-index-ink" aria-hidden="true"></span>
</nav>
</div>
</div>`;

const STYLE = `<style>
.gd-support{--gd-accent:#1e56a0;font-family:var(--font-body,inherit);color:var(--color-base-content);margin-bottom:-2.5rem;}
.gd-support *{box-sizing:border-box;}
.gd-support p{margin:0;line-height:1.7;}
.gd-support h1,.gd-support h2,.gd-support h3,.gd-support h4{margin:0;font-weight:inherit;line-height:1.25;}
.gd-support ul,.gd-support ol{margin:0;padding:0;list-style:none;}
.gd-support li{margin:0;padding:0;}
.gd-support a{color:inherit;text-decoration:none;}
.gd-support strong{font-weight:700;}
.gd-support img{max-width:100%;height:auto;border-radius:8px;}
.gd-bleed{width:100vw;position:relative;left:50%;transform:translateX(-50%);}
.gd-bleed--hero{margin-top:-2.5rem;}
.gd-container{width:min(1200px,92vw);margin-inline:auto;}
.gd-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#0b1d3d,#102354 55%,#123a6b);color:#fff;padding:clamp(3rem,8vw,6rem) 0;}
.gd-hero-field{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:44px 44px;}
.gd-hero-glow{position:absolute;width:min(720px,90vw);aspect-ratio:1;right:-12%;top:-42%;background:radial-gradient(circle,rgba(30,86,160,.55),transparent 62%);filter:blur(18px);}
.gd-hero-flex{position:relative;z-index:2;}
.gd-hero-over{font-size:.78rem;letter-spacing:.22em;color:rgba(255,255,255,.7);margin-bottom:.9rem;}
.gd-hero-h1{font-size:clamp(2.25rem,4.6vw,3.75rem);color:#fff;font-weight:800;letter-spacing:-.02em;}
.gd-hero-sub{margin-top:1rem;font-size:clamp(1rem,1.6vw,1.15rem);color:rgba(255,255,255,.82);max-width:46ch;}
.gd-hero-cta{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:2rem;}
.cta-btn-primary{display:inline-flex;align-items:center;gap:.5rem;padding:.8rem 1.4rem;border-radius:999px;background:var(--gd-accent);color:#fff;font-weight:600;}
.cta-btn-ghost{display:inline-flex;align-items:center;padding:.8rem 1.4rem;border-radius:999px;border:1px solid rgba(255,255,255,.34);color:#fff;}
.gd-index{position:sticky;top:65px;z-index:40;background:rgba(255,255,255,.88);backdrop-filter:blur(12px);border-bottom:1px solid rgba(16,35,84,.08);}
.gd-index-in{display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap;padding:.85rem 0;}
.gd-index-brand{font-weight:700;color:#102354;}
.gd-index-brand i{display:block;font-style:normal;font-size:.66rem;letter-spacing:.2em;color:#5a6b8c;font-weight:500;}
.gd-index-list{display:flex;gap:1.2rem;flex-wrap:wrap;}
.gd-index-link{position:relative;font-size:.94rem;color:#39496b;padding-bottom:.2rem;}
.gd-index-link i{font-style:normal;color:#8b9ab5;margin-right:.35rem;font-size:.8rem;}
.gd-index-link:hover{color:var(--gd-accent);}
.gd-index-ink{position:absolute;bottom:0;height:2px;background:var(--gd-accent);border-radius:2px;transition:all .28s ease;}
.gd-sec{padding:clamp(2.5rem,5vw,4rem) 0;}
.gd-sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1.5rem;flex-wrap:wrap;margin-bottom:1.8rem;}
.gd-overline{font-size:.76rem;letter-spacing:.16em;color:#7a88a6;margin-bottom:.45rem;}
.gd-overline b{color:var(--gd-accent);margin-right:.5rem;}
.gd-sec-title{font-size:clamp(1.5rem,2.6vw,2.1rem);font-weight:800;color:#102354;}
.gd-sec-sub{margin-top:.5rem;color:#5b6b8c;font-size:.97rem;}
.gd-more{display:inline-flex;align-items:center;gap:.35rem;font-size:.9rem;color:var(--gd-accent);font-weight:600;}
.gd-model{margin-bottom:1.6rem;}
.gd-model-title{font-size:1.05rem;font-weight:700;color:#102354;margin-bottom:.85rem;padding-left:.7rem;border-left:3px solid var(--gd-accent);}
.gd-grid3{display:grid;grid-template-columns:repeat(auto-fill,minmax(268px,1fr));gap:1rem;}
.gd-cap{display:block;padding:1.15rem 1.25rem;border:1px solid rgba(16,35,84,.08);border-radius:14px;background:#fff;transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;}
.gd-cap:hover{transform:translateY(-6px);border-color:rgba(30,86,160,.28);box-shadow:0 14px 34px rgba(16,35,84,.12);}
.gd-cap-ico{display:inline-flex;width:34px;height:34px;align-items:center;justify-content:center;border-radius:9px;background:rgba(30,86,160,.09);color:var(--gd-accent);margin-bottom:.7rem;}
.gd-cap h3{font-size:1rem;font-weight:700;color:#132244;line-height:1.45;}
.gd-cap p{margin-top:.4rem;font-size:.83rem;color:#6a7899;}
.gd-tips-panel{padding:clamp(1.4rem,3vw,2.2rem);border-radius:16px;background:#fff;border:1px solid rgba(16,35,84,.09);box-shadow:0 10px 30px rgba(16,35,84,.06);}
.gd-tips-panel h3{font-size:1.1rem;font-weight:700;color:#102354;margin-bottom:.9rem;}
.gd-tips-panel h4{font-size:.98rem;font-weight:700;color:#102354;margin:1.1rem 0 .5rem;}
.gd-tips-panel p{margin:.5rem 0;color:#33415f;}
.gd-tips-panel ol{margin:.6rem 0 0;padding-left:1.2rem;list-style:decimal;}
.gd-tips-panel ol li{margin:.45rem 0;color:#33415f;}
.gd-tips-panel blockquote{margin:.9rem 0;padding:.7rem 1rem;border-left:3px solid var(--gd-accent);background:rgba(30,86,160,.05);color:#41506f;font-size:.92rem;}
.gd-tips-panel strong{color:#102354;}
.reveal{opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s ease;}
.reveal.in{opacity:1;transform:none;}
section[id]{scroll-margin-top:8.75rem;}
@media(max-width:768px){.gd-index{top:0;}.gd-hero{padding:2.6rem 0;}.gd-sec-head{align-items:flex-start;}}
</style>`;

const SCRIPT = `<script>
(function(){
  var links=[].slice.call(document.querySelectorAll('.gd-index-link[href^="#"]'));
  var secs=links.map(function(c){return document.getElementById(c.getAttribute('href').slice(1));});
  function upd(){
    var y=window.scrollY+140,cur=0;
    secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i;});
    links.forEach(function(l,i){l.classList.toggle('active',i===cur);});
    var ink=document.querySelector('.gd-index-ink');
    if(ink&&links[cur]){
      var r=links[cur];
      ink.style.left=r.offsetLeft+'px';ink.style.width=r.offsetWidth+'px';
    }
  }
  window.addEventListener('scroll',upd,{passive:true});upd();
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
  },{threshold:.08});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
})();
</script>`;

const html = `<div class="gd-support">
${STYLE}
${hero}
${index}
<div class="gd-container">
${parts.join('\n')}
${tipsBlock}
</div>
${SCRIPT}
</div>`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html, 'utf8');

const hash = crypto.createHash('sha256').update(html).digest('hex');
fs.writeFileSync('site/support-page.sha256', hash, 'utf8');

console.log(JSON.stringify({
  ok: true,
  output: OUT,
  bytes: Buffer.byteLength(html),
  hash,
  warnings,
  generatedAt: new Date().toISOString(),
}, null, 2));

if (warnings.length) process.exitCode = 0;
