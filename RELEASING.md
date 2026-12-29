# 发布与版本通道规范（Stable / Beta）

本文件规定 Gudecard 技术支持资料的**版本通道、权威源、镜像与联动更新流程**。
适用于：打印软件（GoodCard Studio）、打印机驱动、教学视频、SDK 及后续所有可下载资产。

---

## 一、一句话规则

> **正式版只有一个源头：飞书。** 飞书公开技术资料索引 <https://gudecard.feishu.cn/wiki/OkujwHySWi9Oi6kwCyjcC7kfn0p>
> 及其云盘目录里的文件就是官方正式版；GitHub Release 只是它的逐字节镜像（给海外客户零登录下载）。
> **本机/团队自己打包的文件是测试版**，只能进 `beta-*` 预发布通道，绝不进入 README、docs 或官网下载入口。

---

## 二、双通道定义

| 维度 | 正式版 Stable | 测试版 Beta |
|---|---|---|
| 权威源 | 飞书云盘正式目录（`channels.stable.authority = feishu`） | 本机/团队构建（如驱动封装 `dist/`） |
| GitHub Release | `draft=false`、`prerelease=false` | `prerelease=true`、默认 `draft=true` |
| tag 命名 | `driver-<机型>-v<版本>` / `software-v<版本>` / `tutorials-v<版本>` | `beta-<类型>-v<版本>`（如 `beta-driver-v1.0.1`） |
| 标题 | 正常标题 + 版本 | 必须以【测试版 BETA·非正式发布】开头 |
| 资产 | 飞书文件逐字节镜像（sha256 与源一致），文件名规范为 ASCII | 本地构建产物（含未签名安装器外壳等） |
| 登记 | `release/manifest.json` → `channels.stable.releases[]`（含 `feishuToken/feishuPath/sha256/size/sizeHuman`） | `channels.beta.releases[]`（含 `sourceBuild`） |
| 能否进 README / docs / 官网 | 只能引用 stable | **禁止**（`validate-assets.mjs` 会拦截 `beta-*` 引用） |
| 面向对象 | 全部客户 | 仅内部测试与灰度 |

> ⚠️ 现有 `beta-driver-v1.0.1`（GXM / EPA 安装器 + 清理工具，本地封装）是**测试版**：安装器外壳未签名，内部原厂驱动已签名。它不是飞书正式版，不得对外宣传为正式版下载。

---

## 三、飞书正式版 → GitHub 镜像步骤（新版本 / 更新时）

> 长期工具：`scripts/release.mjs`（替代早期一次性迁移脚本）。镜像缓存目录 `.release-cache/`（已 gitignore，不随仓库分发），版本账本为 `release/manifest.json`。
> 一条命令串联（镜像 → 发布 → 重链 → 校验）：`node scripts/release.mjs all`，或分步执行：

1. **确认飞书已发布**：技术负责人在飞书云盘正式目录更新文件（或新增版本子目录），并在飞书公开资料索引中可见。**飞书是正式版唯一权威源**。
2. **登记资产映射**：在 `scripts/stable-mirror-map.cjs` 中把 `feishuToken` 映射为 ASCII 资产名（不含空格/中文），归入对应 Release 组；若新增了云盘目录，在 `ROOTS` 中追加目录 token。未登记的新文件会被 `mirror` 报错拦截，不会漏同步。
3. **镜像 + 重建清单**：`node scripts/release.mjs mirror [--tag=<tag>]`
   - 用 `lark-cli drive files list --as user` 递归枚举飞书云盘 6 个正式目录（写入 `.release-cache/feishu-drive-tree.json`）；
   - 对新增/变更（按 `modified` 判断）的文件调用 `lark-cli drive +download --file-token <token> --output <file> --overwrite --as user`（大文件偶发失败会自动重试 3 次），并做魔数校验（zip/docx=PK、exe=MZ、pdf=%PDF、gz=1f8b、mp4=ftyp、jpg=ffd8、png=89504e47、pkg=xar!/PK/gz；失败文本被写成文件的情况会被识别）与 SHA256 计算，记录到 `.release-cache/stable-download-report.json`；
   - 自动重建 `release/manifest.json` 的 `channels.stable.releases[]`（含 `feishuToken/feishuPath/sha256/size/downloadUrl`），并校验覆盖面（除 `EXCLUDED` 中的微软组件外，云盘全部文件必须落账）。
4. **上传并发布**：`node scripts/release.mjs publish [--tag=<tag>] [--dry-run]`
   - 已发布的 stable Release 只读复核（不可变）；新版本走「创建草稿 → 逐个上传 → 校验远端 `state=uploaded` 且大小一致 → `PATCH draft=false, prerelease=false`」；
   - 上传用原始二进制流（`Content-Type: application/octet-stream`，不能包 multipart，否则远端大小会被污染）；上传前校验本地缓存 SHA256 与 manifest 一致；失败自动重试 3 次。
5. **更新文档链接**：`node scripts/release.mjs relink`（按 manifest 把 `docs/`、`README.md` 中过期 tag 的 `releases/download/...` 重链到正确 stable tag；`--check` 只检查不改）。**只允许 stable**，不得出现 `beta-*`。
6. **校验**：`node scripts/release.mjs verify` 核对 manifest × GitHub Releases（草稿/预发布状态、资产名/大小/多余资产）× docs/README 引用 × 本地缓存 SHA256；`--offline` 跳过 GitHub 联网核对。
7. **过闸**：更新 `CHANGELOG.md` 的 `[Unreleased]` 留痕，本地跑九道闸（见第七节），CI 在 `validate.yml` 自动复跑。
8. **推送**：提交 PR 或直达 `main`（`main` 已加分支保护；管理员流程见 `.github/` 配置说明）。

> 已发布的 stable Release **不可变**：发现错误不改旧资产、不删旧 tag，改为在飞书更正后发新版本 tag（如 `driver-xr260d-k-v3.1.4.xxxx`），并在 manifest 中保留旧版本以便回溯。`publish` 若发现已发布 Release 与 manifest 资产不一致会直接报错。

---

## 四、测试版 → 正式版 转正流程

1. 本地构建产物先在 `beta-*` Release 以草稿 / prerelease 形式灰度（内部测试）。
2. 验证通过后，交付飞书负责人审核，上传到**飞书云盘正式目录**（成为正式版权威源）。
3. 走第三节的镜像流程生成 stable Release，`release/manifest.json` 中同时保留 beta 历史（不删除，仅标注被取代）。
4. 文档 / README 的下载入口只切到 stable，不引用 beta。

---

## 五、SDK 与后续软件迭代的预留约定

- **SDK Release**：沿用同款通道规则，tag 约定 `sdk-<平台>-v<版本>`（正式）/ `beta-sdk-<平台>-v<版本>`（测试），资产名 ASCII，登记在 `channels.stable.releases[]`（`kind: "sdk"`）。
- **打印软件（GoodCard Studio）**：`software-v<版本>`，正式版资产来自飞书 `general/software/general/software` 目录；微软官方运行库（.NET Framework 4 / Access Database Engine）按许可不转存，固定走微软官方源并登记在 `channels.stable.excluded`。
- **打印驱动**：`driver-<机型>-v<版本>`，机型段用产品名小写连字符（`xr260d-k`、`gs200-pro`、`mc660`、`apteo`、`epx-agilia`）。
- **教学视频**：`tutorials-v<版本>`，中英双语；单个超 100MB 的可改飞书 `mp4_1080p` 转码版（省体积，已在 manifest 注明 `source: mp4_1080p`）。
- **文档结构**：新增机型文档放 `docs/<series>/<model>/`（`quickstart.md / advanced.md / troubleshooting.md / faq.md`）；SDK 文档放 `docs/sdk/<sdk-name>/`，约定详见 [`docs/sdk/README.md`](docs/sdk/README.md)。front-matter 的 `type` 允许 `quickstart / advanced / troubleshooting / standard / index / reference / faq`，`series` 允许 `gxm / epa / general / sdk`；中文正文 `source_of_truth: feishu`（镜像自飞书），英文版 `docs/en/**` 为 `source_of_truth: github` + `lang: en` + `translated_from`。
- **英文版联动**：中文文档更新后同步更新 `docs/en/` 对应文件（`source_of_truth: github`），`validate-en.mjs` 会校验覆盖度、版本号/Release 标签/资产文件名一致、`xr260d-k/error-codes.md` 184 个故障码逐条对齐。

---

## 六、文档与资产的同步方向

| 内容 | 主源 | 方向 |
|---|---|---|
| 中文教程正文（27 篇：20 篇机型教程 + 6 篇 FAQ + EPA 系列故障排查） | 飞书（编辑台） | 飞书 → GitHub：`node scripts/sync-from-feishu.mjs` 每日巡检（`lark-cli docs +fetch --as user`；巡检报告写 `release/feishu-sync-report.json`，不写 `site/`）；有差异时人工审阅后用 `node scripts/convert-from-feishu.mjs .migration docs --only=<key>` 转换并按 `RELEASING.md` 修正链接（飞书 wiki 链接 → 仓库内相对链接、飞书文件链接 → GitHub stable Release），GitHub 侧只做镜像与格式修正 |
| 图片 / 视频 / 驱动 / 软件等二进制资产 | 飞书云盘 | 飞书 → GitHub：`node scripts/release.mjs mirror` + `publish` 逐字节镜像到 stable Release（SHA256 一致 + ASCII 资产名） |
| 英文文档 `docs/en/` | GitHub | AI 翻译 + 数值/故障码复核后单独维护，不改中文正文；`validate-en.mjs` 校验覆盖度与数值一致 |
| 官网 `site/support-page.html` | 由 `docs/` 生成 | **发布锁止保留**（`site/.publish-locked`）：一般发布仍须王总明确批准；2026-12-29 已获批准单独上线新版 `/support`（Halo version 109，releaseSnapshot `706f12e7…`） |

---

## 七、校验闸与拦截点（CI 九道闸，`.github/workflows/validate.yml`）

1. `validate-structure.mjs`：front-matter 11 字段齐全、`id` 与路径一致、`series` 枚举含 `sdk`、`type` 枚举含 `faq`、`source_of_truth` 为 `feishu|github`。
2. `validate-compliance.mjs`：违禁词与口径红线扫描。
3. `validate-secrets.mjs`：凭据 / 内网地址 / 密钥扫描。
4. `validate-links.mjs`：`docs/` 正文禁止出现 `feishu.cn` 链接（零登录可达）；仓库内相对链接必须存在；GitHub Release 下载直链做 HEAD 检查（必须 HTTP 200，`--no-external` 可跳过）。
5. `validate-changelog.mjs`：改动 `docs/` 必须在 `CHANGELOG.md` 的 `[Unreleased]` 留痕。
6. `validate-assets.mjs`：stable 资产 sha256/size 与飞书镜像一致、资产名 ASCII、Release 状态合法（`state=published`、非 draft/prerelease）、docs/README 只引用 stable 且全部登记、beta 必须 prerelease + BETA 标记 + `beta-` 前缀。
7. `build-support-page.mjs` + `validate-render.mjs`：用 `docs/` 生成支持页并校验保真（2026-12-29 王总批准后已上线 `/support`；后续再发布仍需王总逐次批准并走锁止确认流程）。
8. `validate-en.mjs`：英文文档覆盖度（29 篇中文内容文档 ↔ `docs/en/` 一一对应）、元数据（`lang: en`/`source_of_truth: github`/`translated_from`）、正文不得含中文或飞书链接、相对链接/图片存在、版本号/Release 标签/资产文件名与中文版一致、故障码表 184 条与章节数完全一致。
9. `release.mjs verify --offline`：版本账本闸 —— manifest 双通道结构与大小/哈希/SHA256 合计、downloadUrl 对齐 tag、docs/README 引用全部为已登记 stable、beta 保持 draft+prerelease+`beta-*` 草稿；本地另跑 `node scripts/release.mjs verify` 做 GitHub 在线核对（含草稿 beta 的 draft/prerelease 状态与全部资产大小）。

> 另：`scripts/sync-from-feishu.mjs` 为飞书 ↔ GitHub 双源巡检（27 篇映射，`--as user`），报告写入 `release/feishu-sync-report.json`；`.github/workflows/inspect-feishu.yml` 每日读取该报告并在有差异时告警。

---

## 十、每日自动巡检（定时同步）

- **Windows 计划任务 `Gudecard-Feishu-Sync`**：每日 09:30（本机时间）触发，执行 `"C:\Program Files\nodejs\node.exe" "D:\AI\编程\Gudecard-Support\scripts\feishu-sync-task.mjs"`（工作目录 = 仓库根）。已在本机注册并手动实测通过（首次 2026-12-29，`LastTaskResult=0`）。
- **`scripts/feishu-sync-task.mjs` 做四件事**：
  1. 调用 `scripts/sync-from-feishu.mjs --apply` 抓取飞书 27 篇映射文档并刷新 `release/feishu-sync-report.json`；
  2. 巡检日志追加写入 `.migration/logs/feishu-sync-<日期>.log`（`.migration/` 已 gitignore）；
  3. 检出差异（`changed` / `newDocs` / `failed` 任一 > 0）时，通过 GitHub API 在 `gudecard/Gudecard-Support` 新建「飞书双源巡检」Issue 或在已有 open Issue 下追加评论提醒（凭据取 `GITHUB_TOKEN` 或 `git credential`）；
  4. 无差异时还原仅时间戳变化的报告文件，保持工作树干净。
- **前提**：本机 `lark-cli` 用户身份已授权（`PATH` 或 `~/.lark-cli/bin/` 下有 `lark-cli.exe`，本机已放置一份持久副本）；GitHub 凭据存在于本机凭据管理器。
- 如换机重建计划任务（PowerShell）：

```powershell
$action = New-ScheduledTaskAction -Execute 'C:\Program Files\nodejs\node.exe' `
  -Argument '"D:\AI\编程\Gudecard-Support\scripts\feishu-sync-task.mjs"' `
  -WorkingDirectory 'D:\AI\编程\Gudecard-Support'
$trigger = New-ScheduledTaskTrigger -Daily -At 09:30
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'Gudecard-Feishu-Sync' -Action $action -Trigger $trigger -Principal $principal `
  -Settings (New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries) `
  -Description 'Gudecard 飞书→GitHub 每日双源巡检' -Force
```

- **仓库侧同日防护**：GitHub `main` 已设分支保护 —— 必须通过 `validate` 状态检查（Validate 工作流九道闸）才能合并，禁止 force push 与删除；`enforce_admins=false` 保留王总直推权限。