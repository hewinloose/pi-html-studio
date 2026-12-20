const states={
  new:[126,268,'待认领','初态 · NEW','工单已创建，等待支持人员接手。'],
  work:[384,268,'处理中','ACTIVE','已有负责人。复现问题并提供可验证的解决方案。'],
  wait:[384,468,'待补充','BLOCKED','缺少环境信息或复现步骤，等待用户回应。'],
  done:[642,268,'已解决','RESOLVED','方案已交付。验证失败可重新打开，验证通过后归档。'],
  closed:[900,268,'已关闭','终态 · CLOSED','用户确认解决，工单只读。新问题需要另开工单。']
};
const transitions=[
  ['new','work','认领','指定负责人','M211 268H296',254,244],
  ['work','done','解决','已提供方案','M469 268H554',512,244],
  ['work','wait','请求补充','信息不全','M350 307V426',300,368],
  ['wait','work','收到材料','用户已回复','M418 429V311',470,368],
  ['done','work','重新打开','验证失败','M642 229V110H384V225',512,86],
  ['done','closed','确认关闭','验证通过','M727 268H812',769,244]
];
let current,inspected,log;
function draw(){
  const next=transitions.filter(([from])=>from===current);
  const caption=document.createElement('strong');
  caption.textContent=`当前：${states[current][2]}　${next.length?'触发事件 →':'· 终态'}`;
  caption.style.padding='9px 14px';menu.append(caption);
  for(const [from,to,event,guard] of next){
    control(menu,event,()=>{
      if(from!==current)return;
      log.push(`${event} → ${states[to][2]}`);current=inspected=to;render(draw);
      (menu.querySelector('button')||$('#reset')).focus({preventScroll:true});
    }).title=guard;
  }
  for(const [from,to,event,,d,x,y] of transitions)arrow(d,event,x,y,from===current,to==='work'&&from!=='new');
  for(const [id,state] of Object.entries(states)){
    const b=card(state,()=>{inspected=id;render(draw)},id===inspected,id==='closed'?'end':'');
    if(id===current){
      b.setAttribute('aria-current','step');
      b.style.outline='4px solid var(--accent)';b.style.outlineOffset='4px';
      text(state[0]+(id==='work'?-95:0),state[1]+65,'● 当前状态','var(--accent)');
    }
  }
  const [,,title,code,desc]=states[inspected];
  const exits=transitions.filter(([from])=>from===inspected).map(([,to,event,guard])=>`${event} → ${states[to][2]}（${guard}）`);
  const entries=transitions.filter(([,to])=>to===inspected).map(([from])=>states[from][2]);
  panel.innerHTML=`<small>${code}</small><h2>${title}</h2><p>${desc}</p><h3>来自：${entries.join('、')||'创建工单'}</h3>${list(exits)||'<p>终态，无可用事件。</p>'}<h3>流转记录 · ${log.length} 次</h3>${list(log)||'<p>尚未触发事件。</p>'}`;
}
setup('04  /  LIFECYCLE','工单处理 · 状态生命周期','点状态仅查看定义，使用右上方的事件按钮模拟流转。','#007580','外框　当前状态　　  双圈　终态　　  ┄ ┄　返回处理',()=>{current=inspected='new';log=[];render(draw)});
