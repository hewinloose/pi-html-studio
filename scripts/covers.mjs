import {chromium} from 'playwright-core';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {example,hash,root} from './import-templates.mjs';

const {items}=JSON.parse(readFileSync(resolve(root,'templates/library.json')));
const samples=items.map(t=>{
  const raw=example(t.id);
  if(hash(raw)!==t.exampleHash) throw Error(`Refresh catalog before rendering ${t.id}`);
  return raw;
});
const content=samples.filter(s=>s.includes('cdn.tailwindcss')).map(raw=>({raw,extension:'html'}));
const {css}=await postcss([tailwind({content})]).process('@tailwind base;@tailwind components;@tailwind utilities;',{from:undefined});
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
const covers={},previews={};
try {
  const context=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:0.625,
    javaScriptEnabled:false,offline:true,serviceWorkers:'block'});
  await context.route('**/*',route=>route.abort());
  const page=await context.newPage();
  const inspector=await browser.newPage({offline:true});
  async function capture(html){
    const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'">`;
    const style=html.includes('cdn.tailwindcss')?css:'';
    const clean=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<(?:link|meta|base)\b[^>]*>/gi,'');
    const freeze='*{animation-play-state:paused!important;animation-delay:-1.5s!important} .deck:has(>.slide){padding:0!important}';
    await page.setContent(`<!doctype html>${csp}<style>${style}</style>${clean}<style>${freeze}</style>`);
    const jpeg=await page.screenshot({type:'jpeg',quality:86});
    return 'data:image/jpeg;base64,'+jpeg.toString('base64');
  }
  async function captureSlides(html){
    const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'">`;
    const style=html.includes('cdn.tailwindcss')?css:'';
    const clean=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<(?:link|meta|base)\b[^>]*>/gi,'');
    const freeze='*{animation-play-state:paused!important;animation-delay:-1.5s!important}';
    await page.setContent(`<!doctype html>${csp}<style>${style}</style>${clean}<style>${freeze}</style>`);
    const count=await page.locator('.slide').count();
    if(count<2)return [];
    const pages=[];
    for(let index=0;index<count;index++){
      await page.evaluate(index=>{
        const slides=[...document.querySelectorAll('.slide')];
        slides.forEach((el,i)=>{
          if(i!==index){el.style.setProperty('display','none','important');return}
          for(const [key,value] of Object.entries({display:'flex',position:'fixed',inset:'0',width:'100vw',height:'100vh',maxWidth:'none',aspectRatio:'auto',margin:'0',opacity:'1',transform:'none',pointerEvents:'auto',zIndex:'1'}))el.style.setProperty(key,value,'important');
        });
        document.documentElement.style.setProperty('overflow','hidden','important');
        document.body.style.setProperty('overflow','hidden','important');
      },index);
      pages.push('data:image/jpeg;base64,'+(await page.screenshot({type:'jpeg',quality:86})).toString('base64'));
    }
    return pages;
  }
  async function edges(src){
    return inspector.evaluate(async url=>{
      const image=new Image(); image.src=url; await image.decode();
      const canvas=document.createElement('canvas'); canvas.width=400; canvas.height=225;
      const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,400,225);
      const {data}=ctx.getImageData(0,0,400,225);
      let count=0;
      for(let i=4;i<data.length;i+=4) if(Math.abs(data[i]-data[i-4])+Math.abs(data[i+1]-data[i-3])+Math.abs(data[i+2]-data[i-2])>100)count++;
      return count;
    },src);
  }
  for(const [i,t] of items.entries()){
    let src=await capture(samples[i]);
    const count=await edges(src);
    const illustration=count<240 || /<iframe\b/i.test(samples[i]) || ['vfx-text-cursor','frame-liquid-bg-hero'].includes(t.id);
    if(illustration){
      const color=['#3954eb','#087767','#ad3a19','#7142bf'][i%4];
      const title=t.en.replaceAll('&','&amp;').replaceAll('<','&lt;');
      src=await capture(`<body style="margin:0;background:${color};color:white;font:26px Arial;padding:70px"><header>HTML STUDIO　/　${t.category.toUpperCase()}　　　　　　　　　　　${String(i+1).padStart(2,'0')}</header><hr><div style="float:right;border:44px double #fff8;width:280px;height:280px;border-radius:50%;margin-top:86px"></div><h1 style="font-size:86px;line-height:1.05;max-width:730px;margin-top:120px">${title}</h1><div>▰　▰　▰　▰</div></body>`);
      console.log('Illustration:',t.id,'edges:',count);
    }
    const pages=await captureSlides(samples[i]);
    if(pages.length)previews[t.id]=pages;
    covers[t.id]={src,illustration,hash:t.exampleHash};
  }
} finally {await browser.close()}
mkdirSync(resolve(root,'assets'),{recursive:true});
writeFileSync(resolve(root,'assets/covers.mjs'),`// Generated offline from pinned examples; see NOTICE.\nexport default ${JSON.stringify(covers,null,2)};\n`);
writeFileSync(resolve(root,'assets/previews.mjs'),`// Generated offline from pinned multi-slide examples; scripts are never shipped or executed.\nexport default ${JSON.stringify(previews,null,2)};\n`);
console.log(`Multi-page previews: ${Object.keys(previews).length} templates / ${Object.values(previews).reduce((n,p)=>n+p.length,0)} pages.`);
console.log('Static covers:',Object.keys(covers).length);
