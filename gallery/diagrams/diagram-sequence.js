const actors=['客户端','商品 API','Redis','PostgreSQL'];
const request=[
  [0,1,'GET /products/42','按商品编号请求详情。'],
  [1,2,'GET product:42','先查询商品缓存，减少数据库读取。']
];
const response=[1,0,'200 OK · JSON','返回商品 42 的展示数据。',true];
const branches=[
  [...request,[2,1,'MISS · nil','缓存中没有该商品，需要回源。',true],
    [1,3,'SELECT … id = 42','查询数据库中的商品记录。'],
    [3,1,'Product #42','读取到一条有效商品记录。',true],
    [1,2,'SET · EX 300','将结果写入缓存，五分钟后过期。'],
    [2,1,'OK','缓存已写入。',true],response],
  [...request,[2,1,'HIT · Product #42','命中缓存，无需访问数据库。',true],response]
];
let branch,index,participant;
function select(i){index=i;participant=null;render(draw)}
function draw(){
  const messages=branches[branch];
  views(['缓存未命中','缓存命中'],branch,i=>{branch=i;select(0)});
  stepper(index,messages.length,select);
  const x=i=>128+i*256;
  const [from,to,label,detail,reply]=messages[index];
  actors.forEach((actor,i)=>{
    const b=point(x(i),54,actor,()=>{participant=participant===i?null:i;render(draw)},participant===i,actor,'width:184px;font-size:18px');
    if(participant===null&&[from,to].includes(i))b.className='lit';
    svg(`<path d="M${x(i)} 78V555" stroke="#9fabc4" stroke-width="2" stroke-dasharray="6 6"/>`);
  });
  const related=[];
  messages.forEach(([a,b,name,,isReply],i)=>{
    const y=145+i*57;
    const active=participant===null?i===index:[a,b].includes(participant);
    if(active)related.push(`${actors[a]} → ${actors[b]} · ${name}`);
    if(active)svg(`<rect x="18" y="${y-41}" width="988" height="53" rx="8" fill="var(--accent)" opacity=".06"/>`);
    arrow(`M${x(a)} ${y} H${x(b)}`,null,0,0,active,isReply);
    point((x(a)+x(b))/2,y-20,name,()=>select(i),active,`${pad(i+1)}　${name}`,'padding:3px 10px;font-family:Consolas,Microsoft YaHei,monospace');
  });
  panel.innerHTML=participant===null?
    `<small>MESSAGE　${pad(index+1)} / ${pad(messages.length)}</small><h2>${label}</h2><p>${detail}</p><h3>${reply?'返回':'请求'}方向</h3><div class="note">${actors[from]}　→　${actors[to]}</div><h3>当前分支</h3><p>${branch?'命中缓存 · 省去数据库查询和缓存回填。':'缓存未命中 · 从数据库读取并回填缓存。'}</p>`:
    `<small>PARTICIPANT</small><h2>${actors[participant]}</h2><p>再次点选参与者退出聚焦。</p><h3>相关消息 · ${related.length}</h3>${list(related)||'<p>此分支无收发记录。</p>'}`;
}
setup('02  /  SEQUENCE','商品查询 · 请求时序','选择消息逐步查看，或点击参与者聚焦收发记录。','#6942bb','实线　调用　　  ┄ ┄　返回　　  时间从上向下推进',()=>{branch=0;select(0)});
