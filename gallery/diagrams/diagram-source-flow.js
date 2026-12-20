const code=`function firstEven(values) {
  for (const n of values) {
    if (n % 2 !== 0) {
      continue;
    }
    return n;
  }
  return null;
}`;
const inputs=[[3,8,12],[1,5,7],[]];
const blocks={
  1:[260,65,'函数入口','firstEven(values)'],
  2:[260,206,'还有元素？','for … of'],
  3:[260,354,'是奇数？','n % 2 !== 0'],
  4:[584,354,'跳过本轮','continue'],
  6:[260,504,'返回偶数','return n'],
  8:[584,206,'返回空值','return null']
};
const links=[
  [1,2,'M260 104V164'],[2,3,'M260 245V312','是',288,279],
  [2,8,'M345 206H496','否',420,181],[3,4,'M345 354H496','是',420,331],
  [4,2,'M669 354H744V128H336V164','下一轮',535,104],
  [3,6,'M260 393V462','否',288,428]
];
function trace(values){
  const steps=[[1,'进入函数','从左到右查找首个偶数。']];
  for(const [i,n] of values.entries()){
    const item=`第 ${i+1} 轮 · n = ${n}`;
    const odd=n%2!==0;
    steps.push([2,item,'从迭代器取到下一个元素。'],[3,item,`${n} % 2 !== 0 为 ${odd}。`]);
    if(odd){steps.push([4,item,'执行 continue，跳过本轮剩余语句。']);continue}
    steps.push([6,`结果：${n}`,'执行 return，提前退出函数，不再检查后续元素。']);
    return steps;
  }
  steps.push([2,'迭代结束','没有下一个元素，离开循环。'],[8,'结果：null','未找到偶数，走到循环外的返回语句。']);
  return steps;
}
let mode,position;
function jump(i){position=i;render(draw)}
function choose(i){mode=i;jump(0)}
function draw(){
  const values=inputs[mode],steps=trace(values),visits=steps.map(s=>s[0]);
  const [line,status,detail]=steps[position];
  views(['命中偶数','全为奇数','空数组'],mode,choose);stepper(position,steps.length,jump);
  for(const [a,b,d,label,x,y] of links){
    const active=steps.some(([n],i)=>i<position&&n===a&&visits[i+1]===b);
    arrow(d,label,x,y,active,a===4);
  }
  for(const [key,data] of Object.entries(blocks)){
    const n=Number(key),first=visits.indexOf(n);
    const button=card(data,()=>{
      const next=visits.indexOf(n,position+1);jump(next<0?first:next);
    },n===line,[6,8].includes(n)?'end':'');
    button.disabled=first<0;
  }
  sourcePanel('first-even.js',code,visits,position,jump,`values = [${values.join(', ')}]　·　${status}`,detail);
}
setup('08  /  CONTROL FLOW','代码流程图 · 寻找首个偶数','切换输入，点节点或源码行跳到对应轮次，观察变量 n。','#225ac1','蓝线　已经走过　　  虚线　继续循环　　  灰色节点　当前输入不经过',()=>choose(0));
