// Adapted from OpenMotion's SamplesGallery and TemplatePicker. See NOTICE.
import imported from '../templates/catalog.mjs';
import diagrams from '../templates/diagrams.mjs';
import {categories,search} from '../templates/search.mjs';
import metadata from '../assets/sample-meta.mjs';
import css from '../renderer/styles.mjs';

const catalog=[...imported,...diagrams];
const examples={...metadata,...Object.fromEntries(diagrams.map(item=>[item.id,item]))};

const params=new URLSearchParams(location.search);
const zh=params.get('lang')!=='en';
const txt=(cn,en)=>zh?cn:en;
const name=t=>txt(t.zh,t.en);
const scenarios={all:['✨','全部','All'],featured:['★','推荐','Featured'],marketing:['📣','营销 / 内容','Marketing'],design:['🎨','设计 / 探索','Design'],product:['📦','产品','Product'],engineering:['🛠️','工程 / 开发','Engineering'],operations:['📋','运营 / 协作','Operations'],creator:['✍️','创作者','Creator'],finance:['📊','财务 / 数据','Finance'],education:['📚','教育 / 学习','Education'],personal:['🌿','个人 / 生活','Personal'],hr:['👋','HR / 入职','HR'],sales:['🤝','销售','Sales'],video:['🎬','视频','Video']};
const $=selector=>document.querySelector(selector);
const searchable=catalog.map(t=>{
  const {name,tagline,desc,credit}=examples[t.id];
  return {...t,template:t,tags:[...t.tags,name,tagline,desc,credit]};
});
const input=$('input'),format=$('select'),grid=$('.hs-grid'),library=$('.hs-library');
const detail=$('.hs-detail'),header=$('.hs-head'),preview=$('.hs-preview'),footer=$('footer');
let group='all',selected,pending=false,used=false,zoom=null,scale=1;
function node(tag,cls,...children){
  const el=document.createElement(tag);
  if(cls)el.className=`hs-${cls}`;
  el.append(...children);
  return el;
}
function button(label,action,text=label,cls='control'){
  const el=node('button',cls,text);
  el.title=label;el.setAttribute('aria-label',label);el.onclick=action;
  return el;
}
function dimensions(t){
  if(t.id==='deck-xhs-post')return [810,1080];
  if(t.id==='info-funnel')return [1080,1920];
  if(t.id==='poster-hero')return [1140,1968];
  if(t.id==='card-xiaohongshu')return [1140,1500];
  if(['deck-pitch','deck-magazine-web','frame-data-chart-nyt','frame-flowchart-sticky'].includes(t.id))return [1920,1080];
  if(['deck-course-module','deck-tech-sharing'].includes(t.id))return [1600,900];
  if(t.id==='card-twitter')return [1680,948];
  if(t.category==='diagram')return [1440,810];
  if(t.category==='slides'||t.category==='video')return [1280,720];
  return [1440,900];
}
function frame(t,thumbnail=false){
  const el=node('iframe');
  el.setAttribute('sandbox','allow-scripts');
  el.referrerPolicy='no-referrer';el.title=name(t);
  if(thumbnail){el.tabIndex=-1;el.setAttribute('aria-hidden','true')}
  el.src=`../preview/${t.id}`;
  return el;
}
function size(box,width,height,factor){
  box.style.width=`${Math.floor(width*factor)}px`;
  box.style.height=`${Math.floor(height*factor)}px`;
  const iframe=box.firstChild;
  iframe.width=width;iframe.height=height;iframe.style.transform=`scale(${factor})`;
}
const thumbs=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
    if(!target.firstChild||!contentRect.width)continue;
    const [width,height]=dimensions(target.sample);
    const factor=width<height?contentRect.height/height:contentRect.width/width;
    size(target.firstChild,width,height,factor);
  }
});
// Keep only near-visible examples running, including when returning from detail.
const nearby=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting&&target.isConnected&&!selected){
      target.replaceChildren(node('div','canvas',frame(target.sample,true)));
      thumbs.observe(target);
    }else{thumbs.unobserve(target);target.replaceChildren()}
  }
},{root:grid,rootMargin:'240px 0px'});
function card(t){
  const m=examples[t.id],art=node('div','art');art.sample=t;
  nearby.observe(art);
  const shot=node('div','shot',art,node('span','badge',`${m.emoji||''} ${name(t)}`),node('span','aspect',t.aspect));
  const title=zh&&m.name?m.name:name(t);
  const summary=node('div','summary',node('strong','',title));
  if(m.adapted)summary.append(node('b','tagline',txt('本地适配示例','Local adaptation')));
  else if(zh&&m.tagline)summary.append(node('b','tagline',m.tagline));
  summary.append(node('p','',zh?m.desc||t.description:t.tags.filter(tag=>/^[\x20-\x7e]+$/.test(tag)).join(' · ')||t.en));
  if(m.credit&&/^https?:\/\//.test(m.reference)){
    const link=node('a','credit',`↗ ${m.credit}`);link.href=m.reference;link.target='_blank';link.rel='noopener noreferrer';
    summary.append(link);
  }
  const open=button(name(t),()=>view(t),txt('预览示例  ↗','Preview  ↗'),'open');
  summary.append(node('div','actions',node('small','',scenarios[t.scenario][zh?1:2]),open));
  const el=node('article','card',shot,summary);
  el.onclick=e=>{if(!e.target.closest('a,button'))view(t)};
  return el;
}
function filter(){
  nearby.disconnect();thumbs.disconnect();
  for(const el of $('nav').children)el.setAttribute('aria-pressed',el.dataset.id===group);
  const matches=search(searchable,input.value,format.value).filter(t=>group==='all'||(group==='featured'?t.rank:t.scenario===group));
  $('.hs-count').textContent=`${matches.length} / ${catalog.length}`;
  grid.replaceChildren(...matches.map(t=>card(t.template)));grid.scrollTop=0;
  if(!matches.length)grid.append(node('div','empty',node('strong','',txt('没有匹配的模板','No matches')),
    button(txt('查看全部','Show all'),()=>{group='all';format.value='all';input.value='';filter();input.focus()})));
}
function back(){
  if(pending)return;
  if(document.fullscreenElement){document.exitFullscreen();return}
  selected=null;preview.replaceChildren();detail.hidden=true;library.hidden=false;input.focus();
}
async function insert(){
  if(pending||used)return;
  pending=true;
  header.firstChild.disabled=true;
  const action=$('.hs-primary');action.disabled=true;
  const message=footer.firstChild;
  message.removeAttribute('role');message.textContent=txt('正在插入…','Inserting…');
  try {
    const response=await fetch(`../use/${encodeURIComponent(selected.id)}`,{method:'POST'});
    if(!response.ok)throw Error('Insert refused');
    used=true;action.remove();message.setAttribute('role','status');
    message.textContent=txt('指令已填入，返回 PI 补充内容后发送。','Draft inserted. Return to PI to edit and send.');
  } catch {
    action.disabled=false;message.setAttribute('role','alert');
    message.textContent=txt('插入失败，请重试。如果会话已切换或页面过期，请从 PI 重新打开。','Could not insert. Retry or reopen the gallery from PI if the session changed or expired.');
  } finally {pending=false;header.firstChild.disabled=false}
}
function layout(){
  if(!selected||!preview.clientWidth)return;
  const [w,h]=dimensions(selected);
  const fixed=['slides','video','diagram'].includes(selected.category)||['card-twitter','info-funnel','poster-hero'].includes(selected.id);
  const fit=Math.min(preview.clientWidth/w,fixed?preview.clientHeight/h:Infinity);
  scale=zoom??fit;
  size(preview.firstChild,w,fixed?h:Math.ceil(preview.clientHeight/scale),scale);
  $('.hs-zoom').textContent=`${Math.round(scale*100)}%`;
  $('.hs-less').disabled=scale<=.1;$('.hs-more').disabled=scale>=4;
}
new ResizeObserver(layout).observe(preview);
function resize(value){
  zoom=value===null?null:Math.min(4,Math.max(.1,value));layout();
  if(zoom===null)preview.scrollTo(0,0);
}
function turn(delta){
  $('.hs-preview iframe')?.contentWindow.postMessage({type:'studio:turn',delta},'*');
}
window.addEventListener('message',e=>{
  if(!selected||e.source!==$('.hs-preview iframe')?.contentWindow||e.data?.type!=='studio:preview')return;
  if(e.data.back)return back();
  const {total,page}=e.data;
  const controls=$('.hs-page-controls');controls.hidden=total<=1;
  controls.firstChild.disabled=page===0;controls.lastChild.disabled=page===total-1;
  controls.children[1].textContent=`${page+1} / ${total}`;
});
function view(t){
  selected=t;zoom=null;library.hidden=true;detail.hidden=false;
  const pages=node('div','page-controls',button(txt('上一页预览','Previous preview page'),()=>turn(-1),'←'),node('span'),button(txt('下一页预览','Next preview page'),()=>turn(1),'→'));
  pages.hidden=true;pages.setAttribute('aria-live','polite');
  const full=button(txt('全屏预览','Fullscreen'),async()=>{
    try {if(document.fullscreenElement)await document.exitFullscreen();else await detail.requestFullscreen()}
    catch {full.textContent=txt('请按 F11','Press F11')}
  },'⛶');
  full.hidden=!document.fullscreenEnabled;
  header.replaceChildren(button(txt('返回','Back'),back,txt('← 返回','← Back')),node('strong','title',name(t)),pages,
    node('div','tools',button(txt('缩小预览','Zoom out preview'),()=>resize(scale/1.25),'−','less'),node('span','zoom'),
    button(txt('放大预览','Zoom in preview'),()=>resize(scale*1.25),'+','more'),
    button(txt('原始尺寸','Actual size'),()=>resize(1),'1:1'),button(txt('适应窗口','Fit'),()=>resize(null)),full));
  preview.replaceChildren(node('div','canvas',frame(t)));layout();preview.scrollTo(0,0);
  const m=examples[t.id];
  footer.replaceChildren(node('span','',used?txt('请从 PI 重新打开图库以再次插入。','Reopen from PI to insert again.'):
    `${categories[t.category][zh?0:1]} · ${t.aspect}  —  ${zh?m.tagline||t.description:t.en}`));
  if(!used)footer.append(button(txt('使用模板','Use template'),insert,txt('使用模板  →','Use template  →'),'primary'));
  preview.focus();
}
document.documentElement.lang=txt('zh-CN','en');
document.head.append(node('style','',css));
$('main').classList.toggle('hs-dark',params.get('theme')==='dark');
$('h1').textContent=txt('示例画廊','Sample gallery');
$('nav').setAttribute('aria-label',txt('使用场景','Scenarios'));
for(const [id,[emoji,cn,en]] of Object.entries(scenarios)){
  const label=txt(cn,en);
  const el=button(label,()=>{group=id;filter();el.scrollIntoView({block:'nearest',inline:'nearest'})},`${emoji}  ${label}`,'category');
  el.dataset.id=id;$('nav').append(el);
}
format.setAttribute('aria-label',txt('模板分类','Template type'));
for(const [id,[cn,en]] of Object.entries({all:['全部类型','All types'],...categories}))format.add(new Option(txt(cn,en),id));
format.onchange=filter;
input.placeholder=txt('搜索名称、标签或用途，如「财报」','Search templates, tags or topics');
input.setAttribute('aria-label',txt('搜索模板','Search templates'));input.oninput=filter;
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Enter'&&e.target===input){e.preventDefault();grid.querySelector('.hs-open')?.click();return}
  if(!selected)return;
  if(e.key==='Escape')back();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
});
filter();input.focus();
