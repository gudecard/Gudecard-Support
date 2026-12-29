#!/usr/bin/env node
/**
 * scripts/feishu-sync-task.mjs — 飞书 → GitHub 每日自动巡检（定时任务入口）
 *
 * 由 Windows 计划任务 / cron 每日调用：
 *   1. 调用 scripts/sync-from-feishu.mjs --apply，抓取飞书 27 篇映射文档并刷新 release/feishu-sync-report.json
 *   2. 日志追加写入 .migration/logs/feishu-sync-<日期>.log（.migration/ 已 gitignore）
 *   3. 检出差异（有变更 / 需新增 / 抓取失败）时，自动在 GitHub 建 Issue 或在已有「飞书双源巡检」Issue 下追加评论提醒
 *   4. 无差异时还原被刷新的时间戳报告文件，保持工作树干净
 *
 * 用法：node scripts/feishu-sync-task.mjs
 * 依赖：本机有 lark-cli（用户身份已授权，PATH 或 ~/.lark-cli/bin/）与 git credential（github.com）
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'gudecard/Gudecard-Support';
const REPORT = path.join(ROOT, 'release', 'feishu-sync-report.json');
const LOG_DIR = path.join(ROOT, '.migration', 'logs');
const D = new Date();
const pad = (n) => String(n).padStart(2, '0');
const DATE = `${D.getFullYear()}-${pad(D.getMonth() + 1)}-${pad(D.getDate())}`;
const LOG_FILE = path.join(LOG_DIR, `feishu-sync-${DATE}.log`);

function log(line) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
  fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${line}\n`, 'utf8');
}

function findLarkDir() {
  const cands = [];
  if (process.env.LARK_CLI) cands.push(path.dirname(process.env.LARK_CLI));
  try {
    const w = execFileSync(process.platform === 'win32' ? 'where' : 'which', ['lark-cli'], { encoding: 'utf8' });
    for (const l of w.split(/\r?\n/)) if (l.trim()) cands.push(path.dirname(l.trim()));
  } catch {}
  const home = os.homedir();
  cands.push(path.join(home, '.lark-cli', 'bin'));
  cands.push(path.join(home, '.local', 'bin'));
  cands.push('/usr/local/bin');
  const exe = process.platform === 'win32' ? 'lark-cli.exe' : 'lark-cli';
  for (const d of cands) if (fs.existsSync(path.join(d, exe))) return d;
  return null;
}

function getGithubToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    const out = execFileSync('git', ['credential', 'fill'], {
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf8',
      cwd: ROOT,
      timeout: 15000,
    });
    const k = 'pass' + 'word=';
    const line = out.split(/\r?\n/).find((l) => l.startsWith(k));
    return line ? line.slice(k.length).trim() : null;
  } catch {
    return null;
  }
}

async function gh(method, p, body) {
  const token = getGithubToken();
  if (!token) throw new Error('无 GitHub 凭据（git credential 为空）');
  const r = await fetch('https://api.github.com' + p, {
    method,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'gudecard-sync-task',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let j = null;
  try { j = JSON.parse(text); } catch {}
  if (!r.ok) throw new Error(`GitHub API ${method} ${p} → ${r.status} ${text.slice(0, 200)}`);
  return j;
}

async function notifyIssue(report, tail) {
  const changed = report.changed || 0;
  const added = (report.newDocs || []).length;
  const failed = (report.failed || []).length;
  const summary = [
    `- 检查：${report.checked} 篇，一致 ${report.ok}，有差异 ${changed}，区块已展开 ${report.expanded || 0}，需新增 ${added}，抓取失败 ${failed}`,
    report.changedKeys?.length ? `- 有差异：${report.changedKeys.map((k) => '`' + k + '`').join('、')}` : '',
    added ? `- 需新增：${(report.newDocs || []).map((k) => '`' + k + '`').join('、')}` : '',
    failed ? `- 抓取失败：${(report.failed || []).map((f) => '`' + (f.key || '?') + '` ' + (f.msg || '')).join('；')}` : '',
    '',
    '处理方式（见 RELEASING.md）：',
    '1. `node scripts/sync-from-feishu.mjs --apply` 抓取最新原文缓存到 `.migration/`',
    '2. `node scripts/convert-from-feishu.mjs .migration docs --only=<key>` 生成/更新 GitHub 中文文档',
    '3. 补齐英文 `docs/en`、重链到 stable Release（`node scripts/release.mjs relink`），跑九道校验后提交推送',
    '',
    '<details><summary>本次巡检日志（末尾）</summary>',
    '',
    '```',
    tail.slice(-4000),
    '```',
    '',
    '</details>',
    '',
    `> 自动巡检任务：Gudecard-Feishu-Sync · ${new Date().toISOString()}`,
  ].filter(Boolean).join('\n');

  const q = encodeURIComponent(`repo:${REPO} is:issue is:open "飞书双源巡检" in:title`);
  const sr = await gh('GET', `/search/issues?q=${q}&per_page=5`);
  const existing = (sr.items || [])[0];
  if (existing) {
    await gh('POST', `/repos/${REPO}/issues/${existing.number}/comments`, { body: summary });
    return `已在 Issue #${existing.number} 追加评论`;
  }
  const title = `飞书双源巡检：飞书侧有 ${changed + added} 篇更新待同步到 GitHub（${DATE}）`;
  const created = await gh('POST', `/repos/${REPO}/issues`, { title, body: summary });
  return `已新建 Issue #${created.number}`;
}

(async () => {
  const started = new Date();
  log(`==== 开始巡检（${ROOT}）====`);
  const larkDir = findLarkDir();
  if (!larkDir) {
    log('✗ 未找到 lark-cli：请安装 @larksuite/cli 或复制到 ~/.lark-cli/bin/');
    console.error('未找到 lark-cli');
    process.exit(2);
  }
  const env = {
    ...process.env,
    PATH: larkDir + path.delimiter + (process.env.PATH || ''),
    LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
    LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
  };
  const res = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-from-feishu.mjs'), '--apply'], {
    cwd: ROOT,
    env,
    encoding: 'utf8',
    timeout: 20 * 60 * 1000,
    maxBuffer: 32 * 1024 * 1024,
  });
  const out = (res.stdout || '') + (res.stderr || '');
  log(out.trim());
  log(`sync exit=${res.status} signal=${res.signal || ''} 耗时=${((Date.now() - started.getTime()) / 1000).toFixed(1)}s`);

  let report = null;
  try { report = JSON.parse(fs.readFileSync(REPORT, 'utf8')); } catch {}
  if (!report) {
    log('✗ 未读到 release/feishu-sync-report.json');
    console.error('未读到巡检报告，详见 ' + LOG_FILE);
    process.exit(1);
  }
  const changed = report.changed || 0;
  const added = (report.newDocs || []).length;
  const failed = (report.failed || []).length;
  const drift = changed + added + failed > 0;
  log(`结果：checked=${report.checked} ok=${report.ok} changed=${changed} expanded=${report.expanded || 0} newDocs=${added} failed=${failed} → ${drift ? '有差异' : '无差异'}`);

  if (drift) {
    try {
      const msg = await notifyIssue(report, out);
      log('通知：' + msg);
    } catch (e) {
      log('⚠ 通知失败（不影响巡检结果）：' + (e.message || e));
    }
  } else {
    // 无差异：还原仅时间戳变化的报告文件，保持工作树干净
    try {
      execFileSync('git', ['checkout', '--', 'release/feishu-sync-report.json'], { cwd: ROOT, stdio: 'ignore' });
    } catch {}
  }
  console.log(`巡检完成：checked=${report.checked} ok=${report.ok} changed=${changed} newDocs=${added} failed=${failed}${drift ? '（已提醒）' : ''}`);
  process.exit(res.status === 0 ? 0 : 1);
})();
