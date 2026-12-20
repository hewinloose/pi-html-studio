import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import child from 'node:child_process';
import extension from '../cli.js';

test('/html opens the gallery, pastes one draft into the CLI and stops on shutdown',async t=>{
  let url,handler,shutdown,tool;
  const pasted=[];
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
  t.after(()=>browser.close());
  t.mock.method(child,'execFile',(exe,args,options,done)=>{
    assert.ok(['rundll32.exe','open','xdg-open'].includes(exe));
    url=args.at(-1);done(null);
  });
  extension({registerCommand(name,command){assert.equal(name,'html');handler=command.handler},
    registerTool(value){tool=value},on(event,fn){if(event==='session_shutdown')shutdown=fn}});
  t.after(()=>shutdown());
  const ctx={hasUI:true,ui:{pasteToEditor:text=>pasted.push(text),notify(){}},sessionManager:{getSessionId:()=>1}};
  await handler('',ctx);
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\//);
  const page=await browser.newPage();page.setDefaultTimeout(5000);
  await page.goto(url);
  const input=page.getByRole('searchbox');
  await input.fill('Swiss International');await input.press('Enter');
  assert.equal(pasted.length,0);
  await page.locator('.hs-primary').click();await page.getByRole('status').waitFor();
  assert.equal(pasted.length,1);
  assert.match(pasted[0],/\bhtml_studio_templates .*deck-swiss-international/);
  assert.equal(tool.name,'html_studio_templates');
  const result=await tool.execute('call',{action:'get',id:'deck-swiss-international'});
  assert.match(result.content[0].text,/Klein Blue/);
  await handler('',ctx);await page.goto(url);
  await input.fill('代码流程图');await input.press('Enter');
  const scene=name=>page.getByRole('button',{name,exact:true});
  assert.equal(await scene('代码控制流').getAttribute('aria-pressed'),'true');
  await scene('业务审批').click();assert.equal(pasted.length,1);
  await page.locator('.hs-primary').click();await page.getByRole('status').waitFor();
  assert.equal(pasted.length,2);
  assert.match(pasted[1],/\bhtml_studio_templates .*diagram-workflow/);
  await handler('',ctx);await page.goto(url);
  await input.fill('审批流程图');await input.press('Enter');
  await scene('代码控制流').click();assert.equal(pasted.length,2);
  await page.locator('.hs-primary').click();await page.getByRole('status').waitFor();
  assert.equal(pasted.length,3);
  assert.match(pasted[2],/\bhtml_studio_templates .*diagram-source-flow/);
  await shutdown();
  await assert.rejects(fetch(url));
});
