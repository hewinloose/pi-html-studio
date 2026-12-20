# PI HTML Studio 0.2.0

PI-Desktop 与 Pi CLI 共用一套本机浏览器图库。内置 HTML Anything（OpenMotion `legacy`）的 81 套设计规则、13 个分类。无需另外启动 Web 服务或安装前端依赖。

## PI-Desktop

1. 在 PI-Desktop 0.24.0 或更高版本的插件页，从文件安装 `dist/local.html-studio-0.2.0.piplug`，或加载包含 `manifest.json` 的开发目录。两者选其一。
2. **升级旧版请重新加载目录或安装新版并授权**，热重载不能授予新增的 `shell.openExternal`（调用系统默认浏览器）。另有 `renderer.extension`（输入框按钮及回填）和 `agent.tool.register`（只读模板工具）。
3. 在本地 Agent 会话点击输入框左侧的**叠层图标**「设计模板」。浏览器页面沿用启动时的 Desktop 语言和深浅主题，不再显示内嵌图库弹窗。

## Pi CLI

在本机交互式 Pi CLI 中使用（已验证 1.10.0）。在项目目录运行以下命令之一：

```powershell
pi -e .\cli.js       # 仅本次启动加载
pi install .         # 或持久安装本目录；之后重新启动 pi
```

输入 `/html` 并回车。Windows、macOS、Linux 分别通过系统 URL 处理程序、`open`、`xdg-open` 打开默认浏览器。需有本地图形环境；安装 Desktop 包不会同时安装 CLI 扩展。

## 使用模板

- 进入推荐列表，输入「瑞士 PPT」或 `Swiss`。点击卡片或在搜索框按 Enter 预览第一项；可缩放，多页模板可用左右方向键翻页，Esc 返回列表（正在回填时请等待结果）。
- 点击「使用模板」将指令插入启动图库的输入框，**不会自动发送**。Desktop 按宿主规则替换选区，CLI 使用编辑器粘贴。返回 PI，补充内容并确认后发送。例如：「做成 8 页季度总结，最后一页列出行动项」。
- 每次打开只允许成功回填一次。图库仅监听本机 `127.0.0.1` 的随机端口，使用随机路径，20 分钟后失效。切换会话、卸载或重新打开会使旧页面无法继续回填；此时请从目标会话重新打开。插件只提供图库资源，浏览器提交模板 ID，不读取对话、草稿或项目文件。
- Agent 根据规则制作单文件 HTML，默认保存至 `html-studio/`，遇同名文件加序号。Desktop 可调用 `BrowserPreview` 预览成品；CLI 提供文件路径。之后可以继续要求修改原文件。

## 使用边界

图库离线运行，仅显示静态图片，不执行上游示例。此版本 77 张为本地渲染的截图，另 4 张标明「示意图」。示例仅作风格参考。模型生成、文件保存、预览和改稿由 PI 的 Agent 完成，取决于会话的工具权限、模型能力与额度，不保证完全离线。幻灯片是 HTML，视频类是 HTML 动态分镜，不导出 PPTX、PNG、MP4 或直接发布到社交平台。

只读工具 `html_studio_templates` 支持 `search`（`query` 留空按推荐排序，最多六条摘要）和 `get`（精确 `id`）。Desktop 中的完整工具名为 `plugin_local_html_studio_html_studio_templates`，CLI 中直接使用 `html_studio_templates`。若提示工具不存在，请检查插件是否已启用、重新加载或开启新的本地会话。

## 开发、测试与打包

使用 Node.js 22.19+ 和 Chrome；Edge 用户可设置 `$env:CHROME_CHANNEL = 'msedge'`。测试和使用已生成资源不需要上游仓库。

```powershell
npm ci --ignore-scripts
npm test
# 仅重新生成模板和截图时需要：指定含固定提交的本地 Git 仓库
$env:OPENMOTION_DIR = 'D:\code\openmotion'
npm run refresh
```

`refresh` 通过 Git 读取固定提交中的正文、元数据和示例，生成 `templates/` 数据及 `assets/covers.mjs`。使用本地 Tailwind 样式，截图时禁用页面脚本、阻止外部请求，按示例 SHA-256 校验对应关系。测试在模拟宿主和真实 Chrome 中运行，使用固定 HTML 样例，不调用模型；不等同于在真实 PI 实例中安装、授权和生成。

在 PI 中对该目录依次运行官方 `PluginCheck`、`PluginPack`。若已在 PATH 配置官方 DevKit 的 `pi-plugin` CLI，也可用 `npm run check`、`npm run pack:plugin`。不要手工压缩。生成的 `dist/` 和开发依赖不纳入版本控制。

来源：[nexu-io/openmotion · 975fb3b](https://github.com/nexu-io/openmotion/tree/975fb3bcb98f1777781fb4c738902d36e32c8c46)，Apache-2.0。修改及归属见 `NOTICE`、`LICENSE`；模板级来源及灵感链接保存在 `templates/library.json` 的 `source`、`credit`、`reference`。
