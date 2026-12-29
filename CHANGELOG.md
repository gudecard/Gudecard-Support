# Changelog

本文件记录**面向读者的内容变更**——客户能感知到的教程改动。

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

---

## [Unreleased]

### Changed（2026-12-29 · 支持页中英文分流预览）

- `scripts/build-support-page.mjs` 支持页升级为**双语分流**：中文用户默认看到中文界面，教程卡片指向飞书知识库（按文档注释中的飞书 token 生成 `gudecard.feishu.cn/wiki/...`）；国际用户默认英文界面，卡片指向 GitHub `docs/en`；浏览器语言自动识别，顶部提供 `中文 / EN` 手动切换并记忆选择，`?lang=zh|en` 可强制预览语言；使用规范正文与标题同步双语；新增 `--bundle` 输出供 Halo AI 页面构建器预览的 `{html,css,js}` 包
- `scripts/validate-render.mjs` 升级渲染闸：校验双语按钮、浏览器语言识别与中文→飞书 / 英文→GitHub 链接数量，不再把飞书链接视为“迁移未完成”
- 在 Halo 创建**未发布的自定义页面草稿** `support-bilingual-preview`（与线上 `/support` 同为单页体系，预览走 Halo 原生单页预览 `/preview/singlepages/support-bilingual-preview`，需已登录 Halo 后台；不发布、不绑定菜单、不改动锁止的官网 `/support`）
- 页面样式改为基于官网主题底层样式：使用主题变量（`--color-base-content`、`--color-base-100`、`--font-display`、`--rounded-box`）与官网蓝 `#2563eb`，恢复全宽深色 Hero、吸顶分区索引和官网卡片质感；覆盖主题单页容器宽度并隐藏默认页面头，使草稿预览自带官网头部/页脚与字体
- 停用 AI 页面工坊 iframe 预览方案：其预览外壳 `sandbox` 无 `allow-popups` / `allow-top-navigation` 导致教程卡片点击无反应，且 `themeLayout:false` 会丢失官网头部/页脚
- 支持页按官网产品页体系重做：复用官方 Hero 横幅图（`/upload/banner3-ByMD.webp`）与深蓝工程场，不再使用假卡片视觉；左侧文档目录 + 右侧白色资料面板（双栏型号分组、无彩色图标堆叠）；「重要使用提示」改为深蓝提示条 + 2×2 白底规范表，并删除尾部「相关文档 / 问题反馈 / 售后电话」区块
- **2026-12-29 王总验收通过并批准上线**：新版技术支持页已发布到 Halo 单页 `/support`（name `019fa6af-a515-76c8-ac27-a7747d8a1f18`，version 109，releaseSnapshot `706f12e7-f4f5-4834-9b09-8884edc8e2e7`；回滚基线 `74ac2b5e-ec02-47ae-b199-50da8ace7b43`），内网 `http://192.168.1.201:8090/support` 与公网 `https://gudecard.com/support` 均已返回新版；官方 Hero 图、双语切换（中文 28 条教程→飞书 / 英文 28 条→GitHub `docs/en`）与新版重要提示版式在线生效。`site/.publish-locked` 保留，后续官网发布仍需王总逐次明确批准

### Changed（2026-12-29 · 首页型号整合 + 视频在线联动）

- `README.md` 重写为面向客户的型号导航首页：按飞书《技术资料索引》框架组织（通用支持 → GXM：XR260D_K / GS200_PRO / MC660 → EPA：APTEO / EPX200_ZN2 / EPX300_EP2 / AGILIA → 下载 → 视频教程），移除内部双通道规则、测试版、发布锁止、逐字节镜像等运营表述与宣传口号
- **视频在线联动**：中文 6 篇教程 12 处飞书 B 站内嵌 iframe 统一为标准 B 站观看链接（`https://www.bilibili.com/video/BV.../`，补齐飞书省略的 `BV` 前缀）；`README.md` 新增按型号/主题索引的 B 站在线观看 + 中英文视频下载对照表；英文 `docs/en` 移除 B 站链接（国外官方 YouTube 视频源尚未建立，不引用未核实链接，英文视频仍直接从 `tutorials-v1.0` 下载）
- `scripts/convert-from-feishu.mjs` 同步把飞书 B 站 iframe 转为规范 B 站观看链接；`scripts/sync-from-feishu.mjs` 归一化忽略新增观看标签，保持飞书巡检 0 差异；`scripts/validate-links.mjs` 外链白名单补充 `space.bilibili.com` / `www.bilibili.com` / YouTube 域名
- `scripts/build-support-page.mjs` 各系列型号展示顺序对齐飞书框架（XR260D_K → GS200_PRO → MC660；APTEO → EPX200_ZN2 → EPX300_EP2 → AGILIA → EPA系列），仅用于生成校验，官网 `site/` 保持锁止未改动

### Added（2026-12-29 · 正式版/测试版双通道 + 英文文档 + 联动发布）

- **正式版（Stable）飞书逐字节镜像落地**：GitHub 发布 7 个正式版 Release（共 69 个资产，全部 `draft=false, prerelease=false`）：
  - 5 个机型驱动 Release：`driver-xr260d-k-v3.1.3.1099`（23 资产）、`driver-gs200-pro-v1.0.0.0`（3）、`driver-mc660-v303.19`（1）、`driver-apteo-v6.36.0.1749`（1）、`driver-epx-agilia-v9.4.0.33906`（8）
  - `software-v2.0.6.4`（7 资产）与 `tutorials-v1.0`（26 资产）去草稿转为正式发布；修复旧 multipart 上传把封装字节写进资产的问题（远端体积比源文件大 ~440B），删除后以原始二进制流重传，远端大小与 SHA256 全部与飞书源一致
  - 全部资产来自飞书云盘正式目录（公开索引 <https://gudecard.feishu.cn/wiki/OkujwHySWi9Oi6kwCyjcC7kfn0p>），仅规范资产名为 ASCII
- **测试版（Beta）通道独立**：原 `driver-v1.0.1`（本机上传的封装测试包，安装器外壳未签名）改名 `beta-driver-v1.0.1`，保持 `draft=true` + `prerelease=true`，标题标注【测试版 BETA·非正式发布】；README/docs 下载入口禁止引用 beta（由资产闸与版本账本闸双重拦截）
- **版本账本 v2 双通道**：`release/manifest.json` 升级 `manifestVersion: "2.0"`，`channels.stable` 登记每个资产的 `feishuToken/feishuPath/sha256/size/downloadUrl`，`channels.beta` 仅登记本地构建测试版；微软官方组件（.NET Framework 4 / Access Database Engine）按许可不转存并登记在 `excluded`
- **中文文档补齐 7 篇**：4 篇通用 FAQ（`general/faq/general`、`card-feed`、`driver-install`、`ribbon-break`）、X 系列 FAQ、G 系列 FAQ、EPA 系列故障排查（`epa/troubleshooting`），新增 47 张操作截图（全站 302 张）；清理飞书导出残留（`blocksep`/`addCriterion` 等）；8 篇文档里的旧测试版驱动链接改到对应机型 stable Release
- **英文文档 `docs/en/` 32 篇**：29 篇正文与中文内容文档一一对应（quickstart / advanced / troubleshooting / FAQ / 184 条故障码 / 打印规范）+ 3 篇系列索引；故障码表与中文版 184 条逐条对齐
- **联动发布脚本 `scripts/release.mjs`**（长期工具）：`mirror`（飞书云盘 → 本地镜像缓存 `.release-cache/stable`，魔数+SHA256 校验，重建 manifest）→ `publish`（草稿 → 上传 → 校验 → 发布）→ `relink`（docs/README 链接对齐 stable tag）→ `verify`（manifest × GitHub × docs × 缓存全链路核对），支持 `--tag` / `--dry-run` / `--check` / `--offline`
- **新增两道校验闸（CI 共九道）**：`scripts/validate-en.mjs`（英文文档覆盖度/元数据/纯净度/链接/数值与故障码一致）与 `release.mjs verify --offline`（版本账本闸），已接入 `.github/workflows/validate.yml`
- **SDK 与后续迭代约定**：`docs/sdk/README.md` 固化 SDK 文档目录、Release 命名（`sdk-<平台>-v<版本>` / `beta-sdk-...`）与联动更新流程；`RELEASING.md` 更新为长期脚本流程
- **每日自动巡检任务 `scripts/feishu-sync-task.mjs`**：定时调用 `sync-from-feishu.mjs --apply`，日志写入 `.migration/logs/feishu-sync-<日期>.log`；检出差异时自动在 GitHub 新建「飞书双源巡检」Issue 或追加评论，无差异时还原报告保持工作树干净。Windows 计划任务 `Gudecard-Feishu-Sync` 每日 09:30 已注册并实测通过
- **`main` 分支保护**：要求通过 `validate` 状态检查（Validate 工作流九道闸）才可合并，禁止 force push 与删除（`enforce_admins=false`）；`scripts/sync-from-feishu.mjs` 报告新增 `changedKeys` 字段供差异提醒使用

### Changed

- `scripts/sync-from-feishu.mjs`：抓取身份 `--as bot` → `--as user`（当前应用仅 user 授权可用）；映射 20 篇 → 27 篇；归一化剥离飞书导出残留标记并改进 URL/图片剥离；巡检报告改写到 `release/feishu-sync-report.json`（不写 `site/`，避免触碰官网锁止目录）。实测 27 篇：一致 19、公共区块已展开 8、差异 0、抓取失败 0
- `scripts/validate-assets.mjs`、`scripts/validate-links.mjs` 重写为 manifest v2 双通道校验；`scripts/validate-structure.mjs` 支持 `type: faq`、`series: sdk`；全部中文文档 `source_of_truth` 统一为 `feishu`（镜像源），英文版为 `github`
- `README.md` 重写：双通道规则表、资料一览（32 篇中文 + 32 篇英文 / 302 图 / 26 视频 / 184 故障码 / 7 个正式版 Release）、按机型教程表（含 FAQ）、正式版下载表、英文文档入口
- `MIGRATION-STATUS.md` 更新为 2026-12-29 真实状态；`RELEASING.md` 改为 `scripts/release.mjs` 长期流程与九道闸说明
- `.github/workflows/inspect-feishu.yml` 改为读取 `release/feishu-sync-report.json`

### Fixed

- 飞书大文件下载偶发把错误文本写成文件：`release.mjs mirror` 统一加魔数校验与 3 次重试，失败不入清单
- 英文故障码表 65 条 `Error code` 全角冒号与 11 条 Reason 行尾残留中文「原因：」已清洗，现 184 条与中文完全一致
- 英文文档 `mc660/troubleshooting.md` 一处图片扩展名错误（`.jpg` → `.png`）已修正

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
