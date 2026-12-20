import catalog from '../templates/catalog.mjs';
import {categories,search} from '../templates/search.mjs';
import covers from '../assets/covers.mjs';
import previews from '../assets/previews.mjs';
import css from '../renderer/styles.mjs';

const params=new URLSearchParams(location.search);
const zh=params.get('lang')!=='en';
const txt=(cn,en)=>zh?cn:en;
const name=t=>txt(t.zh,t.en);
const groups={featured:['推荐','Featured'],all:['全部','All'],...categories};
const $=selector=>document.querySelector(selector);
const input=$('input'), grid=$('.hs-grid'), library=$('.hs-library'), detail=$('.hs-detail');
const header=$('header'), footer=$('footer');
let group='featured', selected, pending=false, used=false;
function node(tag,cls,...children){
  const el=document.createElement(tag);
  if(cls)el.className=`hs-${cls}`;
  el.append(...children);
  return el;
}
function button(cls,label,action,...children){
  const el=node('button',cls,...children);
  el.title=label;
  el.setAttribute('aria-label',label);
  el.onclick=action;
  return el;
}
function meta(t){
  const category=categories[t.category][zh?0:1];
  const format=zh?t.aspect:t.aspect.match(/\d+(?:\.\d+)?:\d+|A4|\d+×\d+|iPhone|1440|600/)?.[0];
  return [category,format].filter(Boolean).join(' · ');
}
function art(t,src){
  const image=node('img');image.alt='';image.src=src;image.draggable=false;
  const wrap=node('span','art',image);
  if(covers[t.id].illustration&&!previews[t.id])wrap.append(node('span','badge',txt('示意图','Illustration')));
  return wrap;
}
function filter(){
  for(const el of $('nav').children)el.setAttribute('aria-pressed',el.dataset.id===group);
  const items=search(catalog,input.value,group);
  $('.hs-search span').textContent=items.length+txt(' 套',' results');
  grid.replaceChildren(...items.map(t=>button('card',name(t),()=>view(t),art(t,covers[t.id].src),
    node('strong','',name(t)),node('span','meta',meta(t)))));
  if(!items.length)grid.append(node('div','empty',node('strong','',txt('没有匹配的模板','No matches')),
    button('reset',txt('查看全部','Show all'),()=>choose('all'),txt('查看全部','Show all'))));
  grid.scrollTop=0;
}
function choose(id){group=id;input.value='';filter();input.focus()}
function back(){
  if(pending)return;
  selected=null;library.hidden=false;detail.hidden=true;detail.replaceChildren();
  header.replaceChildren(node('span','brand','◇'),node('strong','',txt('设计模板','Design templates')),node('span','wordmark','HTML STUDIO'));
  footer.replaceChildren(txt('点击模板放大预览','Select a template to preview'));
  input.focus();
}
async function insert(){
  if(pending||used)return;
  pending=true;
  $('.hs-head button').disabled=true;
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
  } finally {pending=false;$('.hs-head button').disabled=false}
}
function view(t){
  selected=t;library.hidden=true;detail.hidden=false;
  header.replaceChildren(button('icon',txt('返回','Back'),back,'←'),node('strong','',name(t)));
  const pages=previews[t.id]||[covers[t.id].src];
  let page=0,zoom=1;
  const image=art(t,pages[0]), canvas=node('div','preview-canvas',image);
  const preview=node('div','preview',canvas);preview.tabIndex=0;
  preview.setAttribute('aria-label',txt('模板预览','Template preview'));
  const tools=node('div','preview-tools');
  const count=node('span'),scale=node('span','zoom-label');
  count.setAttribute('aria-live','polite');scale.setAttribute('aria-live','polite');
  const prev=button('icon',txt('上一页预览','Previous preview page'),()=>turn(-1),'←');
  const next=button('icon',txt('下一页预览','Next preview page'),()=>turn(1),'→');
  const less=button('icon',txt('缩小预览','Zoom out preview'),()=>resize(zoom-.25),'−');
  const reset=button('icon',txt('重置缩放','Reset preview zoom'),()=>resize(1),'↺');
  const more=button('icon',txt('放大预览','Zoom in preview'),()=>resize(zoom+.25),'+');
  function turn(delta){
    page=Math.max(0,Math.min(pages.length-1,page+delta));
    count.textContent=`${page+1} / ${pages.length}`;
    prev.disabled=page===0;next.disabled=page===pages.length-1;
    image.firstChild.src=pages[page];image.firstChild.alt=`${name(t)} ${count.textContent}`;
    preview.scrollLeft=0;
  }
  function resize(value){
    zoom=value;scale.textContent=`${zoom*100}%`;canvas.style.width=scale.textContent;
    canvas.classList.toggle('hs-zoomed',zoom>1);
    less.disabled=reset.disabled=zoom===1;more.disabled=zoom===2.5;
  }
  if(pages.length>1)tools.append(node('div','page-controls',prev,count,next));
  tools.append(scale,less,reset,more);turn(0);resize(1);
  const description=zh?t.description:t.tags.filter(tag=>/^[\x20-\x7e]+$/.test(tag)).join(' · ')||t.en;
  detail.replaceChildren(tools,preview,node('div','caption',node('b','',meta(t)),node('p','',description),node('code','',t.id)));
  detail.scrollTop=0;
  if(used){footer.replaceChildren(txt('请从 PI 重新打开图库以再次插入。','Reopen from PI to insert another template.'));preview.focus();return}
  const use=button('primary',txt('使用模板','Use template'),insert,txt('使用模板','Use template'),'→');
  footer.replaceChildren(node('span','',txt('仅插入指令，补充内容后自行发送。','Adds a draft instruction. Review before sending.')),use);
  use.focus();
}

document.documentElement.lang=txt('zh-CN','en');
document.head.append(node('style','',css));
$('main').classList.toggle('hs-dark',params.get('theme')==='dark');
$('nav').setAttribute('aria-label',txt('分类','Categories'));
for(const [id,labels] of Object.entries(groups)){
  const label=labels[zh?0:1];
  const el=button('category',label,()=>choose(id),label,node('small','',search(catalog,'',id).length));
  el.dataset.id=id;$('nav').append(el);
}
input.placeholder=txt('搜索名称、标签或用途，如「财报」','Search by name, tag or use case');
input.setAttribute('aria-label',txt('搜索模板','Search templates'));
input.oninput=()=>{if(group==='featured')group='all';filter()};
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Enter'&&e.target===input){
    e.preventDefault();
    grid.querySelector('.hs-card')?.click();
    return;
  }
  if(!selected)return;
  if(e.key==='Escape')back();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();$('.hs-page-controls')?.[e.key==='ArrowLeft'?'firstChild':'lastChild'].click();
  }
});
filter();back();
