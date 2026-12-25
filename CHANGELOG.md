# Changelog

本文件记录**面向读者的内容变更**——客户能感知到的教程改动。

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

---

## [Unreleased]

### Added
- **教程正文全量迁入**：GXM（XR260D_K / GS200_PRO / MC660）、EPA（APTEO / EPX200 / EPX300 / AGILIA）、通用支持共 20 篇教程正文迁入本仓库，正文 946 行 / 121,885 字符
- **公共区块内容内联**：32 处跨机型复用的公共区块（安装软件 / 制作模板 / 注意事项 / 维护清洁 / 版本确认）已全部展开，零占位残留
- **使用规范正文迁入**：卡片质量与打印规范（官网第 04 分区同源），5 条规范完整保留
- **CI 六道闸全部落地**：`scripts/` 下 11 个脚本（结构 / 口径 / 敏感信息 / 链接 / 变更留痕 / 生成 / 渲染 / 差异检测 / 发布 / 上线抽查 / 飞书转换），已通过注入测试验证拦截能力
- **官网生成层**：由 `docs/` 确定性生成 `site/support-page.html`，零飞书外链、24 条 GitHub 链接、四个分区锚点齐全

### Changed
- **链接目标**：全部教程链接由飞书 wiki 改为 GitHub 仓库路径 —— **海外客户点开教程不再撞登录墙**
- **驱动下载**：8 处驱动下载链接由飞书云盘改为 GitHub Release（`driver-v1.0.1`）—— 驱动下载零登录可达
- **飞书专有标签清零**：96 处 `fragment`、63 处 `img`、14 处 `readonly-block` 等残留标签已全部清理
- 仓库归属由 `Dalaowang66` 变更为 `gudecard`，全部引用已同步更新

### Added
- **驱动 Release 已就绪**：GXM 90.2MB / EPA 214.7MB / Cleanup 348KB 三个资产已上传 GitHub Release（`driver-v1.0.1`，305.2MB），SHA256 经逐文件重算与构建期 manifest 比对**3/3 一致**；Release 为草稿态，待发布放行
- **发布资产清单**：`release/manifest.json` 补齐真实 size / SHA256 / 下载地址，并区分「安装器外壳未签名」与「内部原厂驱动已签名」
- **飞书双源巡检**：`scripts/sync-from-feishu.mjs` 落地 D1 机制 —— 抓取 20 篇飞书原文与仓库做归一化指纹比对，当前 **一致 12 + 区块已展开 8 = 20，零真实差异、零失败**
- **驱动链接固化脚本**：`scripts/relink-driver-downloads.mjs`，转换后可重复执行，避免手工漏改

### Pending
- 255 张教程图片与 44 个教学视频待迁移（需打通飞书 `drive:file:download` 权限，详见 [MIGRATION-STATUS.md](MIGRATION-STATUS.md)）
- 官网尚未切换取数源（须先完成单分区试点）
- Release 草稿待放行；Actions Secrets 待配置（`HALO_MCP_URL` / `HALO_MCP_TOKEN` / `HALO_PAGE_NAME`）

## [site-2026-12-25T11-20] - 2026-12-25

### Fixed
- **官网已回滚至原状**：经王总指示「GitHub 没搞好之前不要动官网」，support 页已恢复为飞书版
  - 回滚源：`support-page-synced.html`，SHA256 `e45390f0…` 与线上旧记录**逐字节一致**
  - 回滚后核对：设计标记 gd-cap=28 / gd-bleed=10 / gd-index=30 / gd-tips-panel=3 **与原版完全一致**
  - 外链分布回到原状：**33 条飞书链接 / 0 条 GitHub 链接**
  - 当前线上 hash `fe39b136…`，来源=飞书

### Added
- **官网发布锁止闸**（`site/.publish-locked` + `assertPublishAllowed()`）
  - Publish Site 工作流取消 push / schedule 自动触发，改为**仅手动触发 + 确认词闸**
  - 发布脚本在锁止状态下**直接拒绝**，并列出解除条件
- **内容闸**（`assertContentGate()`）：发布前实时读回官网线上内容做比对，
  取数源与线上一致才允许发布；擅自切源会被拦下
  - ⚠️ 关键设计：比对基准是 **Halo 实时读回的线上内容**，不是 state 文件里的 hash
    （若以 state 为基准，发布后回写 state 会形成"自我一致"，闸门永远放行 —— 此坑已实际踩过并修正）

### Changed
- `site/sync-state.json` 回写为回滚后真实值，并新增 `siteSource: feishu` / `siteLocked: true` 标记

---


每次官网 `gudecard.com/support` 发布对应一个 Git tag：`site-YYYY-MM-DDTHH-mm`。

| Tag | 日期 | 内容 |
|---|---|---|
| `site-2026-12-25T11-20` | 2026-12-25 | **回滚**：经王总指示恢复为飞书版原状（33 飞书 / 0 GitHub），并加装发布锁止闸 + 内容闸 |
| ~~`site-2026-12-25T11-11`~~ | 2026-12-25 | （已回滚）曾试切源至 GitHub：24 条 GitHub 链接、登录墙消除 |

---

## 维护规则

1. 每次合并到 `main` 必须在本文件留一条，未留痕的 PR 会被 CI 拒绝。
2. 条目写**读者视角的影响**，不写 `update docs`。
3. 涉及口径变化的条目须标注依据来源（工单号 / 技术复核单 / 官方通知）。
4. 内容版本遵循 `v1.x`：定稿前不升 `2.x`。
