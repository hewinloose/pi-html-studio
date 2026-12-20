'use strict';
const {createServer} = require('node:http');
const {randomUUID} = require('node:crypto');
const {readFile} = require('node:fs/promises');
const {join} = require('node:path');
const {items:diagrams}=require('../templates/diagrams.js');
const items=[...require('../templates/library.json').items,...diagrams];

async function preview(id){
  const diagram=diagrams.find(item=>item.id===id);
  if(diagram){
    const read=file=>readFile(join(__dirname,'diagrams',file),'utf8');
    const [shell,script]=await Promise.all([read('canvas.html'),read(diagram.id+'.js')]);
    return shell.replace('/*DIAGRAM*/',()=>script);
  }
  const {samples,css}=require('../assets/examples.json');
  if(Object.hasOwn(samples,id))return samples[id].replace('/*PI_UTILITIES*/',()=>css);
}

// Serve only the gallery's public files, never the project or the agent's rules.
const files = new Set(['gallery/index.html','gallery/app.mjs','renderer/styles.mjs',
  'templates/catalog.mjs','templates/search.mjs','assets/sample-meta.mjs']);
const bridge=readFile(join(__dirname,'frame.js'),'utf8');

async function openGallery({open, select, zh=true, dark=false}) {
  const root=`/${randomUUID()}/`;
  let origin, timer, busy=false, used=false;
  const server=createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; img-src data:; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    const end=(code,body='')=>{res.statusCode=code;res.end(body)};
    if(`http://${req.headers.host}`!==origin || !req.url.startsWith(root))return end(404);
    const path=req.url.slice(root.length).split('?')[0];
    try {
      if(req.method==='GET'&&path==='templates/diagrams.mjs'){
        res.setHeader('Content-Type','text/javascript; charset=utf-8');
        return end(200,`export default ${JSON.stringify(diagrams)};`);
      }
      if(req.method==='GET'&&path.startsWith('preview/')){
        const id=path.slice('preview/'.length);
        const html=await preview(id);
        if(!html)return end(404);
        res.setHeader('Content-Type','text/html; charset=utf-8');
        res.setHeader('Content-Security-Policy',"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'");
        const script=await bridge;
        return end(200,html.replace(/<\/body>/i,()=>`<script>${script}</script></body>`));
      }
      if(req.method==='GET' && files.has(path)){
        const data=await readFile(join(__dirname,'..',path));
        res.setHeader('Content-Type',path.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8');
        return end(200,data);
      }
      if(req.method!=='POST'||req.headers.origin!==origin||!path.startsWith('use/'))return end(404);
      const item=items.find(t=>t.id===path.slice(4));
      if(!item)return end(404);
      if(busy||used)return end(409);
      busy=true;
      try {
        await select(item,zh);
        used=true;
        end(204);
      } finally {busy=false}
    } catch {end(500)}
  });
  function close(){clearTimeout(timer);server.close();server.closeAllConnections()}
  await new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',resolve);
  });
  server.unref();
  origin=`http://127.0.0.1:${server.address().port}`;
  const lifetime=20*60*1000,expiresAt=Date.now()+lifetime;
  timer=setTimeout(close,lifetime).unref();
  const url=`${origin}${root}gallery/index.html?lang=${zh?'zh':'en'}&theme=${dark?'dark':'light'}`;
  try {await open(url)} catch(error){close();throw error}
  return {close,expiresAt,get active(){return server.listening&&Date.now()<expiresAt}};
}
function instruction(item,zh,desktop=false){
  const tool=desktop?'plugin_local_html_studio_html_studio_templates':'html_studio_templates';
  const get=`${tool} (action=get, id=${item.id})`;
  return zh?`请调用 ${get}，按「${item.zh}」模板制作单文件 HTML，保存并预览。\n`:`Use ${get} for “${item.en}”. Create, save and preview a single HTML file.\n`;
}
module.exports={openGallery,instruction};
