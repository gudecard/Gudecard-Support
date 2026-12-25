# Changelog

本文件记录**面向读者的内容变更**——客户能感知到的教程改动。

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

---

## [Unreleased]

### Added
- **教程图片全部落地**：255 张操作截图从飞书迁入本仓库，**255/255 成功、零失败**
  - 格式：213 PNG + 42 JPG，总计 125.6 MB，按机型分目录存放（`docs/<机型>/assets/`）
  - 扩展名由**文件头魔数**判定（`detect-filetype.mjs`），非按飞书原始名
  - 教程内 255 处图片链接已补全真实扩展名，浏览器可直接渲染
- **教学视频全部托管**：26 个视频（1,194 MB）上传至 `tutorials-v1.0` Release
  - 6 个原版超 100MB（GitHub 单文件上限）→ 改用飞书 `mp4_1080p` 转码版，省 50~61% 体积
  - 资产名全部改为规范 ASCII（GitHub 不支持中文资产名，会截断成残缺名导致撞名 422）
- **GoodCard Studio 软件包托管**：7 个自有资产（133 MB）上传至 `software-v2.0.6.4` Release
  - 含主程序中英文版、使用教程视频、用户手册、数据转移指南、数据库模板
  - ⚠️ 2 个微软官方组件（.NET Framework 4 / Access Database Engine）**不转存**，
    改为提供官方下载源 —— 依 Microsoft 许可条款，第三方安装包不由固得卡分发
- **XR260D_K 故障代码对照表**：184 个错误码完整迁入（英/中对照 + 处理建议）
  - 适用范围：XR260D & 360K 系列、XR160 & XR160 PRO、MC300 / MC600 系列、MK2 平台
  - 全球客户最需要的检索型资料，此前完全锁在登录墙后的飞书里

### Changed
- **飞书外链清零**：教程内 **26 → 0** 条飞书链接全部改写
  - 14 处跨文档引用 → 仓库内相对链接（零登录可达）
  - 44 处视频 → `tutorials-v1.0` Release 直链
  - 8 处驱动 → `driver-v1.0.1` Release 直链
  - 8 处软件包 → `software-v2.0.6.4` Release 直链 + 微软官方源
  - **至此教程内容全部零登录可达**

### Fixed
- 敏感信息扫描误报：CHANGELOG 里描述"会读取 mcp.json"这句本身命中规则 → 文档放行、代码严格
- 视频资产名中文被 GitHub 截断致撞名（422 already_exists）→ 全部改规范 ASCII

### Added（工具链）
- `migrate-assets.mjs` / `download-videos.mjs` / `refetch-oversize-videos.mjs`
- `migrate-software.mjs` / `rename-video-assets.mjs` / `relink-internal-references.mjs`
- `relink-software-downloads.mjs` / `fix-asset-links.mjs` / `detect-filetype.mjs`
- `build-error-codes.mjs`

### Pending
- 官网仍未切换取数源（**锁止中**，须王总批准）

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
