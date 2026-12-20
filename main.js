'use strict';
const {tool,execute} = require('./templates/tool.js');
const {openGallery,instruction} = require('./gallery/server.js');
const {randomUUID} = require('node:crypto');

async function onLoad() { await pi.agent.registerTool({...tool,execute:args=>execute(args,true)}); }

let current;
function closeGallery(){
  current?.pending?.reject(Error('Gallery closed'));
  current?.gallery?.close();
  current=null;
}
async function onRendererCall(method,args){
  if(method==='openGallery'){
    closeGallery();
    const session=current={key:randomUUID()};
    session.gallery=await openGallery({
      zh:args?.zh!==false,dark:args?.dark===true,
      open:url=>pi.shell.openExternal(url),
      select:(item,zh)=>new Promise((resolve,reject)=>{
        if(current!==session)return reject(Error('Gallery replaced'));
        const deadline=Date.now()+15000;
        const timer=setTimeout(()=>{
          session.pending=null;
          reject(Error('Composer unavailable'));
        },15000);
        session.pending={id:randomUUID(),deadline,text:instruction(item,zh,true),
          resolve(){clearTimeout(timer);resolve()},reject(error){clearTimeout(timer);reject(error)}};
      })
    });
    if(current!==session)session.gallery.close();
    return {key:session.key};
  }
  if(!current||current.key!==args?.key||!current.gallery?.active)return {closed:true};
  const pending=current.pending;
  if(method==='takeSelection'){
    if(!pending||pending.taken)return {};
    pending.taken=true;
    return {id:pending.id,text:pending.text,expiresAt:Math.min(current.gallery.expiresAt,pending.deadline)};
  }
  if(method==='finishSelection'&&pending&&pending.id===args.id){
    current.pending=null;
    if(args.ok===true)pending.resolve();else pending.reject(Error('Insert refused'));
    return {};
  }
  if(method==='closeGallery'){closeGallery();return {closed:true}}
  throw Error('Invalid gallery action');
}
async function onUnload() { closeGallery();await pi.agent.unregisterTool(tool.name); }
module.exports={onLoad,onUnload,onRendererCall};
