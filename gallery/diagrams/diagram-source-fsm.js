const rules={
  idle:{start:'running'},
  running:{resolve:'done',reject:'failed',cancel:'cancelled'},
  failed:{retry:'running'},
  done:{},cancelled:{}
};
const labels={start:'启动',resolve:'完成',reject:'失败',cancel:'取消',retry:'重试'};
const states=Object.keys(rules);
const points={idle:[130,262],running:[402,262],failed:[402,466],done:[674,262],cancelled:[402,85]};
const paths={
  start:['M215 262H314',265,240],resolve:['M487 262H586',537,240],
  reject:['M365 301V424',319,366],retry:['M439 427V304',480,366],cancel:['M402 223V127',450,176]
};
// Generate the displayed table from the same rules that drive the graph.
const rows=['const rules = {'],links=[];
for(const [state,events] of Object.entries(rules)){
  const entries=Object.entries(events);
  links.push({line:rows.length+1,state});
  if(entries.length){
    rows.push(`  ${state}: {`);
    for(const [event,target] of entries){
      links.push({line:rows.length+1,state:target,event});
      rows.push(`    ${event}: '${target}',`);
    }
    rows.push('  },');
  }else{
    rows.push(`  ${state}: {},`);
  }
}
rows.push('};','function reduce(state, event) {','  return Object.hasOwn(rules[state], event)',
  '    ? rules[state][event] : state;','}');
let current,selected,position,historyLog;
function inspect(i){position=i;selected=links[i].state;render(draw)}
function draw(){
  const status=document.createElement('b');status.textContent=`当前：${current}　`;menu.append(status);
  const actions=Object.keys(rules[current]);
  for(const event of actions){
    control(menu,labels[event],()=>{
      const next=rules[current][event];
      historyLog.push(`${current} → ${next}`);
      position=links.findIndex(link=>link.event===event);
      current=selected=next;render(draw);
      (menu.querySelector('button')||$('#reset')).focus({preventScroll:true});
    });
  }
  if(!actions.length)menu.append('终态　');
  for(const [event,[d,x,y]] of Object.entries(paths)){
    const i=links.findIndex(link=>link.event===event);
    arrow(d,null,0,0,position===i,event==='retry');
    point(x,y,event,()=>inspect(i),position===i,event,'padding:2px 6px;font:600 16px Consolas,monospace');
  }
  states.forEach(state=>{
    const i=links.findIndex(link=>link.state===state&&!link.event);
    const end=!Object.keys(rules[state]).length;
    const b=card([...points[state],state,`L${links[i].line} · ${state===current?'当前状态':end?'终态':'查看规则'}`],()=>inspect(i),state===selected,end?'end':'');
    if(state===current)b.setAttribute('aria-current','step');
  });
  const choices=Object.keys(rules[selected]);
  sourcePanel('task.js',rows.join('\n'),links.map(link=>link.line),position,inspect,
    `${selected} : ${choices.join(' / ')||'终态'}`,
    historyLog.length?'最近流转：'+historyLog.slice(-3).join('　·　'):'初始状态 idle。点上方「启动」模拟异步任务，未匹配的事件保持原状态。');
}
setup('06  /  STATE MACHINE','代码状态机 · 异步任务重试','点状态、箭头标签或源码行互相定位，点上方事件才会改变状态。','#006c77','外框　当前状态　　  实心　查看规则　　  虚线　失败重试',()=>{
  current=selected='idle';position=0;historyLog=[];render(draw);
});
