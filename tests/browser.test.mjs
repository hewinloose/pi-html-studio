import {test} from 'node:test';
import assert from 'node:assert/strict';
import plugin from '../main.js';

test('Desktop opens a local gallery for the system browser and unload stops it',async t=>{
  let url;
  globalThis.pi={agent:{registerTool(){},unregisterTool(){}},shell:{openExternal(value){url=value}}};
  await plugin.onLoad();
  t.after(async()=>{if(globalThis.pi){await plugin.onUnload();delete globalThis.pi}});
  await plugin.onRendererCall('openGallery',{zh:true});
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\//);
  const response=await fetch(url);
  assert.equal(response.status,200);
  assert.match(await response.text(),/HTML Studio/);
  assert.equal((await fetch(new URL('/templates/library.json',url))).status,404);
  await plugin.onUnload();
  delete globalThis.pi;
  await assert.rejects(fetch(url));
});
