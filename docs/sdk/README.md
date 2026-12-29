---
id: sdk/README
title: SDK 文档目录约定（预留）
series: sdk
model: SDK
type: index
version: v1.0
applies_to: []
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
---

# SDK 文档目录约定（预留）

本目录用于存放固得卡 **SDK**（打印 SDK、读写器 SDK 等）的说明文档。当前（2026-12-29）尚无正式 SDK 发布，本文件先固化目录结构、命名与联动更新约定，后续 SDK 迭代直接按此落地。

## 一、目录结构

```
docs/sdk/<sdk-name>/
  quickstart.md        # 接入指引：环境准备、引入 SDK、第一段可运行代码
  advanced.md          # 进阶用法：参数、回调、错误处理、批量/并发注意
  reference.md         # API 参考（type: reference）：接口签名、参数表、返回值、示例
  faq.md               # 常见问题（type: faq）
  troubleshooting.md   # 故障排查（type: troubleshooting）
  assets/              # 截图 / 示意图（与 docs 其他目录一致）
docs/en/sdk/<sdk-name>/  # 英文版，与中文目录同构（source_of_truth: github，lang: en，translated_from: sdk/<sdk-name>/<file>.md）
```

- 中文正文的 `source_of_truth` 为 `feishu`（镜像自飞书编辑台）；英文版 `source_of_truth` 为 `github`。
- `series: sdk`，`model` 填 SDK 产品名（如 `PrintSDK`），`applies_to` 填适用机型 / 平台列表。
- 每篇文档 front-matter 仍须包含 `id / title / series / model / type / version / applies_to / last_reviewed / review_cycle / source_of_truth / supersedes` 十一项；`id` 与 `docs/` 下相对路径一致。

## 二、Release 与资产命名

| 通道 | tag 约定 | 状态要求 |
|---|---|---|
| 正式版 Stable | `sdk-<平台>-v<版本>`，如 `sdk-windows-v1.0.0`、`sdk-android-v1.2.0` | `draft=false`、`prerelease=false`，来源必须是飞书云盘正式目录的逐字节镜像 |
| 测试版 Beta | `beta-sdk-<平台>-v<版本>`，如 `beta-sdk-windows-v1.0.0-rc1` | `prerelease=true`、`draft=true`，标题必须以【测试版 BETA·非正式发布】开头 |

- Release 资产名必须为**不含空格/中文的 ASCII 规范名**（如 `Gudecard-SDK-Windows-v1.0.0.zip`），原始文件名与飞书 token 登记在 `release/manifest.json`。
- `release/manifest.json` 的 `channels.stable.releases[]` 中登记 `kind: "sdk"`、`platform`、`version`；资产字段与驱动一致：`name / feishuName / feishuToken / feishuPath / size / sha256 / downloadUrl / releaseTag`。
- `docs/` 与 `README.md` 只允许链接 stable Release；`beta-*` 由 `validate-assets.mjs` 与 `scripts/release.mjs verify` 双闸拦截。

## 三、联动更新流程（SDK 发布新版本时）

1. **飞书发布**：技术负责人在飞书云盘正式目录上传 SDK 安装包/压缩包，并在飞书公开资料索引更新说明（飞书为正式版唯一权威源）。
2. **登记映射**：在 `scripts/stable-mirror-map.cjs` 的 `RELEASES` 新增 `sdk-<平台>-v<版本>` 条目（`kind: 'sdk'`），填 `feishuToken → ASCII 资产名`；若 SDK 文件放在新云盘目录，同时在 `ROOTS` 追加目录 token。
3. **镜像**：`node scripts/release.mjs mirror --tag=sdk-<平台>-v<版本>` → 自动下载到 `.release-cache/stable/`、魔数+SHA256 校验、重建 `release/manifest.json`。
4. **发布**：`node scripts/release.mjs publish --tag=sdk-<平台>-v<版本>` → 创建草稿、上传、校验远端大小后发布（`draft=false, prerelease=false`）。
5. **重链**：`node scripts/release.mjs relink` → 把 `docs/`、`README.md` 里的下载链接按 manifest 对齐到新 stable tag。
6. **同步文档**：飞书变更用 `node scripts/sync-from-feishu.mjs` 巡检（差异可用 `scripts/convert-from-feishu.mjs --only=<key>` 转换），同步更新 `docs/en/sdk/...` 英文版。
7. **过闸**：本地依次跑九道闸（见 `RELEASING.md`），更新 `CHANGELOG.md` 的 `[Unreleased]`，提交 PR 合入 `main`。
8. **官网**：`site/` 当前处于发布锁止（`site/.publish-locked`），未经王总明确批准不得改动或发布。

## 四、SDK 测试版（Beta）规则

- 本地/团队构建的 SDK 预发布包只能登记在 `channels.beta.releases[]` 或 `beta-sdk-*` 草稿 Release，**不得**写入 `README.md`、`docs/` 下载入口或 `gudecard.com/support`。
- 转正路径：内部测试通过 → 交付飞书审核并上传飞书云盘正式目录 → 按第三节生成 stable Release → 文档下载入口切到 stable，beta 记录保留但标记被取代。

## 五、相关文档

- 发布与版本通道总规范：[RELEASING.md](../../RELEASING.md)
- 版本账本：[release/manifest.json](../../release/manifest.json)
- 变更记录：[CHANGELOG.md](../../CHANGELOG.md)