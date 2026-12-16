import {createElement as h,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import catalog from '../templates/catalog.mjs';
import {categories,search} from '../templates/search.mjs';
import covers from '../assets/covers.mjs';
import css from './styles.mjs';

const groups={featured:['推荐','Featured'],all:['全部','All'],...categories};
const counts=Object.fromEntries(Object.keys(groups).map(k=>[k,search(catalog,'',k).length]));
const tool='plugin_local_html_studio_html_studio_templates';
const paths={
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  star:'m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z',
  close:'M6 6l12 12M6 18 18 6',back:'m10 5-7 7 7 7M3 12h18',next:'m14 5 7 7-7 7M21 12H3',
  logo:'M3 7 12 2l9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5'
};
const icon=name=>h('svg',{width:17,height:17,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[name]}));
const button=(cls,props,...children)=>h('button',{type:'button',className:`hs-${cls}`,...props},...children);
const appearance=()=>({zh:document.documentElement.lang.startsWith('zh'),dark:document.documentElement.dataset.theme==='dark'});
function format(t,zh){
  if(zh) return t.aspect;
  return t.aspect.match(/\d+(?:\.\d+)?:\d+|A4|\d+×\d+|iPhone|1440|600/)?.[0] || categories[t.category][1];
}
function instruction(item,zh){
  const get=`${tool} (action=get, id=${item.id})`;
  return zh?`请调用 ${get}，按「${item.zh}」模板制作单文件 HTML，保存并预览。\n`:
    `Use ${get} for “${item.en}”. Create, save and preview a single HTML file.\n`;
}

// The SDK's composerControl has no session prop. Track only the visible pane
// marker (not the draft or transcript), including PI's cold-switch busy state.
function paneMarker(){
  if(document.querySelector('.chat-surface[aria-busy="true"]')) return null;
  const pane=document.querySelector('[data-session-pane][data-visible="true"]');
  const row=document.querySelector('[data-sidebar-session-row].active');
  const home=document.querySelector('[data-home-session-kind]');
  return JSON.stringify([pane?.dataset.sessionPane,row?.dataset.sidebarSessionRow,home?.dataset.homeSessionKind]);
}

function Gallery({api,origin,close,zh,dark}){
  const [layer,setLayer]=useState(null);
  const [group,setGroup]=useState('featured');
  const [query,setQuery]=useState('');
  const [selected,pick]=useState(null);
  const [failure,setFailure]=useState(false);
  const busy=useRef(false), input=useRef(null), useButton=useRef(null), grid=useRef(null), last=useRef(null);
  const filtered=search(catalog,query,group);
  const txt=(cn,en)=>zh?cn:en;
  const name=t=>txt(t.zh,t.en);
  const heading=txt('设计模板','Design templates');
  useEffect(()=>{
    const handle=api.ui.openLayer();setLayer(handle.element);
    const observer=new MutationObserver(()=>{if(paneMarker()!==origin) close(false)});
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-busy','data-visible','data-session-pane','data-home-session-kind','class']});
    return ()=>{observer.disconnect();handle.close()};
  },[api,origin]);
  useLayoutEffect(()=>{
    if(!layer) return;
    if(selected) useButton.current?.focus();
    else (last.current?.isConnected?last.current:input.current)?.focus();
  },[layer,selected]);
  useLayoutEffect(()=>{if(grid.current) grid.current.scrollTop=0},[query,group]);
  const view=(t,el)=>{last.current=el;pick(t);setFailure(false)};
  const dismiss=()=>{if(selected)pick(null);else close(true)};
  async function insert(){
    if(busy.current) return;
    if(!layer?.isConnected || paneMarker()!==origin) return close(false);
    busy.current=true;
    try {
      const result=await api.dispatch('composer.insertText',{text:instruction(selected,zh)});
      if(!result?.ok) throw Error('Insert refused');
      close(false);
    } catch {busy.current=false;setFailure(true)}
  }
  function key(e){
    e.stopPropagation();
    if(e.nativeEvent.isComposing) return;
    if(e.key==='Escape'){e.preventDefault();dismiss()}
    if(e.key==='Enter' && e.target===input.current && filtered.length){e.preventDefault();view(filtered[0],input.current)}
    if(e.key==='Tab'){
      const nodes=[...e.currentTarget.querySelectorAll('button,input')].filter(n=>n.getClientRects().length&&!n.disabled);
      const edge=e.shiftKey?nodes[0]:nodes.at(-1);
      if(document.activeElement===edge){e.preventDefault();(e.shiftKey?nodes.at(-1):nodes[0])?.focus()}
    }
  }
  function cover(t){
    return h('span',{className:'hs-art'},h('img',{src:covers[t.id].src,alt:'',draggable:false}),
      covers[t.id].illustration&&h('span',{className:'hs-badge'},txt('示意图','Illustration')));
  }
  if(!layer) return null;
  const title=selected?name(selected):heading;
  return createPortal(h('div',{className:`hs-overlay${dark?' hs-dark':''}`,onMouseDown:e=>{if(e.target===e.currentTarget)close(true)},onClick:e=>e.stopPropagation(),onKeyDown:key},
    h('div',{className:'hs-window',role:'dialog','aria-modal':true,'aria-label':title},
      h('header',{className:'hs-head'},selected?button('icon',{'aria-label':txt('返回','Back'),onClick:dismiss},icon('back')):h('span',{className:'hs-brand'},icon('logo')),
        h('strong',null,title),!selected&&h('span',{className:'hs-wordmark'},'HTML STUDIO'),
        button('icon',{'aria-label':txt('关闭','Close'),onClick:()=>close(true)},icon('close'))),
      h('div',{className:'hs-library',hidden:!!selected},
        h('nav',{'aria-label':txt('分类','Categories')},Object.entries(groups).map(([id,labels])=>button('category',{key:id,'aria-label':labels[zh?0:1],'aria-pressed':id===group,onClick:()=>{setQuery('');setGroup(id)}},
          id==='featured'?icon('star'):id==='all'?icon('grid'):null,labels[zh?0:1],h('small',null,counts[id])))),
        h('div',{className:'hs-results'},h('label',{className:'hs-search'},icon('search'),h('input',{ref:input,type:'search',maxLength:200,value:query,'aria-label':txt('搜索模板','Search templates'),placeholder:txt('搜索名称、标签或用途，如「财报」','Search by name, tag or use case'),onChange:e=>{setQuery(e.target.value);if(group==='featured')setGroup('all')}}),
          h('span',{'aria-live':'polite'},filtered.length+txt(' 套',' results'))),
          h('div',{ref:grid,className:'hs-grid'},filtered.map(t=>button('card',{key:t.id,title:name(t),onClick:e=>view(t,e.currentTarget)},cover(t),h('strong',null,name(t)),h('span',{className:'hs-meta'},categories[t.category][zh?0:1],'  ·  ',format(t,zh)))),
            !filtered.length&&h('div',{className:'hs-empty'},h('strong',null,txt('没有匹配的模板','No matches')),button('reset',{onClick:()=>{setGroup('all');setQuery('');input.current?.focus()}},txt('查看全部','Show all')))))),
      selected&&h('div',{className:'hs-detail'},cover(selected),h('div',{className:'hs-caption'},h('b',null,categories[selected.category][zh?0:1],' · ',format(selected,zh)),h('p',null,zh?selected.description:selected.tags.filter(tag=>/^[\x20-\x7e]+$/.test(tag)).join(' · ')||selected.en),h('code',null,selected.id))),
      h('footer',{className:'hs-footer'},failure&&selected?h('span',{role:'alert'},txt('插入失败，请检查输入框后重试。','Insert failed. Check the composer and retry.')):h('span',null,selected?txt('仅插入指令，补充内容后自行发送。','Adds a draft instruction. Review before sending.'):txt('点击模板放大预览','Select a template to preview')),
        selected?button('primary',{ref:useButton,onClick:insert},txt('使用模板','Use template'),icon('next')):h('span',null,'Esc  ',txt('关闭','Close')))
    )),layer);
}

function Launcher({api}){
  const [theme,setTheme]=useState(appearance);
  const [origin,setOrigin]=useState(null);
  const trigger=useRef(null);
  useEffect(()=>{
    const watch=new MutationObserver(()=>setTheme(appearance()));
    watch.observe(document.documentElement,{attributeFilter:['lang','data-theme']});
    return ()=>watch.disconnect();
  },[]);
  const title=theme.zh?'设计模板':'Design templates';
  const close=restore=>{setOrigin(null);if(restore)trigger.current?.focus()};
  return h('span',{className:'hs-control'},button('launch',{ref:trigger,title,'aria-label':title,'aria-haspopup':'dialog','aria-expanded':!!origin,onClick:()=>setOrigin(paneMarker())},icon('logo')),
    origin&&h(Gallery,{api,origin,close,...theme}));
}
export function onLoad(api){
  api.ui.injectStyle(css);
  api.slots.register({slot:'composerControl',positions:['left'],component:()=>h(Launcher,{api})});
}
// PI automatically disposes the registration, style and layers on unload.
