// Simulate only the plugin boundary. This is not a real PI session or a model.
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import * as studio from '../renderer/index.mjs';
const root=createRoot(document.getElementById('toolbar'));
const dispose=[];
const state=window.host={calls:[],draft:'季度总结 [style] 共 8 页',attachments:['Q4.md'],failure:false,
  unload(){for(const off of dispose.reverse()) off()}};
studio.onLoad({
  slots:{register({slot,positions,component}){
    if(slot!=='composerControl'||positions.length!==1) throw Error('unexpected slot');
    root.render(h(component)); dispose.push(()=>root.unmount());
  }},
  ui:{injectStyle(css){document.getElementById('toolbar').dataset.piPlugin='local.html-studio';const el=document.createElement('style');el.textContent=`@scope ([data-pi-plugin="local.html-studio"]) {${css}}`;document.head.append(el);dispose.push(()=>el.remove())},
    openLayer(){const element=document.createElement('div');element.dataset.piLayer='';element.dataset.piPlugin='local.html-studio';document.body.append(element);
      const close=()=>element.remove();dispose.push(close);return {element,close};}},
  async dispatch(action,{text}){
    state.calls.push({action,text});
    if(action!=='composer.insertText'||state.failure) throw Error('refused');
    state.draft=state.draft.replace('[style]',text);
    return {ok:true,generation:2};
  }
});
