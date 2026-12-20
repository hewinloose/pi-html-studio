// The gallery and the read-only tool use exactly the same vocabulary and ranking.
export const categories = {
  slides:['幻灯片','Slides','ppt keynote 演示文稿 汇报 演讲'],
  doc:['文档','Documents','报告 总结 周报 文稿'],
  article:['文章','Articles','长文 博客 杂志'],
  poster:['海报','Posters','宣传 活动'],
  card:['卡片','Cards','社交 media'],
  dashboard:['仪表盘','Dashboards','看板 数据大屏'],
  data:['数据','Data','图表 分析'],
  diagram:['工程图','Engineering diagrams','交互图 engineering diagram'],
  finance:['财务','Finance','财报 财务报表 金融'],
  prototype:['原型','Prototypes','网页 网站 web 落地页'],
  mobile:['移动端','Mobile','手机 app'],
  video:['视频','Video','动效 分镜 动画 animation'],
  resume:['简历','Résumé','求职 cv resume'],
  email:['邮件','Email','营销邮件 newsletter']
};
const aliases = {'finance-report':'财报 财务报告 季报 年报 financial report','deck-swiss-international':'瑞士风','card-xiaohongshu':'小红书 xhs'};
export function search(items, query='', group='all') {
  const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=[];
  for (const item of items) {
    if (group==='featured' ? !item.rank : group!=='all' && group!==item.category) continue;
    const title=[item.id,item.zh,item.en,aliases[item.id]].join(' ').toLowerCase();
    const keywords=[...item.tags, item.category, ...categories[item.category],item.scenario,item.description,item.aspect].join(' ').toLowerCase();
    if (!terms.every(q=>title.includes(q)||keywords.includes(q))) continue;
    const score=terms.reduce((s,q)=>s+(item.id===q?10:title.includes(q)?3:0),0);
    matches.push({item,score});
  }
  return matches.sort((a,b)=>b.score-a.score || (a.item.rank??999)-(b.item.rank??999) || b.item.featured-a.item.featured || a.item.id.localeCompare(b.item.id)).map(m=>m.item);
}
