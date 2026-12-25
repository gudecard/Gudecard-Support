# 迁移状态台账

> 本文件跟踪飞书 → GitHub 教程正文的迁移进度。
> 最后更新：2026-12-24

---

## 一、总体进度

| 项 | 数量 | 状态 |
|---|---|---|
| 教程条目总数（对应官网 28 个条目） | 20 | ✅ 正文已全部迁入 |
| 分区索引页 | 3 | ✅ 已建 |
| 使用规范（卡片质量与打印规范） | 1 | ✅ 已迁入（正文完整） |
| 教程正文真实文字 | 853 行 / 94,789 字符 | ✅ 已迁入 |
| **图片资源** | **255 张** | ✅ **已迁移 255/255，零失败**（213 PNG + 42 JPG，125.6 MB，按机型分目录） |
| **视频资源** | **26 个 mp4** | ✅ **已托管**（1,194 MB → `tutorials-v1.0` Release；6 个超限改 1080P 转码版） |
| **软件包** | **9 个** | ✅ **已托管**（7 个自有 → `software-v2.0.6.4`；2 个微软组件走官方源） |
| **飞书外链** | 26 → **0** | ✅ **已清零**（教程内容全部零登录可达） |
| **故障代码表** | 184 个错误码 | ✅ **已迁入**（`docs/gxm/xr260d-k/error-codes.md`） |
| **synced_reference 引用块** | **32 处** | ⛔ **待补全**（内容在飞书公共区块，需逐一抓取） |

---

## 二、迁移质量自检

| 检查 | 结果 |
|---|---|
| 死链 | 0 ✅ |
| front-matter 完整性与 id 一致性 | 24/24 ✅ |
| series 字段大小写统一 | ✅（gxm/epa/general） |
| 孤立 blockquote 残留 | 0 ✅ |
| 图片 alt 描述完整保留 | ✅（255 张全保留原描述） |
| 飞书专有语法残留 | 已清理：callout / grid+column / cite / readonly-block / figure / source |

---

## 三、飞书图片与视频下载（已解决）

### 实际根因（此前判断有误，已更正）

**不是**「应用缺 drive 权限」。实测 `lark-cli auth scopes` 显示 `drive:file:download` **早已开通**
（应用共 224 项 scope，含 `drive:file:upload`、`docs:document:export`、`wiki:node:read` 等）。

真正原因有两层：
1. **user 身份令牌过期 + DPoP 密钥丢失**
   （`tokenStatus: expired` 2026-11-18、`refreshExpiresAt` 2026-11-25 失效、`dpopKeyStatus: missing`）
2. **bot 身份没有 drive 权限** —— `drive:file:download` 只对 user 身份生效

### 已执行的修复（2026-12-25）

```bash
# 设备码授权，重新绑定 user 身份并重建 DPoP 密钥
lark-cli auth login --scope "drive:file:download,drive:file:readonly,drive:drive:readonly,docs:document.content:read,wiki:node:read" --no-wait --json
lark-cli auth login --device-code <device_code>
```

授权结果：`Successfully authorized — drive:file:download, drive:file:readonly, drive:drive:readonly,
docs:document.content:read, wiki:node:read`

### 关键调用要点

| 要点 | 说明 |
|---|---|
| **用 `drive +preview` 而非 `+download`** | `+download` 直连返回 HTTP 403；`+preview --type source_file` 正常 |
| **必须 `--as user`** | bot 身份报 `99991672 Access denied`（drive scope 仅对 user 生效） |
| **大文件需重试** | 偶发 `INTERNAL_ERROR received from peer`（HTTP/2 流中断），重试即成功 |
| **超大文件改用转码版** | `--type mp4_1080p` / `mp4_720p`，体积远小于原文件，适合全球分发 |
| **扩展名靠魔数判定** | 飞书原文不带文件名后缀，须用 `detect-filetype.mjs` 判真实类型 |

### 遗留

- 部分 MC660 / EPX300 视频在飞书报 `90003030 file no exist`（源文件已失效），须人工确认是否重制

---

## 四、synced_reference 待补全（32 处）

飞书教程中的部分章节引用了**公共文档** `ADZ8dfNYtoz5rRxvqNcc7A3vnyf` 的区块，
这些内容在不同机型文档间复用（典型如"安装软件""制作模板""注意事项"三节）。

**处理方案**（不需要额外权限，bot 已可读该公共文档）：

1. 用 `lark-cli docs +fetch --doc ADZ8dfNYtoz5rRxvqNcc7A3vnyf --scope range
   --start-block-id <block> --end-block-id <block>` 逐块取回
2. 展开为该机型文档的正文内容，替换占位标记
3. 已取回的公共文档全文缓存于 `.migration/syncblocks.json`（revision 1349，8,040 字符）

> 优先补全 `gxm/gs200-pro`、`gxm/mc660`、`epa/apteo`、`epa/epx300-ep2` 四个机型
> （synced 引用数最多：4 / 4 / 4 / 6），其余按需。

---

## 五、后续步骤（按优先级）

1. ⛔ **打通飞书下载权限** → 迁移 255 张图片 + 30 个视频
2. ⛔ **补全 32 处 synced_reference**
3. ⛔ **改写 49 条飞书外链** → GitHub 内部链接 / Release 链接
4. ⬜ 实现 `scripts/` 下 6 个校验脚本，让 CI 真正跑起来
5. ⬜ 生成 `site/support-page.html`，P2 单分区试点

---

## 六、仓库与远端

| 项 | 值 |
|---|---|
| 仓库 | `https://github.com/gudecard/Gudecard-Support`（public，默认分支 `main`） |
| 本地 | `D:\AI\编程\Gudecard-Support\` |
| 初始提交 | `fe06922` — 建立技术支持资料仓库骨架与同步治理基线（36 文件） |
| 备注 | 2026-12-24 GitHub 用户名由 `Dalaowang66` 改为 `gudecard`，仓库自动转移，内容完整继承；仓库内与台账中的引用已全部更新 |
