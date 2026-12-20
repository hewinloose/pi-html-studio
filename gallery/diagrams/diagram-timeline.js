const lanes=['发布','监控','处置'];
// Minutes since 10:00 UTC+8; filtering never changes the time scale.
const events=[
  [0,0,'开始发布','部署记录 #184','订单服务 v2.8 开始灰度，首批覆盖 10% 的实例。'],
  [4,1,'延迟告警','告警中心 A-31','订单查询 P95 延迟超过 800 ms，触发连续两分钟告警。'],
  [7,2,'响应告警','值班记录 #452','值班人员确认告警，建立应急协作频道。'],
  [11,0,'暂停灰度','部署记录 #185','暂停后续批次，保留旧版实例承接流量。'],
  [14,1,'错误率峰值','指标快照 M-42','订单接口 5xx 占比达到 3.8%，需要尽快恢复。'],
  [17,2,'决定回滚','值班记录 #453','对照新旧版本的错误分布后，负责人决定回滚。'],
  [21,0,'回滚完成','部署记录 #186','全部实例回到 v2.7，进入指标观察期。'],
  [25,1,'指标恢复','指标快照 M-43','P95 延迟降至 170 ms，错误率恢复至 0.1%。'],
  [30,2,'结束响应','值班记录 #454','关键指标连续五分钟正常，安排后续复盘。']
];
const time=m=>'10:'+pad(m);
const x=m=>174+26*m;
const y=i=>185+153*i;
let filter,index,sourceFilter;
function chooseLane(i){filter=i;sourceFilter='';select(0)}
function select(i){index=i;render(draw)}
function draw(){
  const shown=events.filter(([,lane,,record])=>(filter===0||lane===filter-1)&&record.startsWith(sourceFilter));
  const [minute,lane,title,source,detail]=shown[index];
  views(['全部',...lanes],filter,chooseLane);
  if(lanes[filter-1]==='监控'){
    for(const group of ['告警中心','指标快照']){
      control(menu,group,()=>{sourceFilter=sourceFilter===group?'':group;select(0)},sourceFilter===group);
    }
  }
  stepper(index,shown.length,select,'上一事件','下一事件');
  text(65,48,'UTC+8');
  for(let m=0;m<=30;m+=5){
    text(x(m),48,time(m));
    svg(`<path d="M${x(m)} 70V551" stroke="#c4d2e6" stroke-dasharray="4 6"/>`);
  }
  lanes.forEach((name,i)=>{
    svg(`<rect x="16" y="${y(i)-96}" width="992" height="133" rx="12" fill="${i===lane?'var(--soft)':'#f0f4fa'}" opacity=".75"/><path d="M106 ${y(i)}H1000" stroke="#a7b6cd" stroke-width="2"/>`);
    text(64,y(i)-30,name,filter&&filter!==i+1?'#98a9c1':'#293c54',19);
  });
  svg(`<path d="M${x(minute)} 70V551" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 4"/>`);
  shown.forEach(([m,row,name],i)=>{
    const active=i===index;
    svg(`<circle cx="${x(m)}" cy="${y(row)}" r="${active?10:7}" fill="${active?'var(--accent)':'#506784'}" stroke="white" stroke-width="3"/>`);
    point(x(m),y(row)-48,name,()=>select(i),active,`${time(m)}<br>${name}`,'width:123px;padding:6px 4px');
  });
  panel.innerHTML=`<small>2026-06-18　UTC+8</small><h2>${time(minute)} · ${title}</h2><p>${detail}</p><h3>${lanes[lane]} / 事件来源</h3><p>${source}</p><div class="note">距发布开始　${minute} 分钟<br>距上个事件　${index?minute-shown[index-1][0]+' 分钟':'—'}</div><h3>当前范围 · ${shown.length} 个事件</h3><p>间隔按当前可见事件计算。时间先后不代表因果关系。</p>`;
}
setup('05  /  TIMELINE','服务异常 · 事件时间线','按来源筛选事件，点选里程碑核对记录及间隔。','#ad4a11','2026-06-18　UTC+8　　  ●　事件　　  ┆　选中时刻',()=>{filter=0;sourceFilter='';select(4)});
