# 迁移状态台账

> 本文件跟踪飞书技术支持中心 ↔ GitHub `gudecard/Gudecard-Support` 的双源同步与双通道发布状态。
> 最后更新：2026-12-29

---

## 一、总体进度

| 项 | 数量 | 状态 |
|---|---|---|
| 中文内容文档（教程 + FAQ + 故障排查 + 规范） | 29 篇（+ 3 篇系列索引 + SDK 目录约定） | ✅ 全部迁入 `docs/`，`source_of_truth: feishu`（镜像自飞书） |
| 英文文档 `docs/en/` | 32 篇（29 篇正文 + 3 篇系列索引） | ✅ 与中文内容文档一一对应，`validate-en` 0 错误 0 警告 |
| 图片资源 | 302 张（156.1 MB） | ✅ 全部落地 `docs/<series>/<model>/assets/`，孤儿图片 0 警告待复核 |
| 教学视频 | 26 个（1,194 MB） | ✅ 托管于 `tutorials-v1.0`（stable，draft=false / prerelease=false） |
| 正式版驱动 / 软件 | 43 个文件（36 驱动 + 7 软件） | ✅ 全部为飞书云盘逐字节镜像（SHA256 一致），镜像缓存 `.release-cache/stable/` |
| **稳定版 Release（stable）** | **7 个 Release / 69 个资产** | ✅ 全部已发布并在线校验通过 |
| **测试版 Release（beta）** | 1 个 Release / 3 个资产 | ✅ `beta-driver-v1.0.1`（本机封装 GXM/EPA/Cleanup），`draft=true` + `prerelease=true`，标题带【测试版 BETA·非正式发布】 |
| 飞书外链（中文 docs 正文） | 0 | ✅ 教程/FAQ 全部零登录可达（相对链接 + GitHub Release 直链） |
| 故障代码表 | 184 个错误码（35 章） | ✅ 中文 `docs/gxm/xr260d-k/error-codes.md` 与英文 `docs/en/.../error-codes.md` 逐条对齐 |
| 飞书 ↔ GitHub 正文巡检 | 27 篇映射 | ✅ 一致 19 + 公共区块已展开 8，差异 0，抓取失败 0；每日 09:30 计划任务 `Gudecard-Feishu-Sync` 自动巡检 |
| 官网 `site/` | 新版支持页已上线 `/support`（Halo version 109，releaseSnapshot `706f12e7…`，2026-12-29 王总批准） | ✅ 上线；`site/.publish-locked` 保留，其余发布仍锁止 |

---

## 二、正式版 / 测试版双通道（2026-12-29 落地）

- **正式版唯一权威源 = 飞书**：公开资料索引 <https://gudecard.feishu.cn/wiki/OkujwHySWi9Oi6kwCyjcC7kfn0p> + 飞书云盘 6 个正式目录（`general/software`、`gxm/xr260d-k`、`gxm/gs200-pro`、`gxm/mc660`、`epa/apteo`、`epa/epx-agilia`）。GitHub Release 只做逐字节镜像（`release/manifest.json` `channels.stable`，含 `feishuToken/feishuPath/sha256/size`）。
- **测试版 = 本机/团队构建**：原 GitHub `driver-v1.0.1` 是本机上传的封装测试版（安装器外壳未签名），已改名 `beta-driver-v1.0.1` 并设为 draft + prerelease，仅内部灰度，**不进任何 README / docs / 官网下载入口**；原 `driver-v1.0.1` 的旧文档链接已全部重链到对应机型 stable Release（见 `.migration/relink-stable-drivers.cjs` 一次性迁移记录）。
- **stable Release 清单**（全部 `draft=false, prerelease=false`）：
  - `driver-xr260d-k-v3.1.3.1099`（23 资产 / 826.2 MB）
  - `driver-gs200-pro-v1.0.0.0`（3 / 64.0 MB）
  - `driver-mc660-v303.19`（1 / 86.0 MB）
  - `driver-apteo-v6.36.0.1749`（1 / 44.1 MB）
  - `driver-epx-agilia-v9.4.0.33906`（8 / 953.6 MB）
  - `software-v2.0.6.4`（7 / 133 MB）
  - `tutorials-v1.0`（26 / 1,194 MB）
- **修复记录**：旧上传脚本用 multipart 包装导致 software 7 个 + tutorials 26 个资产远端体积比源文件大 ~440B；已删除旧资产并以原始二进制流重传，远端大小与 SHA256 全部一致（`verify` 通过）。

---

## 三、联动更新工具（长期脚本，不再依赖 `.migration/`）

| 工具 | 作用 |
|---|---|
| `scripts/release.mjs mirror` | 枚举飞书云盘正式目录 → 下载新增/变更文件到 `.release-cache/stable/` → 魔数 + SHA256 校验 → 重建 `release/manifest.json`（stable 通道，未登记新文件会被拦截） |
| `scripts/release.mjs publish [--tag] [--dry-run]` | 缓存 → GitHub Release（草稿 → 上传 → 校验远端大小 → 发布）；已发布 Release 只读复核不可变；上传前校验本地 SHA256 |
| `scripts/release.mjs relink [--check]` | docs / README 的 Release 下载链接按 manifest 对齐到正确 stable tag；拒绝 beta / 未登记链接 |
| `scripts/release.mjs verify [--offline]` | manifest × GitHub Releases × docs 引用 × 本地缓存 SHA256 全链路核对 |
| `scripts/sync-from-feishu.mjs` | 飞书 27 篇正文巡检（`--as user`，报告 `release/feishu-sync-report.json`） |
| `scripts/feishu-sync-task.mjs` | 每日定时任务入口：巡检 + 写日志 + 检出差异自动建/评 GitHub Issue 提醒（Windows 计划任务 `Gudecard-Feishu-Sync` 每日 09:30 调用） |
| `scripts/convert-from-feishu.mjs` | 飞书原文 → 仓库 Markdown（`--only=<key>` 按需转换） |
| `scripts/stable-mirror-map.cjs` | 飞书 token ↔ ASCII 资产名 ↔ Release 组映射 + `ROOTS` + `EXCLUDED`（微软组件按许可不转存） |
| `scripts/validate-en.mjs` | 英文文档第 8 道闸（覆盖度 / 元数据 / 纯净度 / 链接 / 数值与故障码一致） |
| `scripts/release.mjs verify --offline` | 第 9 道闸（版本账本闸） |

> 发布规范（通道定义、镜像步骤、转正流程、SDK 约定、九道闸）见 [RELEASING.md](RELEASING.md)；SDK 文档约定见 [docs/sdk/README.md](docs/sdk/README.md)。

---

## 四、校验闸（CI `.github/workflows/validate.yml`，九道）

1. `validate-structure.mjs` — front-matter / id / series（含 sdk）/ type（含 faq）
2. `validate-compliance.mjs` — 口径与违禁词
3. `validate-secrets.mjs` — 凭据 / 内网地址 / 密钥
4. `validate-links.mjs` — 零登录（docs 禁飞书链接）、相对链接存在、Release 直链 HEAD 200
5. `validate-changelog.mjs` — `[Unreleased]` 留痕
6. `validate-assets.mjs` — 双通道 manifest v2、镜像 SHA256/size、仅引用 stable
7. `build-support-page.mjs` + `validate-render.mjs` — 支持页生成与保真（校验后还原 `site/`，官网保持锁止）
8. `validate-en.mjs` — 英文文档覆盖度与数值/故障码一致性
9. `release.mjs verify --offline` — 版本账本闸

> 分支保护：`main` 已开启保护（required status check：`validate`，禁止 force push / 删除，非管理员也需通过校验；`enforce_admins=false`）；commit `7ea8782` 的 Validate 与 Inspect Feishu Sync 工作流均已跑通（九道闸全绿）。

---

## 五、遗留与后续

- ✅ **官网技术支持页已上线**（2026-12-29 王总验收批准）：新版 `site/support-page.html` 已发布到 Halo `/support`（version 109，releaseSnapshot `706f12e7-f4f5-4834-9b09-8884edc8e2e7`），公网 `https://gudecard.com/support` 与内网均生效；旧版快照 `74ac2b5e-ec02-47ae-b199-50da8ace7b43` 及 raw 备份保留作回滚。`site/.publish-locked` 发布锁止保留，后续发布仍需王总逐次明确批准。
- 🕐 定时同步：已配置并实测 —— Windows 计划任务 `Gudecard-Feishu-Sync` 每日 09:30 运行 `scripts/feishu-sync-task.mjs`（本机 lark-cli user 授权 + `~/.lark-cli/bin/lark-cli.exe` 持久副本）；有差异自动建/评 GitHub Issue「飞书双源巡检」，无差异还原报告保持工作树干净；GitHub Actions `Inspect Feishu Sync` 每日 12:00 复核已提交报告。配置方法见 `RELEASING.md` 第十节。
- 🧩 SDK 目录与 Release 命名约定已固化在 `docs/sdk/README.md` 与 `RELEASING.md`，当前无 SDK 发布。
- 📌 后续打印软件 / 驱动 / 迭代：飞书更新 → `stable-mirror-map.cjs` 登记 → `release.mjs mirror/publish/relink/verify` → 同步 `docs/` 与 `docs/en/` → 过九道闸 → PR 合入 `main`。