#!/usr/bin/env node
/**
 * 校验闸 ②：口径与红线扫描
 *
 * 规则来自《技术红线与合规基线》《版本与命名规则》与品牌信息骨架：
 * - 终身质保 → 禁止（终身售后 = 服务，分版本质保 = 条款）
 * - 全球顶尖 / 全球领先 → 禁止对外自称（北极星目标是内部方向）
 * - 终身包修 / 永久不坏 / 永不卡纸 等绝对化承诺 → 禁止
 * - 数字必须带出处或基准日期（警告级，人工确认）
 * - 竞品点名 → 警告级
 */
import fs from 'node:fs';
import path from 'node:path';

const BANNED = [
  { re: /终身质保/g, msg: '禁止"终身质保"：终身售后 = 服务，分版本质保 = 条款' },
  { re: /全球领先|全球顶尖|世界第一|全球第一|行业第一/g, msg: '禁止对外自称"全球顶尖/全球领先"：这是内部方向，不是对外宣称' },
  { re: /永不卡纸|永不断纸|永不卡死|永久不坏|终身包修/g, msg: '禁止绝对化承诺：打印原理不可逆，不得承诺"永不卡纸"等' },
];

const WARN = [
  { re: /爱普生|斑马|Zebra|理光|Ricoh|evolis|Evolis|东芝|Toshiba|海德堡|Heidelberg|Xerox|sharp|SRP|HiTi/g,
    msg: '疑似点名竞品：不点名竞品，只讲"承诺主体与兑现主体是否同一"的结构（故障排查中作为"设备当前被识别为其他品牌"的客观描述可保留）' },
  { re: /100%|百分百|完全杜绝|绝对无/g, msg: '绝对化表述，需核实后使用' },
];

const errors = [];
const warnings = [];
const files = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git') walk(p); }
    else if (e.name.endsWith('.md')) files.push(p);
  }
}
walk('docs');
walk('.');

const seen = new Set();
for (const file of files) {
  const rel = file.replace(/\\/g, '/');
  if (seen.has(rel) || rel.startsWith('.migration/')) continue;
  seen.add(rel);

  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    // 判定是否为"规则声明语境"——即这句话本身在讲禁止/要求，而非实际使用违禁表述
    const isRuleContext =
      /禁止|严禁|不得|红线|不可|不能|不要|避免|不使用|只适用|不适用/.test(line) ||
      /没有["“]|不得出现|不可写|不要写|禁止写|须避免|不写["“]|已删|须改/.test(line) ||
      /^\s*[-*]\s*\[ \]/.test(line) ||          // 自检清单项
      /^\s*[-*]\s*\d+\./.test(line) ||            // 编号规则项
      /^\s*>/.test(line);                        // 引用块中的规则声明
    for (const b of BANNED) {
      if (b.re.test(line) && !isRuleContext) {
        errors.push(`${rel}:${i + 1}  ${b.msg}\n    → ${line.trim().slice(0, 90)}`);
      }
    }
    for (const w of WARN) {
      if (w.re.test(line) && !isRuleContext) {
        warnings.push(`${rel}:${i + 1}  ${w.msg}\n    → ${line.trim().slice(0, 90)}`);
      }
    }
  });
}

if (warnings.length) {
  console.log('⚠ 口径警告（需人工确认，不阻断）：');
  for (const w of warnings) console.log(`  ${w}`);
  console.log('');
}
if (errors.length) {
  console.error('✗ 口径校验失败：');
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ 口径校验通过（扫描 ${seen.size} 个文件，${warnings.length} 条警告）`);
