// This small bridge runs inside each opaque-origin example, never in the gallery.
(()=>{
  const slides=[...document.querySelectorAll('.slide')];
  const embedded=slides.length>1;
  const tell=payload=>parent.postMessage({type:'studio:preview',...payload},'*');
  let index=0;
  function showPage(next){
    index=Math.max(0,Math.min(slides.length-1,next));
    slides.forEach((slide,i)=>{
      slide.classList.toggle('is-active',i===index);
      slide.classList.toggle('active',i===index);
      slide.toggleAttribute('data-inactive',i!==index);
    });
    const slide=slides[index];
    if(slide.parentElement.id==='stage'){
      document.body.dataset.current=slide.dataset.emphasis?'emphasis':'theme';
      // Keep the emphasis type large without losing the ends of Chinese lines to font fallback.
      const lines=slide.querySelector('.lines');
      if(lines){
        lines.style.transform='none';
        const scale=Math.min(1,innerWidth*.9/lines.offsetWidth,innerHeight*.70/lines.offsetHeight);
        lines.style.transform=`scale(${scale})`;
      }
    }
    tell({page:index,total:slides.length});
  }
  if(embedded){
    const style=document.createElement('style');
    style.textContent=`html,body{margin:0!important;padding:0!important;overflow:hidden!important}
      .deck,#deck{transform:none!important;display:block!important;padding:0!important;margin:0!important}
      #stage .lines{max-width:none;flex:none}
      body .slide[data-inactive],body .pager,body .counter,body #nav,body #overview{display:none!important}
      body .slide:not([data-inactive]){position:relative!important;inset:auto!important;opacity:1!important;pointer-events:auto!important;transform:none!important;width:100vw!important;max-width:none!important;height:100vh!important;box-sizing:border-box!important;margin:0!important;transition:none!important}`;
    document.head.append(style);
    showPage(0);
    window.addEventListener('message',e=>{
      if(e.source===parent&&e.data?.type==='studio:turn'&&Math.abs(e.data.delta)===1)showPage(index+e.data.delta);
    });
  }else tell({page:0,total:1});
  window.addEventListener('keydown',e=>{
    if(e.isComposing||e.target.matches?.('input,textarea,[contenteditable]'))return;
    if(e.key==='Escape')tell({back:true});
    if(embedded&&['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key)){
      e.preventDefault();e.stopImmediatePropagation();showPage(index+(['ArrowRight','PageDown'].includes(e.key)?1:-1));
    }
  },true);
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href]');
    if(link&&!link.getAttribute('href').startsWith('#'))e.preventDefault();
    if(embedded&&slides[index].parentElement.id==='stage'&&getSelection().isCollapsed){
      e.stopImmediatePropagation();showPage(index+(e.clientX>innerWidth/2?1:-1));
    }
  },true);
})();
