# PI HTML Studio 0.1.1

在 PI-Desktop 的当前会话中选模板、生成 HTML、预览和改稿。内置 HTML Anything（OpenMotion `legacy`）的 81 套设计规则，分为 13 类。安装后不需要源码、Node.js、Next.js 服务、其他 AI CLI 或单独的 API Key。

## 安装

需要 PI-Desktop 0.24.0 或更高版本。

1. 从 [GitHub Releases](https://github.com/hewinloose/pi-html-studio/releases/latest) 下载 `local.html-studio-0.1.1.piplug`，在 PI-Desktop 插件页选择「从文件安装」并打开该文件。开发时也可选择「加载开发插件」，指向包含 `manifest.json` 的本目录。两种方式选一种，不要重复加载相同 ID。
2. 如果已有脚手架创建的开发实例，请先卸载该开发实例再装包，或重新加载开发目录。新增权限不能靠热重载生效。
3. 阅读并确认两项高权限：`renderer.extension` 在主窗口添加输入框按钮，`agent.tool.register` 注册只读模板工具。渲染动作只声明 `composer.insertText`。插件本身不读取对话或草稿、不扫描项目、不联网、不直接调用模型、不代替用户发送。
4. 在支持渲染器插槽的 PI-Desktop 本地 Agent 会话中查找输入框左侧工具栏的**叠层图标**，悬停提示「设计模板」。如果没有出现，请检查版本、项目激活范围和授权，确认不是远程会话或终端版 pi。

## 第一次使用

- 点击叠层图标，默认显示推荐。输入「瑞士 PPT」或 `Swiss`，点击卡片放大预览，再点「使用模板」。指令插入光标处；如果有选区，将按 PI 的规则替换选中文字。**不会自动发送**。
- 添加季度总结文件，补充「做成 8 页演示稿，最后一页列出行动项」，确认后发送。也可直接说「用 HTML Studio 找一套财报模板」。
- 当前 Agent 根据 `html_studio_templates` 返回的设计规则制作 HTML。新建时默认保存到项目的 `html-studio/` 下，遇到同名文件加序号；无项目时建议使用会话临时目录，会话删除前请另存。Agent 使用 `BrowserPreview` 打开成品。继续说「只改第 3 页，其他页不动」即可让 Agent 基于原文件改稿。
- 支持 Tab / Shift+Tab 移动焦点，搜索框 Enter 预览第一项，Esc 返回或关闭。界面跟随 PI 的语言和深浅主题。切换会话时依据宿主可见面板、切换状态和侧栏标记关闭图库；如宿主版本改变这些界面标记，请关闭图库重新选择。

## 使用边界

图库离线运行，仅显示静态图片，不执行上游示例。此版本 77 张为本地渲染的截图，另 4 张标明「示意图」。示例仅作风格参考。模型生成、文件保存、预览和改稿由 PI 的 Agent 完成，取决于会话的工具权限、模型能力与额度，不保证完全离线。幻灯片是 HTML，视频类是 HTML 动态分镜，不导出 PPTX、PNG、MP4 或直接发布到社交平台。

只读工具 `html_studio_templates` 支持 `search`（`query` 留空按推荐排序，最多六条摘要）和 `get`（精确 `id`）。在 PI 中的完整工具名为 `plugin_local_html_studio_html_studio_templates`。若提示工具不存在，请检查插件是否已启用、重新加载或开启新的本地会话。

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
