'use strict';
const child=require('node:child_process');
const {openGallery,instruction}=require('./gallery/server.js');
const {tool,execute}=require('./templates/tool.js');

function openBrowser(url,ctx){
  const [command,...args]=process.platform==='win32'
    ? ['rundll32.exe','url.dll,FileProtocolHandler',url]
    : [process.platform==='darwin'?'open':'xdg-open',url];
  child.execFile(command,args,{windowsHide:true},error=>{
    if(error)ctx.ui.notify(`无法启动默认浏览器，请手动打开：${url}`,'warning');
  });
}

module.exports=function htmlStudio(pi){
  let current;
  function close(){current?.gallery?.close();current=null}
  pi.on('session_shutdown',close);
  pi.registerCommand('html',{
    description:'在本机默认浏览器打开 HTML Studio 模板库',
    async handler(_args,ctx){
      if(!ctx.hasUI)throw Error('/html requires an interactive Pi session');
      close();
      const session=current={id:ctx.sessionManager.getSessionId()};
      try {
        session.gallery=await openGallery({
          open:url=>openBrowser(url,ctx),
          select:(item,zh)=>{
            if(current!==session||session.id!==ctx.sessionManager.getSessionId())throw Error('Session changed');
            return ctx.ui.pasteToEditor(instruction(item,zh));
          }
        });
        if(current!==session)session.gallery.close();
      } catch(error){ctx.ui.notify(`无法打开模板库：${error.message}`,'error')}
    }
  });
  pi.registerTool({
    name:tool.name,label:'HTML Studio',description:tool.description,parameters:tool.schema,
    async execute(_callId,args){
      const result=await execute(args);
      return {content:[{type:'text',text:JSON.stringify(result)}],details:{action:args.action,id:args.id}};
    }
  });
};
