# @local/dsh-global-rules

**English summary** — A DSH bundle (Host + Client) that maintains a list of long-lived user rules and injects them into the system prompt of every model request.
Rules are managed in the "Global rules" panel in the left sidebar, where each rule can be added, edited, enabled/disabled, and deleted individually.
Enabled rules are injected as a `<global_rules>` section for the main session, sub-agents, and newly created sessions, taking effect from the next request without a restart.
Rule data is stored as JSON at `$DSH_HOME/rules/global.json` (`$DSH_HOME` defaults to `~/.dsh`).

DSH 私有 bundle（**Host 半 + Client 半**）：维护一组「用户长期规则」，作为 system prompt 段落注入每次模型请求（主会话、子代理以及之后新建的会话）；左侧边栏的「全局规则」面板负责逐条新建/编辑/删除/启停，Host 半另提供同源 HTTP 路由供其读写。

## 行为

- 只有「总开关开启 + 该条规则启用 + 文本非空」的规则会被注入。
- **1 条**可注入规则时，注入 `PROMPT_HEADER` + 空行 + `<global_rules>` 包裹的原文（无编号）。
- **多条**时，每条按列表顺序渲染为 `【规则 N】\n<原文>`，块之间空一行，再由 `<global_rules>` 包裹。
- 规则原文中的 `</global_rules>` 会被转义为 `<\/global_rules>`，避免提前闭合注入块。
- 注入段名为 `user:global-rules`（order `1`），使用 `interpolate: false`，`{{...}}` 不会被当作模板表达式处理。
- 修改规则内容后，下一次模型请求即生效，**不需要重启**。
- 修改 `index.js` 等 Host 代码后，**必须重启 DSH** 才会加载新代码（升级到 v0.2.0 属于这一类）。

## 数据文件

路径为：

```text
$DSH_HOME/rules/global.json
```

`$DSH_HOME` 的解析顺序：

1. 环境变量 `DSH_HOME`；
2. 环境变量 `DSH_PROFILE_DIR` 的父目录；如果该父目录名为 `profiles`，再取上一级；
3. `~/.dsh`。

文件形状（v2）：

```json
{
  "version": 2,
  "enabled": true,
  "rules": [
    { "id": "r-xxxxxxxx-...", "text": "始终用中文回答。", "enabled": true, "savedAt": "2026-12-05T06:00:00.000Z" }
  ],
  "savedAt": "2026-12-05T06:00:00.000Z"
}
```

- `version` 固定写 `2`。
- `enabled`：总开关；为 `false` 时任何规则都不注入。
- `rules`：按界面顺序排列的规则数组。每条含 `id`（面板列表 key）、`text`、`enabled`（该条是否注入）、`savedAt`（ISO 字符串或 `null`）。
- 规则 **总字数上限 20000 个字符**（所有规则 `text` 长度之和）：保存时按数组顺序累加，最后一条在剩余额度内被截断，额度用尽的规则被丢弃；单条同样会被截断。
- 规则 **条数上限 200**：超出的条目在保存时被丢弃。
- 保存时先写 `global.json.<pid>.tmp`，再重命名到目标文件（原子写）。
- 从第二次保存开始，旧文件会复制为 `global.json.bak`（只保留一份，覆盖更新）；首次保存时若文件不存在则不生成备份。
- 读取带 mtime + 文件大小的缓存，文件被外部改动后会自动重新解析。

### 从 v0.1.0（单段文本）迁移

旧文件形状是 `{ "enabled": true, "text": "……" }`。v0.2.0 **自动读取兼容**，无需手工迁移：

- `text` 非空 → 读成**恰好一条规则**（内容原样保留，`id` 自动生成，`savedAt` 为 `null`）；
- `text` 为空（或只有空白）→ 空规则数组；
- 读取时**不写盘**，旧文件原样保留；下一次保存（任一面板写入）才落成 v2 形状，同时旧文件进 `global.json.bak`（内容仍是 v1，可回滚）。

## HTTP 路由

同源前缀：`/global-rules/api`。

```text
GET  /global-rules/api/state   读取完整 v2 状态
POST /global-rules/api/state   按字段合并并保存
```

GET 返回 normalize 后的 v2 形状 `{version, enabled, rules, savedAt}`（旧文件呈现为单条规则）。

POST 请求体是部分字段：

| 请求体 | 语义 |
| --- | --- |
| `{ "enabled": true }` | 只改总开关，`rules` 原样保留 |
| `{ "rules": [ ... ] }` | 整组替换（normalize + 截断），顶层 `savedAt` 置为当前 ISO 时间 |
| `{ "text": "……" }` | **兼容旧客户端**：用这一条替换整个列表（`text.trim() === ''` 时清空），顶层 `savedAt` 置为当前 ISO 时间 |

- `rules` 与 `text` 同时出现时，`rules` 优先。
- 每条规则会容错 normalize：`text` 不是字符串 → `''`；`enabled` 不是布尔 → `true`；`id` 缺失/为空/重复 → 自动生成 `r-<uuid>`；`savedAt` 非非空字符串 → `null`。
- 顶层 `savedAt` 由 Host 在保存时写入，请求体里的该字段不参与合并。
- 响应始终是完整的 v2 状态，便于面板直接替换本地状态。
- 请求体上限 1,100,000 字节；JSON 损坏、`Content-Length` 超限或实际读取超限返回 `400`。
- 未知 action 返回 `404`；非 GET/POST 返回 `405` 并带 `Allow: GET, POST`。
- 所有响应都是 `application/json; charset=utf-8`，并带 `cache-control: no-store`。
- 状态文件损坏（无法解析）时回退到默认空状态，不抛错。

## 升级到 v0.2.0 的注意事项

1. **重启 DSH**：`index.js` 是 Host 代码，替换后不重启仍会按 v1 处理（单段文本），面板的逐条编辑会表现异常。
2. **重启前先别刷新页面**：磁盘上的新 client 会立刻加载，但 Host 仍是旧代码 —— 新面板读不到 `rules`，会显示空列表。先重启，再刷新/使用。
3. **旧面板要刷新页面**：升级前就已打开的页面仍运行旧 client bundle（单段文本框）。重启后页面会重新加载；若仍看到单段文本框，按 Ctrl+F5 强刷。
4. 数据无需手工迁移，旧 `global.json` 会自动读成一条规则。

## 安装

> 本机已于 2026-12-05 以 `link:` 方式装进 desktop profile（升级见上方"升级到 v0.2.0 的注意事项"）；下面是换机器/重装时可复用的安装方式。

1. 在 DSH 会话中调用 `plugin_manager` 的 `install_bundle`，`target` 传本地目录：

   ```text
   D:\deepseekwork\tools\dsh-global-rules
   ```

2. 使用 CLI：

   ```powershell
   dsh plugin --profile desktop add "D:\deepseekwork\tools\dsh-global-rules"
   ```

`cordis.patch.yml` 会插入 id 为 `global-rules` 的插件条目并默认启用。若安装后未生效，按 DSH 的提示重启。

## 卸载与回滚

- 停用/卸载：在 Plugin Manager 中关闭该插件，或调用 `plugin_manager` 的 `remove_bundle`；也可以按所用 profile 的常规方式移除 bundle。卸载不会自动删除规则数据。
- 清除数据：删除 `$DSH_HOME/rules/global.json` 和 `global.json.bak` 即可回到默认空状态。
- 回滚内容：在 DSH 停止写入后，把 `global.json.bak` 复制回 `global.json`，下一次请求即读取旧内容。
- 回滚代码：恢复上一版插件目录（v0.1.0）后重启 DSH。v1 代码读不了 v2 文件里的多条规则（`text` 字段不存在 → 视为空），因此回滚代码前建议先回滚内容。
- 卸载/重装后也应重启确认 Host 代码已更新。

## 限制

- 只提供**全局规则**；没有项目级、目录级或多规则集功能。
- 规则总字数上限 20000 字符、条数上限 200 条（均为保存时截断/丢弃）。
- 规则是提示词约束，不是权限或安全机制；不能覆盖 DSH/模型的安全要求。
- **不要**与官方 AGENTS.md 加载器同时启用，否则同一类长期指令可能被重复注入或相互冲突。
- 面板切走后组件会被卸载，**未保存的草稿不会保留**；请求没有超时/取消，路由挂起时状态会停留在加载/保存中（本地同源，正常情况不会发生）。
- 用**脚本**调用 `POST /global-rules/api/state` 时，请求体必须按 UTF-8 发送：Windows PowerShell 5.1 的 `Invoke-RestMethod` 会把中文字符串按 Latin-1 发出，存进去会变成 `?`（2026-12-05 实装验证时踩到）。浏览器面板用 `fetch` + `JSON.stringify`，不受影响。

## 验证状态（2026-12-05）

- `node --check index.js` / `node --check client.js` 通过；
- `node tests/selftest.mjs`：**26/26 通过**（旧格式迁移、v2 形状、逐条增删改/顺序/id 生成与去重、逐条启停、多条与单条注入格式、跨条 20000 截断、200 条上限、旧客户端 `{text}` 兼容、坏字段容错、闭合标签转义、400/404/405、`.bak`、原子写、损坏文件回退、section 元数据）；
- 契约对账 **21/21**（迁移、编号注入、逐条停用、去重、截断、槽位、报文）；Client 冒烟 **11/11**（模块 id、两个槽位注册、组件类型）；
- 全部文件 UTF-8 无 BOM；
- **v0.1.0 已实机验证**（2026-12-05）：路由 200、系统提示出现 `<global_rules>`、清空后同一会话内立即消失、`sidebar.panellist` 与 `main` 槽位 `active`；
- **v0.2.0 尚未在真实页面验证**：Host 代码已就位，等重启 DSH 后生效；列表交互与视觉待重启后目验。

## 自测

```powershell
node --check index.js
node tests/selftest.mjs
```

自测会使用 `os.tmpdir()` 下的独立临时目录作为 `DSH_HOME`，覆盖上述场景，结束后自动清理。
