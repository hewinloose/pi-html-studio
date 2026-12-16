import {test} from 'node:test';
import assert from 'node:assert/strict';
import plugin from '../main.js';
import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)));

test('upload audit MAN004: manifest declares engines',()=>{
  assert.ok(Object.hasOwn(manifest,'engines'));
});

test('upload audit MAN014: engines.piDesktop is a non-empty string',()=>{
  const range=manifest.engines?.piDesktop;
  assert.ok(typeof range==='string' && range.trim().length>0);
});

test('registered read-only tool: recommendations, aliases, exact retrieval and teardown',async t=>{
  let tool,removed;
  globalThis.pi={agent:{registerTool(d){tool=d},unregisterTool(name){removed=name}}};
  t.after(()=>{delete globalThis.pi});
  await plugin.onLoad();
  const {execute,...descriptor}=tool;
  assert.equal(descriptor.name,'html_studio_templates');
  assert.deepEqual(descriptor,manifest.contributes.agentTools[0]);
  const find=query=>execute({action:'search',query});
  const trending=await find('');
  assert.equal(trending.results.length,6);
  assert.deepEqual(trending.results.slice(0,2).map(t=>t.id),['deck-guizang-editorial','deck-swiss-international']);
  assert.equal((await find('财报')).results[0].id,'finance-report');
  assert.equal((await find('瑞士 PPT')).results[0].id,'deck-swiss-international');
  assert.equal((await find('no_such_template')).total,0);
  assert.ok(!('body' in trending.results[0]));
  const result=await execute({action:'get',id:'deck-swiss-international'});
  assert.match(result.body,/Klein Blue/);
  for(const hint of ['BrowserPreview','html-studio/','同名','临时','原文件','翻页']) assert.ok(result.workflow.includes(hint),hint);
  for(const id of ['../x','constructor','unknown','',null]) await assert.rejects(execute({action:'get',id}));
  await assert.rejects(execute({action:'write'}));
  await plugin.onUnload(); assert.equal(removed,descriptor.name);
});
