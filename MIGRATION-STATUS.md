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
| **图片资源** | **255 张** | ⛔ **待迁移**（需飞书下载权限） |
| **视频资源** | **30 个 mp4** | ⛔ **待迁移**（需飞书下载权限） |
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

## 三、阻塞项：飞书图片与视频下载

### 现象

图片与视频无法下载到本仓库，原因有两层：

1. **bot 身份缺 scope**：应用 `cli_aaba788151acdcc4` 未开通
   `drive:file:download` / `drive:download` / `drive:export:readonly` / `docs:document:export`
   → `lark-cli drive +download` 与 `drive +export` 均报 `99991672 Access denied`
2. **用户身份令牌已过期**：`tokenStatus: expired`（2026-11-18 过期），
   `refreshExpiresAt` 2026-11-25 亦已失效，且 `dpopKeyStatus: missing`
   → 无法以 user 身份执行下载
3. **匿名下载返回登录页**：`gudecard.feishu.cn/file/<token>` 匿名访问返回
   92,745 字节的飞书 passport 登录页 HTML，不是图片本体

### 已验证可行的替代路径

- **bot 身份读文档正文**：`lark-cli docs +fetch --as bot` ✅ **可用**（已成功抓取全部 20 篇）
  > 注：既有手册《support-sync-runbook.md》中"不要改用 bot 身份（bot 看不到用户文档）"的记载**已过时**，
  > 实测 2026-12-24 bot 身份可正常读取这批 wiki 文档。建议更新该手册。

### 解除阻塞的三个选项（任选其一）

| 选项 | 操作 | 说明 |
|---|---|---|
| **A. 补 bot 权限**（推荐） | 在飞书开放平台为应用 `cli_aaba788151acdcc4` 开通 `drive:file:download` 或 `drive:export:readonly` | 一次配置，长期可用；需应用管理员在开放平台操作 |
| **B. 重新登录用户身份** | 在可信交互会话执行 `lark-cli auth login` 完成设备码授权 | 刷新 token 与 DPoP 密钥；用户 scope 已含 `docs:document.content:read` 与 `drive:file:view_record:readonly` |
| **C. 人工导出** | 由有权限同事从飞书批量导出图片/视频到本地后交付 | 一次性成本，255 张图 + 30 个视频量不小 |

### 资产迁移方案（权限打通后执行）

```
飞书 file-token
  → lark-cli drive +download --file-token <token> --output docs/<path>/assets/<id>.<ext>
  → 按文档所属机型放入对应目录的 assets/ 子目录
  → 视频体积大，不入 Git 正文，挂 GitHub Release（release/manifest.json 登记）
```

- 图片入库后需补 `.gitattributes` 中的图片类型声明（已含 png/jpg/webp）
- 视频不入库：`*.mp4` 需加入 `.gitignore`，正文只留 Release 下载链接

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
