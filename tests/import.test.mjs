import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate} from '../scripts/import-templates.mjs';
const {items, bodies, shared} = JSON.parse(readFileSync(new URL('../templates/library.json',import.meta.url)));

test('pinned import is complete, attributable and rejects duplicate or malformed IDs',()=>{
  assert.equal(items.length,81);
  assert.equal(new Set(items.map(t=>t.category)).size,13);
  assert.equal(Object.keys(bodies).length,81);
  for(const t of items){
    assert.ok(t.zh && t.en && t.source.includes('975fb3b') && t.source.endsWith(`/${t.id}/SKILL.md`),t.id);
    assert.ok(bodies[t.id]?.length>40,t.id);
    assert.match(t.exampleHash,/^[a-f0-9]{64}$/);
  }
  assert.match(shared,/排版/); assert.doesNotMatch(shared,/禁止使用 Write|stdout|前端直接捕获/);
  assert.throws(()=>validate([...items,items[0]]),/duplicate/);
  assert.throws(()=>validate([{...items[0],id:'../a'}]),/invalid/);
});
