import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import plugin from '../main.js';

test('composer gallery in a simulated host: pick, guard, insert, retrieve, preview and unload',async t=>{
  const bundle=await build({entryPoints:[join(import.meta.dirname,'host.mjs')],bundle:true,write:false,platform:'browser',logLevel:'silent'});
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
  t.after(()=>browser.close());
  let tool,url;
  globalThis.pi={agent:{registerTool:d=>{tool=d},unregisterTool(){}},shell:{openExternal:value=>{url=value}}};
  await plugin.onLoad();t.after(async()=>{await plugin.onUnload();delete globalThis.pi});
  const desktop=await browser.newPage();
  const page=await browser.newPage({viewport:{width:1220,height:810}});
  const errors=[];
  for(const p of [desktop,page]){p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000)}
  await desktop.exposeFunction('rendererCall',plugin.onRendererCall);
  await desktop.evaluate(()=>{
    const call=window.rendererCall;
    window.rendererCall=async(method,args)=>{
      const result=await call(method,args);
      if(method==='takeSelection'&&result.id&&window.expireNext){
        window.expireNext=false;
        return {...result,expiresAt:Date.now()-1};
      }
      return result;
    };
  });
  await desktop.setContent('<html lang="zh-CN" data-theme="light"><body><main class="chat-surface"><section data-session-pane="alpha" data-visible="true"></section><div id="toolbar"></div></main></body></html>');
  await desktop.addScriptTag({content:bundle.outputFiles[0].text});
  const button=name=>page.getByRole('button',{name,exact:true});
  async function open(name='设计模板'){
    url=null;
    await desktop.getByRole('button',{name,exact:true}).click();
    await desktop.waitForFunction(()=>window.host.opened);
    await desktop.evaluate(()=>host.opened=false);
    assert.match(url,/^http:\/\/127\.0\.0\.1:/);
    assert.equal(await desktop.getByRole('dialog').count(),0);
    await page.goto(url);
  }
  const dialog=page.getByRole('main');
  const field=page.getByRole('searchbox');
  await desktop.evaluate(()=>document.querySelector('main').setAttribute('aria-busy','true'));
  await desktop.locator('button:disabled').waitFor();
  await desktop.evaluate(()=>document.querySelector('main').removeAttribute('aria-busy'));
  await open(); await field.waitFor();
  const cards=dialog.locator('.hs-card');
  const total=await cards.count();assert.equal(total,83);
  await dialog.locator('.hs-card iframe').first().waitFor();
  assert.ok(await cards.first().evaluate(el=>el.clientHeight>350&&el.querySelector('iframe').getBoundingClientRect().width>300));
  assert.ok(await dialog.locator('nav button').evaluateAll(els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)));
  const grid=dialog.locator('.hs-grid');
  await cards.nth(12).scrollIntoViewIfNeeded();
  await cards.nth(12).locator('iframe').waitFor();
  const scroll=await grid.evaluate(el=>el.scrollTop);
  assert.ok(scroll>0);
  await cards.nth(12).locator('.hs-shot').click();await button('返回').click();
  assert.equal(await grid.evaluate(el=>el.scrollTop),scroll);
  await cards.nth(12).locator('iframe').waitFor();
  await field.fill('涌现的命名');assert.equal(await cards.count(),1);await field.fill('');
  await button('营销 / 内容').click();assert.ok(await cards.count()<total);
  await button('全部').click();
  await page.getByRole('combobox').selectOption('slides');assert.equal(await cards.count(),22);
  await page.getByRole('combobox').selectOption('all');
  const detailImage=dialog.locator('.hs-detail iframe');
  const group=page.getByRole('group',{name:'示例场景'});
  async function openSearchResult(query){await field.fill(query);await field.press('Enter')}
  for(const [query,id] of [['Twitter','card-twitter'],['X','social-x-post-card']]){
    await openSearchResult(query);
    assert.equal(await detailImage.getAttribute('src'),'../preview/'+id,query);
    await button('返回').click();
  }
  for(const [title,scene,id] of [
    ['社交帖子卡','Twitter 分享卡','card-twitter'],['社交帖子卡','X 帖子卡','social-x-post-card'],
    ['文章','博客长文','blog-post'],['文章','杂志文章','article-magazine'],
    ['演示稿','通用 Simple','deck-simple'],['演示稿','Keynote 风格','ppt-keynote']
  ]){
    await field.fill(scene);
    assert.equal(await button(title).count(),1,scene);
    assert.equal(await cards.first().locator('iframe').getAttribute('src'),'../preview/'+id,scene);
    await field.press('Enter');
    assert.equal(await group.getByRole('button',{name:scene,exact:true}).getAttribute('aria-pressed'),'true',scene);
    assert.equal(await detailImage.getAttribute('src'),'../preview/'+id,scene);
    assert.equal(await group.getByRole('button').count(),2,scene);
    await button('返回').click();
    await openSearchResult(id);
    assert.equal(await detailImage.getAttribute('src'),'../preview/'+id,id);
    await button('返回').click();
  }
  await openSearchResult('deck-simple');
  const pageNumber=text=>page.locator('.hs-page-controls').getByText(text,{exact:true}).waitFor();
  await pageNumber('1 / 6');await button('原始尺寸').click();
  await button('下一页预览').click();await pageNumber('2 / 6');
  await button('Keynote 风格').click();await pageNumber('1 / 7');
  assert.equal(await dialog.locator('.hs-zoom').textContent(),'100%');
  await button('下一页预览').click();await pageNumber('2 / 7');
  await button('上一页预览').click();await pageNumber('1 / 7');
  await button('通用 Simple').click();await pageNumber('1 / 6');
  await button('返回').click();
  await field.fill('NOT_FOUND');await page.getByText('没有匹配的模板').waitFor();
  await openSearchResult('瑞士');await button('使用模板').waitFor();
  assert.equal(await button('使用模板').isEnabled(),true);
  assert.equal(await desktop.evaluate(()=>host.calls.length),0);
  const frame=page.frameLocator('.hs-detail iframe');
  assert.equal(await detailImage.getAttribute('sandbox'),'allow-scripts');
  await frame.locator('.slide').first().waitFor();
  assert.ok((await frame.locator('body').innerText()).length>30);
  assert.ok(await frame.locator('.slide').first().evaluate(el=>{
    const range=new Range();range.selectNodeContents(el);getSelection().addRange(range);
    return getSelection().toString().length>30;
  }));
  const fitWidth=await detailImage.evaluate(el=>el.getBoundingClientRect().width);
  await page.getByText('1 / 2',{exact:true}).waitFor();
  const firstPage=await frame.locator('body').innerText();
  await button('下一页预览').click();
  await frame.getByText('80K',{exact:true}).waitFor();
  assert.equal(await dialog.locator('.hs-page-controls span').innerText(),'2 / 2');
  assert.notEqual(await frame.locator('body').innerText(),firstPage);
  await dialog.locator('.hs-preview').focus();await page.keyboard.press('ArrowLeft');
  await page.getByText('1 / 2',{exact:true}).waitFor();
  await page.setViewportSize({width:700,height:400});
  await page.waitForFunction(()=>{const el=document.querySelector('.hs-preview');return el.scrollHeight<=el.clientHeight+1});
  await page.setViewportSize({width:1220,height:810});
  await button('原始尺寸').click();
  await button('放大预览').click();
  assert.ok(await detailImage.evaluate((el,width)=>el.getBoundingClientRect().width>width,fitWidth));
  assert.ok(await dialog.locator('.hs-preview').evaluate(el=>el.scrollWidth>el.clientWidth));
  await button('适应窗口').click();
  assert.equal(await detailImage.evaluate(el=>el.getBoundingClientRect().width),fitWidth);
  await button('全屏预览').click();await page.waitForFunction(()=>!!document.fullscreenElement);
  await button('全屏预览').click();await page.waitForFunction(()=>!document.fullscreenElement);
  await page.keyboard.press('Escape');await field.waitFor();
  assert.equal(await field.evaluate(el=>document.activeElement===el),true);
  await cards.first().click();await button('返回').click();
  assert.equal(await field.evaluate(el=>document.activeElement===el),true);
  await desktop.evaluate(()=>window.expireNext=true);
  await field.press('Enter');await button('使用模板').click();
  await desktop.waitForFunction(()=>window.expireNext===false);
  assert.equal(await desktop.evaluate(()=>host.calls.length),0);
  await desktop.evaluate(()=>document.querySelector('section').dataset.sessionPane='beta');
  await page.getByRole('alert').waitFor();await button('返回').click();
  await field.fill('Swiss International');await field.press('Enter');await button('使用模板').click();
  await page.getByRole('alert').waitFor();
  assert.equal(await desktop.evaluate(()=>host.calls.length),0);
  await open();await field.fill('Swiss International');await cards.first().click();
  await desktop.evaluate(()=>host.failure=true);await button('使用模板').click();await page.getByRole('alert').waitFor();
  await desktop.evaluate(()=>host.failure=false);await button('使用模板').evaluate(el=>{el.click();el.click()});
  await page.getByRole('status').waitFor();
  const state=await desktop.evaluate(()=>({calls:host.calls,draft:host.draft,attachments:host.attachments}));
  assert.deepEqual(state.calls.map(c=>c.action),['composer.insertText','composer.insertText']);
  assert.deepEqual(state.attachments,['Q4.md']);assert.match(state.draft,/^季度总结 .*html_studio_templates.*deck-swiss-international.* 共 8 页$/s);
  const id=state.draft.match(/deck-swiss-international/)[0];
  const rules=await tool.execute({action:'get',id});assert.match(rules.body,/Klein Blue/);
  const temp=mkdtempSync(join(process.env.PI_SCRATCH_DIR||tmpdir(),'studio-'));
  t.after(()=>rmSync(temp,{recursive:true,force:true}));
  const file=join(temp,'quarterly.html');
  writeFileSync(file,'<!doctype html><html lang="zh"><title>季度总结</title><body style="background:#002fa7;color:white"><h1>季度总结</h1><button onclick="document.querySelector(\'h1\').textContent=\'第二页\'">下一页</button></body></html>');
  const preview=await browser.newPage();await preview.goto(pathToFileURL(file).href);
  assert.equal(await preview.title(),'季度总结');await preview.locator('button').click();assert.equal(await preview.locator('h1').innerText(),'第二页');
  await open();await field.fill('系统架构图');await field.press('Enter');
  await button('使用模板').click();await page.getByRole('status').waitFor();
  assert.match(await desktop.evaluate(()=>host.calls.at(-1).text),/plugin_local_html_studio_html_studio_templates .*diagram-architecture/);
  await open();await field.fill('状态机图');await field.press('Enter');
  await button('代码状态机').click();
  await button('使用模板').click();await page.getByRole('status').waitFor();
  await button('工单生命周期').click();assert.equal(await button('使用模板').count(),0);
  assert.match(await desktop.evaluate(()=>host.calls.at(-1).text),/plugin_local_html_studio_html_studio_templates .*diagram-source-fsm/);
  await open();await openSearchResult('article-magazine');
  await button('博客长文').click();await button('使用模板').click();await page.getByRole('status').waitFor();
  assert.match(await desktop.evaluate(()=>host.calls.at(-1).text),/plugin_local_html_studio_html_studio_templates .*blog-post/);
  await page.setViewportSize({width:420,height:650});
  await desktop.evaluate(()=>{document.documentElement.lang='en';document.documentElement.dataset.theme='dark'});
  await open('Design templates');await field.waitFor();
  assert.ok(await dialog.evaluate(el=>el.classList.contains('hs-dark')));
  await field.fill('Code State Machine');await field.press('Enter');
  assert.equal(await button('Code states').getAttribute('aria-pressed'),'true');
  await button('Ticket lifecycle').click();
  assert.equal(await detailImage.getAttribute('src'),'../preview/diagram-lifecycle');
  assert.ok(await page.locator('.hs-head').evaluate(el=>el.scrollWidth<=el.clientWidth));
  assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth));
  await desktop.evaluate(()=>host.unload());await desktop.locator('button').waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
});
