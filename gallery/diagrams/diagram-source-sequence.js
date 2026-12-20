const readers=[`'{"theme":"dark"}'`,`{ throw new Error(); }`,`'{'`];
const code=mode=>`const defaults = { theme: 'light' };

async function load(readText) {
  try {
    const text = await readText();
    const data = JSON.parse(text);
    return data;
  } catch (error) {
    return defaults;
  }
}
const readText = async () => ${readers[mode]};
const config = await load(readText);`;
const actors=['调用方','load','readText','JSON.parse'];
const cases=['正常加载','读取失败','解析失败'];
function trace(mode){
  const steps=[
    [0,1,13,'load(readText)','调用方传入读取函数，等待 load 返回的 Promise。'],
    [1,2,5,'readText()','load 暂停在 await，控制权交还给调用方。']
  ];
  if(mode===1){
    steps.push([2,1,5,'reject(Error)','Promise 被拒绝，await 抛错进入 catch，不会执行 JSON.parse。',true]);
  }else{
    steps.push([2,1,5,'resolve(text)',mode===2?'text = "{"，只有左花括号。':'text 为合法的 JSON 字符串，包含深色主题配置。',true],
      [1,3,6,'parse(text)','JSON.parse 同步解析字符串；本步不会再等待 Promise。'],
      mode===2?[3,1,6,'throw SyntaxError','字符串不完整，解析器同步抛错，进入 catch。',true]:
        [3,1,6,'data','解析成功，data = { theme: "dark" }。',true]);
  }
  if(mode!==0)steps.push([1,1,8,'catch (error)',mode===1?'load 捕获 await 抛出的 Error，跳过解析。':'load 捕获 JSON.parse 同步抛出的 SyntaxError。']);
  steps.push(mode===0?[1,0,7,'resolve(data)','load 成功返回，config.theme = "dark"。',true]:
    [1,0,9,'resolve(defaults)','catch 已处理异常。load 正常返回默认配置，config.theme = "light"。',true]);
  return steps;
}
let mode,position;
function jump(i){position=i;render(draw)}
function choose(i){mode=i;jump(0)}
function draw(){
  const steps=trace(mode);
  views(cases,mode,choose);stepper(position,steps.length,jump);
  const [from,to,,label,detail]=steps[position];
  const x=i=>96+204*i;
  actors.forEach((actor,i)=>{
    const active=from===i||to===i;
    svg(`<rect x="${x(i)-78}" y="26" width="156" height="48" rx="9" fill="${active?'var(--soft)':'#f1f5fa'}" stroke="${active?'var(--accent)':'#ced9ed'}"/><path d="M${x(i)} 74V552" stroke="#aabbd3" stroke-width="2" stroke-dasharray="5 5"/>`);
    text(x(i),50,actor,active?'var(--accent)':'#314865',18);
  });
  steps.forEach(([a,b,line,name,,reply],i)=>{
    const y=143+i*66,active=i===position;
    if(active)svg(`<rect x="14" y="${y-49}" width="776" height="66" rx="8" fill="var(--accent)" opacity=".07"/>`);
    const self=a===b;
    arrow(self?`M${x(a)} ${y-5} h188 v14 h-188`:`M${x(a)} ${y} H${x(b)}`,null,0,0,active,reply);
    point(self?x(a)+94:(x(a)+x(b))/2,y-25,name,()=>jump(i),active,`${pad(i+1)}　${name}`,'padding:6px;font:600 16px Consolas,monospace').title=`L${line}`;
  });
  sourcePanel('config.mjs',code(mode),steps.map(s=>s[2]),position,jump,`${actors[from]} → ${actors[to]}  ·  ${label}`,detail);
}
setup('07  /  ASYNC SEQUENCE','代码时序图 · 异步配置加载','点消息定位源码；重复点击同一行，切换调用与返回。','#6140b6','实线　函数调用　　  虚线　返回或异常　　  从上到下执行',()=>choose(0));
