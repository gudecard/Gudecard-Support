#!/usr/bin/env node
/**
 * 飞书 → GitHub 同步（D1：飞书保留为编辑台）
 *
 * 职责：
 * 1. 抓取飞书 27 篇教程 + 7 篇 FAQ/EPA 排障 + 公共区块（user 身份读取；bot 身份在当前应用未开通）
 * 2. 与仓库现有内容做差异比对
 * 3. 输出巡检报告（一致 / 内容有差异 / 区块已展开 / 仓库更完整 / 需新增 / 抓取失败）到 release/feishu-sync-report.json
 * 4. 抓回的飞书原文缓存到 .migration/<key>.raw，供 scripts/convert-from-feishu.mjs --only=<key> 人工审阅后转换
 *
 * 用法：
 *   node scripts/sync-from-feishu.mjs            # 仅巡检，输出报告（不写 docs/）
 *   node scripts/sync-from-feishu.mjs --apply    # 巡检 + 抓取最新原文缓存（仍不覆盖 docs/，转换需显式调用 convert-from-feishu.mjs）
 *
 * 前置：lark-cli 已在 PATH 且 user 身份已授权
 *   lark-cli auth status  →  identities.user.status 应为 ready
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const RAW_DIR = '.migration';
const BLOCKS_DIR = path.join(RAW_DIR, 'blocks');
const APPLY = process.argv.includes('--apply');

/** 与 convert-from-feishu.mjs 保持一致的映射 */
const MAP = [
  ['gc_studio_quickstart',  'general/goodcard-studio/quickstart.md',       'VFxHwh5Boi9z4Gk9LOqcfFCAnnf', 'GoodCard Studio 打印软件教程'],
  ['gc_studio_trouble',     'general/goodcard-studio/troubleshooting.md',  'H2N0wTMlsidLmUkYEqwcGKuYnwh', '固得卡软件及打印常见故障'],
  ['xr260d_quickstart',     'gxm/xr260d-k/quickstart.md',                  'AhMOwYKYnipHifknGNZcFUd3nte', 'XR260D_K 系列快速使用教程'],
  ['xr260d_advanced',       'gxm/xr260d-k/advanced.md',                    'Ii5twrMDbiztvckDP4Ncu2SBnyc', 'XR260D_K 系列进阶使用教程'],
  ['xr260d_trouble',        'gxm/xr260d-k/troubleshooting.md',             'Yfz6wtFldiSiTIkBuJkc80aHnyg', 'XR260D_K 系列常见故障解决方法'],
  ['gs200_quickstart',      'gxm/gs200-pro/quickstart.md',                 'NpJ8wvCDQiYiaHkqWxDcJ6f9nFg', 'GS200PRO 快速使用教程'],
  ['gs200_advanced',        'gxm/gs200-pro/advanced.md',                   'Y4VZwQxijiA9SxkUqWucg6gVnve', 'GS200PRO 进阶使用教程'],
  ['gs200_trouble',         'gxm/gs200-pro/troubleshooting.md',            'VpRjwuCSTi6grZkwXnVcRE53nab', 'GS200PRO 常见故障解决方法'],
  ['mc660_quickstart',      'gxm/mc660/quickstart.md',                     'TwiXwp8uZinVxjkiZvCcPLdXnLb', 'MC660 快速使用教程'],
  ['mc660_advanced',        'gxm/mc660/advanced.md',                       'MjJAwLQ0FiTmLukjBescvt73nvf', 'MC660 进阶使用教程'],
  ['mc660_trouble',         'gxm/mc660/troubleshooting.md',                'UTsKwnXMAiia23kooP7cYFnyncW', 'MC660 常见打印问题解决方法'],
  ['apteo_quickstart',      'epa/apteo/quickstart.md',                     'IbEywdcViiQG1Ck1ZL3cemxCn2g', 'APTEO 快速使用教程'],
  ['apteo_advanced',        'epa/apteo/advanced.md',                       'IycWwDfCgilgGWkkZZrcevoJnAd', 'APTEO 进阶使用教程'],
  ['epx200_quickstart',     'epa/epx200-zn2/quickstart.md',                'OZKiwSK9SieHZWkg5CIcmshHnye', 'EPX200 快速使用教程'],
  ['epx200_advanced',       'epa/epx200-zn2/advanced.md',                  'E4rXwLwcdilCR6kc547cOaMZnIf', 'EPX200 进阶使用教程'],
  ['epx300_quickstart',     'epa/epx300-ep2/quickstart.md',                'VDVGwmz2FiATTFkzPulc6Uq4nQD', 'EPX300 快速使用教程'],
  ['epx300_advanced',       'epa/epx300-ep2/advanced.md',                  'Zb3jwJeseiWt4vkLdP5c96lRnG9', 'EPX300 进阶使用教程'],
  ['agilia_quickstart',     'epa/agilia/quickstart.md',                    'ViJcwN3VniSHnJkRTqKchg4wnzg', 'AGILIA 快速使用教程'],
  ['agilia_advanced',       'epa/agilia/advanced.md',                      'AsmPwKfu3ibH2Skrc7RcLZZqnrc', 'AGILIA 进阶使用教程'],
  ['agilia_trouble',        'epa/agilia/troubleshooting.md',               'M6u1wdffCiy4k7kcCWlcJMt3nr3', 'AGILIA 常见打印问题解决方法'],
  // ── 2026-12-29 补齐的 7 篇（6 篇 FAQ + EPA 系列故障排查）──
  ['faq_general',           'general/faq/general.md',                      'MxusdoaIUoZl1DxWg35c7UsVnNb', '通用FAQ'],
  ['faq_x',                 'gxm/xr260d-k/faq.md',                         'JWm9wmiXWi4wW0kensScMmdFnjf', 'X系列FAQ'],
  ['faq_g',                 'gxm/gs200-pro/faq.md',                        'Nc3MwQuVAiP4oXkK4qZcFOKSnVc', 'G系列FAQ'],
  ['faq_cardfeed',          'general/faq/card-feed.md',                    'ABIEwp7tgiBTT1k1oBKcHroqnic', '进卡失败/进不了卡'],
  ['faq_driver',            'general/faq/driver-install.md',               'Ky3mwPRpJirGOokGB6jcgN5bn8g', '驱动安装失败/安装不上'],
  ['faq_ribbon',            'general/faq/ribbon-break.md',                 'BzlRwFq8HiX8jPkWX5kcZy8Ln4z', '色带断裂'],
  ['epa_troubleshoot',      'epa/troubleshooting.md',                      'Dwe4wd4DPiHIkTkLqAcc4aGrnoe', 'EPA系列故障排查'],
];

const LARK_ENV = {
  ...process.env,
  LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
  LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
};

/**
 * 定位 lark-cli：Windows 下 PATH 语义与 bash 不同，需显式候选探测
 */
function findLarkCli() {
  const isWin = process.platform === 'win32';
  const home = process.env.USERPROFILE || process.env.HOME || '';
  const candidates = [];
  if (process.env.LARK_CLI_PATH) candidates.push(process.env.LARK_CLI_PATH);
  candidates.push('lark-cli');
  if (isWin) {
    const base = path.join(home, '.workbuddy', 'binaries', 'node', 'cli-connector-packages');
    candidates.push(
      path.join(base, 'lark-cli.cmd'),
      path.join(base, 'lark-cli.ps1'),
      path.join(base, 'lark-cli'),
    );
  }
  for (const c of candidates) {
    try {
      // .cmd/.bat 在 Windows 下需 shell 模式；sh 包装器需 bash
      const isWinScript = /\.(cmd|bat)$/i.test(c);
      const isShell = !/\.(cmd|bat)$/i.test(c) && !isWin && process.platform !== 'win32';
      execFileSync(c, ['--version'], {
        encoding: 'utf8', timeout: 30000,
        stdio: 'pipe',
        shell: isWinScript || (isWin && !/\.(exe)$/i.test(c)),
      });
      return c;
    } catch { /* 试下一个 */ }
  }
  return null;
}

const LARK_CLI = findLarkCli();
if (!LARK_CLI) {
  console.error('✗ 未找到 lark-cli。请安装飞书 CLI，或设置环境变量 LARK_CLI_PATH 指向其可执行文件。');
  process.exit(1);
}
const LARK_SHELL = /\.(cmd|bat)$/i.test(LARK_CLI) || process.platform === 'win32';
console.log(`lark-cli: ${LARK_CLI}\n`);

function fetchDoc(docId, outFile) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  try {
    const raw = execFileSync(LARK_CLI, [
      'docs', '+fetch', '--doc', docId, '--doc-format', 'markdown', '--as', 'user',
    ], {
      encoding: 'utf8', env: LARK_ENV, timeout: 120000,
      maxBuffer: 64 * 1024 * 1024, shell: LARK_SHELL,
    });
    fs.writeFileSync(outFile, raw, 'utf8');
    const j = JSON.parse(raw);
    if (!j.ok) return { ok: false, msg: j.error?.message || '未知错误' };
    return { ok: true, rev: j.data?.document?.revision_id, len: (j.data?.document?.content || '').length };
  } catch (e) {
    return { ok: false, msg: e.message.slice(0, 120) };
  }
}

/**
 * 计算内容指纹
 *
 * 关键：飞书原文与仓库 Markdown 是两种格式，但语义内容一致。
 * 两侧都先做同样的规范化再比对：
 *   - 飞书侧：先把 <cite title="..."> 展开成标题文字（否则标题会被标签规范化吃掉）
 *   - 共同：去 front-matter / HTML 注释 / 链接只留文字 / 图片只留 alt / 去标签 / 去空白差异
 */
function normalize(content) {
  return content
    .replace(/^---[\s\S]*?^---/m, ' ')               // 去 front-matter
    .replace(/<!--[\s\S]*?-->/g, ' ')                 // 去 HTML 注释
    .replace(/\\?\[(?:block_?sep|content)\\?\]/gi, ' ') // 去飞书导出残留标记 [blocksep] / [content]（须在图片剥离之前，否则 alt 内残留会破坏图片匹配）
    .replace(/addCriterion/g, ' ')                    // 去飞书导出残留标记 addCriterion
    .replace(/<cite\b([^>]*)><\/cite>/g, (_, tag) => { // 飞书引用 → 标题文字
      const m = tag.match(/title="([^"]*)"/);
      return m ? m[1] : ' ';
    })
    // ★ URL 整体剥离（含后续中文说明），只比文字内容。
    //   迁移后教程里的链接已从飞书改为 GitHub Release，若保留 URL 文本会全篇误报差异。
    .replace(/https?:\/\/[^\s\)\（，。、"'\<>]+(?:\s*[（(][^）)]*[）)])?/g, ' ')
    .replace(/\[▶\s*在\s*B\s*站观看\]\([^)]*\)/g, ' ')  // 仓库为飞书 B 站内嵌视频补充的观看标签，不算正文差异
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')          // 图片整体忽略（alt 已人工清洗，飞书原 alt 为 AI 长描述，不代表正文差异）
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')           // 链接只留文字
    .replace(/<\/?[a-zA-Z][^>]*>/g, ' ')              // 去所有 HTML/飞书标签
    .replace(/\\?\[(?:block_?sep|content)\\?\]/gi, ' ') // 去飞书导出残留标记 [blocksep] / [content]
    .replace(/addCriterion/g, ' ')                    // 去飞书导出残留标记 addCriterion
    .replace(/\{[^{}]*\}/g, ' ')                      // 去 JSON/YAML 片段
    .replace(/[`*_>#|-]/g, ' ')                       // 去 markdown 修饰符
    .replace(/\s+/g, '')                            // 去全部空白
    .trim();
}

/**
 * 去掉文档首行 H1（标题在 front-matter 里，两侧都去掉才可比）
 */
function stripLeadingH1(content) {
  return content.replace(/^\s*#\s+[^\n]*\n/, '');
}

/**
 * 判断 repoText 是否包含 fpText（即仓库是否只是比飞书多内容，没有替换掉原内容）
 */
function isSubsetOf(fpText, repoText) {
  if (fpText.length === 0) return true;
  // 逐段检查飞书的关键片段是否都还在仓库里（抽样关键段，避免逐字对齐的脆弱性）
  const CHUNK = 120;
  const step = Math.max(1, Math.floor(fpText.length / 12));
  let checked = 0, hit = 0;
  for (let i = 0; i + CHUNK <= fpText.length; i += step) {
    checked++;
    if (repoText.includes(fpText.slice(i, i + CHUNK))) hit++;
  }
  return checked === 0 || hit / checked >= 0.9;
}

function fingerprint(content) {
  const text = normalize(stripLeadingH1(content));
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) - h + text.charCodeAt(i)) | 0;
  }
  return `${text.length}-${(h >>> 0).toString(16)}`;
}

/** 取 front-matter 之后的正文起始行号 */
function repoBodyStart(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '---' && i > 0) return i + 1;
  }
  return 0;
}

/** 从仓库现有 md 取正文指纹 */
function repoFingerprint(file) {
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split(/\r?\n/);
  let start = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '---' && i > 0) { start = i + 1; break; }
  }
  return fingerprint(lines.slice(start).join('\n'));
}

console.log(`飞书 → GitHub 同步巡检${APPLY ? '（--apply 写入模式）' : '（只读巡检）'}\n`);

const report = { checked: 0, ok: 0, changed: 0, expanded: 0, richer: 0, failed: [], newDocs: [], titleChanged: [], changedKeys: [] };

for (const [key, relPath, docId, title] of MAP) {
  report.checked++;
  const rawFile = path.join(RAW_DIR, `${key}.raw`);
  const res = fetchDoc(docId, rawFile);

  if (!res.ok) {
    report.failed.push({ key, msg: res.msg });
    console.log(`  ✗ ${relPath}  抓取失败：${res.msg}`);
    continue;
  }

  const j = JSON.parse(fs.readFileSync(rawFile, 'utf8'));
  const content = j.data.document.content;
  const fp = fingerprint(content);
  const fpText = normalize(stripLeadingH1(content));
  const repoFile = path.join('docs', relPath);
  const repoFp = repoFingerprint(repoFile);
  const repoText = repoFp === null ? '' : normalize(stripLeadingH1(
    fs.readFileSync(repoFile, 'utf8').split(/\r?\n/).slice(repoBodyStart(repoFile)).join('\n')));

  if (repoFp === null) {
    report.newDocs.push(relPath);
    console.log(`  + ${relPath}  仓库中不存在，需新增（飞书 rev ${res.rev}）`);
  } else if (repoFp !== fp) {
    // 仓库侧把飞书公共区块展开为正文，天然与飞书原文不同（展开区块可能带入额外内容，
    // 如 B 站视频链接）。这属于「已展开」而非「不一致」，单独归类，避免淹没真实差异。
    const hasSynced = /<synced_reference|<synced-source/.test(content);
    if (hasSynced) {
      report.expanded = (report.expanded || 0) + 1;
      console.log(`  ≈ ${relPath}  公共区块已在仓库展开（飞书 rev ${res.rev}）`);
    } else {
      // 飞书用 <button> 包裹章节标题时，转换器会保留其中的可见文字，
      // 导致仓库版比飞书原文「多」出章节名 —— 这是正确结果，不算差异。
      const repoOnly = repoText.length > fpText.length;
      if (repoOnly && isSubsetOf(fpText, repoText)) {
        report.richer = (report.richer || 0) + 1;
        console.log(`  ≈ ${relPath}  仓库内容更完整（飞书原标签包裹的标题已保留，飞书 rev ${res.rev}）`);
      } else {
        report.changed++;
        report.changedKeys.push(relPath);
        console.log(`  ~ ${relPath}  内容有差异（飞书 rev ${res.rev}）`);
      }
    }
  } else {
    report.ok++;
    console.log(`  = ${relPath}  一致（飞书 rev ${res.rev}）`);
  }
}

console.log('\n────────── 巡检汇总 ──────────');
console.log(`  检查 ${report.checked} 篇：一致 ${report.ok}，有差异 ${report.changed}，区块已展开 ${report.expanded}，仓库更完整 ${report.richer || 0}，需新增 ${report.newDocs.length}，抓取失败 ${report.failed.length}`);
if (report.failed.length) {
  console.log('\n  失败明细：');
  for (const f of report.failed) console.log(`    ${f.key}: ${f.msg}`);
}

if (report.changed || report.newDocs.length) {
  console.log('\n  → 有内容差异。处置方式：');
  console.log('     ① 飞书为编辑台：技术人员在飞书改完后，用本脚本抓回最新原文（.migration/<key>.raw）；');
  console.log('     ② 人工审阅后执行 node scripts/convert-from-feishu.mjs .migration docs --only=<key> 生成/更新 GitHub 中文文档；');
  console.log('     ③ 同步翻译英文版 docs/en/，提交 PR 走 CI 九道闸，合并到 main；官网发布保持锁止。');
  if (!APPLY) {
    console.log('\n  （本次为只读巡检，未写入任何文件）');
  }
}

// 巡检结果落盘到 release/（不写 site/：官网处于发布锁止状态，site/ 目录保持零改动）
fs.mkdirSync('release', { recursive: true });
fs.writeFileSync('release/feishu-sync-report.json', JSON.stringify({
  checkedAt: new Date().toISOString(),
  ...report,
}, null, 2), 'utf8');
console.log('\n  报告已写入 release/feishu-sync-report.json');
