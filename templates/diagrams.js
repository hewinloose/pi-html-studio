'use strict';
// Local additions stay separate from the pinned OpenMotion import and its checksums.
const definitions=[
  {
    id:'diagram-architecture',zh:'系统架构图',en:'System Architecture',emoji:'🧩',name:'订单平台 · 系统架构图',
    tags:['系统架构','架构图','拓扑图','组件依赖','微服务','服务地图','topology','dependencies'],
    tagline:'点选服务，追踪全部上游或下游',
    description:'从接入层、订单服务到存储和异步通知，沿有向依赖排查变更影响。',
    body:`按入口、核心服务、数据与外部依赖划分有标题的区域。组件卡片标名称、技术角色，连线按调用方向标协议或动作，异步事件用虚线并给图例。蓝色强调当前组件。
点选组件显示职责、直接关联及连接含义。提供全图、上游、下游；按边方向正向或反向遍历全部可达节点，使用 visited 集合防环，突出实际经过的边，淡化其他分支。上下游为空时明确显示边界。不得把相邻位置当作依赖。`
  },
  {
    id:'diagram-sequence',zh:'时序图',en:'Sequence Diagram',emoji:'↔️',name:'商品查询 · 缓存命中与回源',
    tags:['时序图','顺序图','序列图','调用链','API','缓存','交互图','request response'],
    tagline:'逐条查看请求与返回，对比缓存命中和未命中',
    description:'沿参与者生命线查看消息方向、响应和数据变化，聚焦单个参与者的收发记录。',
    body:`参与者横向固定，顶部命名，向下画虚线生命线。每行一条带序号的水平箭头，标动作或返回值，调用实线、响应虚线，方向指向接收方。紫色高亮当前消息及两端。
支持点消息和上一步、下一步，展示发送者、接收者、载荷与结果；首尾禁用越界动作。点参与者聚焦相关消息。分支条件分开显示，切换后重置到对应序列首条，不让互斥条件同时发生。`
  },
  {
    id:'diagram-workflow',zh:'审批流程图',en:'Approval Workflow',emoji:'🔀',name:'采购申请 · 审批流程图',
    tags:['审批','工作流','流程图','分支','驳回','退回','flowchart','approval process'],
    tagline:'切换审批条件，查看放行、退回与驳回路径',
    description:'区分申请人、部门负责人和财务的职责，用金额门槛解释会签和例外分支。',
    body:`用泳道或节点角色明确经办人，入口、判断、操作和结果形态可辨。给每个判断出口写条件（含等号归属），绿色为通过，琥珀色为退回，红色为驳回。退回有补正回路，驳回是终点。
用可切换的条件或案例演示不同路径；只高亮该案例实际访问的有向边，按序列出经办人、依据和最终结果。点任一步骤查看责任、所需材料和后续动作。核对金额边界与所有分支出口。`
  },
  {
    id:'diagram-lifecycle',zh:'状态生命周期图',en:'State Lifecycle',emoji:'🔄',name:'工单处理 · 状态生命周期图',
    tags:['状态图','状态机','生命周期','状态流转','state machine','state diagram','lifecycle'],
    tagline:'触发合法事件，查看流转条件与历史',
    description:'模拟认领、解决、重新打开和关闭，区分当前状态、可达去向和终态。',
    body:`从状态集合与转换表生成图。节点是状态而非动作，区分初态、当前态和双圈终态；箭头标事件，逆向或重开回路错开布线。青色高亮当前状态和可用出口。
点击任意节点仅查看定义、入边、出边和约束，不能直接跳转。只允许触发当前状态满足守卫的事件；同步更新当前标记、可用事件与有序历史。终态无出口时明确说明，可从头模拟。`
  },
  {
    id:'diagram-timeline',zh:'工程时间线',en:'Engineering Timeline',emoji:'🕒',name:'服务异常 · 事件时间线',
    tags:['时间线','时间轴','工程时间线','事件复盘','故障复盘','里程碑','incident','milestones'],
    tagline:'按来源筛选里程碑，核对时间与证据',
    description:'在统一时间轴上对齐发布、监控和应急处置，查看相邻事件间隔和恢复过程。',
    body:`先按时间排序，注明日期、时区、观测或示意。共用横向时间刻度，纵向按来源划分泳道。事件按时间比例定位，标时间与短标题，密集时错层避让。橙色突出选中的里程碑。
可按来源筛选，保留原始时间尺度和位置。点击事件展示时间戳、来源、证据、距起点及上一可见事件的间隔。切换筛选时同步选择可见项，提供前后导航。不要仅凭先后顺序推断因果。`
  }
];
const shared=`制作可离线运行的交互式单文件 HTML 工程图，内联 CSS、SVG 和原生 JS，不用 CDN、外部字体或远程请求。以用户给出的事实为准；缺失信息标注待确认，演示数据明确标为示意。将数据与绘制逻辑分开，节点和边有稳定 ID，核对引用有效。
建议 1440×810 横版，浅色点阵画布、深色标题、等宽编号；上方标题和场景控制，左侧图，右侧联动详情。连线绕开卡片和文字，箭头清晰，状态不可只靠颜色。小屏可缩放或滚动。交互使用可键盘操作的按钮，保留焦点、可复位，不能仅悬停或用静态插图代替。验证初始、分支、边界和重置。`;
const items=definitions.map(({body,...item})=>({...item,category:'diagram',scenario:'engineering',aspect:'16:9',featured:0,
  tags:[...item.tags,'Archify','交互式工程图'],source:'PI HTML Studio · Local engineering diagrams'}));
const bodies=Object.fromEntries(definitions.map(({id,body})=>[id,body]));
module.exports={items,bodies,shared};
