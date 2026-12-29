# Gudecard-Support

> **Gudecard 固得卡 — RFID 智能卡个性化打印专家**
> 专注 RFID 数据可视化整合方案，值得信赖的证卡方案合作伙伴
> 自研自产 · 全球供应链 · 全场景发卡方案

固得卡官方技术支持资料库（国际站）。这里提供各系列证卡打印机的使用教程、故障排查、驱动与软件下载入口。

- **海外 / 英文客户**：直接在本仓库阅读、下载 —— 全部公开、零登录、无需飞书账号。
- **国内客户**：请访问飞书技术支持中心 → [固得卡技术资料索引（正式版）](https://gudecard.feishu.cn/wiki/OkujwHySWi9Oi6kwCyjcC7kfn0p)
- **总入口**：[gudecard.com/support](https://gudecard.com/support)（国内 → 飞书，海外 → GitHub；官网当前处于发布锁止期）

> **🌍 English**
> Official technical support library for Gudecard card printers — quick-start guides, advanced
> tutorials, error-code reference, FAQ, driver and software downloads.
> Everything here is **public and requires no login** — directly readable by partners and
> customers worldwide. Full English guides are available under [`docs/en/`](docs/en/general/index.md)
> (29 translated documents covering every model, FAQ and all 184 error codes, plus EN/CN videos).
> [Browse by printer model ↓](#按机型查找教程)

---

## 正式版 / 测试版：双通道规则

| 通道 | 权威源 | GitHub 表现 | 谁能看到 |
|---|---|---|---|
| **正式版（Stable）** | **只有飞书** —— 飞书公开资料索引 + 云盘正式目录 | 逐字节镜像：不改内容、不重新打包，只规范资产名（ASCII）；`draft=false`、`prerelease=false`，登记 `feishuToken / sha256 / size` | 所有客户，README / docs 只允许链接正式版 |
| **测试版（Beta）** | 本机 / 团队构建（如驱动封装测试包） | tag 以 `beta-` 开头、`prerelease=true`、标题带【测试版 BETA·非正式发布】，默认草稿 | 仅内部测试与灰度，**绝不进入** README / docs 下载入口 |

> 当前 GitHub 上的 `beta-driver-v1.0.1`（本地封装的 GXM / EPA 驱动测试包）属于**测试版**，不是正式版。
> 所有机型的正式版驱动/软件只能从下方「下载」表里的 stable Release 获取。规则细则见 [RELEASING.md](RELEASING.md)。

---

## 资料一览

| 内容 | 数量 | 说明 |
|---|---|---|
| 教程文档 | 32 篇 | 快速上手 / 进阶 / 故障排查 / 常见问题 FAQ（含 184 条故障代码），中文正文 |
| 英文文档 | 32 篇 | `docs/en/` 与中文文档一一对应（29 篇正文 + 3 篇系列索引），供海外客户直接阅读 |
| 操作截图 | 302 张 | 全部为真实设备实拍，无版权顾虑 |
| 教学视频 | 26 个 | 快速使用与清洁维护演示，**中英双语** |
| 故障代码 | 184 条 | XR260D_K / XR160 / MC300 系列完整错误码 |
| 正式版发布 | 7 个 Release | 5 个机型级驱动 Release + 打印软件 + 教学视频（全部镜像自飞书正式版） |

> **全部资料零登录可访问** —— 无需注册、无需飞书账号、无需任何授权。

---

## 按机型查找教程

| 系列 | 机型 | 快速上手 | 进阶 | 故障排查 | 常见问题 FAQ |
|---|---|---|---|---|---|
| **通用** | GoodCard Studio 打印软件 | [教程](docs/general/goodcard-studio/quickstart.md) | — | [常见故障](docs/general/goodcard-studio/troubleshooting.md) | [通用 FAQ](docs/general/faq/general.md) |
| **GXM** | XR260D_K 系列 | [快速上手](docs/gxm/xr260d-k/quickstart.md) | [进阶](docs/gxm/xr260d-k/advanced.md) | [故障排查](docs/gxm/xr260d-k/troubleshooting.md) | [X 系列 FAQ](docs/gxm/xr260d-k/faq.md) |
| **GXM** | GS200_PRO 系列 | [快速上手](docs/gxm/gs200-pro/quickstart.md) | [进阶](docs/gxm/gs200-pro/advanced.md) | [故障排查](docs/gxm/gs200-pro/troubleshooting.md) | [G 系列 FAQ](docs/gxm/gs200-pro/faq.md) |
| **GXM** | MC660 热转印系列 | [快速上手](docs/gxm/mc660/quickstart.md) | [进阶](docs/gxm/mc660/advanced.md) | [故障排查](docs/gxm/mc660/troubleshooting.md) | — |
| **EPA** | APTEO 经济单面 | [快速上手](docs/epa/apteo/quickstart.md) | [进阶](docs/epa/apteo/advanced.md) | [EPA 系列故障排查](docs/epa/troubleshooting.md) | — |
| **EPA** | EPX200 高速单面 | [快速上手](docs/epa/epx200-zn2/quickstart.md) | [进阶](docs/epa/epx200-zn2/advanced.md) | [EPA 系列故障排查](docs/epa/troubleshooting.md) | — |
| **EPA** | EPX300 高速双面 | [快速上手](docs/epa/epx300-ep2/quickstart.md) | [进阶](docs/epa/epx300-ep2/advanced.md) | [EPA 系列故障排查](docs/epa/troubleshooting.md) | — |
| **EPA** | AGILIA 超清热转印 | [快速上手](docs/epa/agilia/quickstart.md) | [进阶](docs/epa/agilia/advanced.md) | [故障排查](docs/epa/agilia/troubleshooting.md) | [EPA 系列故障排查](docs/epa/troubleshooting.md) |

**按现象查 FAQ**：[进卡失败/进不了卡](docs/general/faq/card-feed.md) · [驱动安装失败/安装不上](docs/general/faq/driver-install.md) · [色带断裂](docs/general/faq/ribbon-break.md) · [通用 FAQ](docs/general/faq/general.md)

**English documentation**: [English Documentation Index](docs/en/general/index.md) — GXM series · EPA series · GoodCard Studio · General FAQ · [XR260D_K Error Codes (EN)](docs/en/gxm/xr260d-k/error-codes.md)

**重要使用提示**：[卡片质量与打印规范](docs/standard/printing-standard.md) —— 打印前请务必阅读，可避免多数硬件故障。

**故障代码查询**：[XR260D_K 系列故障代码对照表](docs/gxm/xr260d-k/error-codes.md) —— 184 个错误码，英中对照 + 处理建议。

---

## 下载（正式版 Stable · 飞书官方镜像）

| 类别 | 适用机型 / 内容 | 正式版 Release | 大小 |
|---|---|---|---|
| 打印机驱动 | XR260D_K 系列（Windows 10/11、XP/7/8/10 手动安装、银河麒麟、macOS、8 个备用驱动，共 23 个文件） | [Releases · driver-xr260d-k-v3.1.3.1099](https://github.com/gudecard/Gudecard-Support/releases/tag/driver-xr260d-k-v3.1.3.1099) | 826 MB |
| 打印机驱动 | GS200_PRO 系列（Windows v1.0.0.0 / macOS v1.0.0 / GS200 旧版 v0.9.28.0） | [Releases · driver-gs200-pro-v1.0.0.0](https://github.com/gudecard/Gudecard-Support/releases/tag/driver-gs200-pro-v1.0.0.0) | 64 MB |
| 打印机驱动 | MC660 系列（Windows 英文版 v303.19） | [Releases · driver-mc660-v303.19](https://github.com/gudecard/Gudecard-Support/releases/tag/driver-mc660-v303.19) | 86 MB |
| 打印机驱动 | APTEO 系列（Windows，Evolis Premium Suite v6.36.0.1749） | [Releases · driver-apteo-v6.36.0.1749](https://github.com/gudecard/Gudecard-Support/releases/tag/driver-apteo-v6.36.0.1749) | 44 MB |
| 打印机驱动 | EPX200 / EPX300 / AGILIA 系列（Windows v9.4.0.33906、macOS、麒麟 arm/amd、说明文档、历史驱动，共 8 个文件） | [Releases · driver-epx-agilia-v9.4.0.33906](https://github.com/gudecard/Gudecard-Support/releases/tag/driver-epx-agilia-v9.4.0.33906) | 954 MB |
| 教学视频 | 快速使用 / 清洁维护演示，中英双语（26 个） | [Releases · tutorials-v1.0](https://github.com/gudecard/Gudecard-Support/releases/tag/tutorials-v1.0) | 1.19 GB |
| 打印软件 | GoodCard Studio v2.0.6.4 中文版 / 英文繁体版 + 手册 + 模板 + 转移指南 + 视频 | [Releases · software-v2.0.6.4](https://github.com/gudecard/Gudecard-Support/releases/tag/software-v2.0.6.4) | 133 MB |

> 每个正式版 Release 的资产都来自飞书云盘正式目录的**逐字节镜像**（sha256 一致），仅将文件名规范为 ASCII 以便全球下载。
> 资产原名、飞书源文件 token、大小与 SHA256 的完整对应关系见 [release/manifest.json](release/manifest.json) 的 `channels.stable`。
> 运行环境依赖（.NET Framework 4、Access Database Engine）为 Microsoft 官方组件，按许可不转存，请从
> [微软官方渠道](https://dotnet.microsoft.com/download/dotnet-framework/netframework) 获取。

---

## 目录结构

```
docs/          教程正文（Markdown，中文权威源在飞书，本仓库为镜像）
  general/     通用支持（GoodCard Studio、通用 FAQ）
  gxm/         GXM 系列（XR260D_K / GS200_PRO / MC660，含各机型 FAQ）
  epa/         EPA 系列（APTEO / EPX200 / EPX300 / AGILIA + 系列故障排查）
  en/          英文文档（与中文文档同构，面向海外客户，source_of_truth: github）
  sdk/         SDK 文档目录约定（预留，见 docs/sdk/README.md）
  standard/    使用规范
release/       版本化发布资产清单（manifest.json，双通道 stable / beta）
scripts/       校验闸、飞书同步/转换、发布联动脚本
site/          官网生成产物（由 docs/ 生成，勿手改；当前发布锁止）
RELEASING.md   正式版 / 测试版通道规则与联动更新流程
```

---

## 版本与变更

- 全文变更记录：[CHANGELOG.md](CHANGELOG.md)
- 发布通道规则与更新流程：[RELEASING.md](RELEASING.md)
- 驱动与安装包版本清单：[release/manifest.json](release/manifest.json)

---

## 反馈与支持

- **发现教程错误或有新问题** → 提 [Issue](https://github.com/gudecard/Gudecard-Support/issues)，请注明机型与现象
- **官方售后**：020-38207273（广州证卡科技有限公司）

---

## 许可

教程内容采用 [CC BY-NC-ND 4.0](LICENSE) 授权：允许全球客户自由阅读与引用（保留署名），禁止改写、改编或用于商业转售。

驱动与安装包为固得卡自有产品，随产品分发，不适用上述许可。