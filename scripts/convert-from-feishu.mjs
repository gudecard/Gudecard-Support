#!/usr/bin/env node
/**
 * 飞书正文 → GitHub Markdown 转换器
 *
 * 职责：把 lark-cli 抓回的飞书 markdown 原文，转换为符合本仓库 front-matter 规范的 Markdown。
 * 处理飞书专有语法：callout / grid+column / cite / synced_reference / readonly-block / img
 *
 * 用法：node scripts/convert-from-feishu.mjs <raw.json目录> <输出根目录>
 */
import fs from 'node:fs';
import path from 'node:path';

const RAW_DIR = process.argv[2] || '.migration';
const OUT_ROOT = process.argv[3] || 'docs';
const BLOCKS_DIR = process.argv[4] || path.join(RAW_DIR, 'blocks');

// ── 元数据表：raw 文件名 → (目标路径, 机型, 系列, 类型, 飞书doc-id, 标题) ──
const MAP = [
  ['gc_studio_quickstart',  'general/goodcard-studio/quickstart.md',       'GoodCard Studio', 'general', 'quickstart',      'VFxHwh5Boi9z4Gk9LOqcfFCAnnf', 'GoodCard Studio 打印软件教程'],
  ['gc_studio_trouble',     'general/goodcard-studio/troubleshooting.md',  'GoodCard Studio', 'general', 'troubleshooting', 'H2N0wTMlsidLmUkYEqwcGKuYnwh', '固得卡软件及打印常见故障'],
  ['xr260d_quickstart',     'gxm/xr260d-k/quickstart.md',                  'XR260D_K',        'gxm',     'quickstart',      'AhMOwYKYnipHifknGNZcFUd3nte', 'XR260D_K 系列快速使用教程'],
  ['xr260d_advanced',       'gxm/xr260d-k/advanced.md',                    'XR260D_K',        'gxm',     'advanced',        'Ii5twrMDbiztvckDP4Ncu2SBnyc', 'XR260D_K 系列进阶使用教程'],
  ['xr260d_trouble',        'gxm/xr260d-k/troubleshooting.md',             'XR260D_K',        'gxm',     'troubleshooting', 'Yfz6wtFldiSiTIkBuJkc80aHnyg', 'XR260D_K 系列常见故障解决方法'],
  ['gs200_quickstart',      'gxm/gs200-pro/quickstart.md',                 'GS200_PRO',       'gxm',     'quickstart',      'NpJ8wvCDQiYiaHkqWxDcJ6f9nFg', 'GS200PRO 快速使用教程'],
  ['gs200_advanced',        'gxm/gs200-pro/advanced.md',                   'GS200_PRO',       'gxm',     'advanced',        'Y4VZwQxijiA9SxkUqWucg6gVnve', 'GS200PRO 进阶使用教程'],
  ['gs200_trouble',         'gxm/gs200-pro/troubleshooting.md',            'GS200_PRO',       'gxm',     'troubleshooting', 'VpRjwuCSTi6grZkwXnVcRE53nab', 'GS200PRO 常见故障解决方法'],
  ['mc660_quickstart',      'gxm/mc660/quickstart.md',                     'MC660',           'gxm',     'quickstart',      'TwiXwp8uZinVxjkiZvCcPLdXnLb', 'MC660 快速使用教程'],
  ['mc660_advanced',        'gxm/mc660/advanced.md',                       'MC660',           'gxm',     'advanced',        'MjJAwLQ0FiTmLukjBescvt73nvf', 'MC660 进阶使用教程'],
  ['mc660_trouble',         'gxm/mc660/troubleshooting.md',                'MC660',           'gxm',     'troubleshooting', 'UTsKwnXMAiia23kooP7cYFnyncW', 'MC660 常见打印问题解决方法'],
  ['apteo_quickstart',      'epa/apteo/quickstart.md',                     'APTEO',           'epa',     'quickstart',      'IbEywdcViiQG1Ck1ZL3cemxCn2g', 'APTEO 快速使用教程'],
  ['apteo_advanced',        'epa/apteo/advanced.md',                       'APTEO',           'epa',     'advanced',        'IycWwDfCgilgGWkkZZrcevoJnAd', 'APTEO 进阶使用教程'],
  ['epx200_quickstart',     'epa/epx200-zn2/quickstart.md',                'EPX200_ZN2',      'epa',     'quickstart',      'OZKiwSK9SieHZWkg5CIcmshHnye', 'EPX200 快速使用教程'],
  ['epx200_advanced',       'epa/epx200-zn2/advanced.md',                  'EPX200_ZN2',      'epa',     'advanced',        'E4rXwLwcdilCR6kc547cOaMZnIf', 'EPX200 进阶使用教程'],
  ['epx300_quickstart',     'epa/epx300-ep2/quickstart.md',                'EPX300_EP2',      'epa',     'quickstart',      'VDVGwmz2FiATTFkzPulc6Uq4nQD', 'EPX300 快速使用教程'],
  ['epx300_advanced',       'epa/epx300-ep2/advanced.md',                  'EPX300_EP2',      'epa',     'advanced',        'Zb3jwJeseiWt4vkLdP5c96lRnG9', 'EPX300 进阶使用教程'],
  ['agilia_quickstart',     'epa/agilia/quickstart.md',                    'AGILIA',          'epa',     'quickstart',      'ViJcwN3VniSHnJkRTqKchg4wnzg', 'AGILIA 快速使用教程'],
  ['agilia_advanced',       'epa/agilia/advanced.md',                      'AGILIA',          'epa',     'advanced',        'AsmPwKfu3ibH2Skrc7RcLZZqnrc', 'AGILIA 进阶使用教程'],
  ['agilia_trouble',        'epa/agilia/troubleshooting.md',               'AGILIA',          'epa',     'troubleshooting', 'M6u1wdffCiy4k7kcCWlcJMt3nr3', 'AGILIA 常见打印问题解决方法'],
  // ── 2026-12-29 补齐的 7 篇（6 篇 FAQ + EPA 系列故障排查）──
  ['faq_general',           'general/faq/general.md',                      '通用',            'general', 'faq',             'MxusdoaIUoZl1DxWg35c7UsVnNb', '通用FAQ'],
  ['faq_x',                 'gxm/xr260d-k/faq.md',                         'XR260D_K',        'gxm',     'faq',             'JWm9wmiXWi4wW0kensScMmdFnjf', 'X系列FAQ'],
  ['faq_g',                 'gxm/gs200-pro/faq.md',                        'GS200_PRO',       'gxm',     'faq',             'Nc3MwQuVAiP4oXkK4qZcFOKSnVc', 'G系列FAQ'],
  ['faq_cardfeed',          'general/faq/card-feed.md',                    '通用',            'general', 'faq',             'ABIEwp7tgiBTT1k1oBKcHroqnic', '进卡失败/进不了卡'],
  ['faq_driver',            'general/faq/driver-install.md',               '通用',            'general', 'faq',             'Ky3mwPRpJirGOokGB6jcgN5bn8g', '驱动安装失败/安装不上'],
  ['faq_ribbon',            'general/faq/ribbon-break.md',                 '通用',            'general', 'faq',             'BzlRwFq8HiX8jPkWX5kcZy8Ln4z', '色带断裂'],
  ['epa_troubleshoot',      'epa/troubleshooting.md',                      'EPA系列',         'epa',     'troubleshooting', 'Dwe4wd4DPiHIkTkLqAcc4aGrnoe', 'EPA系列故障排查'],
];

const TODAY = process.env.MIGRATION_DATE || '2026-12-29';

// 仅转换指定 key（逗号分隔），避免重跑时覆盖已人工校订的旧文档
const ONLY = (() => {
  const a = process.argv.find((x) => x.startsWith('--only='));
  return a ? new Set(a.slice('--only='.length).split(',').filter(Boolean)) : null;
})();

// 飞书链接 → GitHub 站内/Release 链接（FAQ 文档专用改写表）
const REL = 'https://github.com/gudecard/Gudecard-Support/releases/download';
const LINK_REWRITES = {
  faq_cardfeed: [
    ['https://gudecard.feishu.cn/wiki/Yfz6wtFldiSiTIkBuJkc80aHnyg#Ha0HdmdepobHEkxtmlCcjpmknee', '../../gxm/xr260d-k/troubleshooting.md#进卡盒进不了卡机器报错0205'],
    ['https://gudecard.feishu.cn/wiki/VpRjwuCSTi6grZkwXnVcRE53nab#SXwhdDkYQoEl3QxwtlYcKAe3nJg', '../../gxm/gs200-pro/troubleshooting.md#进不了卡机器报错进卡错误'],
  ],
  faq_driver: [
    ['https://gudecard.feishu.cn/wiki/Yfz6wtFldiSiTIkBuJkc80aHnyg#ZCrodJT5IozNEcxgUXSc82uyn9e', '../../gxm/xr260d-k/troubleshooting.md#驱动安装不上解决方法'],
    ['https://gudecard.feishu.cn/wiki/VpRjwuCSTi6grZkwXnVcRE53nab#M4Lfddk7NojIs7x6pskci7nLnof', '../../gxm/gs200-pro/troubleshooting.md#驱动安装不上解决方法'],
  ],
  faq_ribbon: [
    ['https://gudecard.feishu.cn/wiki/Yfz6wtFldiSiTIkBuJkc80aHnyg#KSlQdqqMZoSC66x8edBcI1eJnmh', '../../gxm/xr260d-k/troubleshooting.md#色带断裂机器报错out-of-film-05xx'],
    ['https://gudecard.feishu.cn/wiki/VpRjwuCSTi6grZkwXnVcRE53nab#Cm1idaDbVo5RYPx4pLcc7uNqnqe', '../../gxm/gs200-pro/troubleshooting.md#色带断裂机器报错色带错误'],
  ],
  faq_x: [
    ['https://gudecard.feishu.cn/file/Xm9gbxAJHoIv2AxXt64cuNUgnHb', `${REL}/driver-xr260d-k-v3.1.3.1099/XR260D-K_Backup_Driver_v3.1.2.1096_MPD-3042_half_grid_test.zip`],
    ['https://gudecard.feishu.cn/file/C9CzbBZbKoIJYXxItFjc9bnanPh', `${REL}/driver-xr260d-k-v3.1.3.1099/XR260D-K_Backup_Driver_v3.1.3.1099_MPD-3190_half_grid.zip`],
  ],
};

// ── 工具 ──
const dec = (s) => s
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

const attrsOf = (tag) => {
  const o = {};
  const re = /([\w-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(tag))) o[m[1]] = dec(m[2]);
  return o;
};

// 飞书 B 站 iframe → 规范观看链接（飞书 bvid 参数常省略 BV 前缀，需补齐）
const videoLink = (href) => {
  const h = dec(href);
  const m = h.match(/player\.bilibili\.com\/player\.html\?[^"]*bvid=([0-9A-Za-z]+)/);
  if (m) {
    const bv = m[1].startsWith('BV') ? m[1] : `BV${m[1]}`;
    return `[▶ 在 B 站观看](https://www.bilibili.com/video/${bv}/)`;
  }
  return h;
};

// ── 转换主流程 ──
function convert(raw, meta) {
  let c = raw;

  // 1) 飞书 B 标签包裹 → 去掉（保留内容）
  c = c.replace(/<b>/g, '').replace(/<\/b>/g, '');

  // 2) <p>...</p> → 段落
  c = c.replace(/<\/p>\s*<p[^>]*>/g, '\n\n');
  c = c.replace(/<p[^>]*>/g, '').replace(/<\/p>/g, '');

  // 3) callout → blockquote（整块加前缀，而非逐行）
  c = c.replace(/<callout[^>]*>([\s\S]*?)<\/callout>/g, (_, inner) => {
    const lines = inner.split('\n').map((l) => l.trim()).filter(Boolean);
    const quoted = lines.map((l) => `> ${l}`).join('\n');
    return `\n${quoted}\n`;
  });
  c = c.replace(/<callout[^>]*\/>\s*/g, '');

  // 3b) 清理孤立的 blockquote 标记
  c = c.replace(/^\s*>\s*$/gm, '');

  // 4) grid / column → 去除容器标签，保留内部内容
  c = c.replace(/<grid[^>]*>/g, '\n').replace(/<\/grid>/g, '\n');
  c = c.replace(/<column[^>]*>/g, '').replace(/<\/column>/g, '\n');

  // 5) readonly-block（isv 占位）→ 删除
  c = c.replace(/<readonly-block type="isv"><\/readonly-block>/g, '');
  // readonly-block 带 href（B站视频）→ 转成可点击链接
  c = c.replace(/<readonly-block href="([^"]*)"[^>]*><\/readonly-block>/g,
    (_, href) => `**视频教程**：${videoLink(href)}\n`);

  // 6) synced_reference → 内联展开公共区块内容
  //    区块内容预先抓取到 BLOCKS_DIR，按 (token, blockId) 查找展开
  const synced = [];
  c = c.replace(/<synced_reference[^>]*src-block-id="([^"]+)"[^>]*src-token="([^"]+)"[^>]*><\/synced_reference>/g,
    (_, bid, tok) => {
      synced.push(bid);
      const blockFile = path.join(BLOCKS_DIR, `${tok}_${bid}.json`);
      if (!fs.existsSync(blockFile)) {
        return `\n> ⚠️ _本段引用自飞书公共区块（block \`${bid}\`），区块内容抓取失败，待人工补入。_\n`;
      }
      try {
        const bj = JSON.parse(fs.readFileSync(blockFile, 'utf8'));
        const braw = bj?.data?.document?.content || '';
        // 区块内容走与正文相同的语法清理（但不再递归展开区块）
        let b = braw
          .replace(/<b>/g, '').replace(/<\/b>/g, '')
          .replace(/<p[^>]*>/g, '').replace(/<\/p>/g, '')
          .replace(/<callout[^>]*>([\s\S]*?)<\/callout>/g, (_, inner) =>
            '\n' + inner.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => `> ${l}`).join('\n') + '\n')
          .replace(/<callout[^>]*\/>\s*/g, '')
          .replace(/<grid[^>]*>/g, '\n').replace(/<\/grid>/g, '\n')
          .replace(/<column[^>]*>/g, '').replace(/<\/column>/g, '\n')
          .replace(/<readonly-block type="isv"><\/readonly-block>/g, '')
          .replace(/<readonly-block href="([^"]*)"[^>]*><\/readonly-block>/g,
            (_, href) => `**视频教程**：${videoLink(href)}\n`)
          .replace(/<cite\b([^>]*)><\/cite>/g, (_, tag) => {
            const a = attrsOf(tag);
            const title = a.title || a['doc-id'] || '';
            return a['file-type'] === 'file'
              ? `[${title}](https://gudecard.feishu.cn/file/${a['doc-id']})`
              : `[${title}](https://gudecard.feishu.cn/wiki/${a['doc-id']})`;
          })
          .replace(/!\[([^\]]*)\]\(https?:\/\/feishu\.cn\/file\/([A-Za-z0-9]+)\)/g,
            (_, alt, fileId) => `![${alt.replace(/\s+/g, ' ').trim()}](assets/${fileId})`)
          .replace(/<\/?(figure|source|synced-source|button)[^>]*>/g, '')
          .replace(/<fragment\b[^>]*>/g, '').replace(/<\/fragment>/g, '')
          .replace(/<img\b[^>]*\/?>/g, '').replace(/<\/img>/g, '')
          .replace(/<readonly-block\b[^>]*>/g, '').replace(/<\/readonly-block>/g, '')
          .replace(/<qa\b[^>]*>/g, '').replace(/<\/qa>/g, '')
          .replace(/<h2\b[^>]*>/g, '').replace(/<\/h2>/g, '')
          .replace(/^\s*>\s*$/gm, '')
          .split('\n').map((l) => l.replace(/[ \t]+$/, '')).join('\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
        return `\n${b}\n`;
      } catch {
        return `\n> ⚠️ _本段引用自飞书公共区块（block \`${bid}\`），解析失败，待人工补入。_\n`;
      }
    });

  // 7) cite → 按 file-type 分流
  c = c.replace(/<cite\b([^>]*)><\/cite>/g, (_, tag) => {
    const a = attrsOf(tag);
    const title = a.title || a['doc-id'] || '';
    if (a['file-type'] === 'file') {
      // 视频/附件文件：飞书云盘链接，需登录 → 标记为待托管资产
      return `[${title}](https://gudecard.feishu.cn/file/${a['doc-id']})`;
    }
    // wiki 文档 → 指向飞书 wiki（迁移后应改为 GitHub 内部链接）
    return `[${title}](https://gudecard.feishu.cn/wiki/${a['doc-id']})`;
  });

  // 8) 图片：feishu.cn/file/... → 转为本仓库 assets 相对路径 + 保留原 alt
  //    图片本体需另行迁移到 docs/**/assets/（由 migrate-assets 步骤完成）
  const imgRefs = [];
  c = c.replace(/!\[([^\]]*)\]\(https?:\/\/feishu\.cn\/file\/([A-Za-z0-9]+)\)/g,
    (_, alt, fileId) => {
      imgRefs.push(fileId);
      const clean = alt.replace(/\s+/g, ' ').trim();
      return `![${clean}](assets/${fileId})`;
    });
  const imgCount = imgRefs.length;

  // 9) 清理残留的飞书专有标签
  //    注意：button / figure 内含可见文字或资源引用，须先提取再剥标签
  //    ① figure/source 内嵌视频 token → 标注（已收录至 tutorials-v1.0 Release）
  c = c.replace(/<figure[^>]*>([\s\S]*?)<\/figure>/g, (_, inner) => {
    const m = inner.match(/token="([A-Za-z0-9]+)"/);
    return m
      ? `\n\n<!-- 飞书内嵌视频 token: ${m[1]}（已收录至 tutorials-v1.0 Release）-->\n\n`
      : '\n';
  });
  //    ② button 内含可见文字 → 保留文字与链接；只去标签
  c = c.replace(/<button([^>]*)>([\s\S]*?)<\/button>/g, (_, attrs, inner) => {
    const src = attrs.match(/src="([^"]+)"/);
    const clean = inner.replace(/<[^>]+>/g, '').trim();
    return src ? `[${clean}](${dec(src[1])})` : clean;
  });
  //    ③ 其余标签整体剥离
  c = c.replace(/<fragment\b[^>]*>/g, '').replace(/<\/fragment>/g, '');
  c = c.replace(/<img\b[^>]*\/?>/g, '').replace(/<\/img>/g, '');
  c = c.replace(/<readonly-block\b[^>]*>/g, '').replace(/<\/readonly-block>/g, '');
  c = c.replace(/<qa\b[^>]*>/g, '').replace(/<\/qa>/g, '');
  c = c.replace(/<h2\b[^>]*>/g, '').replace(/<\/h2>/g, '');
  c = c.replace(/<\/?(figure|source|synced-source|synced-reference|column|grid|callout|code|div|span|p|br|table|tr|td|th|tbody|thead)[^>]*>/g, '');

  // 10) 清理空行与多余空白
  c = c.replace(/\n{4,}/g, '\n\n\n');
  c = c.split('\n').map((l) => l.replace(/[ \t]+$/, '')).join('\n');
  c = c.replace(/\n{3,}/g, '\n\n');

  // 11) 去掉首行 H1（已由 front-matter title 承担）
  c = c.replace(/^#\s+.*\n+/, '');

  // 12) 文档专用链接改写（飞书 wiki 锚点 / 附件 → GitHub 站内链接 / Release 资产）
  for (const [from, to] of LINK_REWRITES[meta[0]] || []) c = c.split(from).join(to);

  return { body: c.trim(), synced, imgCount };
}

// ── front-matter 生成 ──
function buildDoc(meta, converted) {
  const [key, relPath, model, series, type, docId, title] = meta;
  const id = relPath.replace(/^docs\//, '').replace(/\.md$/, '');
  const applies = (model === 'GoodCard Studio' || model === '通用' || model === 'EPA系列') ? '[]' : `[${model}]`;

  const fm = [
    '---',
    `id: ${id}`,
    `title: ${title}`,
    `series: ${series}`,
    `model: ${model}`,
    `type: ${type}`,
    'version: v1.0',
    `applies_to: ${applies}`,
    `last_reviewed: ${TODAY}`,
    'review_cycle: 180',
    'source_of_truth: feishu',
    'supersedes: null',
    '---',
    '',
    `<!-- 迁移自飞书文档 \`${docId}\`（${title}）。中文正文唯一权威源为飞书技术支持中心，本仓库为逐字节镜像；`,
    `     图片与视频资产托管在本仓库 Release（见 release/manifest.json）。`,
    `     迁移日期：${TODAY} -->`,
    '',
  ].join('\n');

  return fm + converted.body + '\n';
}

// ── 主循环 ──
let made = 0, skipped = 0;
const report = [];
const assetsManifest = [];

for (const meta of MAP) {
  const [key] = meta;
  if (ONLY && !ONLY.has(key)) continue;
  const rawFile = path.join(RAW_DIR, `${key}.raw`);
  if (!fs.existsSync(rawFile)) { skipped++; report.push(`SKIP  ${key}（无 raw）`); continue; }

  let raw;
  try {
    const j = JSON.parse(fs.readFileSync(rawFile, 'utf8'));
    if (!j.ok) { skipped++; report.push(`FAIL  ${key}：${j.error?.message || '未知错误'}`); continue; }
    raw = j.data.document.content;
  } catch (e) {
    skipped++; report.push(`FAIL  ${key}：解析错误 ${e.message}`); continue;
  }

  const converted = convert(raw, meta);
  const outPath = path.join(OUT_ROOT, meta[1].replace(/^docs\//, ''));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buildDoc(meta, converted), 'utf8');

  // 汇总本篇用到的图片与视频资源，供 migrate-assets 步骤批量下载
  const assets = [];
  for (const m of converted.body.matchAll(/\]\(assets\/([A-Za-z0-9]+)\)/g)) {
    assets.push({ kind: 'image', id: m[1] });
  }
  for (const m of converted.body.matchAll(/\[([^\]]+)\]\(https:\/\/gudecard\.feishu\.cn\/file\/([A-Za-z0-9]+)\)/g)) {
    assets.push({ kind: 'video', id: m[2], title: m[1] });
  }
  if (assets.length) {
    assetsManifest.push({ doc: meta[1], assets });
  }

  const warns = [];
  if (converted.synced.length) warns.push(`synced_reference×${converted.synced.length}`);
  if (converted.imgCount) warns.push(`图片×${converted.imgCount}`);
  made++;
  report.push(`OK    ${meta[1]}  ${converted.body.length} 字符${warns.length ? '  ⚠ ' + warns.join(' ') : ''}`);
}

console.log(report.join('\n'));
console.log(`\n完成：${made} 篇已写入，${skipped} 篇跳过`);

// 资源清单：图片与视频的 file-token，供批量迁移到 assets/ 与 Release
const assetPath = path.join(RAW_DIR, 'assets-manifest.json');
fs.writeFileSync(assetPath, JSON.stringify(assetsManifest, null, 2), 'utf8');
const imgTotal = assetsManifest.reduce((n, d) => n + d.assets.filter((a) => a.kind === 'image').length, 0);
const vidTotal = assetsManifest.reduce((n, d) => n + d.assets.filter((a) => a.kind === 'video').length, 0);
console.log(`资源清单已写入 ${assetPath}：图片 ${imgTotal} 张 / 视频 ${vidTotal} 个`);
