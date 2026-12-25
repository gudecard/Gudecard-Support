#!/usr/bin/env node
/**
 * 校验闸 ③：敏感信息扫描
 *
 * 仓库为 public，以下内容绝不可入库：
 * - 凭据：Bearer / hmcp_ / api_key / password / token / secret
 * - 内网地址与私有端点
 * - 个人联系方式（邮箱、手机号）
 * - 未脱敏的客户信息线索（订单号、客户名）
 */
import fs from 'node:fs';
import path from 'node:path';

const RULES = [
  { re: /Bearer\s+[A-Za-z0-9._\-]{16,}/g, msg: '疑似 Bearer 令牌' },
  { re: /hmcp_[A-Za-z0-9]{16,}/g, msg: 'Halo MCP 令牌（最高危：泄露即可改官网）' },
  { re: /(api[_-]?key|apikey|access[_-]?token|client[_-]?secret|private[_-]?key)["'\s:=]+[A-Za-z0-9._\-]{16,}/gi, msg: '疑似密钥' },
  { re: /(password|passwd|pwd)["'\s:=]+[^\s"']{6,}/gi, msg: '疑似密码' },
  { re: /\b192\.168\.\d{1,3}\.\d{1,3}\b/g, msg: '内网地址', allowIp: true },
  { re: /\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, msg: '内网地址', allowIp: true },
  { re: /mcp\.json/g, msg: 'MCP 配置文件路径（可能含令牌）', skipInScripts: true, skipInDocs: true },
  { re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, msg: '邮箱地址（对外文档用官方渠道，勿留个人邮箱）' },
  { re: /\b1[3-9]\d{9}\b/g, msg: '疑似手机号' },
];

// 允许的例外：这些是公开的官方联系方式与示例
const ALLOW = [
  /020-38207273/,                       // 官方售后电话
  /github\.com\/gudecard/,              // 仓库自身链接
  /gudecard\.feishu\.cn/,               // 飞书域（后续迁走）
  /gudecard\.com/,                      // 官网
];

/** 内网 IP 的正当语境：打印机网络配置教程中的示例地址 */
function isLegitIpContext(line) {
  return /打印机|端口|TCP|IP|网络|设置|示例|默认|地址|配置/.test(line);
}

const errors = [];
const warnings = [];
const files = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['.git', 'node_modules', '.migration'].includes(e.name)) continue;
      walk(p);
    } else files.push(p);
  }
}
walk('.');

for (const file of files) {
  const rel = file.replace(/\\/g, '/');
  const ext = path.extname(file);
  // 只扫文本类；二进制跳过
  if (!['.md', '.yml', '.yaml', '.json', '.mjs', '.js', '.txt', ''].includes(ext)) continue;

  const content = fs.readFileSync(file, 'utf8');
  // .gitignore / .gitattributes 中的模式声明本身就是防护规则，不应被扫描命中
  const isRuleFile = /^\.(gitignore|gitattributes)$/.test(rel);
  content.split(/\r?\n/).forEach((line, i) => {
    if (isRuleFile) return;
    if (ALLOW.some((a) => a.test(line))) return;
    for (const r of RULES) {
      const m = line.match(r.re);
      if (!m) continue;
      // 脚本自身引用配置路径是正常实现，不算泄露
      if (r.skipInScripts && rel.startsWith('scripts/')) continue;
      // 文档里描述该路径是正常叙述，不算泄露（真正的风险是文件里含令牌值）
      if (r.skipInDocs && /\.(md|yml|yaml)$/.test(rel)) continue;
      // 内网 IP 在打印机网络配置语境下属于教程正常内容，降级为警告
      if (r.allowIp && isLegitIpContext(line)) {
        warnings.push(`${rel}:${i + 1}  ${r.msg}（教程中的打印机 IP 示例，已放行）`);
        continue;
      }
      errors.push(`${rel}:${i + 1}  ${r.msg}\n    → ${line.trim().slice(0, 90)}`);
    }
  });
}

if (warnings.length) {
  console.log('⚠ 敏感信息警告：');
  for (const w of warnings) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 敏感信息扫描失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ 敏感信息扫描通过（扫描 ${files.length} 个文件，${warnings.length} 条警告）`);
