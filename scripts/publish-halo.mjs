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
import os from 'node:os';
import path from 'node:path';

const PAGE = process.env.HALO_PAGE_NAME || '019fa6af-a515-76c8-ac27-a7747d8a1f18';
const HTML_FILE = 'site/support-page.html';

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
