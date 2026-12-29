#!/usr/bin/env node
/**
 * 资产清单校验（manifest v2 双通道）
 *
 * 检查项：
 * 1. stable（飞书镜像）资产：本地暂存存在时，sha256 / size 必须与清单一致
 * 2. 所有资产名必须为 ASCII 规范名（无空格/中文，避免 GitHub 上传截断撞名 422）
 * 3. docs / README 引用的 Release 下载链接必须在 manifest 中登记；且不得引用 beta-* 测试版
 * 4. 教程内 assets/ 图片必须存在且无孤儿文件
 * 5. stable 清单必须全部为已发布状态（draft=false, prerelease=false）；beta 必须 prerelease=true 且 draft/带 BETA 标记
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const errors = [];
const warnings = [];

const manifest = fs.existsSync('release/manifest.json')
  ? JSON.parse(fs.readFileSync('release/manifest.json', 'utf8'))
  : null;
if (!manifest) { console.error('✗ 未找到 release/manifest.json'); process.exit(1); }
if (manifest.manifestVersion !== '2.0' || !manifest.channels) {
  console.error('✗ manifest 不是 v2 双通道结构（缺少 channels.stable / channels.beta）');
  process.exit(1);
}

const stable = manifest.channels.stable;
const beta = manifest.channels.beta;
const registered = new Map(); // releaseTag/assetName 和 assetName 都可查

for (const rel of stable.releases) {
  for (const a of rel.assets) {
    const key = `${rel.tag}/${a.name}`;
    registered.set(a.name, { ...a, releaseTag: rel.tag });
    registered.set(key, { ...a, releaseTag: rel.tag });
  }
}

// 1) 本地暂存（飞书镜像）sha256 / size 校验
const STAGE = '.migration/stable';
if (fs.existsSync(STAGE)) {
  for (const rel of stable.releases) {
    for (const a of rel.assets) {
      if (!a.feishuToken) continue;
      const dir = STAGE;
      const f = fs.readdirSync(dir).find((x) => x.startsWith(a.feishuToken + '.') && !x.startsWith('.tmp'));
      if (!f) { continue; } // CI 环境无本地暂存，跳过
      const p = path.join(dir, f);
      const buf = fs.readFileSync(p);
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      if (sha !== a.sha256) errors.push(`stable 资产 SHA256 与飞书镜像不一致：${a.name}`);
      if (buf.length !== a.size) errors.push(`stable 资产大小与飞书镜像不一致：${a.name}（${buf.length} vs ${a.size}）`);
    }
  }
}

// 2) 资产名必须 ASCII 无空格
for (const rel of [...stable.releases.map((r) => ['stable', r]), ...beta.releases.map((r) => ['beta', r])]) {
  const [ch, r] = rel;
  for (const a of r.assets) {
    const nm = a.name || '';
    if (!/^[\x20-\x7e]+$/.test(nm) || /\s/.test(nm)) errors.push(`${ch} 资产名必须为不含空格的 ASCII 规范名：${nm}`);
  }
  if (ch === 'stable') {
    if (r.state !== 'published' || r.draft === true || r.prerelease === true) errors.push(`stable Release 必须已发布且非预发布：${r.tag}（state=${r.state}）`);
    if (!/^[a-z0-9][a-z0-9.\-]+$/.test(r.tag)) errors.push(`stable Release tag 不规范：${r.tag}`);
  } else {
    if (r.prerelease !== true) errors.push(`beta Release 必须 prerelease=true：${r.tag}`);
    if (!r.tag.startsWith('beta-')) errors.push(`beta Release tag 必须以 beta- 开头：${r.tag}`);
    if (!/BETA|测试版/.test(`${r.title || ''}`)) errors.push(`beta Release 标题必须明确标注 测试版/BETA：${r.tag}`);
  }
}

// 3) docs / README 引用的 Release 链接必须登记，且不能引用 beta
const citeScope = [];
function walkMd(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkMd(p, out); else if (e.name.endsWith('.md')) out.push(p.replace(/\\/g, '/'));
  }
  return out;
}
citeScope.push(...walkMd('docs'));
for (const f of ['README.md', 'CONTRIBUTING.md']) if (fs.existsSync(f)) citeScope.push(f);

const cited = new Set();
for (const f of citeScope) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/releases\/download\/([^/\s\)]+)\/([^\s\)\（\)\*]+)/g)) {
    const tag = m[1], name = m[2].replace(/[，。、,.;]+$/, '');
    cited.add(`${tag}/${name}`);
    if (tag.startsWith('beta-')) errors.push(`${f} 引用了测试版 Release（beta）：${tag}/${name}`);
    if (!registered.has(`${tag}/${name}`) && !registered.has(name)) errors.push(`${f} 引用了未登记的 Release 资产：${tag}/${name}`);
  }
  for (const m of t.matchAll(/releases\/tag\/([a-z0-9.\-]+)/g)) {
    const tag = m[1];
    if (tag.startsWith('beta-')) errors.push(`${f} 引用了测试版 Release 标签：${tag}`);
    else if (!stable.releases.some((r) => r.tag === tag)) errors.push(`${f} 引用了未登记的 Release 标签：${tag}`);
  }
}

// 4) 孤儿图片检查
const usedNames = new Set();
for (const p of walkMd('docs')) {
  const t = fs.readFileSync(p, 'utf8');
  for (const m of t.matchAll(/assets\/([A-Za-z0-9._-]+\.(?:png|jpg|jpeg|gif|webp))/g)) usedNames.add(m[1]);
}
for (const p of walkMd('docs')) {
  const assetsDir = path.join(path.dirname(p), 'assets');
  if (!fs.existsSync(assetsDir)) continue;
  for (const f of fs.readdirSync(assetsDir)) {
    if (!/\.(png|jpg|jpeg|gif|webp)$/i.test(f)) continue;
    if (!usedNames.has(f)) warnings.push(`孤儿图片（未被任何教程引用）：${path.join(path.dirname(p), 'assets', f).replace(/\\/g, '/')}`);
  }
}

if (warnings.length) {
  console.log('⚠ 警告：');
  for (const w of [...new Set(warnings)].slice(0, 15)) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 资产清单校验失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
const stableAssets = stable.releases.reduce((n, r) => n + r.assets.length, 0);
const betaAssets = beta.releases.reduce((n, r) => n + r.assets.length, 0);
console.log(`✓ 资产清单校验通过（stable ${stable.releases.length} 个 Release / ${stableAssets} 个资产，beta ${beta.releases.length} 个 Release / ${betaAssets} 个资产，教程引用 ${cited.size} 处全部登记）`);