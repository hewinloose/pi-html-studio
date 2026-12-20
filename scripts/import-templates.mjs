import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(import.meta.dirname, '..');
const upstream = resolve(process.env.OPENMOTION_DIR || resolve(root, '../openmotion'));
export const revision = '975fb3bcb98f1777781fb4c738902d36e32c8c46';
const folder = 'next/src/lib/templates';
const git = (...args) => execFileSync('git', ['-C', upstream, ...args], {encoding:'utf8'});
const read = file => git('show', `${revision}:${file}`);
export const example = id => read(`${folder}/skills/${id}/example.html`);
export const metadata = id => parse(read(`${folder}/skills/${id}/SKILL.md`)).meta;
export const hash = text => createHash('sha256').update(text).digest('hex');

export function validate(items) {
  const seen = new Set();
  for (const {id} of items) {
    if (!/^[a-z][a-z0-9-]*$/.test(id)) throw Error(`invalid ID: ${id}`);
    if (seen.has(id)) throw Error(`duplicate ID: ${id}`);
    seen.add(id);
  }
}

// This revision uses only flat key/value pairs and single-line tag arrays.
function parse(text) {
  const [, header, body] = text.match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/) || [];
  if (!body?.trim()) throw Error('Missing skill body');
  const meta = {};
  for (const line of header.split('\n')) {
    const match = line.match(/^(\w+):\s*(.+)$/);
    if (!match) continue;
    const [,key,value] = match;
    meta[key] = value.replace(/^(["'])(.*)\1$/, '$2').replaceAll('\\"','"');
  }
  return {meta, body:body.trim()};
}

function run() {
  const names = git('ls-tree','--name-only',`${revision}:${folder}/skills`).trim().split('\n');
  const bodies = Object.create(null);
  const items = names.map(id=>{
    const file = `${folder}/skills/${id}/SKILL.md`;
    const {meta:m,body} = parse(read(file));
    if (id!==m.name || !m.zh_name || !m.en_name || !m.category) throw Error(`Invalid metadata: ${id}`);
    bodies[id] = body;
    return {id, zh:m.zh_name, en:m.en_name, category:m.category, aspect:m.aspect_hint||'',
      description:m.description, scenario:m.scenario, tags:(m.tags||'').replace(/[\[\]"']/g,'').split(/,\s*/).filter(Boolean),
      rank:Number(m.recommended)||undefined, featured:Number(m.featured)||0,
      source:`https://github.com/nexu-io/openmotion/blob/${revision}/${file}`,
      credit:m.example_source_label, reference:m.example_source_url, exampleHash:hash(example(id))};
  });
  validate(items);
  const source = read(`${folder}/shared.ts`);
  const directives = source.split('SHARED_DESIGN_DIRECTIVES = `')[1]?.split('\n`;')[0];
  if (!directives?.includes('【设计准则') || !directives.includes('【内容真实性】')) throw Error('Shared rules changed');
  const shared = directives.replace(/【硬性技术要求】[\s\S]*?(?=【设计准则)/,'').trim();
  mkdirSync(resolve(root,'templates'),{recursive:true});
  writeFileSync(resolve(root,'templates/library.json'),JSON.stringify({revision,items,bodies,shared},null,2)+'\n');
  writeFileSync(resolve(root,'templates/catalog.mjs'),`// Generated from OpenMotion ${revision}. Apache-2.0.\nexport default ${JSON.stringify(items.map(({id,zh,en,category,aspect,description,scenario,tags,rank,featured})=>({id,zh,en,category,aspect,description,scenario,tags,rank,featured})),null,2)};\n`);
  writeFileSync(resolve(root,'LICENSE'), read('LICENSE'));
  console.log(`Imported ${items.length} templates / ${new Set(items.map(t=>t.category)).size} categories.`);
}
if (resolve(process.argv[1])===fileURLToPath(import.meta.url)) run();
