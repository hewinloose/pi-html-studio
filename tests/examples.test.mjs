import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {openGallery} from '../gallery/server.js';
import catalog from '../templates/catalog.mjs';
import metadata from '../assets/sample-meta.mjs';

async function gallery(t){
  let url;
  const server=await openGallery({open:value=>{url=value},select:()=>assert.fail('unexpected selection')});
  t.after(()=>server.close());
  return url;
}

test('all catalog entries serve local sandboxed HTML, without a CDN or static cover',async t=>{
  const url=await gallery(t);
  for(const {id} of catalog){
    assert.ok(metadata[id],id);
    const res=await fetch(new URL(`../preview/${id}`,url));
    assert.equal(res.status,200,id);
    assert.match(res.headers.get('content-type'),/^text\/html/);
    const policy=res.headers.get('content-security-policy');
    assert.match(policy,/sandbox allow-scripts; default-src 'none'/);
    assert.doesNotMatch(policy,/allow-same-origin/);
    const html=await res.text();
    assert.match(html,/studio:preview/,id);
    assert.doesNotMatch(html,/PI_UTILITIES|<script\b[^>]*\ssrc=|<(?:img|iframe)\b[^>]*\ssrc=["'](?!data:|\$\{contributor\.avatar\})|@import\s+url/i,id);
  }
  assert.equal(metadata['flowai-team-dashboard'].adapted,true);
  for(const path of ['preview/unknown','assets/examples.json','assets/covers.mjs','templates/library.json']){
    assert.equal((await fetch(new URL('../'+path,url))).status,404);
  }
});

test('live examples render local charts, scrolling documents, interactive tabs and dynamic slides',async t=>{
  const url=await gallery(t);
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
  t.after(()=>browser.close());
  // Match the dashboard viewport so Playwright uses 1:1 pointer coordinates in the sandbox.
  const page=await browser.newPage({viewport:{width:1440,height:960}});page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(new URL(url).origin+'/'))errors.push(r.url())});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(url);
  const input=page.getByRole('searchbox');
  const frame=page.frameLocator('.hs-preview iframe');
  async function view(id){
    if(await input.isHidden())await page.getByRole('button',{name:'返回'}).click();
    await input.fill(id);await input.press('Enter');
    // The pager receives its first message after the example's inline scripts have run.
    await page.waitForFunction(()=>document.querySelector('.hs-page-controls span')?.textContent);
    assert.ok((await page.locator('.hs-preview iframe').getAttribute('src')).endsWith('/'+id));
  }
  await input.waitFor();
  await view('data-report');
  assert.equal(await frame.locator('canvas').count(),6);
  assert.ok(await frame.locator('canvas').evaluateAll(nodes=>nodes.every(c=>c.width&&c.height&&window.Chart.getChart(c))));
  await view('social-media-dashboard');
  await frame.locator('.platform-pill[data-platform="github"]').click();
  const avatars=frame.locator('img.contributor-avatar');
  await avatars.first().waitFor({state:'attached'});
  assert.ok(await avatars.evaluateAll(async images=>{
    await Promise.all(images.map(im=>im.decode()));
    return images.length>0&&images.every(im=>im.src.startsWith('data:image/')&&im.naturalWidth>0);
  }));
  await frame.locator('body').evaluate(()=>scrollTo(0,document.body.scrollHeight));
  assert.ok(await frame.locator('body').evaluate(()=>scrollY>0));
  await view('flowai-team-dashboard');
  await frame.getByText('Activity Log').press('Enter');await frame.getByText('Today').waitFor();
  await view('deck-ljg-present');
  await page.getByText('1 / 8',{exact:true}).waitFor();
  await page.getByRole('button',{name:'下一页预览'}).click();
  await frame.getByText('革命',{exact:true}).waitFor();
  assert.ok(await frame.locator('.active .lines').evaluate(el=>{
    const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;
  }));
  await view('deck-xhs-post');
  await page.getByText('1 / 9',{exact:true}).waitFor();
  assert.ok(await page.locator('.hs-detail iframe').evaluate(el=>el.clientHeight>el.clientWidth));
  assert.deepEqual(errors,[]);
});
