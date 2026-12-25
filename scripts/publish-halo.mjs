#!/usr/bin/env node
/**
 * 发布到 Halo：通过 MCP 通道更新 /support 单页并发布
 *
 * 通道说明（2026-12-24 实测）：
 * - Halo MCP 端点 http://192.168.1.201:8090/mcp 与 https://gudecard.com/mcp 均可用
 * - REST API + 同一令牌返回 401（令牌仅对 MCP 端点有效），故走 MCP
 * - 公网端点可用 → GitHub Actions 托管 runner 可直接发布，无需自托管 runner
 *
 * 凭据来源（优先级）：
 * 1. 环境变量 HALO_MCP_URL / HALO_MCP_TOKEN（CI Secrets）
 * 2. 本机 ~/.workbuddy/mcp.json（本地发布任务；令牌运行时读取，绝不打印）
 *
 * ⚠️ 安全约束：在 CI 环境（检测到 GITHUB_ACTIONS 或 CI=true）下，
 *    若 Secrets 未配置则**直接失败**，绝不回退读取本机配置。
 *    否则 CI runner 会在无声中依赖某台开发机的本地凭据 —— 不可接受的风险。
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';

const PAGE = process.env.HALO_PAGE_NAME || '019fa6af-a515-76c8-ac27-a7747d8a1f18';
const HTML_FILE = 'site/support-page.html';

/**
 * ★ 官网发布锁止闸 ★
 *
 * 2026-12-25 王总指示：GitHub 侧未彻底跑通前，不要动官网。
 * 因此在锁止解除前，脚本**拒绝任何发布动作**，除非显式设置：
 *   PUBLISH_TO_SITE=PUBLISH-TO-SITE
 * 这道闸在 CI 与本机都生效 —— 光配置 Secrets 不足以解锁，必须有人明确表态。
 */
const LOCK_FILE = 'site/.publish-locked';
const CONFIRM_ENV = 'PUBLISH_TO_SITE';
const CONFIRM_WORD = 'PUBLISH-TO-SITE';

function assertPublishAllowed() {
  const lockedByFile = fs.existsSync(LOCK_FILE);
  const lockedByEnv = process.env[CONFIRM_ENV] !== CONFIRM_WORD;
  if (lockedByFile || lockedByEnv) {
    console.error('✗ 官网发布处于锁止状态，已拒绝发布。');
    if (lockedByFile) {
      console.error(`  原因：存在锁止标记文件 ${LOCK_FILE}`);
    }
    if (lockedByEnv) {
      console.error(`  原因：未提供发布确认词（环境变量 ${CONFIRM_ENV}=${CONFIRM_WORD}）`);
    }
    console.error('  当前官网取数源仍为飞书版（site/sync-state.json → siteSource=feishu）。');
    console.error('  解除锁止需同时满足：');
    console.error('    ① GitHub 内容完整（正文 + 图片 + 视频全部落地并校验通过）');
    console.error('    ② 飞书权限打通，双源巡检连续 7 天零差异');
    console.error('    ③ 王总明确同意切源（先单分区试点 → 观察 48 小时 → 再全量）');
    console.error('    ④ Actions Secrets 配置完成并验证');
    console.error('  解除方式：删除 site/.publish-locked 并设置确认词环境变量。');
    process.exit(1);
  }
}

/**
 * 内容闸：发布前必须核对「本地待发布内容」与「官网线上实际内容」
 *
 * ⚠️ 关键设计：比对基准是**从 Halo 实时读回的线上内容**，不是 state 文件里的 hash。
 *    因为 publish 脚本在发布后会回写 state，若拿 state 作基准就会形成"自我一致"，
 *    闸门永远放行 —— 这是 2026-12-25 实际踩到的坑。
 *
 * 环境变量 PUBLISH_MODE：
 *   - 缺省 / sync-only : 线上已是 GitHub 版时，允许发布 GitHub 版；
 *                        线上仍是飞书版时，**拒绝**发布 GitHub 版（避免擅自切源）
 *   - switch-source    : 显式声明本次是取数源切换（需另行满足锁止解除条件）
 */
function assertContentGate(onlineRaw) {
  const mode = process.env.PUBLISH_MODE || 'sync-only';
  const localRaw = fs.readFileSync(HTML_FILE, 'utf8');

  const localSha = hashOf(localRaw);
  const onlineSha = hashOf(onlineRaw);
  const onlineIsGitHub = onlineRaw.includes('github.com/gudecard/Gudecard-Support');
  const localIsGitHub = localRaw.includes('github.com/gudecard/Gudecard-Support');

  console.log(`  · 本地: ${localSha.slice(0, 16)}…  来源=${localIsGitHub ? 'GitHub' : '飞书'}`);
  console.log(`  · 线上: ${onlineSha.slice(0, 16)}…  来源=${onlineIsGitHub ? 'GitHub' : '飞书'}`);

  if (mode === 'switch-source') {
    console.log('  · 内容闸：switch-source 模式（声明为取数源切换）');
    return;
  }

  if (onlineIsGitHub !== localIsGitHub) {
    console.error('✗ 内容闸：拒绝发布 —— 取数源与官网当前状态不一致。');
    console.error(`   线上取数源 = ${onlineIsGitHub ? 'GitHub' : '飞书'}，本地待发布 = ${localIsGitHub ? 'GitHub' : '飞书'}`);
    console.error('   擅自切源会让官网内容与王总批准的节奏脱节。');
    console.error('   若确为切源操作：先确认切源条件已满足，再设置 PUBLISH_MODE=switch-source 显式声明。');
    process.exit(1);
  }

  console.log('  · 内容闸：通过（取数源与线上一致）');
}

function hashOf(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function loadCreds() {
  const isCI = process.env.GITHUB_ACTIONS === 'true' || process.env.CI === 'true';
  let url = process.env.HALO_MCP_URL;
  let token = process.env.HALO_MCP_TOKEN;

  if ((!url || !token) && isCI) {
    console.error('✗ CI 环境缺少 Halo 凭据。');
    console.error('  请在仓库 Settings → Secrets and variables → Actions 配置：');
    console.error('    HALO_MCP_URL    = https://gudecard.com/mcp');
    console.error('    HALO_MCP_TOKEN  = Bearer hmcp_xxx');
    console.error('    HALO_PAGE_NAME = 019fa6af-a515-76c8-ac27-a7747d8a1f18');
    console.error('  （CI 下不回退读取本机 ~/.workbuddy/mcp.json，避免依赖开发机本地凭据）');
    process.exit(1);
  }

  if (!url || !token) {
    const cfgPath = path.join(os.homedir(), '.workbuddy', 'mcp.json');
    if (fs.existsSync(cfgPath)) {
      try {
        const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
        const halo = cfg?.mcpServers?.halo || {};
        url = url || halo.url;
        token = token || halo.headers?.Authorization;
      } catch (e) {
        console.error(`✗ 读取 ${cfgPath} 失败：${e.message}`);
      }
    }
  }
  if (!url || !token) {
    console.error('✗ 缺少 Halo 凭据：请设置 HALO_MCP_URL 与 HALO_MCP_TOKEN，或确保本机 ~/.workbuddy/mcp.json 可读');
    process.exit(1);
  }
  return { url, token };
}

async function rpc(url, token, payload, sessionId) {
  const headers = {
    Authorization: token,
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  };
  if (sessionId) headers['mcp-session-id'] = sessionId;

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`MCP HTTP ${res.status}: ${await res.text()}`);
  const text = await res.text();
  const sid = res.headers.get('mcp-session-id');
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { /* 可能是 SSE 格式 */ }
  return { data: parsed, raw: text, sessionId: sid };
}

/** 从 MCP 响应中提取文本内容 */
function extractText(res) {
  const src = res?.data ?? res?.raw ?? '';
  if (typeof src === 'object' && src.result?.content) {
    const c = src.result.content.find((x) => x.type === 'text');
    return c?.text ?? '';
  }
  const m = String(src).match(/"text"\s*:\s*"((?:[^"\\]|\\.)*)"/);
  return m ? JSON.parse(`"${m[1]}"`) : String(src);
}

assertPublishAllowed();

const { url, token } = loadCreds();
if (!fs.existsSync(HTML_FILE)) {
  console.error(`✗ 未找到 ${HTML_FILE}`);
  process.exit(1);
}
const raw = fs.readFileSync(HTML_FILE, 'utf8');

try {
  // 建立会话
  const init = await rpc(url, token, {
    jsonrpc: '2.0', id: 1, method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'gudecard-support-publish', version: '1.0' },
    },
  });
  const sid = init.sessionId;
  if (sid) {
    await rpc(url, token, { jsonrpc: '2.0', method: 'notifications/initialized' }, sid);
  }

  // ★ 内容闸：先读回官网线上实际内容，再决定是否允许发布
  const onlineRes = await rpc(url, token, {
    jsonrpc: '2.0', id: 9, method: 'tools/call',
    params: {
      name: 'halo_get_single_page',
      arguments: { name: PAGE, version: 'RELEASE', format: 'RAW' },
    },
  }, sid);
  const onlineRaw = extractText(onlineRes);
  assertContentGate(onlineRaw);

  // 更新页面内容
  const upd = await rpc(url, token, {
    jsonrpc: '2.0', id: 2, method: 'tools/call',
    params: {
      name: 'halo_update_single_page',
      arguments: { name: PAGE, raw, rawType: 'html' },
    },
  }, sid);
  const updText = extractText(upd);
  if (/error|failed/i.test(updText) && !/success|ok/i.test(updText)) {
    throw new Error(`更新页面失败：${updText.slice(0, 300)}`);
  }
  console.log('  ✓ 页面内容已更新');

  // 发布
  const pub = await rpc(url, token, {
    jsonrpc: '2.0', id: 3, method: 'tools/call',
    params: {
      name: 'halo_set_single_page_publish_state',
      arguments: { name: PAGE, publish: true },
    },
  }, sid);
  const pubText = extractText(pub);
  if (/error|failed/i.test(pubText) && !/success|ok/i.test(pubText)) {
    throw new Error(`发布失败：${pubText.slice(0, 300)}`);
  }
  console.log('  ✓ 页面已发布');

  // 回读 RELEASE 快照核对
  const ver = await rpc(url, token, {
    jsonrpc: '2.0', id: 4, method: 'tools/call',
    params: {
      name: 'halo_get_single_page',
      arguments: { name: PAGE, version: 'RELEASE', format: 'RAW' },
    },
  }, sid);
  const verText = extractText(ver);
  const hasMarker = verText.includes('gd-cap') && verText.includes('gd-bleed');
  console.log(`  ${hasMarker ? '✓' : '✗'} RELEASE 快照设计标记${hasMarker ? '存在' : '缺失'}`);

  // 提取快照 ID（回滚锚点）
  const snapM = verText.match(/"releaseSnapshot"\s*:\s*"([^"]+)"/);
  const releaseSnapshot = snapM ? snapM[1] : null;
  const headM = verText.match(/"headSnapshot"\s*:\s*"([^"]+)"/);
  const headSnapshot = headM ? headM[1] : null;
  if (releaseSnapshot) console.log(`  ✓ releaseSnapshot = ${releaseSnapshot}`);
  if (releaseSnapshot && headSnapshot) {
    console.log(`  ${releaseSnapshot === headSnapshot ? '✓' : '✗'} release == head（发布完整）`);
  }

  // 更新状态
  const stateFile = 'site/sync-state.json';
  const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : {};
  const hash = fs.existsSync('site/support-page.sha256')
    ? fs.readFileSync('site/support-page.sha256', 'utf8').trim() : null;
  state.lastHtmlHash = hash;
  state.lastSyncedAt = new Date().toISOString();
  state.lastSourceCommit = process.env.GITHUB_SHA || null;
  if (releaseSnapshot) state.lastReleaseSnapshot = releaseSnapshot;
  if (headSnapshot) state.lastHeadSnapshot = headSnapshot;
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
  console.log('  ✓ 同步状态已更新');

  if (!hasMarker) {
    console.error('✗ RELEASE 快照缺少设计标记，疑似样式被剥离 —— 请人工核查');
    process.exit(1);
  }
  console.log('✓ 发布完成');
} catch (e) {
  console.error(`✗ 发布失败：${e.message}`);
  console.error('  不推送半成品：状态文件保持不变，下次仍会重试');
  process.exit(1);
}
