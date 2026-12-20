const services={
  web:[128,178,'Web 客户端','Storefront','顾客提交订单并查看处理进度。'],
  app:[128,418,'移动客户端','Mobile App','移动端与网页共用同一个下单接口。'],
  gateway:[376,298,'API 网关','HTTPS · /v1','统一请求入口，校验身份并转发订单请求。'],
  order:[640,298,'订单服务','Order API','校验库存、持久化订单，通过事务发件箱异步发布订单事件。'],
  stock:[640,115,'库存服务','Inventory','按商品编号预留库存，避免超卖。'],
  db:[896,115,'订单数据库','PostgreSQL','保存订单和待发送的事件，支持事务回滚。'],
  bus:[640,476,'事件总线','OrderCreated','持久化订单创建事件，按消费进度投递。'],
  notify:[896,476,'通知服务','Worker','订阅订单创建事件，去重后向顾客发送下单通知。']
};
const edges=[
  ['web','gateway','HTTPS','M213 178 H250 V276 H288',255,154],
  ['app','gateway','HTTPS','M213 418 H250 V320 H288',255,442],
  ['gateway','order','转发','M461 298 H552',508,277],
  ['order','stock','预留','M640 259 V157',676,208],
  ['order','db','写入','M725 298 H896 V157',810,276],
  ['order','bus','发布','M640 337 V434',676,386,true],
  ['bus','notify','投递','M725 476 H808',768,455,true]
];
let focusId,mode;
function draw(){
  views(['全图','上游','下游'],mode,i=>{mode=i;render(draw)});
  const reachable=new Set([focusId]);
  // Iterating a Set visits newly discovered services once, even with cycles.
  for(const id of reachable){
    if(!mode)break;
    for(const [a,b] of edges){
      const [from,to]=mode===1?[b,a]:[a,b];
      if(from===id)reachable.add(to);
    }
  }
  for(const [x,w,name] of [[18,475,'01　接入层'],[515,245,'02　业务服务'],[777,229,'03　数据与消费']]){
    svg(`<rect x="${x}" y="18" width="${w}" height="544" rx="12" fill="#edf4ff" fill-opacity=".55" stroke="#c1d3f1" stroke-dasharray="6 4"/>`);
    text(x+w/2,46,name,'#5375a6');
  }
  const relations=[];
  for(const [a,b,label,d,x,y,async] of edges){
    const lit=mode?reachable.has(a)&&reachable.has(b):[a,b].includes(focusId);
    arrow(d,label,x,y,lit,async);
    if(lit)relations.push(`${services[a][2]} → ${services[b][2]} · ${label}`);
  }
  for(const [id,data] of Object.entries(services)){
    const selected=focusId===id;
    card(data,()=>{focusId=id;render(draw)},selected,!mode||selected?'':reachable.has(id)?'lit':'dim');
  }
  const [,,name,role,desc]=services[focusId];
  panel.innerHTML=`<small>${role}</small><h2>${name}</h2><p>${desc}</p><h3>${['直接连接','全部上游','全部下游'][mode]} · ${relations.length}</h3>${list(relations)||'<p>该方向没有更多服务。</p>'}<div class="note">${['切换方向，追踪跨层调用。','哪些入口依赖此组件？','此组件会调用哪些服务？'][mode]}</div>`;
}
setup('01  /  ARCHITECTURE','订单平台 · 系统架构','点选任意组件，沿调用方向追踪依赖关系。','#265ecb','实线　同步调用　　  ┄ ┄　异步事件　　  蓝色　当前关联',()=>{focusId='order';mode=0;render(draw)});
