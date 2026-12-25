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
const result = {
  changed: String(changed),
  previousHash: state.lastHtmlHash || null,
  currentHash: hash,
  lastSyncedAt: state.lastSyncedAt || null,
};

/**
 * 写入 GitHub Actions step output
 * ⚠️ 不写这一段的话，steps.diff.outputs.changed 永远为空，
 *    下游的 `if: steps.diff.outputs.changed == 'true'` 永远为假 —— 发布会静默跳过。
 */
const outputPath = process.env.GITHUB_OUTPUT;
if (outputPath) {
  fs.appendFileSync(outputPath, `changed=${result.changed}\n`);
  fs.appendFileSync(outputPath, `currentHash=${result.currentHash}\n`);
  if (result.previousHash) fs.appendFileSync(outputPath, `previousHash=${result.previousHash}\n`);
}

console.log(JSON.stringify(result));
