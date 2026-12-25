#!/usr/bin/env node
/**
 * 差异检测：无变化则不发布
 *
 * 沿用既有 support-sync-state.json 的 lastHtmlHash 机制：
 * 生成的 HTML 与上次发布内容一致 → 输出 changed=false，跳过发布。
 */
import fs from 'node:fs';

const STATE_FILE = 'site/sync-state.json';
const HASH_FILE = 'site/support-page.sha256';

const state = fs.existsSync(STATE_FILE)
  ? JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
  : {};
const hash = fs.existsSync(HASH_FILE)
  ? fs.readFileSync(HASH_FILE, 'utf8').trim()
  : null;

if (!hash) {
  console.error('✗ 缺少 site/support-page.sha256，无法做差异检测');
  process.exit(1);
}

const changed = state.lastHtmlHash !== hash;
console.log(JSON.stringify({
  changed: String(changed),
  previousHash: state.lastHtmlHash || null,
  currentHash: hash,
  lastSyncedAt: state.lastSyncedAt || null,
}));
