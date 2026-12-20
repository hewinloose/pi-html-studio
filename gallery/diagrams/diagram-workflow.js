const steps={
  apply:[124,284,'提交申请','申请人','提交采购明细、预算科目和报价单。'],
  review:[382,284,'部门审核','部门负责人','核对需求和附件。缺件退回，需求不成立则驳回。'],
  amount:[640,284,'金额判断','规则引擎','单笔达到 10,000 元时，须增加财务会签。'],
  finance:[640,102,'财务会签','财务经理','核查预算余额和付款条件，预算不足则拒绝。'],
  pass:[898,284,'审批通过','采购执行','归档审批记录，允许创建采购单。'],
  fix:[382,102,'补充材料','申请人','补齐报价单，保留原申请编号并重新提交。'],
  reject:[382,475,'已驳回','流程终止','记录拒绝原因并通知申请人。如需采购须另行申请。']
};
const routes=[
  ['大额会签','¥ 28,000 · 预算充足',['apply','review','amount','finance','pass']],
  ['小额直批','¥ 6,800 · 无需加签',['apply','review','amount','pass']],
  ['退回补正','¥ 6,800 · 缺少报价单，补齐后重新提交',['apply','review','fix','apply','review','amount','pass']],
  ['部门驳回','¥ 6,800 · 需求不成立，流程终止',['apply','review','reject']],
  ['财务驳回','¥ 28,000 · 预算不足，流程终止',['apply','review','amount','finance','reject']]
];
const links=[
  ['apply','review','提交','M209 284H294',252,261],
  ['review','amount','通过','M467 284H552',511,261],
  ['review','fix','缺件','M382 245V145',416,194],
  ['fix','apply','重新提交','M297 102H124V242',213,79],
  ['review','reject','不通过','M382 323V433',425,379],
  ['amount','finance','≥ 1 万','M640 245V145',682,194],
  ['amount','pass','＜ 1 万','M725 284H810',768,261],
  ['finance','pass','预算充足','M725 102H898V242',810,79],
  ['finance','reject','预算不足','M594 141V182H536V274Q555 284 536 294V475H470',580,419]
];
let route,selected;
function choose(i){route=i;selected=routes[i][2].at(-1);render(draw)}
function draw(){
  const [name,reason,path]=routes[route];
  views(routes.map(r=>r[0]),route,choose);
  for(const [from,to,label,d,x,y] of links){
    const hit=path.some((s,i)=>s===from&&path[i+1]===to);
    const color=to==='reject'?'#c23c55':to==='fix'||from==='fix'?'#b6680a':'var(--accent)';
    arrow(d,label,x,y,hit,from==='fix',hit?color:'#aab8c9');
  }
  for(const [key,step] of Object.entries(steps)){
    const active=key===selected;
    const b=card(step,()=>{selected=key;render(draw)},active,`${['pass','reject'].includes(key)?'end ':''}${active?'':path.includes(key)?'lit':'dim'}`);
    if(key==='reject'||key==='fix')b.style.setProperty('--accent',key==='reject'?'#c23c55':'#b6680a');
  }
  const [,,title,owner,detail]=steps[selected];
  panel.innerHTML=`<small>${name}　/　${owner}</small><h2>${title}</h2><p>${detail}</p><div class="note">${reason}</div><h3>本次路径 · ${steps[path.at(-1)][2]}</h3>${list(path.map(key=>steps[key][2]+' · '+steps[key][3]))}`;
}
setup('03  /  WORKFLOW','采购申请 · 审批流程','切换申请案例，点选环节查看责任人和处理条件。','#147454','绿色　放行　　  琥珀色　退回补正　　  红色　驳回终止',()=>choose(0));
