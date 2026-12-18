# dsh-host-paths-adapter

让 **DeepSeek Harness 桌面端**的聊天输入框可以直接**拖入文件或文件夹**，并给出真实本地路径（作为 `@路径` 引用）。

## 背景

- 桌面壳的 preload（`resources/app/lib/preload.cjs`）通过 `contextBridge` 只暴露：
  - `__DSH_DESKTOP_FILE_PATH__`，方法 `getPathForFile(file) -> string`
- 但会话 UI（`dsh-client-ui-conversation`）在"添加文件夹/拖入"时找的是：
  - `globalThis.__DSH_HOST_PATHS__`，方法 `pathFor(file) -> string`
- 两者键名对不上 → `hostPathBridge()` 恒为 `undefined` → 拖入文件夹被拒，弹：
  - 「只有桌面端支持添加文件夹，浏览器里请添加单个文件」

本插件把缺的这层适配补上，不改 DSH 安装目录、不改 preload、不碰 `dsh-purge`。

## 原理

会话 UI 在 **会话绑定（`inject(sessionId)`）时一次性捕获** `hostPathBridge()`，所以补丁必须在页面最早时机就位：

- **宿主半侧（`index.js`）**：监听 `webserver/index-inject`，向页面 `<head>` 注入一段内联脚本，把
  `__DSH_DESKTOP_FILE_PATH__.getPathForFile` 包成 `__DSH_HOST_PATHS__.pathFor`；
- **浏览器半侧（`client.js`）**：作为兜底再设一次（官方未来版本若已提供则不覆盖；浏览器模式静默 no-op）。

注入脚本只做一次全局赋值，所有分支都有保护，最坏情况是「没效果」，不会破坏应用。

## 安装

1. 把本仓库放进工作区（例如 `default-workspace/plugins/dsh-host-paths-adapter`）
2. profile（如 `~/.dsh/profiles/desktop`）的 `package.json`：
   - `dependencies` 加 `"@local/dsh-host-paths-adapter": "link:<本仓库绝对路径>"`
   - `dsh.profile.bundles` 追加 `"@local/dsh-host-paths-adapter"`
3. 在 profile 目录跑 `pnpm install`
4. **完全重启 DSH Desktop**（宿主半侧代码只在启动时加载一次，热重载不重新执行；托盘退出再打开）

## 验收

- 拖一个**文件夹**进输入框 → 出现 `@路径/` chip = 通过
- 拖**单个文件**照旧正常
- 浏览器模式（非桌面）拖文件夹仍提示「只能桌面端」= no-op 生效，正常

## 已知限制

- 若 `getPathForFile(directoryFile)` 对目录返回空串，UI 会提示「无法获取文件夹路径」——这是上游 API 的限制，适配层修不了（需要 `webkitGetAsEntry` 目录解析之类，本插件不承担那部分）。
- 只验证过 `dsh-plugin-desktop@2.0.17` + `dsh-client-ui-conversation@0.2.0-rc.2`；其他版本键名可能变化。

## 卸载

删除 profile 里的依赖与 bundles 登记、`pnpm install`、重启即可；或移除本仓库。卸载后行为回到原状（文件夹仍被拒），无残留副作用。

## 许可

个人自用项目，未附许可协议。

## License

MIT © 2026 Shane-QS
