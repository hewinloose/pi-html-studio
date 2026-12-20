# PI HTML Studio 0.7.0

PI-Desktop 与 Pi CLI 共用一套本机浏览器图库，包含 83 张卡片、14 个分类、89 套独立生成规则（HTML Anything / OpenMotion `legacy` 的 81 套模板和 8 套本地工程图）。无需另外启动 Web 服务或安装前端依赖。

## PI-Desktop

1. 在 PI-Desktop 0.24.0 或更高版本的插件页，从文件安装 `dist/local.html-studio-0.7.0.piplug`，或加载包含 `manifest.json` 的开发目录。两者选其一。
2. **从内嵌图库旧版升级请重新加载目录或安装新版并授权**，热重载不能授予新增的 `shell.openExternal`（调用系统默认浏览器）。另有 `renderer.extension`（输入框按钮及回填）和 `agent.tool.register`（只读模板工具）。0.7.0 相比 0.6.0 没有新增权限。
3. 在本地 Agent 会话点击输入框左侧的**叠层图标**「设计模板」。浏览器页面沿用启动时的 Desktop 语言和深浅主题，不再显示内嵌图库弹窗。

## Pi CLI

在本机交互式 Pi CLI 中使用（已验证 1.10.0）。在项目目录运行以下命令之一：

```powershell
pi -e .\cli.js       # 仅本次启动加载
pi install .         # 或持久安装本目录；之后重新启动 pi
```

输入 `/html` 并回车。Windows、macOS、Linux 分别通过系统 URL 处理程序、`open`、`xdg-open` 打开默认浏览器。需有本地图形环境；安装 Desktop 包不会同时安装 CLI 扩展。

## 使用模板

- 在「示例画廊」按场景和类型筛选，或搜索「瑞士 PPT」、`Swiss`、示例标题或标签。点击卡片，或在搜索框按 Enter 打开首项。列表只加载可视区域附近的示例。
- 详情页渲染真实 HTML。用 `−` / `+` 缩放（10%–400%），`1:1` 查看原始尺寸，也可适应窗口或全屏。长页面可滚动，幻灯片可用左右方向键或页码旁的箭头翻页。Esc 退出全屏或返回列表，保留筛选与滚动位置。
- 点击「使用模板」将指令插入启动图库的输入框，**不会自动发送**。Desktop 按宿主规则替换选区，CLI 使用编辑器粘贴。返回 PI，补充内容并确认后发送。例如：「做成 8 页季度总结，最后一页列出行动项」。
- 每次打开只允许成功回填一次。图库仅监听本机 `127.0.0.1` 的随机端口，使用随机路径，20 分钟后失效。切换会话、卸载或重新打开会使旧页面无法继续回填；此时请从目标会话重新打开。插件只提供图库资源，浏览器提交模板 ID，不读取对话、草稿或项目文件。
- Agent 根据规则制作单文件 HTML，默认保存至 `html-studio/`，遇同名文件加序号。Desktop 可调用 `BrowserPreview` 预览成品；CLI 提供文件路径。之后可以继续要求修改原文件。

## 同一卡片切换模板

在详情页顶部切换场景，保留缩放，重新载入对应示例。搜索原模板名、场景名或 ID 可直接打开对应预览。「使用模板」只回填当前场景的原始 ID，不带入预览页码或演示步骤。

| 卡片 | 场景一 | 场景二 |
| --- | --- | --- |
| 社交帖子卡 | Twitter 分享卡 `card-twitter` | X 帖子卡 `social-x-post-card` |
| 文章 | 杂志文章 `article-magazine` | 博客长文 `blog-post` |
| 演示稿 | 通用 Simple `deck-simple` | Keynote 风格 `ppt-keynote` |

## 交互式工程图

选择类型「工程图」或搜索 `Archify`，可见系统架构图、时序图、流程图、状态机图和工程时间线。时序图、流程图和状态机图也可在详情页顶部切换场景；搜索「代码状态机」等具体场景，打开卡片即可直达对应预览。

在「工程图」中搜「代码」或「源码」可单独查看三套 JavaScript 示例。点图定位源码行，点可交互的行反查图；同一行执行多次时，重复点击即可轮换。预览是内置示例推演，不会自动读取或运行项目代码。使用模板后可在会话中指定自己的文件和函数，例如「根据 `src/tasks.ts` 的 `reduce` 画代码状态机，标出失败和取消路径」。

| 卡片 | 场景与模板 ID | 示例与交互 |
| --- | --- | --- |
| 系统架构图 | 订单平台 `diagram-architecture` | 点选组件，查看直接连接、所有上游或下游。 |
| 时序图 | 系统交互 `diagram-sequence` | 对比缓存命中与回源，单步查看消息或聚焦参与者。 |
| 时序图 | 源码调用 `diagram-source-sequence` | 逐步查看异步配置加载的调用与返回，区分读取失败和 JSON 解析异常。 |
| 流程图 | 业务审批 `diagram-workflow` | 切换小额直批、大额会签、退回补正、部门驳回和财务驳回。 |
| 流程图 | 代码控制流 `diagram-source-flow` | 跟踪 `firstEven` 的循环、跳过和提前返回，切换命中、全奇数和空数组。 |
| 状态机图 | 工单生命周期 `diagram-lifecycle` | 模拟认领、补充材料、重新打开和关闭；点选状态只查看定义。 |
| 状态机图 | 代码状态机 `diagram-source-fsm` | 对照任务 reducer 的状态表，触发启动、失败、重试、完成和取消。 |
| 工程时间线 | 故障复盘 `diagram-timeline` | 按发布、监控或处置筛选事件，按可见事件计算间隔。 |

分组仅影响图库展示。Agent 的 `search` 和 `get` 仍使用原来的 89 套独立生成规则，所有模板 ID 保持不变。

交互设计参考 [Archify](https://github.com/tt-a1i/archify)，示例与生成规则为本地独立实现，无需安装 Archify，不包含其编辑器或导出工具。

## 使用边界

图库和预览离线运行，不调用模型。80 套示例改编自上游 HTML；FlowAI 团队仪表盘因上游缺少被引用的页面，按模板规则制作了标注为「本地适配示例」的交互页面。示例在隔离的 iframe 内渲染，允许本地脚本展示图表和动效，不授予同源权限。使用本机可用字体，统一幻灯片翻页，示例内外链禁用；卡片的来源链接可主动在新标签打开。示例页数和交互仅作风格参考。

模型生成、文件保存、预览和改稿由 PI 的 Agent 完成，取决于会话的工具权限、模型能力与额度，不保证完全离线。幻灯片是 HTML，视频类是 HTML 动态分镜，不导出 PPTX、PNG、MP4 或直接发布到社交平台。

只读工具 `html_studio_templates` 支持 `search`（`query` 留空按推荐排序，最多六条摘要）和 `get`（精确 `id`）。Desktop 中的完整工具名为 `plugin_local_html_studio_html_studio_templates`，CLI 中直接使用 `html_studio_templates`。若提示工具不存在，请检查插件是否已启用、重新加载或开启新的本地会话。

## 开发、测试与打包

使用 Node.js 22.19+ 和 Chrome；Edge 用户可设置 `$env:CHROME_CHANNEL = 'msedge'`。测试和使用已生成资源不需要上游仓库。

```powershell
npm ci --ignore-scripts
npm test
# 仅重新生成资源时需要：指定含固定提交的本地 Git 仓库
$env:OPENMOTION_DIR = 'D:\code\openmotion'
npm run examples  # 仅更新 HTML 示例、画廊元数据和第三方声明
# npm run refresh  # 全量导入规则和示例，并重建旧版截图
```

`import` 和 `examples` 只处理 OpenMotion 的 81 套模板。`templates/diagrams.js` 单独维护 8 套本地规则和元数据，图库按 ID 将 `gallery/diagrams/` 下的画布与对应脚本组合成自包含 HTML。刷新上游资源不会覆盖本地工程图。

`examples` 通过 Git 读取固定提交并校验每份示例的 SHA-256，编译 Tailwind、内联 Chart.js、移除远程资源，生成 `assets/examples.json`、`assets/sample-meta.mjs` 和 `assets/THIRD-PARTY-NOTICES.txt`。图库不再读取旧版截图。测试在模拟宿主和真实 Chrome 中运行，不调用模型；不等同于在真实 PI 实例中安装、授权和生成。

在 PI 中对该目录依次运行官方 `PluginCheck`、`PluginPack`。若已在 PATH 配置官方 DevKit 的 `pi-plugin` CLI，也可用 `npm run check`、`npm run pack:plugin`。不要手工压缩。生成的 `dist/` 和开发依赖不纳入版本控制。

来源：[nexu-io/openmotion · 975fb3b](https://github.com/nexu-io/openmotion/tree/975fb3bcb98f1777781fb4c738902d36e32c8c46)，Apache-2.0。修改及归属见 `NOTICE`、`LICENSE`；模板级来源及灵感链接保存在 `templates/library.json` 的 `source`、`credit`、`reference`。
