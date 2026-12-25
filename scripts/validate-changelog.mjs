#!/usr/bin/env node
/**
 * 校验闸 ⑤：变更留痕
 *
 * 规则：本次 PR 必须改动 CHANGELOG.md 且新增至少一条 Unreleased 条目。
 * 目的：读者能看懂"我看的教程改了什么"。
 */
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const errors = [];

function gitChangedFiles() {
  try {
    const base = process.env.BASE_REF || 'origin/main';
    const out = execSync(`git diff --name-only ${base}...HEAD`, { encoding: 'utf8' });
    return out.split('\n').map((s) => s.trim()).filter(Boolean);
  } catch {
    try {
      const out = execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf8' });
      return out.split('\n').map((s) => s.trim()).filter(Boolean);
    } catch {
      return null;
    }
  }
}

const changed = gitChangedFiles();

if (changed === null) {
  console.log('ℹ 无法确定变更范围（无 git 上下文），跳过变更留痕校验');
  process.exit(0);
}

const changelogChanged = changed.some((f) => f === 'CHANGELOG.md');
const contentChanged = changed.some((f) => f.startsWith('docs/'));

if (!contentChanged) {
  console.log('ℹ 本次未改动 docs/ 内容，跳过变更留痕校验');
  process.exit(0);
}

if (!changelogChanged) {
  errors.push('本次改动了 docs/ 内容，但 CHANGELOG.md 未同步修改 —— 变更必须留痕');
} else {
  // 检查 Unreleased 段是否有实质新增条目
  const cl = fs.readFileSync('CHANGELOG.md', 'utf8');
  const m = cl.match(/##\s*\[Unreleased\]([\s\S]*?)(?=\n##\s|$)/);
  if (!m) {
    errors.push('CHANGELOG.md 缺少 [Unreleased] 段');
  } else {
    const section = m[1];
    const entries = section.split('\n').filter((l) => /^\s*[-*]\s+\S/.test(l) || /^\s*###\s/.test(l));
    const hasRealEntry = entries.some((l) => /^\s*[-*]\s+\S/.test(l));
    if (!hasRealEntry) {
      errors.push('CHANGELOG.md 的 [Unreleased] 段没有实质条目（需写读者视角的影响，不写 "update docs"）');
    } else {
      const vague = entries.filter((l) => /^\s*[-*]\s+\S/.test(l) && /^[-*\s]*(update|更新|修改|fix|调整|update docs)/i.test(l));
      if (vague.length) {
        errors.push(`CHANGELOG.md 条目过于笼统，须写明读者影响：${vague[0].trim()}`);
      }
    }
  }
}

if (errors.length) {
  console.error('✗ 变更留痕校验失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ 变更留痕校验通过（变更文件 ${changed.length} 个）`);
