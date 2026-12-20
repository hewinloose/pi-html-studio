import {test} from 'node:test';
import assert from 'node:assert/strict';
import covers from '../assets/covers.mjs';
import catalog from '../templates/catalog.mjs';
import previews from '../assets/previews.mjs';
import {readFileSync} from 'node:fs';
const {items}=JSON.parse(readFileSync(new URL('../templates/library.json',import.meta.url)));
test('each static preview is tied to the pinned example and the same searchable metadata',()=>{
  assert.equal(Object.keys(covers).length,81);
  assert.equal(catalog.length,81);
  for(const [i,t] of items.entries()){
    const {source,credit,reference,exampleHash,...meta}=t;
    assert.deepEqual(catalog[i],meta);
    const cover=covers[t.id];
    assert.equal(cover.hash,exampleHash);
    assert.match(cover.src,/^data:image\/jpeg;base64,\/9j\//);
    assert.equal(typeof cover.illustration,'boolean');
  }
});
test('multi-slide templates include every static page preview',()=>{
  assert.equal(Object.keys(previews).length,21);
  assert.equal(previews['deck-swiss-international'].length,2);
  assert.equal(previews['ppt-keynote'].length,7);
  assert.equal(previews['weekly-update'].length,8);
  for(const pages of Object.values(previews)){
    assert.ok(pages.length>1);
    assert.ok(pages.every(src=>/^data:image\/jpeg;base64,\/9j\//.test(src)));
  }
});
