import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import {example,hash,metadata,revision,root} from './import-templates.mjs';

const read=path=>readFileSync(resolve(root,path),'utf8');
const write=(path,text)=>writeFileSync(resolve(root,path),text);
const {items}=JSON.parse(read('templates/library.json'));
const chart=read('node_modules/chart.js/dist/chart.umd.js').replace(/\/\/# sourceMappingURL=.*/g,'');
const samples={},meta={},content=[];
for(const t of items){
  const raw=example(t.id);
  if(hash(raw)!==t.exampleHash)throw Error(`Wrong example revision for ${t.id}`);
  const m=metadata(t.id);
  const adapted=t.id==='flowai-team-dashboard'; // The pinned wrapper references an absent assets/template.html.
  meta[t.id]={emoji:m.emoji,name:m.example_name,tagline:m.example_tagline,desc:m.example_desc,
    format:m.example_format,credit:t.credit,reference:t.reference,adapted:adapted||undefined};
  let html=adapted?read('scripts/flowai.html'):raw;
  if(html.includes('cdn.tailwindcss.com'))content.push({raw:html,extension:'html'});
  html=html.replace(/<link\b[^>]*>/gi,'').replace(/@import\s+(?:url\()?['"]?https?:[^;]+;/gi,'')
    .replace(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi,(_,src)=>{
      if(src.startsWith('https://cdn.tailwindcss.com'))return '<style>/*PI_UTILITIES*/</style>';
      if(src.includes('chart.js@4.4.0/'))return `<script>${chart}\n</script>`;
      throw Error(`Unexpected external script: ${src}`);
    });
  // Use one pager, rather than allowing an embedded deck to also handle the same keys.
  if(t.category==='slides'&&t.id!=='deck-ljg-present')html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  // Keep the dynamic slide builder, but not its independent page index and keyboard handlers.
  if(t.id==='deck-ljg-present')html=html.replace(/const slides = stage\.querySelectorAll[\s\S]*?(?=<\/script>)/,'');
  if(t.id==='deck-open-slide-canvas')html=html.replace('p-10 overflow-hidden','overflow-hidden').replace('transform:scale(0.78);','');
  if(t.id==='social-media-dashboard')html=html.replace(/https:\/\/avatars\.githubusercontent\.com\/[^"']+/g,
    'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22%3E%3Crect width=%2224%22 height=%2224%22 fill=%22%23e4e7fc%22/%3E%3Ccircle cx=%2212%22 cy=%229%22 r=%224%22 fill=%22%237877b8%22/%3E%3Ccircle cx=%2212%22 cy=%2223%22 r=%229%22 fill=%22%237877b8%22/%3E%3C/svg%3E');
  samples[t.id]=html;
}
const {css}=await postcss([tailwind({content})]).process('@tailwind base;@tailwind components;@tailwind utilities;',{from:undefined});
write('assets/examples.json',JSON.stringify({revision,css,samples},null,2)+'\n');
write('assets/sample-meta.mjs',`// Adapted from OpenMotion ${revision}. See NOTICE.\nexport default ${JSON.stringify(meta,null,2)};\n`);
write('assets/THIRD-PARTY-NOTICES.txt',['chart.js','@kurkle/color','tailwindcss'].map(id=>`${id}\n${read(`node_modules/${id}/${id==='tailwindcss'?'LICENSE':'LICENSE.md'}`).trim()}`).join('\n\n')+'\n');
console.log(`Prepared ${items.length} local examples (${content.length} with Tailwind).`);
