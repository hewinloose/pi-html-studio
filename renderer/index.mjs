import {createElement as h,useEffect,useRef,useState} from 'react';

const css=`.hs-launch{display:inline-flex;align-items:center;justify-content:center;width:29px;height:29px;border-radius:8px;cursor:pointer;background:none;border:0;padding:0;color:inherit}
.hs-launch:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
.hs-launch:disabled{opacity:.45;cursor:wait}
.hs-launch:focus-visible{outline:2px solid #6378ff;outline-offset:2px}
.hs-error{font-size:12px;color:#df594d}`;
const zh=()=>document.documentElement.lang.startsWith('zh');

// The composer slot has no session prop. Never read drafts or transcripts.
function paneMarker(){
  if(document.querySelector('.chat-surface[aria-busy="true"]'))return null;
  const pane=document.querySelector('[data-session-pane][data-visible="true"]');
  const row=document.querySelector('[data-sidebar-session-row].active');
  const home=document.querySelector('[data-home-session-kind]');
  return JSON.stringify([pane?.dataset.sessionPane,row?.dataset.sidebarSessionRow,home?.dataset.homeSessionKind]);
}
function Launcher({api}){
  const [chinese,setChinese]=useState(zh),[error,setError]=useState(false);
  const [switching,setSwitching]=useState(()=>!paneMarker());
  const active=useRef(null);
  const call=(method,args)=>api.dispatch('plugin.call',{method,args});
  function cancel(){
    const session=active.current;
    if(!session)return;
    active.current=null;
    clearTimeout(session.timer);
    if(session.key)call('closeGallery',{key:session.key}).catch(()=>{});
  }
  useEffect(()=>{
    const watch=new MutationObserver(records=>{
      if(records.some(r=>r.attributeName==='lang'))setChinese(zh());
      if(active.current||records.some(r=>r.attributeName==='aria-busy'||r.type==='childList')){
        const marker=paneMarker();
        setSwitching(!marker);
        if(active.current&&marker!==active.current.origin)cancel();
      }
    });
    watch.observe(document.documentElement,{subtree:true,childList:true,attributes:true,
      attributeFilter:['lang','aria-busy','data-visible','data-session-pane','data-home-session-kind','data-sidebar-session-row','class']});
    setSwitching(!paneMarker());
    setChinese(zh());
    return()=>{watch.disconnect();cancel()};
  },[]);
  async function launch(){
    const origin=paneMarker();
    if(!origin||active.current?.opening)return;
    cancel();setError(false);
    const session=active.current={origin,opening:true};
    const valid=()=>active.current===session&&paneMarker()===origin;
    const fail=()=>{if(active.current===session){cancel();setError(true)}};
    try {
      const {key}=await call('openGallery',{zh:chinese,dark:document.documentElement.dataset.theme==='dark'});
      if(!valid()){await call('closeGallery',{key});return}
      session.key=key;session.opening=false;
      async function poll(){
        const {closed,id,text,expiresAt}=await call('takeSelection',{key});
        if(!valid())return;
        if(closed){active.current=null;return}
        if(id&&Date.now()<expiresAt){
          let ok=false;
          try {ok=(await api.dispatch('composer.insertText',{text}))?.ok===true} catch {}
          await call('finishSelection',{key,id,ok});
          if(!valid())return;
          if(ok){active.current=null;return}
        }
        session.timer=setTimeout(()=>poll().catch(fail),750);
      }
      await poll();
    } catch {fail()}
  }
  const title=chinese?'设计模板':'Design templates';
  return h('span',null,h('button',{type:'button',className:'hs-launch',disabled:switching,title,'aria-label':title,onClick:launch},
    h('svg',{width:17,height:17,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
      h('path',{d:'M3 7 12 2l9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5'}))),
    error&&h('span',{role:'alert',className:'hs-error'},chinese?'图库打开失败，请检查权限后重试':'Cannot open gallery. Check permissions and retry.'));
}
export function onLoad(api){
  api.ui.injectStyle(css);
  api.slots.register({slot:'composerControl',positions:['left'],component:()=>h(Launcher,{api})});
}
