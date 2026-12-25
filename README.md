# Gudecard-Support

> **Gudecard 固得卡 — RFID 智能卡个性化打印专家**
> 专注 RFID 数据可视化整合方案，值得信赖的证卡方案合作伙伴
> 自研自产 · 全球供应链 · 全场景发卡方案

固得卡官方技术支持资料库。这里提供各系列证卡打印机的使用教程、故障排查方法、驱动与软件下载入口。

本仓库是**技术支持资料的唯一事实源**（source of truth）。官网 [gudecard.com/support](https://gudecard.com/support) 的内容由本仓库自动生成，请勿在官网侧直接修改。

> **🌍 English**
> Official technical support library for Gudecard card printers — quick-start guides, advanced
> tutorials, error-code reference, driver and software downloads.
> Everything here is **public and requires no login** — directly readable by partners and
> customers worldwide.
> [Browse by printer model ↓](#按机型查找教程)

---

## 资料一览

| 内容 | 数量 | 说明 |
|---|---|---|
| 教程文档 | 25 篇 | 快速上手 / 进阶 / 故障排查，中英对照 |
| 操作截图 | 255 张 | 全部为真实设备实拍，无版权顾虑 |
| 教学视频 | 26 个 | 快速使用与清洁维护演示，中英双语 |
| 故障代码 | 184 条 | XR260D_K / XR160 / MC300 系列完整错误码 |
| 驱动与软件 | 10 个 | 打印机驱动 + GoodCard Studio 打印软件 |

> **全部资料零登录可访问** —— 无需注册、无需飞书账号、无需任何授权。

---

## 按机型查找教程

| 系列 | 机型 | 快速上手 | 进阶 | 故障排查 |
|---|---|---|---|---|
| **通用** | GoodCard Studio 打印软件 | — | [教程](docs/general/goodcard-studio/quickstart.md) | [常见故障](docs/general/goodcard-studio/troubleshooting.md) |
| **GXM** | XR260D_K 系列 | [快速上手](docs/gxm/xr260d-k/quickstart.md) | [进阶](docs/gxm/xr260d-k/advanced.md) | [故障排查](docs/gxm/xr260d-k/troubleshooting.md) |
| **GXM** | GS200_PRO 系列 | [快速上手](docs/gxm/gs200-pro/quickstart.md) | [进阶](docs/gxm/gs200-pro/advanced.md) | [故障排查](docs/gxm/gs200-pro/troubleshooting.md) |
| **GXM** | MC660 热转印系列 | [快速上手](docs/gxm/mc660/quickstart.md) | [进阶](docs/gxm/mc660/advanced.md) | [故障排查](docs/gxm/mc660/troubleshooting.md) |
| **EPA** | APTEO 经济单面 | [快速上手](docs/epa/apteo/quickstart.md) | [进阶](docs/epa/apteo/advanced.md) | — |
| **EPA** | EPX200 高速单面 | [快速上手](docs/epa/epx200-zn2/quickstart.md) | [进阶](docs/epa/epx200-zn2/advanced.md) | — |
| **EPA** | EPX300 高速双面 | [快速上手](docs/epa/epx300-ep2/quickstart.md) | [进阶](docs/epa/epx300-ep2/advanced.md) | — |
| **EPA** | AGILIA 超清热转印 | [快速上手](docs/epa/agilia/quickstart.md) | [进阶](docs/epa/agilia/advanced.md) | [故障排查](docs/epa/agilia/troubleshooting.md) |

**重要使用提示**：[卡片质量与打印规范](docs/standard/printing-standard.md) —— 打印前请务必阅读，可避免多数硬件故障。

**故障代码查询**：[XR260D_K 系列故障代码对照表](docs/gxm/xr260d-k/error-codes.md) —— 184 个错误码，英中对照 + 处理建议。

---

## 下载

| 类别 | 内容 | 获取方式 |
|---|---|---|
| 打印机驱动 | GXM / EPA / 驱动清理工具（305 MB） | [Releases · driver-v1.0.1](https://github.com/gudecard/Gudecard-Support/releases/tag/driver-v1.0.1) |
| 教学视频 | 快速使用 / 清洁维护演示，中英双语（1.19 GB） | [Releases · tutorials-v1.0](https://github.com/gudecard/Gudecard-Support/releases/tag/tutorials-v1.0) |
| 打印软件 | GoodCard Studio v2.0.6.4 中英文版 + 手册 + 模板（133 MB） | [Releases · software-v2.0.6.4](https://github.com/gudecard/Gudecard-Support/releases/tag/software-v2.0.6.4) |

> 运行环境依赖（.NET Framework 4、Access Database Engine）为 Microsoft 官方组件，请从
> [微软官方渠道](https://dotnet.microsoft.com/download/dotnet-framework/netframework) 获取。

---

## 目录结构

```
docs/          教程正文（Markdown，纯文本，可 diff）
  general/     通用支持
  gxm/         GXM 系列（主推）
  epa/         EPA 系列（价格线）
  standard/    使用规范
release/       版本化发布资产清单（manifest.json）
site/          官网生成产物（由 docs/ 生成，勿手改）
```

---

## 版本与变更

- 全文变更记录：[CHANGELOG.md](CHANGELOG.md)
- 驱动与安装包版本清单：[release/manifest.json](release/manifest.json)

---

## 反馈与支持

- **发现教程错误或有新问题** → 提 [Issue](https://github.com/gudecard/Gudecard-Support/issues)，请注明机型与现象
- **官方售后**：020-38207273（广州证卡科技有限公司）

---

## 许可

教程内容采用 [CC BY-NC-ND 4.0](LICENSE) 授权：允许全球客户自由阅读与引用（保留署名），禁止改写、改编或用于商业转售。

驱动与安装包为固得卡自有产品，随产品分发，不适用上述许可。
