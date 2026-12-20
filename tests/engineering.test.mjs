import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execute} from '../templates/tool.js';
import {openGallery} from '../gallery/server.js';
import {chromium} from 'playwright-core';

const diagrams=[
  ['architecture','系统架构图','System architecture','上下游'],
  ['sequence','时序图','Sequence diagram','生命线'],
  ['workflow','审批流程图','Approval workflow','退回'],
  ['lifecycle','状态生命周期图','State lifecycle','终态'],
  ['timeline','工程时间线','Engineering timeline','时区']
];
test('engineering templates are searchable in both languages and provide distinct offline design rules',async()=>{
  const find=query=>execute({action:'search',query});
  assert.equal((await find('')).total,86);
  assert.equal((await find('工程图 Archify')).total,5);
  for(const [key,zh,en,concept] of diagrams){
    const id='diagram-'+key;
    for(const query of [zh,en])assert.equal((await find(query)).results[0].id,id);
    const rules=await execute({action:'get',id});
    assert.equal(rules.category,'diagram');
    assert.ok(rules.body.includes(concept));
    assert.match(rules.workflow,/交互/);
    assert.match(rules.shared,/离线/);
    assert.match(rules.shared,/键盘/);
    assert.doesNotMatch(rules.source,/openmotion/i);
  }
});

test('engineering examples are self-contained, sandboxed, and do not expose private template rules',async t=>{
  let url;
  const gallery=await openGallery({open:value=>{url=value}});
  t.after(()=>gallery.close());
  for(const [key] of diagrams){
    const res=await fetch(new URL('../preview/diagram-'+key,url));
    assert.equal(res.status,200,key);
    assert.match(res.headers.get('content-security-policy'),/sandbox allow-scripts; default-src 'none'/);
    const html=await res.text();
    assert.match(html,/studio:preview/);
    assert.doesNotMatch(html,/<script[^>]*src=|<link\b|@import|<iframe/i);
  }
  const publicData=await (await fetch(new URL('../templates/diagrams.mjs',url))).text();
  assert.doesNotMatch(publicData,/"body"|"shared"/);
  for(const path of ['templates/diagrams.js','preview/diagram-unknown','preview/constructor']){
    assert.equal((await fetch(new URL('../'+path,url))).status,404);
  }
});

test('Chrome: explore dependencies, calls, approval paths, legal transitions and milestones',async t=>{
  let url;
  const gallery=await openGallery({open:value=>{url=value},select:()=>assert.fail('unexpected insertion')});
  t.after(()=>gallery.close());
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1500,height:980}});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(new URL(url).origin+'/')) errors.push(r.url())});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(url);
  const button=(root,name)=>root.getByRole('button',{name,exact:true});
  await button(page,'工程 / 开发').click();
  await page.getByRole('combobox').selectOption({label:'工程图'});
  assert.equal(await page.locator('article').count(),5);
  const frame=page.frameLocator('.hs-preview iframe');
  const pick=name=>button(frame,name);
  const info=()=>frame.locator('aside').innerText();
  async function open(i){
    if(i)await button(page,'返回').click();
    const [,zh,en]=diagrams[i];
    await page.getByRole('searchbox').fill(en);
    await button(page,zh).click();
    await button(page,'原始尺寸').click();
    await frame.locator('aside h2').waitFor();
    assert.equal(await frame.locator('body').evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight),true,zh);
  }
  await open(0);
  await pick('订单服务').click();await pick('下游').press('Enter');
  assert.match(await info(),/通知服务/);assert.doesNotMatch(await info(),/API 网关/);
  await pick('上游').click();assert.match(await info(),/Web 客户端/);assert.doesNotMatch(await info(),/通知服务/);
  await open(1);
  await pick('下一步').click();assert.match(await info(),/GET product:42/);
  await pick('缓存命中').click();assert.equal(await pick('上一步').isDisabled(),true);
  assert.doesNotMatch(await frame.locator('body').innerText(),/SELECT/);
  await pick('Redis').click();assert.match(await info(),/相关消息/);
  for(let i=0;i<3;i++)await pick('下一步').press('Enter');
  assert.equal(await pick('200 OK · JSON').evaluate(el=>el===document.activeElement),true);
  await open(2);
  await pick('退回补正').click();assert.match(await info(),/重新提交/);
  await pick('财务驳回').click();assert.match(await info(),/流程终止/);assert.match(await info(),/财务会签/);
  await pick('部门驳回').click();assert.match(await info(),/流程终止/);assert.doesNotMatch(await info(),/财务会签/);
  await pick('小额直批').click();assert.doesNotMatch(await info(),/财务会签/);
  await open(3);
  await pick('已关闭').click();assert.equal(await pick('认领').isEnabled(),true);
  await pick('认领').click();await pick('请求补充').click();
  assert.equal(await pick('解决').count(),0);
  for(const action of ['收到材料','解决','重新打开','解决','确认关闭'])await pick(action).click();
  assert.match(await info(),/终态/);assert.match(await info(),/重新打开/);
  assert.equal(await pick('解决').count(),0);
  await pick('重置').click();assert.equal(await pick('认领').isEnabled(),true);
  await open(4);
  await pick('监控').click();await pick('下一事件').click();
  assert.match(await info(),/距上个事件\s*10 分钟/);assert.match(await info(),/UTC\+8/);
  await pick('指标快照').click();assert.equal(await pick('延迟告警').count(),0);
  await pick('下一事件').press('Enter');assert.match(await info(),/距上个事件\s*11 分钟/);
  assert.equal(await pick('指标恢复').evaluate(el=>el===document.activeElement),true);
  assert.equal(await pick('开始发布').count(),0);
  await pick('全部').click();await pick('开始发布').click();assert.match(await info(),/10:00/);
  assert.deepEqual(errors,[]);
});
